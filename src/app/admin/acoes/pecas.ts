'use server'

import { slugDaPeca, validarPeca, LIMITE_ETIQUETA, type DadosPeca } from '../../../lib/admin/peca'
import { revalidarSite, type ResultadoAcao } from '../../../lib/admin/revalidar'
import { BUCKET } from '../../../lib/supabase/env'
import { clienteServidor } from '../../../lib/supabase/servidor'

/**
 * GRAVAR PEÇAS PELO PAINEL.
 * =========================
 *
 * Usa o cliente com sessão: o banco só aceita escrita de quem está logado
 * (ver supabase/migrations/001_esquema.sql), então uma chamada sem login
 * volta com erro em vez de gravar.
 */

type Supabase = Awaited<ReturnType<typeof clienteServidor>>

async function slugsDasCategorias(supabase: Supabase): Promise<string[]> {
  const { data } = await supabase.from('categorias').select('slug')
  return ((data ?? []) as { slug: string }[]).map((c) => c.slug)
}

/**
 * O endereço nasce da categoria e do nome ("noiva-kelly"). Duas clientes com
 * o mesmo nome na mesma categoria ganham um número no fim ("noiva-kelly-2"),
 * em vez de um erro que a Simone não saberia resolver.
 *
 * Na edição, o endereço NÃO muda: o link de uma peça já circulou em conversa
 * de WhatsApp, e trocar o endereço quebraria esse link.
 */
async function slugLivre(supabase: Supabase, base: string): Promise<string> {
  const { data } = await supabase.from('pecas').select('slug').like('slug', `${base}%`)
  const usados = new Set(((data ?? []) as { slug: string }[]).map((p) => p.slug))
  if (!usados.has(base)) return base
  let n = 2
  while (usados.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

/** Mensagem do Postgres traduzida para quem não é técnico. */
function traduzirErro(mensagem: string): string {
  if (mensagem.includes('pecas_slug_key')) return 'Já existe uma peça com esse nome nessa categoria.'
  if (mensagem.includes('pecas_categoria_fkey')) return 'Essa categoria não existe mais. Escolha outra.'
  return 'Não foi possível salvar. Tente de novo em instantes.'
}

export async function criarPeca(dados: DadosPeca): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const validado = validarPeca(dados, await slugsDasCategorias(supabase))
  if (!validado.ok) return { ok: false, erro: validado.erro }

  const slug = await slugLivre(supabase, slugDaPeca(validado.linha.categoria, validado.linha.nome))
  if (!slug) return { ok: false, erro: 'Escreva um nome com letras.' }

  // Peça nova entra no começo do catálogo: é a que a Simone quer mostrar.
  const { data: primeira } = await supabase
    .from('pecas')
    .select('ordem')
    .order('ordem', { ascending: true })
    .limit(1)
    .maybeSingle()
  const ordem = ((primeira?.ordem as number | undefined) ?? 1) - 1

  const { data, error } = await supabase
    .from('pecas')
    .insert({ ...validado.linha, slug, ordem })
    .select('id')
    .single()
  if (error) return { ok: false, erro: traduzirErro(error.message) }

  revalidarSite('pecas')
  return { ok: true, id: data.id as string }
}

export async function atualizarPeca(id: string, dados: DadosPeca): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const validado = validarPeca(dados, await slugsDasCategorias(supabase))
  if (!validado.ok) return { ok: false, erro: validado.erro }

  const { error } = await supabase.from('pecas').update(validado.linha).eq('id', id)
  if (error) return { ok: false, erro: traduzirErro(error.message) }

  revalidarSite('pecas')
  return { ok: true, id }
}

/** Liga e desliga direto na lista: "No site" e "Destaque". */
export async function alternarCampo(id: string, campo: 'ativo' | 'destaque', valor: boolean): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()

  if (campo === 'ativo' && valor) {
    const { data } = await supabase.from('pecas').select('imagens').eq('id', id).maybeSingle()
    if (!((data?.imagens as string[] | null) ?? []).length) {
      return { ok: false, erro: 'Essa peça está sem foto. Abra a peça e envie uma foto antes de colocar no site.' }
    }
  }

  const { error } = await supabase
    .from('pecas')
    .update(campo === 'ativo' ? { ativo: valor } : { destaque: valor })
    .eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar a mudança.' }
  revalidarSite('pecas')
  return { ok: true }
}

