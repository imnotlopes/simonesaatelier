import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

import { ehDoPainel } from './lib/admin/permissao'

/**
 * A PORTA DO SITE.
 * ================
 *
 * Duas coisas, nesta ordem:
 *
 * 1. A página de links num subdomínio próprio (opcional). Com `HOST_LINKS`
 *    preenchido (ex.: links.simonesaatelier.com.br), a raiz desse endereço
 *    mostra /links. Vazio, a página de links fica só em /links e nada disto
 *    roda. As outras páginas abertas pelo subdomínio continuam apontando o
 *    endereço principal como canônico, então o Google não as duplica.
 *
 * 2. O painel. Tudo em /admin exige sessão de quem é do painel (está na
 *    tabela `administradoras`), menos a própria tela de entrada. Conta que
 *    está logada mas não é do painel é deslogada aqui. Além de barrar, renova
 *    o token a cada navegação: sem isso a Simone seria deslogada no meio do
 *    cadastro de uma peça.
 *
 *    É a primeira tranca. A segunda é `exigirSessao()` em cada página do
 *    painel (lib/admin/sessao.ts), para o caso de esta ser contornada.
 *
 *    Sem Supabase configurado não há o que proteger: o painel mostra o que
 *    falta configurar (ver src/app/admin/layout.tsx).
 *
 * (No Next 16 o antigo `middleware.ts` se chama `proxy.ts`.)
 */
export async function proxy(request: NextRequest) {
  const subdominio = paginaDeLinks(request)
  if (subdominio) return subdominio

  if (request.nextUrl.pathname.startsWith('/admin')) return protegerPainel(request)

  return NextResponse.next()
}

function paginaDeLinks(request: NextRequest): NextResponse | null {
  const hostLinks = process.env.HOST_LINKS?.trim()
  if (!hostLinks) return null

  const host = request.headers.get('host')?.split(':')[0]
  if (host !== hostLinks) return null

  if (request.nextUrl.pathname !== '/') return null

  const url = request.nextUrl.clone()
  url.pathname = '/links'
  return NextResponse.rewrite(url)
}

async function protegerPainel(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !chave) return NextResponse.next()

  const ehEntrada = request.nextUrl.pathname === '/admin/entrar'
  let resposta = NextResponse.next({ request })

  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(novos) {
        for (const { name, value } of novos) request.cookies.set(name, value)
        resposta = NextResponse.next({ request })
        for (const { name, value, options } of novos) resposta.cookies.set(name, value, options)
      },
    },
  })

  // `getUser` valida o token no servidor do Supabase; `getSession` só lê o
  // cookie, e cookie dá para forjar.
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const doPainel = user ? await ehDoPainel(supabase, user.id) : false

  // Logada, mas fora da lista: desloga. Na entrada, mostra a tela já sem a
  // sessão; em qualquer outra tela, manda para a entrada.
  if (user && !doPainel) {
    await supabase.auth.signOut()
    return ehEntrada ? resposta : redirecionar(request, '/admin/entrar', resposta)
  }

  if (!user && !ehEntrada) return redirecionar(request, '/admin/entrar', resposta)
  if (doPainel && ehEntrada) return redirecionar(request, '/admin', resposta)

  return resposta
}

/**
 * Redireciona levando os cookies que o Supabase acabou de gravar (token
 * renovado ou sessão apagada). Sem copiar, o navegador ficaria com o cookie
 * velho e o próximo pedido voltaria ao mesmo ponto.
 */
function redirecionar(request: NextRequest, caminho: string, resposta: NextResponse) {
  const destino = request.nextUrl.clone()
  destino.pathname = caminho
  destino.search = ''
  const redirecionamento = NextResponse.redirect(destino)
  for (const cookie of resposta.cookies.getAll()) redirecionamento.cookies.set(cookie)
  return redirecionamento
}

/**
 * Só a raiz (para o subdomínio de links) e o painel passam por aqui. O resto
 * do site não paga o custo de uma função a cada visita.
 */
export const config = {
  matcher: ['/', '/admin/:path*'],
}
