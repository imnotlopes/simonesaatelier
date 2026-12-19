import type { ReactNode } from 'react'

import { getConfiguracoes } from '../lib/dados/consultas'
import DiagnosticoOverflow from './DiagnosticoOverflow'
import FaixaAviso from './FaixaAviso'
import Faq from './Faq'
import FloatWhatsapp from './FloatWhatsapp'
import Footer from './Footer'
import Header from './Header'
import ProvedorContato from './ProvedorContato'
import SecaoAvaliacoes, { SecaoMapa } from './SecaoGoogle'

/**
 * O QUE TODA PÁGINA DO SITE TEM.
 * ==============================
 *
 * Faixa de aviso (quando ligada no painel), cabeçalho, conteúdo, o fecho
 * com avaliações, dúvidas e mapa, o rodapé e o WhatsApp flutuante.
 *
 * As Configurações (WhatsApp, Instagram, mensagem, aviso) são lidas uma vez
 * aqui, no servidor, e descem para quem precisa.
 *
 * É componente, e não só o layout de src/app/(site)/, porque a página de
 * "não encontrada" da raiz também precisa dele: endereço que não existe não
 * passa pelo layout do grupo. O painel e a página de links não usam: cada
 * um tem a sua casca.
 */
export default async function EstruturaSite({ children }: { children: ReactNode }) {
  const configuracoes = await getConfiguracoes()

  return (
    <ProvedorContato valor={configuracoes}>
      <div className="flex min-h-svh flex-col bg-off-white">
        <FaixaAviso aviso={configuracoes.aviso} />
        <Header />

        <main className="flex-1">
          {children}

          {/* Fecham toda página do site, nesta ordem: prova social, dúvidas e,
              por último, onde encontrar o atelier. */}
          <SecaoAvaliacoes />
          <Faq />
          <SecaoMapa contato={configuracoes.contato} />
        </main>

        <Footer contato={configuracoes.contato} />
        <FloatWhatsapp />
        <DiagnosticoOverflow />
      </div>
    </ProvedorContato>
  )
}
