import type { LinhaPeca } from '../dados/linhas'
import { gerarSlug } from '../utils'

/**
 * A PEÇA NO FORMULÁRIO DO PAINEL.
 * ===============================
 *
 * O que o formulário edita e o que a ação de salvar recebe. Sem preço: a
 * Simone não divulga valor no site.
 *
 * As mensagens de erro dizem o que fazer, não o que está errado: quem lê é a
 * Simone, não uma pessoa técnica.
 */
export interface DadosPeca {
  /** O nome da cliente que vestiu a peça. */
  nome: string
  /** Slug da categoria. */
  categoria: string
  /** O estilo: "Romântico e Moderno". */
  descricao: string
  tamanho: string
  cor: string
  etiqueta: string
  /** Caminhos no bucket (ou em public/, para as fotos que vieram com o site). A primeira é a capa. */
  imagens: string[]
  ativo: boolean
  destaque: boolean
}

export const LIMITE_ETIQUETA = 18
export const LIMITE_NOME = 60
export const LIMITE_CURTO = 30

export function pecaVazia(categoria: string): DadosPeca {
  return {
    nome: '',
    categoria,
    descricao: '',
    tamanho: '',
    cor: '',
    etiqueta: '',
    imagens: [],
    ativo: true,
    destaque: false,
  }
}

export function dadosDaLinha(linha: LinhaPeca): DadosPeca {
  return {
    nome: linha.nome,
    categoria: linha.categoria,
    descricao: linha.descricao ?? '',
    tamanho: linha.tamanho ?? '',
    cor: linha.cor ?? '',
    etiqueta: linha.etiqueta ?? '',
    imagens: linha.imagens ?? [],
    ativo: linha.ativo,
    destaque: linha.destaque,
  }
}

/**
 * O endereço da página sai da categoria e do nome: "noiva-kelly". É o mesmo
 * padrão das peças que vieram com o site.
 */
export function slugDaPeca(categoria: string, nome: string): string {
  return gerarSlug(`${categoria} ${nome}`)
}

export type ResultadoValidacao =
  | { ok: true; linha: Omit<LinhaPeca, 'id' | 'created_at' | 'ordem' | 'slug'> }
  | { ok: false; erro: string }

/** Confere o formulário e devolve a linha pronta para o banco (menos o endereço, que a ação decide). */
export function validarPeca(d: DadosPeca, categorias: string[]): ResultadoValidacao {
  const nome = d.nome.trim()
  if (nome.length < 2) return { ok: false, erro: 'Escreva o nome da peça (o nome da cliente que a vestiu).' }
  if (nome.length > LIMITE_NOME) return { ok: false, erro: `O nome pode ter até ${LIMITE_NOME} letras.` }

  if (!categorias.includes(d.categoria)) return { ok: false, erro: 'Escolha a categoria da peça.' }

  const tamanho = d.tamanho.trim()
  const cor = d.cor.trim()
  if (tamanho.length > LIMITE_CURTO) return { ok: false, erro: `O tamanho pode ter até ${LIMITE_CURTO} letras.` }
  if (cor.length > LIMITE_CURTO) return { ok: false, erro: `A cor pode ter até ${LIMITE_CURTO} letras.` }

  const etiqueta = d.etiqueta.trim()
  if (etiqueta.length > LIMITE_ETIQUETA) {
    return { ok: false, erro: `A etiqueta precisa caber no canto da foto: até ${LIMITE_ETIQUETA} letras.` }
  }

  const imagens = d.imagens.filter(Boolean)
  if (d.ativo && imagens.length === 0) {
    return { ok: false, erro: 'Envie pelo menos uma foto, ou desligue "No site" para salvar sem foto por enquanto.' }
  }

  return {
    ok: true,
    linha: {
      nome,
      categoria: d.categoria,
      descricao: d.descricao.trim(),
      tamanho: tamanho || null,
      cor: cor || null,
      destaque: d.destaque,
      ativo: d.ativo,
      etiqueta: etiqueta || null,
      imagens,
    },
  }
}
