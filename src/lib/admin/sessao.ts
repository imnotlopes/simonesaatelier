import type { User } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'

import { supabaseConfigurado } from '../supabase/env'
import { clienteServidor } from '../supabase/servidor'
import { ehDoPainel } from './permissao'

/**
 * Exige sessão de quem é do painel para ver a página. Sem ela, manda para a
 * entrada (onde o proxy desloga uma conta que não é do painel).
 *
 * O proxy já barra /admin, e isto é a segunda tranca: se a primeira for
 * contornada (já houve falha conhecida desse tipo no Next), as telas não
 * renderizam. Mora aqui, e não no layout, porque o layout também envolve a
 * tela de entrada, e redirecionar lá dentro faria um laço.
 */
export async function exigirSessao(): Promise<User> {
  // Sem Supabase, o layout já mostra "o painel ainda não está ligado" e não
  // desenha a tela. Mas o Next roda a página em paralelo ao layout, e ela
  // quebraria ao pedir a sessão: vai para a entrada, que só mostra o aviso.
  if (!supabaseConfigurado()) redirect('/admin/entrar')
  const supabase = await clienteServidor()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !(await ehDoPainel(supabase, user.id))) redirect('/admin/entrar')
  return user
}
