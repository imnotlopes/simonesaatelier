import { urlDaImagem } from '../supabase/env'
import type { Categoria, FormatoFoto, IconeLink, LinkPagina, Midia, Peca, TipoMidia } from '../tipos'

/**
 * As linhas como o Supabase devolve (nomes de coluna em snake_case, ver
 * supabase/migrations/001_esquema.sql) e a tradução para o formato do site.
 */

export interface LinhaPeca {
  id: string
  slug: string
  nome: string
  categoria: string
  descricao: string | null
  tamanho: string | null
  cor: string | null
  destaque: boolean
  ativo: boolean
  etiqueta: string | null
  imagens: string[] | null
  ordem: number
  created_at: string
}

export interface LinhaCategoria {
  id: string
  slug: string
  nome: string
  titulo: string | null
  descricao: string | null
  imagem_capa: string | null
  ordem: number
}

export interface LinhaMidia {
  id: string
  tipo: TipoMidia
  arquivo: string | null
  url: string | null
  texto_alt: string | null
  legenda: string | null
  formato: FormatoFoto | null
  ordem: number
  ativo: boolean
}

export interface LinhaLink {
  id: string
  titulo: string
  subtitulo: string | null
  icone: IconeLink
  url: string
  ordem: number
  ativo: boolean
  destaque: boolean
}

export function pecaDaLinha(linha: LinhaPeca): Peca {
  return {
    id: linha.id,
    slug: linha.slug,
    nome: linha.nome,
    categoria: linha.categoria,
    descricao: linha.descricao ?? '',
    tamanho: linha.tamanho?.trim() || null,
    cor: linha.cor?.trim() || null,
    destaque: linha.destaque,
    ativo: linha.ativo,
    etiqueta: linha.etiqueta?.trim() || null,
    imagens: (linha.imagens ?? []).map(urlDaImagem),
    ordem: linha.ordem,
    criadoEm: linha.created_at,
  }
}

/** Título e descrição vazios ganham um texto montado do nome. */
export function categoriaDaLinha(linha: LinhaCategoria): Categoria {
  const nome = linha.nome.trim()
  return {
    id: linha.id,
    slug: linha.slug,
    nome,
    titulo: linha.titulo?.trim() || `${nome} sob medida em Timóteo, MG`,
    descricao:
      linha.descricao?.trim() ||
      `${nome}: peças do atelier Simone Sá, em Timóteo, MG, com modelagem própria e acabamento feito à mão.`,
    imagemCapa: linha.imagem_capa ? urlDaImagem(linha.imagem_capa) : null,
    ordem: linha.ordem,
  }
}

export function midiaDaLinha(linha: LinhaMidia): Midia {
  return {
    id: linha.id,
    tipo: linha.tipo,
    arquivo: linha.arquivo ? urlDaImagem(linha.arquivo) : null,
    url: linha.url,
    textoAlt: linha.texto_alt ?? '',
    legenda: linha.legenda ?? '',
    formato: linha.formato,
    ordem: linha.ordem,
    ativo: linha.ativo,
  }
}

export function linkDaLinha(linha: LinhaLink): LinkPagina {
  return {
    id: linha.id,
    titulo: linha.titulo,
    subtitulo: linha.subtitulo ?? '',
    icone: linha.icone,
    url: linha.url,
    ordem: linha.ordem,
    ativo: linha.ativo,
    destaque: linha.destaque,
  }
}
