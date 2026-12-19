import type { Metadata } from 'next'
import Link from 'next/link'

import BotaoWhatsapp from '../../../../components/BotaoWhatsapp'

export const metadata: Metadata = {
  title: 'Peça não encontrada',
  description: 'Esta peça não está mais disponível no catálogo do atelier Simone Sá.',
  robots: { index: false, follow: true },
}

/**
 * Peça que não existe ou saiu do ar pelo painel. Responde 404 (o Google tira
 * o endereço do índice), mas mantém a casca do site e oferece saída, em vez
 * de redirecionar seco.
 */
export default function PecaNaoEncontrada() {
  return (
    <section className="secao bg-off-white">
      <div className="container-luxo flex flex-col items-center py-16 text-center">
        <span className="eyebrow">Peça não encontrada</span>

        <h1 className="mt-4 uppercase tracking-luxo">Esta peça saiu do catálogo</h1>
        <span className="filete mt-6" />

        <p className="mt-6 max-w-md text-preto/70">
          O endereço pode ter mudado ou a peça já não está disponível. Veja o catálogo completo ou fale com o atelier
          sobre uma criação sob medida.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link href="/catalogo" className="btn-primario">
            Ver o catálogo
          </Link>
          <BotaoWhatsapp
            variante="contorno"
            mensagem="Olá! Estava vendo uma peça no site e gostaria de mais informações."
          >
            Falar com o atelier
          </BotaoWhatsapp>
        </div>
      </div>
    </section>
  )
}
