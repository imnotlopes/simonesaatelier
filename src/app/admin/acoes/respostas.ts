'use server'

import { revalidatePath } from 'next/cache'

import type { ResultadoAcao } from '../../../lib/admin/revalidar'
import { clienteServidor } from '../../../lib/supabase/servidor'

/** O número de novas mora no menu, que é do layout: por isso o painel inteiro. */
const revalidar = () => revalidatePath('/admin', 'layout')

/** A Simone abriu a resposta: ela sai das novas. */
export async function marcarRespostaLida(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { error } = await supabase.from('respostas').update({ lida: true }).eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível salvar.' }
  revalidar()
  return { ok: true }
}

export async function excluirResposta(id: string): Promise<ResultadoAcao> {
  const supabase = await clienteServidor()
  const { error } = await supabase.from('respostas').delete().eq('id', id)
  if (error) return { ok: false, erro: 'Não foi possível excluir. Tente de novo em instantes.' }
  revalidar()
  return { ok: true }
}
