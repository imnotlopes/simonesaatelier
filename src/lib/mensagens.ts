import { SITE_URL } from './brand'
import type { Peca } from './tipos'

/**
 * A MENSAGEM QUE CHEGA À SIMONE QUANDO ALGUÉM PEDE UMA PEÇA.
 * =========================================================
 *
 * O nome da peça é o da cliente que a vestiu, então a identificação leva
 * categoria e estilo entre parênteses: "Kelly (Noiva, Romântico e Moderno)".
 * É com isso que a Simone reconhece o vestido na primeira linha da conversa.
 * O link vai para ela ver a mesma foto que a cliente viu.
 *
 * O texto em volta é o modelo das Configurações do painel, com `{peca}` e
 * `{link}` no lugar desses dois.
 */

/** "Kelly (Noiva, Romântico e Moderno)" */
export function identificacao(peca: Pick<Peca, 'nome' | 'descricao'>, rotuloCategoria: string): string {
  const contexto = [rotuloCategoria, peca.descricao].filter(Boolean).join(', ')
  return contexto ? `${peca.nome} (${contexto})` : peca.nome
}

export function caminhoPeca(peca: Pick<Peca, 'slug'>): string {
  return `/peca/${peca.slug}`
}

export function mensagemPeca(modelo: string, peca: Peca, rotuloCategoria: string): string {
  const link = `${SITE_URL}${caminhoPeca(peca)}`
  return modelo
    .replaceAll('{peca}', identificacao(peca, rotuloCategoria))
    .replaceAll('{link}', link)
    .trim()
}
