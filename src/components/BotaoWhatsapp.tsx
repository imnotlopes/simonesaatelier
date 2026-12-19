import type { ReactNode } from 'react'

import { cn } from '../lib/utils'
import LinkWhatsapp from './LinkWhatsapp'
import { IconeWhatsapp } from './icones'

interface BotaoWhatsappProps {
  /** Texto já pré-preenchido na conversa. Personalize por peça/contexto. */
  mensagem: string
  /** A peça de onde a conversa saiu, para o Resultados do painel. */
  pecaId?: string
  children?: ReactNode
  /**
   * Sem cor de acento, o peso do botão vem do preenchimento:
   * `principal` (preto cheio) para fundo claro, `claro` (branco cheio) para
   * fundo escuro, e os contornos para uso secundário em cada fundo.
   */
  variante?: 'principal' | 'claro' | 'contorno' | 'contorno-claro'
  tamanho?: 'padrao' | 'sm'
  className?: string
}

/**
 * Único caminho de contato do site. Abre o WhatsApp em nova aba com a
 * mensagem já escrita: a cliente só precisa apertar enviar.
 */
export default function BotaoWhatsapp({
  mensagem,
  pecaId,
  children = 'Falar no WhatsApp',
  variante = 'principal',
  tamanho = 'padrao',
  className,
}: BotaoWhatsappProps) {
  return (
    <LinkWhatsapp
      mensagem={mensagem}
      pecaId={pecaId}
      className={cn(
        variante === 'principal' && 'btn-primario',
        variante === 'claro' && 'btn-secundario',
        variante === 'contorno' && 'btn-contorno',
        variante === 'contorno-claro' && 'btn-contorno-claro',
        tamanho === 'sm' && 'btn-sm',
        className,
      )}
    >
      <IconeWhatsapp className="size-[1.15em] shrink-0" strokeWidth={1.75} />
      {children}
    </LinkWhatsapp>
  )
}
