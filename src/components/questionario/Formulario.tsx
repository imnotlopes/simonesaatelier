'use client'

import { ArrowLeft, Download } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react'

import { enviarRespostas } from '../../app/acoes/respostas'
import { brand } from '../../lib/brand'
import {
  camposVisiveis,
  escrito,
  linhasDaPergunta,
  montarMensagem,
  paginaDoQuestionario,
  respondida,
  type Questionario,
  type Respostas,
} from '../../lib/questionario'
import { cn } from '../../lib/utils'
import BotaoWhatsapp from '../BotaoWhatsapp'
import Perguntas, { Foto } from './Perguntas'

/**
 * O QUESTIONÁRIO, UMA PERGUNTA POR TELA.
 * ======================================
 *
 * A cliente responde no celular, muitas vezes com uma mão só: uma pergunta
 * por vez, com o botão de continuar sempre no mesmo lugar, cansa menos que
 * uma página comprida. Os passos são a abertura (0), as perguntas (1 a N), o
 * resumo (N + 1), de onde as respostas vão para o painel da Simone, e o
 * obrigada (N + 2), com o PDF para a cliente guardar.
 *
 * Antes de enviar, o rascunho fica só na aba aberta do celular
 * (`sessionStorage`), para a cliente não perder tudo se a página recarregar,
 * e some quando ela fecha a aba. Se o envio falhar, o WhatsApp é o plano B:
 * resposta de cliente não pode se perder.
 *
 * O botão de voltar do celular volta uma pergunta: cada passo entra no
 * histórico do navegador. Sem isso, ele sairia do questionário.
 */
