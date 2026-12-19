import { revalidatePath, updateTag } from 'next/cache'

import {
  ETIQUETA_CATEGORIAS,
  ETIQUETA_CONFIGURACOES,
  ETIQUETA_LINKS,
  ETIQUETA_MIDIAS,
  ETIQUETA_PECAS,
} from '../dados/consultas'

export interface ResultadoAcao {
  ok: boolean
  erro?: string
  /** Devolvido no cadastro, para a tela abrir a edição do que acabou de nascer. */
  id?: string
}

const ETIQUETAS = {
  pecas: ETIQUETA_PECAS,
  categorias: ETIQUETA_CATEGORIAS,
  configuracoes: ETIQUETA_CONFIGURACOES,
  midias: ETIQUETA_MIDIAS,
  links: ETIQUETA_LINKS,
}

/**
 * Depois de salvar, o site mostra a mudança na hora.
 *
 * `updateTag`, e não `revalidateTag`: o segundo ainda serve a versão velha
 * uma vez enquanto busca a nova por trás, e para quem acabou de salvar ver o
 * valor antigo parece que o salvamento falhou. `revalidatePath` do layout
 * refaz as páginas estáticas (o início, as páginas das peças).
 */
export function revalidarSite(...o: (keyof typeof ETIQUETAS)[]) {
  for (const chave of o) updateTag(ETIQUETAS[chave])
  revalidatePath('/', 'layout')
}
