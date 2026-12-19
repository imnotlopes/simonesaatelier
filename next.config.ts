import type { NextConfig } from 'next'

/**
 * As fotos que a Simone envia pelo painel moram no Storage do Supabase. O
 * `next/image` só otimiza imagem de fora quando o domínio está liberado aqui,
 * e o domínio é o do projeto Supabase, lido da mesma variável que o site usa.
 * Sem a variável (antes de o Supabase existir) o site usa só as fotos de
 * public/, e a lista fica vazia.
 */
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL
const hostSupabase = supabase ? new URL(supabase).hostname : null

const ARQUIVOS_DO_PDF = ['./src/lib/pdf/*.{ttf,png}', './public/questionario/*.jpg']

const nextConfig: NextConfig = {
  // Há um package-lock.json numa pasta acima do projeto, e sem isto o Next
  // adivinha a raiz errada e reclama a cada build.
  turbopack: { root: process.cwd() },
  // O gerador de PDF roda como pacote do Node, sem passar pelo empacotador, e
  // as fontes, a logo e as fotos do questionário vão junto com as duas rotas
  // que o usam.
  serverExternalPackages: ['pdfkit'],
  outputFileTracingIncludes: {
    '/questionario/pdf': ARQUIVOS_DO_PDF,
    '/admin/respostas/[[]id[]]/pdf': ARQUIVOS_DO_PDF,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [96, 256, 384],
    remotePatterns: hostSupabase
      ? [{ protocol: 'https', hostname: hostSupabase, pathname: '/storage/v1/object/public/**' }]
      : [],
  },
}

export default nextConfig
