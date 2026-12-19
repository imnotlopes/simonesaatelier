import type { ReactNode } from 'react'

import EstruturaSite from '../../components/EstruturaSite'
import { googleNegocio } from '../../data/google'
import { SITE_URL, linkInstagram } from '../../lib/brand'
import { getConfiguracoes } from '../../lib/dados/consultas'
import { jsonLd } from '../../lib/utils'

/**
 * Dados do atelier em JSON-LD, em todas as páginas do site.
 *
 * É informação do negócio, igual em toda página, e vai no HTML que o
 * servidor entrega: não depende de o robô executar JavaScript. Os valores
 * saem de google.ts e das Configurações do painel, então continua havendo
 * uma fonte de verdade só.
 */
async function dadosDoAtelier() {
  const { contato } = await getConfiguracoes()

  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    '@id': `${SITE_URL}/#atelier`,
    name: googleNegocio.nome,
    description:
      'Atelier de alta-costura sob medida em Timóteo, MG: vestidos de noiva, festa, debutante e infantil, além de peças casuais.',
    url: SITE_URL,
    image: `${SITE_URL}/og-image.jpg`,
    telephone: `+${contato.whatsapp}`,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: googleNegocio.endereco,
      addressLocality: googleNegocio.cidade,
      addressRegion: googleNegocio.estado,
      postalCode: googleNegocio.cep,
      addressCountry: 'BR',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '17:00',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: googleNegocio.nota,
      reviewCount: googleNegocio.totalAvaliacoes,
    },
    sameAs: [linkInstagram(contato.instagram), googleNegocio.url],
  }
}

/** Todas as páginas do site público. Ver EstruturaSite. */
export default async function LayoutSite({ children }: { children: ReactNode }) {
  const atelier = await dadosDoAtelier()

  return (
    <>
      <script
        type="application/ld+json"
        // Montado aqui a partir dos dados do site; jsonLd escapa o `<`.
        dangerouslySetInnerHTML={{ __html: jsonLd(atelier) }}
      />
      <EstruturaSite>{children}</EstruturaSite>
    </>
  )
}
