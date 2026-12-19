import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import BotaoWhatsapp from '../../../../components/BotaoWhatsapp'
import CardPeca from '../../../../components/CardPeca'
import GaleriaPeca from '../../../../components/GaleriaPeca'
import RegistrarVisita from '../../../../components/RegistrarVisita'
import SecaoTitulo from '../../../../components/SecaoTitulo'
import { SITE_URL } from '../../../../lib/brand'
import { relacionadas, rotuloDaCategoria } from '../../../../lib/dados/catalogo'
import { getCategorias, getConfiguracoes, getPecaPorSlug, getPecas } from '../../../../lib/dados/consultas'
import { caminhoPeca, mensagemPeca } from '../../../../lib/mensagens'
import type { Peca } from '../../../../lib/tipos'
import { jsonLd } from '../../../../lib/utils'

type Parametros = { params: Promise<{ slug: string }> }

/**
 * Uma página por peça publicada, gerada no build. Peça cadastrada depois pelo
 * painel também abre (`dynamicParams`), e fica guardada a partir da primeira
 * visita; o painel limpa o cache ao salvar.
 */
export async function generateStaticParams() {
  return (await getPecas()).map((p) => ({ slug: p.slug }))
}

export const dynamicParams = true

async function encontrar(slug: string): Promise<Peca> {
  const peca = await getPecaPorSlug(slug)
  if (!peca) notFound()
  return peca
}

export async function generateMetadata({ params }: Parametros): Promise<Metadata> {
  const [peca, categorias] = await Promise.all([encontrar((await params).slug), getCategorias()])
  const rotulo = rotuloDaCategoria(categorias, peca.categoria)
  const titulo = `${peca.nome} | ${rotulo}`
  // A descrição da peça é só o estilo, curto demais para meta tag. Aqui ela
  // entra numa frase que dá contexto ao buscador.
  // Sem estilo escrito no painel, a frase começa direto no contexto.
  const descricao = `${peca.descricao ? `${peca.descricao}. ` : ''}Peça de ${rotulo.toLowerCase()} desenvolvida sob medida no atelier Simone Sá, em Timóteo, MG, com modelagem própria e provas no atelier.`
  const capa = peca.imagens[0]

  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: caminhoPeca(peca) },
    openGraph: {
      title: titulo,
      description: descricao,
      url: caminhoPeca(peca),
      // A capa da peça no cartão do link do WhatsApp: é ela que faz o link de
      // uma peça chegar com a foto certa, e não com a do site.
      ...(capa ? { images: [{ url: capa, alt: peca.nome }] } : {}),
    },
  }
}

/**
 * Trilha em JSON-LD: início, categoria, peça.
 *
 * É o que permite o Google trocar a URL crua por "Simone Sá Atelier › Noiva ›
 * Kelly" no resultado de busca. O degrau do meio aponta para o catálogo já
 * filtrado, que é o mesmo endereço declarado como canônico daquela categoria.
 */
function trilhaDaPeca(peca: Peca, rotulo: string) {
  const degraus = [
    { nome: 'Início', caminho: '/' },
    { nome: rotulo, caminho: `/catalogo?categoria=${peca.categoria}` },
    { nome: peca.nome, caminho: caminhoPeca(peca) },
  ]

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: degraus.map((degrau, indice) => ({
      '@type': 'ListItem',
      position: indice + 1,
      name: degrau.nome,
      item: `${SITE_URL}${degrau.caminho}`,
    })),
  }
}

export default async function PaginaPeca({ params }: Parametros) {
  const { slug } = await params
  const [peca, pecas, categorias, configuracoes] = await Promise.all([
    encontrar(slug),
    getPecas(),
    getCategorias(),
    getConfiguracoes(),
  ])

  const rotulo = rotuloDaCategoria(categorias, peca.categoria)
  const outras = relacionadas(pecas, peca)
  const ficha = [
    { rotulo: 'Tamanho', valor: peca.tamanho },
    { rotulo: 'Cor', valor: peca.cor },
  ].filter((item): item is { rotulo: string; valor: string } => Boolean(item.valor))

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(trilhaDaPeca(peca, rotulo)) }} />
      <RegistrarVisita pecaId={peca.id} />

      <section className="secao bg-off-white">
        <div className="container-luxo">
          <Link href="/catalogo" className="link-menu inline-flex items-center gap-2">
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            Voltar ao catálogo
          </Link>

          <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
            {/* key: reinicia a miniatura ativa ao trocar de peça */}
            <GaleriaPeca key={peca.slug} imagens={peca.imagens} nome={peca.nome} />

            <div className="lg:pt-4">
              <Link
                href={`/catalogo?categoria=${peca.categoria}`}
                className="eyebrow transition-colors duration-300 ease-suave hover:text-preto"
              >
                {rotulo}
              </Link>

              <h1 className="mt-4 uppercase tracking-luxo">{peca.nome}</h1>
              <span className="filete mt-6" />

              {/* A descrição é o estilo, em uma linha. Ganha peso de destaque
                  porque é a principal informação sobre a peça. */}
              {peca.descricao && (
                <p className="mt-8 font-display text-h4 font-light text-preto/75">{peca.descricao}</p>
              )}

              {/* Tamanho e cor só aparecem quando a Simone preenche no painel. */}
              {ficha.length > 0 && (
                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                  {ficha.map((item) => (
                    <div key={item.rotulo}>
                      <dt className="eyebrow">{item.rotulo}</dt>
                      <dd className="mt-1 text-preto/80">{item.valor}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-10 border-l-2 border-preto bg-branco p-7">
                <p className="font-display text-h5 uppercase tracking-luxo text-preto">Peça sob medida</p>
                <p className="mt-3 text-sm leading-relaxed text-preto/70">
                  Modelagem desenvolvida a partir das suas medidas, com provas no atelier. O valor depende do tecido e
                  do acabamento escolhidos.
                </p>
              </div>

              <BotaoWhatsapp
                className="mt-8 w-full sm:w-auto"
                pecaId={peca.id}
                mensagem={mensagemPeca(configuracoes.mensagemPeca, peca, rotulo)}
              >
                Solicitar orçamento
              </BotaoWhatsapp>
            </div>
          </div>
        </div>
      </section>

      {outras.length > 0 && (
        <section className="secao bg-branco">
          <div className="container-luxo">
            <SecaoTitulo eyebrow="Na mesma categoria" titulo="Você também pode gostar" />

            <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {outras.map((outra) => (
                <li key={outra.slug}>
                  <CardPeca peca={outra} rotuloCategoria={rotulo} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
