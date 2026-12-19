'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { excluirResposta, marcarRespostaLida } from '../../app/admin/acoes/respostas'
import { useAvisos } from '../../lib/admin/avisos'
import { ConfirmarExclusao } from './Campos'

/** Abrir a resposta já a tira das novas. Excluir pede confirmação. */
export default function AcoesDaResposta({ id, nome, lida }: { id: string; nome: string; lida: boolean }) {
  const avisar = useAvisos()
  const router = useRouter()
  const [excluindo, setExcluindo] = useState(false)

  useEffect(() => {
    if (!lida) void marcarRespostaLida(id).catch(() => {})
  }, [id, lida])

  return (
    <>
      <button
        type="button"
        onClick={() => setExcluindo(true)}
        className="self-start py-2 text-sm text-cinza underline underline-offset-4 hover:text-erro"
      >
        Excluir esta resposta
      </button>
      {excluindo && (
        <ConfirmarExclusao
          titulo={`Excluir as respostas de ${nome}?`}
          texto="Elas somem do painel e não dá para desfazer. Se quiser guardar, baixe o PDF antes."
          acao={async () => {
            const r = await excluirResposta(id)
            if (!r.ok) avisar(r.erro ?? 'Não foi possível excluir.', 'erro')
            return r
          }}
          aoConcluir={() => {
            avisar(`As respostas de ${nome} foram excluídas.`)
            router.push('/admin/respostas')
          }}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </>
  )
}
