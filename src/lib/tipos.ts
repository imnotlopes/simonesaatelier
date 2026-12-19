import type { Aviso } from './aviso'

/**
 * O ATELIER, COMO O SITE O ENXERGA.
 * =================================
 *
 * Um formato só para cada coisa, venha ela do Supabase (o painel da Simone)
 * ou de src/data/ (o que já estava no código, usado enquanto o Supabase não
 * está ligado). Os componentes nunca sabem de onde a peça veio: quem traduz
 * é lib/dados/.
 *
 * Não há preço em lugar nenhum: a Simone não divulga valor no site. Todo
 * pedido vira conversa no WhatsApp.
 */

export interface Peca {
  /** Chave interna (uuid no Supabase, o próprio slug nos dados locais). */
  id: string
  /** O endereço da página: `/peca/noiva-kelly`. */
  slug: string
  /** O nome da cliente que vestiu a peça. */
  nome: string
  /** Slug da categoria: `noiva`, `festa`... */
  categoria: string
  /** O estilo, em uma linha curta, como a Simone descreve. */
  descricao: string
  /** Opcional. Vazio não aparece no site. */
  tamanho: string | null
  /** Opcional. Vazio não aparece no site. */
  cor: string | null
  /** Aparece na vitrine da home. */
  destaque: boolean
  /** Desligado, a peça fica só no painel. */
  ativo: boolean
  /** O selo no canto da foto ("Novidade"). Texto livre do painel. */
  etiqueta: string | null
  /** URLs prontas para o `<img>`, na ordem. A primeira é a capa. */
  imagens: string[]
  ordem: number
  criadoEm: string
}

export interface Categoria {
  id: string
  slug: string
  /** Como aparece no filtro e nos cartões: "Noiva". */
  nome: string
  /** O título da página da categoria na busca: "Vestidos de noiva em Timóteo, MG". */
  titulo: string
  /** A descrição que o Google mostra. */
  descricao: string
  /** URL pronta, ou `null` para usar a capa da primeira peça da categoria. */
  imagemCapa: string | null
  ordem: number
}

/** O que a Simone edita em Configurações, no painel. */
export interface Contato {
  /** Só dígitos, com DDI: é o que o wa.me aceita. */
  whatsapp: string
  /** Como o número aparece escrito. */
  whatsappExibicao: string
  /** Com arroba. */
  instagram: string
}

export interface Configuracoes {
  contato: Contato
  /**
   * A mensagem que abre quando a cliente pede uma peça. `{peca}` vira
   * "Kelly (Noiva, Romântico e Moderno)" e `{link}` o endereço da página.
   */
  mensagemPeca: string
  /** A faixa de recado no topo do site. */
  aviso: Aviso
}

/**
 * As imagens do site que não são peça:
 *  - `hero`: a foto do topo da home (vale a primeira ligada);
 *  - `casamento`: a grade "No dia delas";
 *  - `video`: os Shorts do YouTube da home.
 */
export type TipoMidia = 'hero' | 'casamento' | 'video'

export type FormatoFoto = 'retrato' | 'quadrado'

export interface Midia {
  id: string
  tipo: TipoMidia
  /** URL pronta da foto. Vídeo não tem: a capa vem do YouTube. */
  arquivo: string | null
  /** O link do vídeo no YouTube. */
  url: string | null
  /** O que a foto mostra, para quem não enxerga. */
  textoAlt: string
  /** O nome do casal, ou o título do vídeo. */
  legenda: string
  formato: FormatoFoto | null
  ordem: number
  ativo: boolean
}

export type IconeLink = 'whatsapp' | 'instagram' | 'youtube' | 'catalogo' | 'site' | 'mapa' | 'email'

/** Um botão da página de links (a da bio do Instagram). */
export interface LinkPagina {
  id: string
  titulo: string
  subtitulo: string
  icone: IconeLink
  url: string
  ordem: number
  ativo: boolean
  /** O botão cheio, no topo. Um só por vez. */
  destaque: boolean
}

export const rotulosIcone: Record<IconeLink, string> = {
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  youtube: 'YouTube',
  catalogo: 'Catálogo',
  site: 'Site',
  mapa: 'Mapa',
  email: 'E-mail',
}

export const ICONES_LINK = Object.keys(rotulosIcone) as IconeLink[]

/** Cabem numa linha do botão em 375px. */
export const LIMITE_TITULO_LINK = 28
export const LIMITE_SUBTITULO_LINK = 34
