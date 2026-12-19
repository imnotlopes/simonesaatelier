import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Diz se a conta logada é do painel (está na tabela `administradoras`).
 *
 * Estar logado não basta: se o cadastro do Supabase ficar aberto, qualquer
 * um cria conta. Quem decide de verdade são as regras do banco (função
 * `privado.eh_admin()`); isto aqui só evita mostrar o painel a quem o banco
 * recusaria. Cada conta só enxerga a própria linha da lista.
 *
 * Erro conta como "não": se a tabela não existir (banco montado com uma
 * versão antiga do esquema), ninguém entra até rodar o esquema de novo, em
 * vez de todo mundo entrar.
 */
export async function ehDoPainel(supabase: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('administradoras')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  return !error && data !== null
}
