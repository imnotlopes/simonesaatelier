'use server'

import { questionarioDaPagina } from '../../data/questionarios'
import { escrito, limparRespostas, montarConteudo } from '../../lib/questionario'
import { supabaseConfigurado } from '../../lib/supabase/env'
import { clientePublico } from '../../lib/supabase/publico'
import { ehUuid } from '../../lib/utils'

/** O banco avisa com este código quando o identificador já existe. */
const JA_EXISTE = '23505'

/**
 * A CLIENTE TERMINOU O QUESTIONÁRIO.
 * ==================================
 *
 * Guarda as respostas para a Simone ler em Respostas, no painel. O público só
 * consegue acrescentar: quem lê é o painel (ver 002_respostas.sql).
 *
 * `envio` é o identificador que o celular sorteou. Se a internet cair depois
 * de gravar e antes de avisar, a cliente toca de novo e cai em "já existe",
 * que aqui também é sucesso: a Simone não recebe a mesma resposta duas vezes.
 *
 * Nunca lança. Com `false`, a tela oferece tentar de novo ou o WhatsApp.
 */
export async function enviarRespostas(pagina: string, envio: string, bruto: unknown): Promise<boolean> {
  const questionario = questionarioDaPagina(pagina)
  if (!questionario || !ehUuid(envio) || !supabaseConfigurado()) return false

  const respostas = limparRespostas(questionario, bruto)
  const nome = escrito(respostas, 'nome')
  if (!nome) return false

  try {
    const { error } = await clientePublico()
      .from('respostas')
      .insert({
        id: envio,
        questionario: pagina,
        nome,
        telefone: escrito(respostas, 'telefone').slice(0, 40) || null,
        conteudo: montarConteudo(questionario, respostas),
      })
    if (!error || error.code === JA_EXISTE) return true
    console.error('Falha ao guardar as respostas:', error.message)
  } catch (erro) {
    console.error('Falha ao guardar as respostas:', erro)
  }
  return false
}
