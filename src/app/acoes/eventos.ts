'use server'

import { supabaseConfigurado } from '../../lib/supabase/env'
import { clientePublico } from '../../lib/supabase/publico'
import { ehUuid } from '../../lib/utils'

/**
 * OS NÚMEROS DO PAINEL.
 * =====================
 *
 * Cada visita a uma peça, cada clique para o WhatsApp e cada clique num botão
 * da página de links viram uma linha em `eventos`. É daí que sai o
 * "Resultados" do painel: quais peças são mais vistas, quais viram conversa,
 * quais links da bio a cliente usa.
 *
 * Nunca lança, e quem chama não espera: contar não pode atrasar a abertura
 * do WhatsApp nem derrubar a página. Sem Supabase, não faz nada.
 */
export type TipoEvento = 'visita_peca' | 'clique_whatsapp' | 'clique_link'

const TIPOS: TipoEvento[] = ['visita_peca', 'clique_whatsapp', 'clique_link']

export async function registrarEvento(tipo: TipoEvento, ids: { pecaId?: string; linkId?: string } = {}): Promise<void> {
  if (!supabaseConfigurado()) return
  if (!TIPOS.includes(tipo)) return

  try {
    const { error } = await clientePublico()
      .from('eventos')
      .insert({
        tipo,
        peca_id: ids.pecaId && ehUuid(ids.pecaId) ? ids.pecaId : null,
        link_id: ids.linkId && ehUuid(ids.linkId) ? ids.linkId : null,
      })
    if (error) console.error(`Falha ao registrar "${tipo}":`, error.message)
  } catch (erro) {
    console.error(`Falha ao registrar "${tipo}":`, erro)
  }
}
