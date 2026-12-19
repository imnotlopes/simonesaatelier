'use server'

import { revalidatePath } from 'next/cache'

import { revalidarSite, type ResultadoAcao } from '../../../lib/admin/revalidar'
import { clienteServidor } from '../../../lib/supabase/servidor'
import { ICONES_LINK, LIMITE_SUBTITULO_LINK, LIMITE_TITULO_LINK, type IconeLink } from '../../../lib/tipos'

/**
 * A PÁGINA DE LINKS, EDITADA PELO PAINEL.
 * =======================================
 *
 * Todo salvar derruba a etiqueta de cache: a página lê por `unstable_cache`,
 * e sem isso a Simone troca um texto, abre a página, vê o texto antigo e
 * conclui que o painel não funciona.
 */

export interface DadosLink {
  titulo: string
  subtitulo: string
  icone: IconeLink
  url: string
}

function revalidar() {
  revalidarSite('links')
  revalidatePath('/admin/links')
  revalidatePath('/links')
}

/**
 * Os limites não são capricho: o título e o subtítulo moram num botão
 * estreito, e texto longo quebra em duas linhas e deixa aquele botão mais
 * alto que os outros. Em 375px, 28 e 34 são o que cabe numa linha.
 */
function validar(dados: DadosLink): string | null {
  const titulo = dados.titulo.trim()
  const url = dados.url.trim()

  if (!titulo) return 'Escreva o nome do botão.'
  if (titulo.length > LIMITE_TITULO_LINK) return `O nome precisa caber numa linha: até ${LIMITE_TITULO_LINK} letras.`
  if (dados.subtitulo.trim().length > LIMITE_SUBTITULO_LINK) {
    return `A frase de baixo precisa caber numa linha: até ${LIMITE_SUBTITULO_LINK} letras.`
  }
  if (!ICONES_LINK.includes(dados.icone)) return 'Escolha o ícone do botão.'
  if (!url) return 'Cole o endereço para onde o botão leva.'

  // Página do próprio site ("/catalogo") e e-mail ("mailto:") valem como estão.
  if (url.startsWith('/') || url.startsWith('mailto:')) return null
  try {
    if (new URL(url).protocol !== 'https:') return 'O endereço precisa começar com https://'
  } catch {
    return 'O endereço precisa começar com https://'
  }
  return null
}

function campos(dados: DadosLink) {
  return {
    titulo: dados.titulo.trim(),
    subtitulo: dados.subtitulo.trim() || null,
    icone: dados.icone,
    url: dados.url.trim(),
    atualizado_em: new Date().toISOString(),
  }
}

export async function criarLink(dados: DadosLink): Promise<ResultadoAcao> {
  const problema = validar(dados)
  if (problema) return { ok: false, erro: problema }

  const supabase = await clienteServidor()
  const { data: ultimo } = await supabase
    .from('links')
    .select('ordem')
    .order('ordem', { ascending: false })
    .limit(1)
    .maybeSingle()
  const { error } = await supabase
    .from('links')
    .insert({ ...campos(dados), ordem: ((ultimo?.ordem as number | undefined) ?? 0) + 1 })
  if (error) return { ok: false, erro: 'Não foi possível criar o botão.' }

  revalidar()
  return { ok: true }
}

export async function salvarLink(id: string, dados: DadosLink): Promise<ResultadoAcao> {
  const problema = validar(dados)
  if (problema) return { ok: false, erro: problema }

  const supabase = await clienteServidor()
  const { error } = await supabase.from('links').update(campos(dados)).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }

  revalidar()
  return { ok: true }
}

/** Liga ou desliga o botão. Desligado, ele some da página. */
export async function alternarLink(id: string, ativo: boolean): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { error } = await supabase.from('links').update({ ativo }).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }

  revalidar()
  return { ok: true }
}

/**
 * Marca o botão em destaque, o preto. Desliga os outros antes: dois destaques
 * ao mesmo tempo não seriam destaque nenhum, e o banco recusa (há um índice
 * que só aceita um).
 */
export async function destacarLink(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()

  const { error: erroLimpar } = await supabase.from('links').update({ destaque: false }).neq('id', id)
  if (erroLimpar) return { ok: false, erro: 'Não foi possível salvar.' }

  const { error } = await supabase.from('links').update({ destaque: true }).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }

  revalidar()
  return { ok: true }
}

/** Troca a posição de dois botões, para a lista sair na ordem que ela quer. */
export async function moverLink(
  id: string,
  ordem: number,
  idVizinho: string,
  ordemVizinha: number,
): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const [a, b] = await Promise.all([
    supabase.from('links').update({ ordem: ordemVizinha }).eq('id', id),
    supabase.from('links').update({ ordem }).eq('id', idVizinho),
  ])
  if (a.error || b.error) return { ok: false, erro: 'Não foi possível mover.' }

  revalidar()
  return { ok: true }
}

/** Apaga o botão. Os cliques dele ficam em Resultados, sem o nome. */
export async function excluirLink(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { error } = await supabase.from('links').delete().eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível apagar.' }

  revalidar()
  return { ok: true }
}
