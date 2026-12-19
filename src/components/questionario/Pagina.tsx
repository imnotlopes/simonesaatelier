import Image from 'next/image'

import { getConfiguracoes } from '../../lib/dados/consultas'
import type { Questionario } from '../../lib/questionario'
import ProvedorContato from '../ProvedorContato'
import Formulario from './Formulario'

/**
 * A página de um questionário, igual nos três (ver src/data/questionarios.ts).
 *
 * Sem o cabeçalho, o rodapé e o WhatsApp flutuante do site: quem chega veio
 * pelo link que a Simone mandou, para responder, e qualquer menu seria uma
 * saída no meio do caminho. No computador, a foto de um vestido do atelier
 * fica parada ao lado.
 */
export default async function Pagina({ questionario }: { questionario: Questionario }) {
  const configuracoes = await getConfiguracoes()
  const { capa } = questionario

  return (
    <ProvedorContato valor={configuracoes}>
      <div data-questionario className="min-h-svh bg-off-white lg:grid lg:grid-cols-[2fr_3fr]">
        <div className="sticky top-0 hidden h-svh lg:block">
          <Image
            src={capa.arquivo}
            alt={capa.descricao}
            fill
            sizes="(min-width: 1024px) 40vw, 1px"
            className="object-cover"
            style={{ objectPosition: capa.foco }}
          />
        </div>
        <div className="flex min-h-svh min-w-0 flex-col">
          <Formulario questionario={questionario} />
        </div>
      </div>
    </ProvedorContato>
  )
}
