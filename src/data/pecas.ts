/**
 * O CATÁLOGO QUE VEIO COM O SITE.
 * ===============================
 *
 * Enquanto o Supabase não está ligado, é daqui que o site lê as peças e as
 * categorias (ver lib/dados/local.ts). Depois de ligado, o `npm run seed`
 * transforma este arquivo na carga inicial do banco, e quem manda passa a
 * ser o painel: mexer aqui deixa de mudar o site.
 */

export type CategoriaPeca =
  | 'noiva'
  | 'festa'
  | 'debutante'
  | 'infantil'
  | 'casual'

export interface Peca {
  slug: string
  /** Nome da cliente que vestiu a peça. */
  nome: string
  categoria: CategoriaPeca
  /**
   * O estilo da peça, em uma linha curta, como a Simone descreve.
   * Sem nome de tecido: nem sempre há certeza de qual foi usado, e chutar
   * na descrição de uma peça sob medida é pior do que não dizer.
   */
  descricao: string
  /**
   * Caminhos servidos a partir de /public, por isso começam com "/".
   * Com o painel ligado, as fotos novas vão para o Storage do Supabase; estas
   * continuam valendo para as peças que vieram com o site.
   */
  imagens: string[]
  /** Aparece na vitrine da home. */
  destaque?: boolean
}

/** Rótulos legíveis para filtros e breadcrumbs. */
export const rotulosCategoria: Record<CategoriaPeca, string> = {
  noiva: 'Noiva',
  festa: 'Festa',
  debutante: 'Debutante',
  infantil: 'Infantil',
  casual: 'Casual',
}

/**
 * Título de cada página de categoria, usado na tag <title>.
 *
 * O rótulo do filtro ("Noiva") não serve aqui: quem busca digita "vestido de
 * noiva", não "noiva". A cidade vem junto porque é busca local, e a frase fica
 * na frente porque o título completo passa do que o Google exibe e ele corta
 * o fim, não o começo.
 */
export const titulosCategoria: Record<CategoriaPeca, string> = {
  noiva: 'Vestidos de noiva em Timóteo, MG',
  festa: 'Vestidos de festa em Timóteo, MG',
  debutante: 'Vestidos de 15 anos em Timóteo, MG',
  infantil: 'Roupa infantil sob medida em Timóteo, MG',
  casual: 'Peças casuais sob medida em Timóteo, MG',
}

/**
 * Meta description de cada página de categoria.
 *
 * Uma por categoria, e não um texto montado por template, porque o buscador
 * trata cada uma como página de entrada própria: quem procura "vestido de
 * noiva em Timóteo" cai em /catalogo?categoria=noiva, não na home. Descrição
 * repetida entre páginas é desperdício, então cada uma diz algo diferente.
 *
 * Entre 120 e 160 caracteres, que é a faixa que o Google costuma exibir
 * inteira. Todas nomeiam a cidade: é busca local.
 */
export const descricoesCategoria: Record<CategoriaPeca, string> = {
  noiva:
    'Vestidos de noiva sob medida em Timóteo, MG. Modelagem construída do zero sobre as suas medidas, provas no atelier e acabamento feito à mão.',
  festa:
    'Vestidos de festa e madrinha sob medida em Timóteo, MG. Peças únicas, do clássico ao contemporâneo, ajustadas prova a prova até o caimento exato.',
  debutante:
    'Vestidos de 15 anos sob medida em Timóteo, MG. Do estilo princesa ao mullet, cada peça é desenhada junto com a debutante e montada só para ela.',
  infantil:
    'Roupa infantil sob medida em Timóteo, MG: vestidos de daminha e trajes de pajem, feitos com tecido confortável para a criança usar a festa inteira.',
  casual:
    'Peças casuais sob medida em Timóteo, MG. Alfaiataria e conjuntos para o dia a dia, com a mesma modelagem própria dos vestidos de festa.',
}

/**
 * Catálogo. Todo ele é sob medida: não há peça pronta.
 *
 * Nome e estilo vêm dos próprios arquivos de imagem, nomeados pela Simone no
 * padrão `cliente-estilo`. Todas as peças estão identificadas.
 *
 * Três estilos não vieram dela e foram escritos aqui, porque os arquivos
 * de Geovana, Antônio Miguel e Henrique trazem só o nome: vale conferir se
 * descrevem o que ela diria.
 */
