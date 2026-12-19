import type { Metadata } from 'next'

import EstruturaSite from '../components/EstruturaSite'
import NaoEncontrada from '../components/NaoEncontrada'

export const metadata: Metadata = {
  title: 'Página não encontrada',
  description: 'O endereço acessado não existe no site do atelier Simone Sá.',
  robots: { index: false, follow: true },
}

/**
 * Endereço que não existe. O Next responde com status 404, e a página
 * oferece a saída pelo catálogo.
 */
export default function NaoEncontradaRaiz() {
  return (
    <EstruturaSite>
      <NaoEncontrada />
    </EstruturaSite>
  )
}
