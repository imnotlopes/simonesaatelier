import Link from 'next/link'

import { questionarioDaPagina } from '../../../data/questionarios'
import { getRespostas } from '../../../lib/admin/consultas'
import { exigirSessao } from '../../../lib/admin/sessao'
import { cn } from '../../../lib/utils'

export const metadata = { title: 'Respostas' }

const QUANDO = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })

/**
 * AS RESPOSTAS DOS QUESTIONÁRIOS.
 * ===============================
 *
 * A mais nova em cima. A que a Simone ainda não abriu fica marcada como nova,
 * aqui e no menu: como o envio não passa mais pelo WhatsApp dela, é o painel
 * que precisa avisar.
 */
export default async function Respostas() {
  await exigirSessao()
  const respostas = await getRespostas()

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header>
        <h1 className="painel-titulo">Respostas</h1>
        <p className="mt-2 max-w-prose text-sm text-cinza">
          O que as clientes responderam nos questionários. Toque no nome para ler tudo e baixar em PDF.
        </p>
      </header>

      {respostas.length === 0 ? (
        <p className="border border-borda-sutil bg-off-white p-8 text-sm leading-relaxed text-cinza">
          Nenhuma resposta ainda. Mande o link de um questionário para a cliente: quando ela enviar, aparece aqui.
        </p>
      ) : (
        <ul className="max-w-3xl border-t border-borda-sutil">
          {respostas.map((r) => (
            <li key={r.id} className="border-b border-borda-sutil">
              <Link href={`/admin/respostas/${r.id}`} className="flex items-center gap-4 py-4 hover:bg-off-white lg:px-3">
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate', !r.lida && 'font-semibold')}>{r.nome}</span>
                  <span className="mt-0.5 block text-xs text-cinza">
                    {questionarioDaPagina(r.questionario)?.titulo ?? r.questionario}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1.5 text-xs tabular-nums text-cinza">
                  {QUANDO.format(new Date(r.created_at))}
                  {!r.lida && <span className="bg-preto px-2 py-0.5 font-semibold text-branco">Nova</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
