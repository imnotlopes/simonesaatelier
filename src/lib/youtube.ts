/**
 * Extrai o identificador do vídeo a partir de qualquer formato de link.
 * Devolve null quando não reconhece: melhor sumir com o card do que
 * renderizar um player quebrado.
 */
export function idDoVideo(link: string): string | null {
  const limpo = link.trim()
  if (!limpo) return null

  // Já é só o identificador (11 caracteres do alfabeto do YouTube).
  if (/^[\w-]{11}$/.test(limpo)) return limpo

  const padroes = [
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/watch\?v=([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/live\/([\w-]{11})/,
  ]
  for (const padrao of padroes) {
    const achou = limpo.match(padrao)
    if (achou) return achou[1]
  }
  return null
}
