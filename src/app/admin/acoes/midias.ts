'use server'

import { revalidatePath } from 'next/cache'

import { revalidarSite, type ResultadoAcao } from '../../../lib/admin/revalidar'
import { BUCKET } from '../../../lib/supabase/env'
import { clienteServidor } from '../../../lib/supabase/servidor'
import type { FormatoFoto, TipoMidia } from '../../../lib/tipos'
import { idDoVideo } from '../../../lib/youtube'

/**
 * AS IMAGENS DO SITE PELO PAINEL.
 * ===============================
 *
 * A foto do topo da home, as fotos dos casamentos e os vídeos do YouTube.
 * Mesma lógica da Lennys: cada seção tem a sua fila, a Simone liga, desliga,
 * muda a ordem e apaga.
 */

export interface DadosMidia {
  tipo: TipoMidia
  /** Caminho no bucket (ou em public/). Vídeo não tem. */
  arquivo: string
  /** O link do YouTube. Só vídeo. */
  url: string
  textoAlt: string
  /** O nome do casal, ou o título do vídeo. */
  legenda: string
  formato: FormatoFoto | null
  ativo: boolean
}

const TIPOS: TipoMidia[] = ['hero', 'casamento', 'video']

/**
 * Foto de casamento exige descrição: é a única coisa que quem usa leitor de
 * tela e o Google sabem da foto. Na foto do topo não se exige, ela é fundo.
 */
function validar(d: DadosMidia): string | null {
  if (!TIPOS.includes(d.tipo)) return 'Tipo de imagem desconhecido.'

  if (d.tipo === 'video') {
    if (!d.url.trim()) return 'Cole o link do vídeo no YouTube.'
    if (!idDoVideo(d.url)) return 'Esse link não é de um vídeo do YouTube. Copie o endereço do vídeo e cole aqui.'
    if (!d.legenda.trim()) return 'Escreva um título curto para o vídeo.'
    if (d.legenda.trim().length > 40) return 'O título do vídeo pode ter até 40 letras.'
    return null
  }

  if (!d.arquivo.trim()) return 'Escolha uma foto.'
  if (d.tipo === 'casamento') {
    if (d.textoAlt.trim().length < 10) return 'Descreva a foto em uma frase: é o que quem não enxerga vai ouvir.'
    if (d.legenda.trim().length > 40) return 'O nome do casal pode ter até 40 letras.'
  }
  return null
}

function revalidar() {
  revalidarSite('midias')
  revalidatePath('/admin/imagens')
}

function campos(d: DadosMidia) {
  return {
    arquivo: d.tipo === 'video' ? null : d.arquivo.trim(),
    url: d.tipo === 'video' ? d.url.trim() : null,
    texto_alt: d.textoAlt.trim() || null,
    legenda: d.legenda.trim() || null,
    formato: d.tipo === 'casamento' ? (d.formato ?? 'quadrado') : null,
    ativo: d.ativo,
  }
}

const doBucket = (caminho: string | null | undefined): caminho is string =>
  Boolean(caminho) && !caminho!.startsWith('/') && !caminho!.startsWith('http')

export async function criarMidia(dados: DadosMidia): Promise<ResultadoAcao> {
  const erro = validar(dados)
  if (erro) return { ok: false, erro }

  const supabase = await clienteServidor()
  // Entra no fim da fila da própria seção.
  const { data: ultima } = await supabase
    .from('midias')
    .select('ordem')
    .eq('tipo', dados.tipo)
    .order('ordem', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await supabase
    .from('midias')
    .insert({ tipo: dados.tipo, ...campos(dados), ordem: ((ultima?.ordem as number | undefined) ?? 0) + 1 })
    .select('id')
    .single()
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }

  revalidar()
  return { ok: true, id: data.id as string }
}

export async function atualizarMidia(id: string, dados: DadosMidia): Promise<ResultadoAcao> {
  const erro = validar(dados)
  if (erro) return { ok: false, erro }

  const supabase = await clienteServidor()
  const { data: antes } = await supabase.from('midias').select('arquivo').eq('id', id).maybeSingle()
  const novos = campos(dados)
  const { error } = await supabase.from('midias').update(novos).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }

  // Foto trocada: a antiga sai do bucket, senão fica esquecida lá.
  const antiga = antes?.arquivo as string | null | undefined
  if (doBucket(antiga) && antiga !== novos.arquivo) await supabase.storage.from(BUCKET).remove([antiga])

  revalidar()
  return { ok: true, id }
}

/**
 * Liga e desliga sem apagar. É o caminho seguro para tirar algo do ar: some
 * do site, continua no painel, e volta com um clique.
 */
export async function alternarMidia(id: string, ativo: boolean): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { error } = await supabase.from('midias').update({ ativo }).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }
  revalidar()
  return { ok: true }
}

/** Troca a posição com a vizinha da mesma seção. */
export async function moverMidia(id: string, direcao: 'sobe' | 'desce'): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { data: atual } = await supabase.from('midias').select('id, tipo, ordem').eq('id', id).maybeSingle()
  if (!atual) return { ok: false, erro: 'Imagem não encontrada.' }

  const { data: vizinha } = await supabase
    .from('midias')
    .select('id, ordem')
    .eq('tipo', atual.tipo as string)
    .filter('ordem', direcao === 'sobe' ? 'lt' : 'gt', atual.ordem as number)
    .order('ordem', { ascending: direcao !== 'sobe' })
    .limit(1)
    .maybeSingle()

  // Já está na ponta: nada a fazer, e isso não é erro.
  if (!vizinha) return { ok: true }

  // As duas gravações são conferidas. Sem isso, uma falha deixava as duas com
  // o mesmo número de ordem e as setas paravam de funcionar, em silêncio.
  const [a, b] = await Promise.all([
    supabase.from('midias').update({ ordem: vizinha.ordem }).eq('id', atual.id as string),
    supabase.from('midias').update({ ordem: atual.ordem }).eq('id', vizinha.id as string),
  ])
  if (a.error || b.error) return { ok: false, erro: 'Não foi possível mudar a ordem.' }

  revalidar()
  return { ok: true }
}

/**
 * Apaga a imagem e o arquivo dela no bucket. O arquivo sai primeiro: se a
 * linha sumisse antes, o caminho iria junto e o arquivo ficaria órfão no
 * bucket para sempre. Caminho que começa com barra veio com o site, mora em
 * public/ e não é apagado.
 */
export async function excluirMidia(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { data: midia } = await supabase.from('midias').select('arquivo').eq('id', id).maybeSingle()

  const arquivo = midia?.arquivo as string | null | undefined
  if (doBucket(arquivo)) {
    const { error } = await supabase.storage.from(BUCKET).remove([arquivo])
    // Falha ao apagar o arquivo não impede tirar a imagem do site: melhor um
    // órfão no bucket do que uma foto que não sai da página.
    if (error) console.error('Falha ao apagar o arquivo da imagem:', error.message)
  }

  const { error } = await supabase.from('midias').delete().eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível excluir.' }

  revalidar()
  return { ok: true }
}
