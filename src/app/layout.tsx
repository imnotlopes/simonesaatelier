import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Instrument_Sans } from 'next/font/google'
import type { ReactNode } from 'react'

import { SITE_URL, TITULO_BASE } from '../lib/brand'
import './globals.css'

/**
 * As duas famílias, servidas do próprio site pelo `next/font`: sem ida ao
 * Google na hora de abrir a página, e sem o texto piscar trocando de fonte.
 * São os mesmos pesos que o site usava pelo link do Google Fonts.
 */
const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--fonte-display',
  display: 'swap',
})

const corpo = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--fonte-corpo',
  display: 'swap',
})

const DESCRICAO =
  'Atelier de alta-costura sob medida em Timóteo, MG: vestidos de noiva, festa, debutante e infantil, além de peças casuais. Modelagem própria e acabamento à mão.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITULO_BASE, template: `%s | ${TITULO_BASE}` },
  description: DESCRICAO,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Simone Sá Atelier',
    title: TITULO_BASE,
    description: 'Vestidos de noiva, festa e sob medida com modelagem própria e acabamento à mão.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Atelier Simone Sá, alta-costura sob medida' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
}

export const viewport: Viewport = {
  themeColor: '#1C1C1C',
}

export default function LayoutRaiz({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${corpo.variable}`}>
      <body>{children}</body>
    </html>
  )
}
