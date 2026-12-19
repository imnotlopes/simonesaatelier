'use client'

import { createContext, useContext } from 'react'

import { CONFIGURACOES_PADRAO } from './dados/padrao'
import type { Configuracoes } from './tipos'

/**
 * O WhatsApp, o Instagram e a mensagem vêm do painel (Configurações), e
 * vários componentes do navegador precisam deles: o cabeçalho, os botões de
 * WhatsApp, o botão flutuante. O layout do site lê uma vez no servidor e
 * entrega aqui (ver components/ProvedorContato.tsx).
 */
export const ContextoContato = createContext<Configuracoes>(CONFIGURACOES_PADRAO)

export function useConfiguracoes(): Configuracoes {
  return useContext(ContextoContato)
}
