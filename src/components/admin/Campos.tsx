'use client'

import { useTransition, type ReactNode } from 'react'

import type { ResultadoAcao } from '../../lib/admin/revalidar'
import Interruptor from './Interruptor'

/**
 * AS PEÇAS DE FORMULÁRIO DO PAINEL.
 * =================================
 *
 * Os mesmos blocos em todas as telas, para a Simone aprender o painel uma vez
 * só: uma seção com título, um campo com rótulo em cima e dica embaixo, uma
 * chave liga/desliga com a explicação do lado.
 */

export function Secao({ titulo, dica, children }: { titulo: string; dica?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-borda-sutil pt-6 first:border-0 first:pt-0">
      <div>
        <h2 className="font-display text-h5 uppercase tracking-luxo">{titulo}</h2>
        {dica && <p className="mt-1 text-sm text-cinza">{dica}</p>}
      </div>
      {children}
    </section>
  )
}

export function Campo({ rotulo, dica, children }: { rotulo: string; dica?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{rotulo}</span>
      {children}
      {dica && <span className="mt-1.5 block text-xs text-cinza">{dica}</span>}
    </label>
  )
}

export function Chave({
  rotulo,
  explicacao,
  ligado,
  aoMudar,
}: {
  rotulo: string
  explicacao: string
  ligado: boolean
  aoMudar: (v: boolean) => void
}) {
  return (
    <div className="flex items-start gap-3">
      <Interruptor rotulo={rotulo} ligado={ligado} aoMudar={aoMudar} />
      <div>
        <p className="text-sm font-semibold">{rotulo}</p>
        <p className="text-xs text-cinza">{explicacao}</p>
      </div>
    </div>
  )
}

/** Contador de letras ao lado do limite: "12/28". */
export function Contador({ atual, limite }: { atual: number; limite: number }) {
  return (
    <span className={atual > limite ? 'text-erro' : undefined}>
      {atual}/{limite}
    </span>
  )
}

/**
 * A janela de "tem certeza?" das exclusões. Diz o que some e se dá para
 * desfazer; o botão vermelho é o único vermelho do painel.
 */
export function ConfirmarExclusao({
  titulo,
  texto,
  acao,
  aoConcluir,
  aoFechar,
}: {
  titulo: string
  texto: string
  acao: () => Promise<ResultadoAcao>
  aoConcluir: () => void
  aoFechar: () => void
}) {
  const [excluindo, iniciar] = useTransition()

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button type="button" aria-label="Cancelar" onClick={aoFechar} className="absolute inset-0 bg-preto/40" />
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-excluir" className="relative w-full max-w-md bg-branco p-6">
        <h2 id="titulo-excluir" className="font-display text-h4 uppercase tracking-luxo">
          {titulo}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-preto/75">{texto}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={excluindo}
            onClick={() =>
              iniciar(async () => {
                const r = await acao()
                if (r.ok) aoConcluir()
                aoFechar()
              })
            }
            className="btn btn-sm border-erro bg-erro text-branco hover:opacity-90"
          >
            {excluindo ? 'Excluindo' : 'Excluir'}
          </button>
          <button type="button" onClick={aoFechar} className="btn-contorno btn-sm">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}

/** As setas de subir e descer na ordem, com nome para o leitor de tela. */
export function SetasOrdem({
  nome,
  primeiro,
  ultimo,
  aoMover,
  desligado,
}: {
  nome: string
  primeiro: boolean
  ultimo: boolean
  aoMover: (direcao: 'sobe' | 'desce') => void
  desligado?: boolean
}) {
  const classe =
    'flex size-9 items-center justify-center border border-borda text-sm transition-colors hover:border-preto disabled:opacity-30'
  return (
    <div className="flex gap-1">
      <button type="button" disabled={desligado || primeiro} onClick={() => aoMover('sobe')} className={classe}>
        <span aria-hidden>↑</span>
        <span className="sr-only">Subir {nome}</span>
      </button>
      <button type="button" disabled={desligado || ultimo} onClick={() => aoMover('desce')} className={classe}>
        <span aria-hidden>↓</span>
        <span className="sr-only">Descer {nome}</span>
      </button>
    </div>
  )
}
