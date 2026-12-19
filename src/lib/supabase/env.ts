/**
 * As variáveis do Supabase.
 *
 * Diferente do projeto da Lennys, a falta delas NÃO quebra o site: enquanto o
 * Supabase da Simone não existe, o site mostra as peças que já estão no
 * código (src/data/) e o painel explica o que falta configurar. É o que deixa
 * o `npm run dev` e o build funcionarem hoje, sem conta criada.
 */
export function supabaseConfigurado(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

function obrigatoria(nome: string, valor: string | undefined): string {
  if (!valor) {
    throw new Error(`Variável ${nome} não definida. Copie .env.example para .env.local e preencha com os dados do Supabase.`)
  }
  return valor
}

export const supabaseUrl = () => obrigatoria('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
export const supabaseAnonKey = () =>
  obrigatoria('NEXT_PUBLIC_SUPABASE_ANON_KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

/** O bucket das fotos: peças, capas das categorias e imagens do site (pasta `site/`). */
export const BUCKET = 'pecas'

/**
 * Caminho do bucket → URL pública. Caminho que começa com `/` é arquivo de
 * public/ (as fotos que vieram com o site) e passa direto; `http` também.
 */
export function urlDaImagem(caminho: string): string {
  if (caminho.startsWith('/') || caminho.startsWith('http')) return caminho
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  return `${base}/storage/v1/object/public/${BUCKET}/${caminho}`
}

/** O contrário de `urlDaImagem`: da URL pública de volta ao caminho no bucket. */
export function caminhoNoBucket(url: string): string | null {
  const marca = `/storage/v1/object/public/${BUCKET}/`
  const i = url.indexOf(marca)
  if (i >= 0) return decodeURIComponent(url.slice(i + marca.length))
  if (url.startsWith('/') || url.startsWith('http')) return null
  return url
}
