'use client'

import { useEffect } from 'react'

import { registrarEvento } from '../app/acoes/eventos'

/**
 * Conta uma visita à página da peça, para o "Resultados" do painel.
 *
 * Roda no navegador, depois que a página abriu: a página continua estática
 * (e rápida), e robô que não executa JavaScript não infla a contagem.
 *
 * Uma vez por peça em cada sessão do navegador: voltar para a mesma peça
 * três vezes na mesma visita é uma pessoa olhando uma peça, não três.
 */
export default function RegistrarVisita({ pecaId }: { pecaId: string }) {
  useEffect(() => {
    const chave = `visita:${pecaId}`
    try {
      if (sessionStorage.getItem(chave)) return
      sessionStorage.setItem(chave, '1')
    } catch {
      // Navegação privada sem sessionStorage: conta mesmo assim.
    }
    // Sem internet, a visita só deixa de ser contada: nada quebra na página.
    registrarEvento('visita_peca', { pecaId }).catch(() => {})
  }, [pecaId])

  return null
}
