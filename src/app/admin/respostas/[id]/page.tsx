import { ArrowLeft, Download } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import AcoesDaResposta from '../../../../components/admin/AcoesDaResposta'
import { IconeWhatsapp } from '../../../../components/icones'
import { questionarioDaPagina } from '../../../../data/questionarios'
import { getResposta } from '../../../../lib/admin/consultas'
import { exigirSessao } from '../../../../lib/admin/sessao'
import { linkWhatsApp } from '../../../../lib/brand'
import type { Linha } from '../../../../lib/questionario'

export const metadata = { title: 'Resposta' }

const QUANDO = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })

/** Do jeito que a cliente escreveu para o formato do WhatsApp. Número incompleto fica sem o botão. */
function numeroDoWhatsapp(telefone: string | null): string | null {
  const digitos = (telefone ?? '').replace(/\D/g, '').replace(/^0+/, '')
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`
  return /^55\d{10,11}$/.test(digitos) ? digitos : null
}

export default async function PaginaResposta({ params }: { params: Promise<{ id: string }> }) {
  await exigirSessao()
  const resposta = await getResposta((await params).id)
  if (!resposta) notFound()

  const titulo = questionarioDaPagina(resposta.questionario)?.titulo ?? resposta.questionario
  const numero = numeroDoWhatsapp(resposta.telefone)

  return (
    <main className="flex max-w-3xl flex-col gap-8 p-6 lg:p-10">
      <header>
        <Link href="/admin/respostas" className="inline-flex items-center gap-2 py-1 text-sm text-cinza hover:text-preto">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
          Todas as respostas
        </Link>
        <h1 className="painel-titulo mt-4 break-words">{resposta.nome}</h1>
        <p className="mt-2 text-sm text-cinza">
          {titulo}, {QUANDO.format(new Date(resposta.created_at))}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`/admin/respostas/${resposta.id}/pdf`} download className="btn-primario btn-sm">
            <Download size={16} strokeWidth={1.5} aria-hidden />
            Baixar em PDF
          </a>
          {numero && (
            <a
              href={linkWhatsApp(numero, `Oi, ${resposta.nome.split(' ')[0]}! Recebi as suas respostas.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-contorno btn-sm"
            >
              <IconeWhatsapp className="size-4 shrink-0" strokeWidth={1.75} />
              Falar com ela
            </a>
          )}
        </div>
      </header>

      <Bloco titulo="A cliente" linhas={resposta.conteudo.cliente} />
      <Bloco titulo="O vestido" linhas={resposta.conteudo.vestido} />

      <AcoesDaResposta id={resposta.id} nome={resposta.nome} lida={resposta.lida} />
    </main>
  )
}

function Bloco({ titulo, linhas }: { titulo: string; linhas: Linha[] }) {
  if (linhas.length === 0) return null
  return (
    <section>
      <h2 className="painel-rotulo">{titulo}</h2>
      <dl className="mt-3 border-t border-borda-sutil">
        {linhas.map((l, i) => (
          <div key={i} className="grid gap-1 border-b border-borda-sutil py-3 sm:grid-cols-[14rem_1fr] sm:gap-6">
            <dt className="text-sm text-cinza">{l.rotulo}</dt>
            <dd className="min-w-0 break-words leading-snug">
              {/^https?:\/\/\S+$/i.test(l.valor) ? (
                <a href={l.valor} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {l.valor}
                </a>
              ) : (
                <span className="inline-block first-letter:uppercase">{l.valor}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
