import type { MetadataRoute } from 'next'

import { SITE_URL } from '../lib/brand'
import { categoriasComPecas } from '../lib/dados/catalogo'
import { getCategorias, getPecas } from '../lib/dados/consultas'
import { caminhoPeca } from '../lib/mensagens'

/**
 * Sai das mesmas leituras que montam o site: peça nova cadastrada no painel
 * entra no sitemap sozinha.
 *
 * Sem `lastModified`, `changeFrequency` e `priority` de propósito. O Google
 * ignora os dois últimos faz anos, e preencher a data com a do build faria
 * todas as páginas parecerem alteradas a cada deploy, o que ensina o robô a
 * desconfiar do campo. Melhor não afirmar nada.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pecas, categorias] = await Promise.all([getPecas(), getCategorias()])

  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/catalogo` },
    // Cada categoria é página de entrada própria, com título, descrição e
    // canônica próprios. Sem elas aqui, o Google só chegaria por link interno.
    ...categoriasComPecas(categorias, pecas).map((c) => ({ url: `${SITE_URL}/catalogo?categoria=${c.slug}` })),
    { url: `${SITE_URL}/sobre` },
    ...pecas.map((peca) => ({ url: `${SITE_URL}${caminhoPeca(peca)}` })),
  ]
}
