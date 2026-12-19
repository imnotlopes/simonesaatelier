'use client'

import type { ReactNode } from 'react'

import { registrarEvento } from '../app/acoes/eventos'
import { linkWhatsApp } from '../lib/brand'
import { useConfiguracoes } from '../lib/contato'

interface LinkWhatsappProps {
  /** Texto já pré-preenchido na conversa. */
  mensagem: string
  /** A peça de onde a conversa saiu, para o Resultados do painel. */
  pecaId?: string
  className?: string
  'aria-label'?: string
  children: ReactNode
}

/**
 * Todo link de WhatsApp do site passa por aqui.
 *
 * O número é o das Configurações do painel, e cada clique é contado em
 * "Resultados". A contagem vai sem esperar resposta: a conversa abre na hora
 * e, se o registro falhar, a cliente nem fica sabendo.
 */
export default function LinkWhatsapp({ mensagem, pecaId, className, children, ...resto }: LinkWhatsappProps) {
  const { contato } = useConfiguracoes()

  return (
    <a
      href={linkWhatsApp(contato.whatsapp, mensagem)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        void registrarEvento('clique_whatsapp', { pecaId }).catch(() => {})
      }}
      className={className}
      aria-label={resto['aria-label']}
    >
      {children}
    </a>
  )
}
