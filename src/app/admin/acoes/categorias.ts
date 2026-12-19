'use server'

import { revalidatePath } from 'next/cache'

import { revalidarSite, type ResultadoAcao } from '../../../lib/admin/revalidar'
import { BUCKET } from '../../../lib/supabase/env'
import { clienteServidor } from '../../../lib/supabase/servidor'
import { gerarSlug } from '../../../lib/utils'

/**
 * AS CATEGORIAS PELO PAINEL.
 * ==========================
 *
 * O endereço da categoria (`noiva`, `festa`) nasce do nome no cadastro e não
 * muda mais: é o endereço da página da categoria no Google
 * (`/catalogo?categoria=noiva`). Renomear muda só o nome que aparece.
 */

export interface DadosCategoria {
  nome: string
  /** O título na busca do Google. Vazio usa um texto montado do nome. */
  titulo: string
  /** A descrição na busca do Google. */
  descricao: string
  /** Caminho da foto no bucket. Vazio usa a primeira peça da categoria. */
  imagemCapa: string
}

function revalidar() {
  revalidarSite('categorias')
  revalidatePath('/admin/categorias')
  revalidatePath('/admin/pecas')
}

export async function salvarCategoria(id: string | null, dados: DadosCategoria): Promise<ResultadoAcao> {
  const nome = dados.nome.trim()
  if (nome.length < 2) return { ok: false, erro: 'Escreva o nome da categoria.' }
  if (nome.length > 30) return { ok: false, erro: 'O nome da categoria pode ter até 30 letras.' }
  if (dados.descricao.trim().length > 170) {
    return { ok: false, erro: 'A descrição para o Google pode ter até 170 letras: o resto ele corta.' }
  }

  const supabase = await clienteServidor()
  const campos = {
    nome,
    titulo: dados.titulo.trim() || null,
    descricao: dados.descricao.trim() || null,
    imagem_capa: dados.imagemCapa.trim() || null,
  }

  if (id) {
    // A capa trocada sai do bucket, senão fica esquecida lá para sempre.
    const { data: antes } = await supabase.from('categorias').select('imagem_capa').eq('id', id).maybeSingle()
    const { error } = await supabase.from('categorias').update(campos).eq('id', id)
    if (error) return { ok: false, erro: 'Não foi possível salvar a categoria.' }
    const antiga = antes?.imagem_capa as string | null | undefined
    if (antiga && antiga !== campos.imagem_capa && !antiga.startsWith('/') && !antiga.startsWith('http')) {
      await supabase.storage.from(BUCKET).remove([antiga])
    }
  } else {
    const slug = gerarSlug(nome)
    if (!slug) return { ok: false, erro: 'Escreva um nome com letras.' }
    const { data: ultima } = await supabase
      .from('categorias')
      .select('ordem')
      .order('ordem', { ascending: false })
      .limit(1)
      .maybeSingle()
    const { error } = await supabase
      .from('categorias')
      .insert({ ...campos, slug, ordem: ((ultima?.ordem as number | undefined) ?? 0) + 1 })
    if (error) {
      return {
        ok: false,
        erro: error.message.includes('duplicate') ? 'Já existe uma categoria com esse nome.' : 'Não foi possível criar a categoria.',
      }
    }
  }

  revalidar()
  return { ok: true }
}

/**
 * Categoria com peças não pode ser apagada: as peças ficariam sem categoria.
 * A mensagem diz quantas são e o que fazer.
 */
export async function excluirCategoria(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { data: categoria } = await supabase.from('categorias').select('slug, imagem_capa').eq('id', id).maybeSingle()
  if (!categoria) return { ok: false, erro: 'Não encontramos essa categoria.' }

  const { count } = await supabase
    .from('pecas')
    .select('id', { count: 'exact', head: true })
    .eq('categoria', categoria.slug as string)
  if (count) {
    return {
      ok: false,
      erro: `Esta categoria tem ${count === 1 ? '1 peça' : `${count} peças`}. Mude as peças de categoria antes de apagar.`,
    }
  }

  const { error } = await supabase.from('categorias').delete().eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível apagar a categoria.' }

  const capa = categoria.imagem_capa as string | null
  if (capa && !capa.startsWith('/') && !capa.startsWith('http')) await supabase.storage.from(BUCKET).remove([capa])

  revalidar()
  return { ok: true }
}

/** Troca a posição de duas categorias: é a ordem da home e dos filtros do catálogo. */
export async function trocarOrdem(
  a: { id: string; ordem: number },
  b: { id: string; ordem: number },
): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const [r1, r2] = await Promise.all([
    supabase.from('categorias').update({ ordem: b.ordem }).eq('id', a.id),
    supabase.from('categorias').update({ ordem: a.ordem }).eq('id', b.id),
  ])
  if (r1.error || r2.error) return { ok: false, erro: 'Não foi possível mudar a ordem.' }
  revalidar()
  return { ok: true }
}
