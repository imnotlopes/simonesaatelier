import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import CardPeca from '../../../components/CardPeca'
import SecaoTitulo from '../../../components/SecaoTitulo'
import { SITE_URL } from '../../../lib/brand'
import { categoriasComPecas, pecasDaCategoria, rotuloDaCategoria } from '../../../lib/dados/catalogo'
import { getCategorias, getPecas } from '../../../lib/dados/consultas'
import { caminhoPeca } from '../../../lib/mensagens'
import type { Categoria } from '../../../lib/tipos'
import { cn, jsonLd } from '../../../lib/utils'

type Parametros = { searchParams: Promise<{ categoria?: string | string[] }> }

const DESCRICAO_GERAL =
  'Catálogo completo do atelier Simone Sá, em Timóteo, MG: vestidos de noiva, festa, debutante e infantil, além de peças casuais, todas sob medida.'

/**
 * A URL é a fonte de verdade do filtro: é ela que chega dos cards da home
 * (/catalogo?categoria=noiva) e que o botão voltar do navegador restaura.
 * Valor desconhecido cai em "Todas" em vez de quebrar a página.
 */
async function lerFiltro(searchParams: Parametros['searchParams']) {
  const [{ categoria }, pecas, categorias] = await Promise.all([searchParams, getPecas(), getCategorias()])
  const disponiveis = categoriasComPecas(categorias, pecas)
  const pedido = Array.isArray(categoria) ? categoria[0] : categoria
  const ativa: Categoria | null = disponiveis.find((c) => c.slug === pedido) ?? null
  return { pecas, categorias, disponiveis, ativa }
}

export async function generateMetadata({ searchParams }: Parametros): Promise<Metadata> {
  const { pecas, ativa } = await lerFiltro(searchParams)
  const listadas = ativa ? pecasDaCategoria(pecas, ativa.slug) : pecas
  const capa = listadas[0]?.imagens[0]

  // A categoria entra na canônica: cada uma é página de entrada própria, com
  // título e descrição próprios. Sem isto a canônica apontaria para
  // /catalogo e o Google descartaria tudo isso.
  const caminho = ativa ? `/catalogo?categoria=${ativa.slug}` : '/catalogo'
  const titulo = ativa ? ativa.titulo : 'Catálogo'
  const descricao = ativa ? ativa.descricao : DESCRICAO_GERAL

  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      title: titulo,
      description: descricao,
      url: caminho,
      ...(capa ? { images: [{ url: capa }] } : {}),
    },
  }
}

export default async function Catalogo({ searchParams }: Parametros) {
  const { pecas, categorias, disponiveis, ativa } = await lerFiltro(searchParams)
  const listadas = ativa ? pecasDaCategoria(pecas, ativa.slug) : pecas

  /**
   * A listagem em JSON-LD, na mesma ordem em que aparece na tela.
   *
   * É `ItemList` e não `Product`: peça sob medida não tem preço nem
   * disponibilidade, que é justamente o que o Google exige de um Product.
   * Declarar Product sem isso rende aviso no Search Console e nenhum ganho.
   */
  const dadosEstruturados = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: ativa ? ativa.titulo : 'Catálogo',
    numberOfItems: listadas.length,
    itemListElement: listadas.map((peca, indice) => ({
      '@type': 'ListItem',
      position: indice + 1,
      url: `${SITE_URL}${caminhoPeca(peca)}`,
      name: `${peca.nome}, ${peca.descricao}`,
    })),
  }

  return (
    <section className="secao bg-off-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(dadosEstruturados) }} />

      <div className="container-luxo">
        <SecaoTitulo
          eyebrow="Coleção"
          titulo="Catálogo"
          descricao="Cada peça é desenvolvida sob medida, a partir de modelagem própria."
          nivel={1}
          centralizado
        />

        {/* Filtro: são links, e não botões, porque cada categoria é um
            endereço próprio, que pode ser compartilhado e aparece na busca. */}
        <nav className="mt-14 flex flex-wrap justify-center gap-3" aria-label="Filtrar por categoria">
          <ChipFiltro href="/catalogo" ativo={ativa === null}>
            Todas
          </ChipFiltro>

          {disponiveis.map((categoria) => (
            <ChipFiltro
              key={categoria.slug}
              href={`/catalogo?categoria=${categoria.slug}`}
              ativo={ativa?.slug === categoria.slug}
            >
              {categoria.nome}
            </ChipFiltro>
          ))}
        </nav>

        {/* Contagem: dá retorno imediato de que o filtro agiu. */}
        <p aria-live="polite" className="mt-8 text-center text-sm text-preto/65">
          {listadas.length} {listadas.length === 1 ? 'peça' : 'peças'}
          {ativa && ` em ${ativa.nome.toLowerCase()}`}
        </p>

        {listadas.length > 0 ? (
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {listadas.map((peca, indice) => (
              <li key={peca.slug}>
                <CardPeca
                  peca={peca}
                  rotuloCategoria={rotuloDaCategoria(categorias, peca.categoria)}
                  prioridade={indice < 4}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-16 flex flex-col items-center border border-borda-sutil bg-branco px-8 py-20 text-center">
            <span className="filete" />
            <h2 className="mt-8 text-h4 uppercase tracking-luxo">Nenhuma peça nesta categoria</h2>
            <p className="mt-4 max-w-sm text-preto/65">
              O catálogo é renovado com frequência. Veja as demais categorias ou fale com o atelier sobre uma
              criação sob medida.
            </p>
            <Link href="/catalogo" className="btn-contorno mt-10">
              Ver todas as peças
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

function ChipFiltro({ href, ativo, children }: { href: string; ativo: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={ativo ? 'page' : undefined}
      className={cn(
        'border px-6 py-3 font-display text-h6 uppercase leading-none tracking-luxo',
        'transition-all duration-300 ease-suave',
        ativo
          ? 'border-preto bg-preto text-branco'
          : 'border-borda bg-transparent text-preto hover:border-preto hover:text-cinza',
      )}
    >
      {children}
    </Link>
  )
}