export const pecas: Peca[] = [
  /* ---------------------------------------------------------------- noiva */
  {
    slug: 'noiva-kelly',
    nome: 'Kelly',
    categoria: 'noiva',
    descricao: 'Romântico, Minimalista e Contemporâneo',
    imagens: [
      '/pecas/kelly-romantico-minimalista-e-contemporaneo.webp',
      '/pecas/kelly-romantico-minimalista-e-contemporaneo2.webp',
    ],
    destaque: true,
  },
  {
    slug: 'noiva-richelli',
    nome: 'Richelli',
    categoria: 'noiva',
    descricao: 'Romântico e Moderno',
    imagens: [
      '/pecas/richelli-romantico-e-moderno.webp',
      '/pecas/richelli-romantico-e-moderno2.webp',
    ],
    destaque: true,
  },
  {
    slug: 'noiva-glaucia',
    nome: 'Gláucia',
    categoria: 'noiva',
    descricao: 'Minimalista, Romântico e Fluido',
    imagens: [
      '/pecas/glaucia-minimalista-romantico-e-fluido.webp',
      '/pecas/glaucia-minimalista-romantico-e-fluido2.webp',
      '/pecas/glaucia-minimalista-romantico-e-fluido3.webp',
      '/pecas/glaucia-e-augusto.webp',
    ],
  },
  {
    slug: 'noiva-isabella',
    nome: 'Isabella',
    categoria: 'noiva',
    descricao: 'Minimalista Contemporâneo',
    imagens: [
      '/pecas/isabella-minimalista-contemporaneo.webp',
      '/pecas/isabella-minimalista-contemporaneo1.webp',
      '/pecas/isabella-minimalista-contemporaneo2.webp',
    ],
    destaque: true,
  },

  /* ---------------------------------------------------------------- festa */
  {
    slug: 'festa-esther',
    nome: 'Esther',
    categoria: 'festa',
    descricao: 'Fluido e Minimalista',
    imagens: ['/pecas/esther.webp', '/pecas/festa-vermelho-2.webp'],
  },
  {
    slug: 'festa-julia',
    nome: 'Júlia',
    categoria: 'festa',
    descricao: 'Fluido e Minimalista',
    imagens: [
      '/pecas/julia-fluido-e-minimalista.webp',
      '/pecas/julia-fluido-e-minimalista2.webp',
      '/pecas/julia.webp',
    ],
  },
  {
    slug: 'festa-paloma',
    nome: 'Paloma',
    categoria: 'festa',
    descricao: 'Moderno e Romântico',
    imagens: ['/pecas/paloma-moderno-e-romantico.webp'],
  },
  {
    slug: 'festa-marcia',
    nome: 'Márcia',
    categoria: 'festa',
    descricao: 'Formal e Clássico',
    imagens: [
      '/pecas/marcia-formal-e-classico.webp',
      '/pecas/marcia-formal-e-classico1.webp',
    ],
  },
  {
    slug: 'festa-marcia-classico-e-elegante',
    nome: 'Márcia',
    categoria: 'festa',
    descricao: 'Clássico e Elegante',
    imagens: ['/pecas/marcia-classico-e-elegante.webp'],
  },
  {
    slug: 'festa-junia',
    nome: 'Júnia',
    categoria: 'festa',
    descricao: 'Clássico e Dramático',
    imagens: [
      '/pecas/junia-classico-e-dramatico.webp',
      '/pecas/junia-classico-e-dramatico1.webp',
      '/pecas/junia-classico-e-dramatico2.webp',
    ],
    destaque: true,
  },
  {
    slug: 'festa-juliana',
    nome: 'Juliana',
    categoria: 'festa',
    descricao: 'Estilo Flapper',
    imagens: ['/pecas/juliana-estilo-flapper.webp'],
  },
  {
    slug: 'festa-laura',
    nome: 'Laura',
    categoria: 'festa',
    descricao: 'Romântico e Dramático',
    imagens: ['/pecas/laura-romantico-dramatico.webp'],
  },
  {
    slug: 'festa-vania',
    nome: 'Vânia',
    categoria: 'festa',
    descricao: 'Elegante e Sofisticado',
    imagens: [
      '/pecas/vania-elegante-e-sofisticado.webp',
      '/pecas/vania-elegante-e-sofisticado2.webp',
    ],
    destaque: true,
  },
  {
    slug: 'festa-lucimar',
    nome: 'Lucimar',
    categoria: 'festa',
    descricao: 'Estilo Cape Dress, com elementos modernos e sofisticados',
    imagens: [
      '/pecas/lucimar-estilo-cape-dress-combinado-elementos-modernos-e-sofisticados.webp',
    ],
  },
  {
    slug: 'festa-munique',
    nome: 'Munique',
    categoria: 'festa',
    descricao: 'Sofisticada',
    imagens: ['/pecas/munique-sofisticada.webp', '/pecas/festa-corselet-coral.webp'],
  },
  {
    slug: 'festa-valesca',
    nome: 'Valesca',
    categoria: 'festa',
    descricao: 'Romântico, Fluido e Sofisticado',
    imagens: ['/pecas/valesca-romantico-fluido-e-sofisticado.webp'],
  },
  {
    slug: 'festa-carla',
    nome: 'Carla',
    categoria: 'festa',
    descricao: 'Romântico e Sofisticado',
    imagens: [
      '/pecas/carla-romantico-e-sofisticado.webp',
      '/pecas/carla-romantico-e-sofisticado2.webp',
    ],
  },
  {
    slug: 'festa-ellen',
    nome: 'Ellen',
    categoria: 'festa',
    descricao: 'Clássico, Romântico e Dramático',
    imagens: ['/pecas/ellen.webp', '/pecas/ellen2.webp', '/pecas/ellen3.webp'],
  },
  {
    slug: 'festa-maria-alice',
    nome: 'Maria Alice',
    categoria: 'festa',
    descricao: 'Romântico, Fluido e Minimalista',
    imagens: [
      '/pecas/maria-alice-romantico-fluido-e-minimalista.webp',
      '/pecas/maria-alice-romantico-fluido-e-minimalista2.webp',
    ],
  },

  /* ------------------------------------------------------------ debutante */
  {
    slug: 'debutante-isabella-princesa',
    nome: 'Isabella',
    categoria: 'debutante',
    descricao: 'Estilo Princesa',
    imagens: [
      '/pecas/isabella-estilo-princesa.webp',
      '/pecas/isabella-estilo-princesa1.webp',
      '/pecas/isabella-estilo-princesa2.webp',
      '/pecas/debutante-dourado.webp',
    ],
    destaque: true,
  },
  {
    slug: 'debutante-isabella-moderno-romantico',
    nome: 'Isabella',
    categoria: 'debutante',
    descricao: 'Estilo Princesa com toque Moderno e Romântico',
    imagens: ['/pecas/isabella-princesa-toque-moderno-e-romantico.webp'],
  },
  {
    slug: 'debutante-isabella-mullet',
    nome: 'Isabella',
    categoria: 'debutante',
    descricao: 'Estilo Mullet',
    imagens: ['/pecas/isabella-estilo-mullet.webp'],
  },

  /* ------------------------------------------------------------- infantil */
  {
    slug: 'infantil-isis',
    nome: 'Isis',
    categoria: 'infantil',
    descricao: 'Romântico',
    imagens: [
      '/pecas/isis-romantico.webp',
      '/pecas/isis-romantico1.webp',
      '/pecas/isis-romantico2.webp',
    ],
    destaque: true,
  },
  {
    slug: 'infantil-geovana',
    nome: 'Geovana',
    categoria: 'infantil',
    descricao: 'Moderno e Romântico',
    imagens: [
      '/pecas/geovana.webp',
      '/pecas/geovana2.webp',
      '/pecas/geovana3.webp',
    ],
  },
  {
    slug: 'infantil-antonio-miguel',
    nome: 'Antônio Miguel',
    categoria: 'infantil',
    descricao: 'Clássico e Confortável',
    imagens: [
      '/pecas/antonio-miguel.webp',
      '/pecas/antonio-miguel2.webp',
      '/pecas/antonio-miguel3.webp',
    ],
  },
  {
    slug: 'infantil-henrique',
    nome: 'Henrique',
    categoria: 'infantil',
    descricao: 'Clássico e Temático',
    imagens: ['/pecas/henrique.webp'],
  },

  /* --------------------------------------------------------------- casual */
  {
    slug: 'casual-marli',
    nome: 'Marli',
    categoria: 'casual',
    descricao: 'Elegante e Sofisticado',
    imagens: ['/pecas/marli-elegante-e-sofisticado.webp'],
    destaque: true,
  },
  {
    slug: 'casual-maria-lucia',
    nome: 'Maria Lúcia',
    categoria: 'casual',
    descricao: 'Elegante, Atemporal e Minimalista',
    imagens: ['/pecas/maria-lucia-elegante-atemporal-e-minimalista.webp'],
  },
]