export default function Formulario({ questionario }: { questionario: Questionario }) {
  const { perguntas, titulo, caminho } = questionario
  const pagina = paginaDoQuestionario(questionario)
  const resumo = perguntas.length + 1
  const obrigada = resumo + 1

  const [passo, setPasso] = useState(0)
  const [respostas, setRespostas] = useState<Respostas>({})
  const [corrigindo, setCorrigindo] = useState(false)
  const [faltando, setFaltando] = useState<string | null>(null)
  const [envio, setEnvio] = useState<Envio | null>(null)
  const [falhou, setFalhou] = useState(false)
  const [enviando, iniciarEnvio] = useTransition()
  const restaurado = useRef(false)
  const passoNaTela = useRef(0)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  // Sem envio confirmado não há obrigada, mesmo que o histórico aponte para lá.
  const tela = passo === obrigada && !envio?.chegou ? resumo : passo

  // Recupera o rascunho desta aba, e acompanha o voltar do navegador.
  useEffect(() => {
    const salvo = lerRascunho(caminho)
    if (salvo) {
      const onde = Math.min(Math.max(0, salvo.passo), obrigada)
      setRespostas(salvo.respostas)
      setEnvio(salvo.envio ?? null)
      setPasso(onde)
      window.history.replaceState({ ...window.history.state, passo: onde }, '')
    }
    restaurado.current = true

    const voltou = (e: PopStateEvent) => {
      const onde = Number((e.state as { passo?: number } | null)?.passo ?? 0)
      setCorrigindo(false)
      setFaltando(null)
      setPasso(Math.min(Math.max(0, onde), obrigada))
    }
    window.addEventListener('popstate', voltou)
    return () => window.removeEventListener('popstate', voltou)
  }, [caminho, obrigada])

  useEffect(() => {
    if (restaurado.current) gravarRascunho(caminho, { passo, respostas, envio })
  }, [caminho, passo, respostas, envio])

  // Trocou de passo: a tela começa do alto e o leitor de tela lê o título.
  useEffect(() => {
    if (passoNaTela.current === tela) return
    passoNaTela.current = tela
    window.scrollTo({ top: 0, behavior: 'instant' })
    tituloRef.current?.focus({ preventScroll: true })
  }, [tela])

  const irPara = (destino: number) => {
    setFaltando(null)
    window.history.pushState({ passo: destino, veioDe: passo }, '')
    setPasso(destino)
  }

  const voltar = () => {
    const anterior = corrigindo ? resumo : passo - 1
    setCorrigindo(false)
    // Se a tela anterior é mesmo a de antes no histórico, volta por ele.
    if ((window.history.state as { veioDe?: number } | null)?.veioDe === anterior) window.history.back()
    else irPara(anterior)
  }

  const continuar = (e: FormEvent) => {
    e.preventDefault()
    const vazio = camposVisiveis(perguntas[passo - 1], respostas).find((c) => c.falta && !escrito(respostas, c.id))
    if (vazio) {
      setFaltando(vazio.id)
      document.getElementById(`campo-${vazio.id}`)?.focus()
      return
    }
    irPara(corrigindo ? resumo : passo + 1)
    setCorrigindo(false)
  }

  const mudar = (id: string, valores: string[]) => {
    if (faltando === id) setFaltando(null)
    // Mudou a resposta, é outro envio: a Simone recebe a versão nova também.
    setEnvio(null)
    setFalhou(false)
    setRespostas((atuais) => ({ ...atuais, [id]: valores }))
  }

  const enviar = () =>
    iniciarEnvio(async () => {
      setFalhou(false)
      // O mesmo identificador em toda tentativa: tocar de novo não repete.
      const id = envio?.id ?? sortearId()
      setEnvio({ id, chegou: false })
      const chegou = await enviarRespostas(pagina, id, respostas).catch(() => false)
      setEnvio({ id, chegou })
      if (chegou) irPara(obrigada)
      else setFalhou(true)
    })

  /* ------------------------------------------------------------ abertura */

  if (tela === 0) {
    return (
      <main className="flex flex-1 flex-col lg:justify-center">
        {/* A foto fica com a altura que sobra do texto e do botão. No
            computador ela já está ao lado (ver Pagina.tsx). */}
        <div className="relative h-[clamp(9rem,calc(100svh-34rem),22rem)] overflow-hidden lg:hidden">
          <Image
            src={questionario.capa.arquivo}
            alt={questionario.capa.descricao}
            fill
            priority
            sizes="100vw"
            // Um fio maior que a moldura: há foto do catálogo com borda branca.
            className="scale-[1.03] object-cover"
            style={{ objectPosition: questionario.capa.foco }}
          />
        </div>
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-5 px-5 pt-8 text-center sm:px-6 lg:flex-none lg:py-9">
          <Image
            src="/logo-completo.webp"
            alt={`${brand.nome} ${brand.subtitulo}`}
            width={720}
            height={636}
            className="h-auto w-24 lg:w-32"
          />
          <h1 ref={tituloRef} tabIndex={-1} className="text-h2 uppercase tracking-luxo outline-none">
            {titulo}
          </h1>
          <span className="filete" />
          <p className="leading-relaxed text-preto/80">{questionario.abertura}</p>
          <p className="text-sm text-cinza">São {perguntas.length} perguntas. Você pode pular as que não souber.</p>
          {/* Preso embaixo, no lugar do "Continuar" das perguntas. */}
          <div className="sticky bottom-0 mt-auto w-full bg-off-white pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-0">
            <button type="button" onClick={() => irPara(1)} className="btn-primario w-full lg:w-auto lg:px-20">
              Começar
            </button>
          </div>
        </div>
      </main>
    )
  }

  /* -------------------------------------------------------------- resumo */

  if (tela === resumo) {
    return (
      <>
        <Topo titulo={titulo} passo={perguntas.length} total={perguntas.length} rotulo="Resumo" />
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-10 pt-8 sm:px-8">
          <h1 ref={tituloRef} tabIndex={-1} className="text-h3 font-normal tracking-wide outline-none">
            Confira suas respostas
          </h1>
          <p className="mt-2 leading-relaxed text-preto/75">
            Está tudo certo? Toque em enviar e elas chegam direto para mim.
          </p>

          <dl className="mt-7 border-t border-borda">
            {perguntas.map((p, i) => (
              <div key={p.id} className="flex items-start justify-between gap-4 border-b border-borda py-4">
                <div className="flex min-w-0 flex-col gap-2.5">
                  {linhasDaPergunta(p, respostas).map((l) => (
                    <div key={l.rotulo} className="min-w-0">
                      <dt className="text-sm text-cinza">{l.rotulo}</dt>
                      {/* Link colado fica como veio, sem virar "Https". */}
                      <dd className={cn('break-words leading-snug', !l.valor.startsWith('http') && 'first-letter:uppercase')}>
                        {l.valor}
                      </dd>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCorrigindo(true)
                    irPara(i + 1)
                  }}
                  aria-label={`Alterar: ${p.titulo}`}
                  className="-my-2 shrink-0 py-2 text-sm underline underline-offset-4 hover:text-cinza"
                >
                  Alterar
                </button>
              </div>
            ))}
          </dl>

          <p className="mt-6 text-sm leading-relaxed text-cinza">
            Suas respostas ficam guardadas só com o atelier, para desenvolver o seu vestido.
          </p>
        </main>

        <Rodape>
          <div className="flex flex-1 flex-col gap-2.5">
            <p aria-live="polite" className="text-center text-sm leading-snug empty:hidden">
              {falhou && 'Suas respostas não chegaram. Confira a internet e tente de novo, ou mande pelo WhatsApp.'}
            </p>
            <button type="button" onClick={enviar} disabled={enviando} className="btn-primario w-full">
              {enviando ? 'Enviando' : falhou ? 'Tentar de novo' : 'Enviar respostas'}
            </button>
            {falhou && (
              <BotaoWhatsapp mensagem={montarMensagem(questionario, respostas)} variante="contorno" className="w-full">
                Mandar pelo WhatsApp
              </BotaoWhatsapp>
            )}
          </div>
        </Rodape>
      </>
    )
  }

  /* ------------------------------------------------------------ obrigada */

  if (tela === obrigada) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 px-5 py-12 text-center sm:px-6">
        <Image
          src="/logo-completo.webp"
          alt={`${brand.nome} ${brand.subtitulo}`}
          width={720}
          height={636}
          className="h-auto w-24 lg:w-32"
        />
        <h1 ref={tituloRef} tabIndex={-1} className="text-h3 uppercase tracking-luxo outline-none">
          Respostas enviadas
        </h1>
        <span className="filete" />
        <p className="font-display text-h4 italic leading-relaxed tracking-normal">{questionario.despedida}</p>
        <p className="leading-relaxed text-preto/75">
          Já estou com as suas respostas. Se quiser, guarde uma cópia com você.
        </p>
        {/* Formulário de verdade, e não um arquivo montado no navegador: é o
            jeito de baixar que funciona em mais celulares. */}
        <form method="post" action="/questionario/pdf" className="w-full sm:w-auto">
          <input type="hidden" name="pagina" value={pagina} />
          <input type="hidden" name="respostas" value={JSON.stringify(respostas)} />
          <button type="submit" className="btn-contorno w-full sm:w-auto">
            <Download size={18} strokeWidth={1.5} aria-hidden />
            Baixar em PDF
          </button>
        </form>
      </main>
    )
  }

  /* ------------------------------------------------------------ pergunta */

  const pergunta = perguntas[passo - 1]
  const tituloId = `titulo-${pergunta.id}`
  const obrigatoria = pergunta.campos?.some((c) => c.falta) ?? false
  const temSugestao = pergunta.opcoes?.some((o) => o.texto.includes('sugestão')) ?? false
  const proximasFotos = perguntas[passo]?.opcoes?.flatMap((o) => o.foto ?? []) ?? []
  const rotulo = corrigindo ? 'Voltar ao resumo' : respondida(pergunta, respostas) || obrigatoria ? 'Continuar' : 'Pular'

  return (
    <>
      <Topo titulo={titulo} passo={passo} total={perguntas.length} rotulo={`${passo} de ${perguntas.length}`} />
      <form noValidate onSubmit={continuar} className="flex flex-1 flex-col">
        <main key={pergunta.id} className="surge mx-auto w-full max-w-2xl flex-1 px-5 pb-10 pt-8 sm:px-8">
          <h1 ref={tituloRef} id={tituloId} tabIndex={-1} className="text-h3 font-normal tracking-wide outline-none">
            {pergunta.titulo}
          </h1>
          {pergunta.dica && <p className="mt-2 leading-relaxed text-preto/75">{pergunta.dica}</p>}
          <div className="mt-6">
            <Perguntas
              pergunta={pergunta}
              respostas={respostas}
              vestido={questionario.vestido}
              tituloId={tituloId}
              faltando={faltando}
              aoMudar={mudar}
            />
          </div>
          {pergunta.sugestao && !temSugestao && !respondida(pergunta, respostas) && (
            <p className="mt-5 text-sm text-cinza">Na dúvida, pode pular: eu te dou uma sugestão.</p>
          )}
        </main>

        {/* As fotos da pergunta seguinte já vêm baixando, para abrir sem quadro vazio. */}
        <div hidden>
          {proximasFotos.map((foto) => (
            <Foto key={foto} nome={foto} />
          ))}
        </div>

        <Rodape>
          <button type="button" onClick={voltar} className="btn-contorno px-5" aria-label="Voltar">
            <ArrowLeft size={18} strokeWidth={1.5} aria-hidden />
          </button>
          <button type="submit" className={rotulo === 'Pular' ? 'btn-contorno flex-1' : 'btn-primario flex-1'}>
            {rotulo}
          </button>
        </Rodape>
      </form>
    </>
  )
}

