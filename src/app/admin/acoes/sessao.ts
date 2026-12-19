'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { ehDoPainel } from '../../../lib/admin/permissao'
import { clienteServidor } from '../../../lib/supabase/servidor'

export interface EstadoEntrada {
  erro?: string
}

/**
 * Entrada no painel.
 *
 * A mensagem de erro é sempre a mesma, sem distinguir "e-mail não existe" de
 * "senha errada": distinguir entregaria a um estranho quais e-mails têm
 * conta. Não existe cadastro pelo site: o acesso da Simone é criado à mão no
 * Supabase e posto na lista do painel (ver PAINEL.md).
 *
 * Conta que entra mas não está na lista é deslogada na hora. Aqui dá para
 * dizer o motivo: só chega a esta mensagem quem acertou a senha.
 */
export async function entrar(_anterior: EstadoEntrada, dados: FormData): Promise<EstadoEntrada> {
  const email = String(dados.get('email') ?? '').trim()
  const senha = String(dados.get('senha') ?? '')
  if (!email || !senha) return { erro: 'Preencha o e-mail e a senha.' }

  const supabase = await clienteServidor()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error || !data.user) return { erro: 'E-mail ou senha não conferem. Tente de novo.' }

  if (!(await ehDoPainel(supabase, data.user.id))) {
    await supabase.auth.signOut()
    return { erro: 'Este acesso ainda não foi liberado para o painel. Fale com o Edson.' }
  }

  revalidatePath('/admin', 'layout')
  redirect('/admin')
}

export async function sair() {
  const supabase = await clienteServidor()
  await supabase.auth.signOut()
  revalidatePath('/admin', 'layout')
  redirect('/admin/entrar')
}
