/** Concatena classes condicionais sem dependências externas. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

/**
 * Objeto → texto para um `<script type="application/ld+json">`.
 *
 * O `<` vira `\u003c`: o JSON continua idêntico para quem lê, mas um texto
 * do painel com "</script>" não consegue fechar a tag antes da hora.
 */
export function jsonLd(dados: unknown): string {
  return JSON.stringify(dados).replace(/</g, '\\u003c')
}

/** Sem acento e em minúsculas: "Gláucia" → "glaucia". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/** Texto em formato de endereço: "Maria Lúcia" → "maria-lucia". */
export function gerarSlug(texto: string): string {
  return normalizar(texto)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Se o texto tem o formato dos identificadores do banco. */
export const ehUuid = (texto: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(texto)