/** O selo da peça, direto na lista. Vazio tira o selo. */
export async function salvarEtiquetaDaPeca(id: string, etiqueta: string): Promise<ResultadoAcao> {
  const texto = etiqueta.trim()
  if (texto.length > LIMITE_ETIQUETA) {
    return { ok: false, erro: `A etiqueta precisa caber no canto da foto: até ${LIMITE_ETIQUETA} letras.` }
  }
  const supabase = await clienteServidor()
  const { error } = await supabase.from('pecas').update({ etiqueta: texto || null }).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar a etiqueta.' }
  revalidarSite('pecas')
  return { ok: true }
}

/**
 * Sobe ou desce a peça uma posição na ordem do catálogo, trocando de lugar
 * com a vizinha. As duas gravações são conferidas: se uma falhasse em
 * silêncio, as duas ficariam com o mesmo número e as setas parariam de
 * funcionar.
 */
export async function moverPeca(id: string, direcao: 'sobe' | 'desce'): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { data: todas, error } = await supabase
    .from('pecas')
    .select('id, ordem')
    .order('ordem', { ascending: true })
    .order('created_at', { ascending: true })
  if (error || !todas) return { ok: false, erro: 'Não foi possível mudar a ordem.' }

  const lista = todas as { id: string; ordem: number }[]
  const i = lista.findIndex((p) => p.id === id)
  const j = direcao === 'sobe' ? i - 1 : i + 1
  if (i < 0 || j < 0 || j >= lista.length) return { ok: true }

  // Ordens repetidas (peças antigas com o mesmo número) são renumeradas antes
  // da troca, senão trocar dois números iguais não muda nada.
  const repetidas = new Set(lista.map((p) => p.ordem)).size !== lista.length
  if (repetidas) {
    const renumeradas = await Promise.all(lista.map((p, k) => supabase.from('pecas').update({ ordem: k }).eq('id', p.id)))
    if (renumeradas.some((r) => r.error)) return { ok: false, erro: 'Não foi possível mudar a ordem.' }
    lista.forEach((p, k) => (p.ordem = k))
  }

  const [a, b] = await Promise.all([
    supabase.from('pecas').update({ ordem: lista[j].ordem }).eq('id', lista[i].id),
    supabase.from('pecas').update({ ordem: lista[i].ordem }).eq('id', lista[j].id),
  ])
  if (a.error || b.error) return { ok: false, erro: 'Não foi possível mudar a ordem.' }

  revalidarSite('pecas')
  return { ok: true }
}

/**
 * Apaga a peça e as fotos dela no Storage. As fotos saem primeiro: se a
 * linha sumisse antes, os caminhos iriam junto e os arquivos ficariam
 * perdidos no bucket. Fotos que vieram com o site (de public/, começam com
 * "/") não são do bucket e ficam.
 */
export async function excluirPeca(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { data: peca, error: erroLeitura } = await supabase.from('pecas').select('imagens').eq('id', id).single()
  if (erroLeitura) return { ok: false, erro: 'Não encontramos essa peça.' }

  const doBucket = ((peca.imagens ?? []) as string[]).filter((c) => c && !c.startsWith('/') && !c.startsWith('http'))
  if (doBucket.length) {
    const { error } = await supabase.storage.from(BUCKET).remove(doBucket)
    // Falha ao apagar arquivo não impede apagar a peça: melhor um arquivo
    // esquecido no bucket do que uma peça que não sai do site.
    if (error) console.error('Falha ao apagar as fotos da peça:', error.message)
  }

  const { error } = await supabase.from('pecas').delete().eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível excluir a peça.' }
  revalidarSite('pecas')
  return { ok: true }
}
