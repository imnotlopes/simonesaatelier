import Link from 'next/link'
import type { ReactNode } from 'react'

import Grafico from '../../components/admin/Grafico'
import { DIAS_DO_RESUMO, getResumo } from '../../lib/admin/consultas'
import { exigirSessao } from '../../lib/admin/sessao'

// A página mora no mesmo segmento do layout do painel, e o modelo de título
// ("%s | Painel da Simone") só vale para os segmentos filhos: por isso o
// título inteiro vai aqui.
export const metadata = { title: { absolute: 'Resultados | Painel da Simone' } }

/**
 * RESULTADOS.
 * ===========
 *
 * Os números dos últimos 30 dias, tirados das visitas e dos cliques do site.
 * A tabela das peças mais vistas é a mais útil: peça com muita visita e
 * pouca conversa costuma ter algo que se resolve (foto, descrição).
 */
export default async function Resultados() {
  await exigirSessao()
  const r = await getResumo()

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header>
        <h1 className="painel-titulo">Resultados</h1>
        <p className="mt-2 text-sm text-cinza">Últimos {DIAS_DO_RESUMO} dias.</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cartao rotulo="Peças no site" valor={r.pecasNoAr} />
        <Cartao rotulo="Visitas a peças" valor={r.visitas} detalhe="Páginas de peça abertas" />
        <Cartao rotulo="Conversas no WhatsApp" valor={r.cliquesWhatsapp} detalhe="Cliques no botão do WhatsApp" />
        <Cartao rotulo="Cliques na página de links" valor={r.cliquesLinks} detalhe="O link da bio do Instagram" />
      </section>

      {r.vazio ? (
        <section className="border border-borda-sutil bg-off-white p-8">
          <h2 className="font-display text-h4 uppercase tracking-luxo">Ainda não há movimento para mostrar</h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-cinza">
            Os números aparecem sozinhos conforme as clientes visitam o site e clicam para falar com você no
            WhatsApp. Nada precisa ser configurado.
          </p>
        </section>
      ) : (
        <>
          <section className="border border-borda-sutil p-4 lg:p-6">
            <h2 className="painel-rotulo">Conversas no WhatsApp por dia</h2>
            <div className="mt-4">
              <Grafico dados={r.porDia} />
            </div>
          </section>

          <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
            <section className="min-w-0">
              <h2 className="painel-rotulo">Peças mais vistas</h2>
              {r.ranking.length === 0 ? (
                <p className="mt-2 text-sm text-cinza">Nenhuma peça foi aberta no período.</p>
              ) : (
                <div className="mt-3 overflow-x-auto border border-borda-sutil">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-borda-sutil">
                        {['Peça', 'Visitas', 'Conversas'].map((t) => (
                          <th key={t} scope="col" className="painel-rotulo p-3">
                            {t}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {r.ranking.map((p) => (
                        <tr key={p.id} className="border-b border-borda-sutil last:border-0">
                          <td className="p-3">
                            <Link href={`/peca/${p.slug}`} target="_blank" className="hover:underline">
                              {p.nome}
                            </Link>
                          </td>
                          <td className="p-3 tabular-nums">{p.visitas}</td>
                          <td className="p-3 tabular-nums">{p.cliques}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section>
              <h2 className="painel-rotulo">Botões mais clicados na página de links</h2>
              {r.links.length === 0 ? (
                <p className="mt-2 text-sm text-cinza">Ninguém clicou na página de links no período.</p>
              ) : (
                <ul className="mt-3 divide-y divide-borda-sutil border border-borda-sutil text-sm">
                  {r.links.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-3 p-3">
                      <span className="truncate">{l.titulo}</span>
                      <span className="tabular-nums">{l.cliques}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  )
}

function Cartao({ rotulo, valor, detalhe }: { rotulo: string; valor: ReactNode; detalhe?: string }) {
  return (
    <div className="flex flex-col gap-1.5 border border-borda-sutil p-5">
      <span className="painel-rotulo">{rotulo}</span>
      <span className="font-display text-[2.5rem] font-light leading-none">{valor}</span>
      {detalhe && <span className="text-xs text-cinza">{detalhe}</span>}
    </div>
  )
}