/** O nome do questionário e o andamento, sempre à vista. */
function Topo({ titulo, passo, total, rotulo }: { titulo: string; passo: number; total: number; rotulo: string }) {
  return (
    <header className="sticky top-0 z-10 bg-off-white">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <span className="truncate font-display text-[1.0625rem]">{titulo}</span>
        <span className="shrink-0 text-sm tabular-nums text-cinza">{rotulo}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Andamento do questionário"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={passo}
        className="h-0.5 bg-borda"
      >
        <div
          className="h-full origin-left bg-preto transition-transform duration-500 ease-suave"
          style={{ transform: `scaleX(${passo / total})` }}
        />
      </div>
    </header>
  )
}

/** A barra dos botões, presa embaixo, onde o polegar alcança. */
function Rodape({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 border-t border-borda-sutil bg-off-white">
      <div className="mx-auto flex w-full max-w-2xl gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
        {children}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- rascunho */

interface Envio {
  id: string
  /** O servidor confirmou que guardou. */
  chegou: boolean
}

interface Rascunho {
  passo: number
  respostas: Respostas
  envio?: Envio | null
}

/**
 * Um identificador no formato do banco. O `crypto.randomUUID` pronto só existe
 * em página https, e este funciona também no teste pela rede de casa.
 */
function sortearId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

function lerRascunho(caminho: string): Rascunho | null {
  try {
    const salvo = JSON.parse(window.sessionStorage.getItem(caminho) ?? 'null') as Partial<Rascunho> | null
    return salvo && typeof salvo.passo === 'number' && salvo.respostas ? (salvo as Rascunho) : null
  } catch {
    return null
  }
}

/** Navegador que não deixa guardar (aba anônima antiga) segue sem rascunho. */
function gravarRascunho(caminho: string, rascunho: Rascunho) {
  try {
    window.sessionStorage.setItem(caminho, JSON.stringify(rascunho))
  } catch {
    /* Sem rascunho, o questionário funciona igual. */
  }
}
