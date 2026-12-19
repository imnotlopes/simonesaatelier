import type { Metadata } from 'next'
import Image from 'next/image'

import FaixaAviso from '../../components/FaixaAviso'
import CartaoLink from '../../components/links/CartaoLink'
import { SITE_URL, brand } from '../../lib/brand'
import { getConfiguracoes, getLinks } from '../../lib/dados/consultas'

const TITULO = 'Simone Sá Atelier | Links'
const DESCRICAO =
  'WhatsApp, catálogo, Instagram e vídeos do atelier Simone Sá. Alta-costura sob medida em Timóteo, MG: vestidos de noiva, festa, debutante e infantil.'

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRICAO,
  alternates: { canonical: '/links' },
  openGraph: { title: TITULO, description: DESCRICAO, url: '/links' },
}

/**
 * A PÁGINA DE LINKS, A DO LINK DA BIO.
 * ====================================
 *
 * Quem chega veio do Instagram, está no celular e decide em dois segundos.
 * Por isso a ordem: a marca, uma frase do que o atelier faz, os botões.
 *
 * Reusa a identidade do site (cores, tipografia, ícones) mas não a casca:
 * sem cabeçalho, sem menu, sem rodapé de navegação. Uma página de links com
 * menu em cima é um site pequeno, e aí ela não serve para o que existe.
 *
 * Os botões vêm do painel ("Página de links"), e cada clique é contado em
 * "Resultados". Pode ser servida num subdomínio próprio (ver src/proxy.ts).
 */
export default async function PaginaLinks() {
  const [links, { aviso }] = await Promise.all([getLinks(), getConfiguracoes()])

  return (
    <div className="flex min-h-svh flex-col bg-off-white">
      <FaixaAviso aviso={aviso} />

      <main className="mx-auto flex w-full max-w-[32rem] flex-1 flex-col gap-10 px-5 py-12">
        <header className="flex flex-col items-center gap-5 text-center">
          <a href={SITE_URL} className="transition-opacity duration-300 ease-suave hover:opacity-70">
            <Image
              src="/logo-completo.webp"
              alt={`${brand.nome} ${brand.subtitulo}`}
              width={720}
              height={636}
              priority
              className="h-auto w-36"
            />
          </a>

          <span className="filete" />

          <h1 className="text-h3 uppercase tracking-luxo">Alta-costura sob medida</h1>

          <p className="max-w-xs text-sm leading-relaxed text-preto/70">
            Vestidos de noiva, festa, debutante e infantil, com modelagem própria e acabamento à mão. {brand.cidade}.
          </p>
        </header>

        {links.length > 0 && (
          <nav aria-label="Links do atelier">
            <ul className="flex flex-col gap-3">
              {links.map((link) => (
                <li key={link.id}>
                  <CartaoLink link={link} />
                </li>
              ))}
            </ul>
          </nav>
        )}

        <footer className="mt-auto flex flex-col items-center gap-1 border-t border-borda-sutil pt-8 text-center">
          <a
            href={SITE_URL}
            className="font-display text-h6 uppercase tracking-luxo text-preto transition-colors duration-300 ease-suave hover:text-cinza"
          >
            {SITE_URL.replace(/^https:\/\//, '')}
          </a>
          <span className="text-xs text-preto/55">
            © {new Date().getFullYear()} {brand.nomeRegistrado}
          </span>
        </footer>
      </main>
    </div>
  )
}
