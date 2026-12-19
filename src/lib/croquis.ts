/**
 * OS CROQUIS DOS QUESTIONÁRIOS.
 * =============================
 *
 * Desenhos de moda em traço, feitos em código: um corpo só, e por cima dele o
 * decote, a manga, a saia, a cauda ou o véu que a pergunta mostra. Assim as
 * opções de uma pergunta mudam só no que está sendo perguntado.
 *
 * A mãe do noivo e a cliente são todas em croqui. A noiva usa as fotos da
 * Simone, e croqui só nas costas, que não têm foto. Os desenhos só dela que
 * saíram de uso (cauda, véu, manga de renda) ficam de reserva.
 *
 * As medidas são da prancheta: o corpo tem o eixo em x = 100, os ombros em
 * y = 58, a cintura em y = 118 e o chão em y = 350. Camada com `espelho` é
 * desenhada dos dois lados desse eixo.
 *
 * O mesmo desenho sai na tela (components/questionario/Croqui.tsx) e no PDF
 * (lib/pdf/croqui.ts). Aqui ficam a geometria e as tintas; cada um só pinta.
 */

export type Material = 'pele' | 'cabelo' | 'tecido' | 'prega' | 'tule' | 'renda' | 'traco' | 'sapato'

export interface Camada {
  d: string
  material: Material
  espelho?: boolean
}

/** Uma cor da marca, ou o cinza da pele, e a opacidade dela. */
export type Cor = [nome: 'preto' | 'branco' | 'pele', opacidade: number]

export interface Tinta {
  /** Sem fundo, é só o traço. */
  fundo?: Cor
  traco: Cor
  /** Mais grosso que o normal: os pontos da renda. */
  grosso?: boolean
}

export type Vestido = 'branco' | 'preto'

const PRETO: Cor = ['preto', 1]
const BRANCO: Cor = ['branco', 1]
const CONTORNO: Cor = ['preto', 0.6]

/** Os dois vestidos dos croquis, só com as cores da marca. */
export const TINTAS: Record<Vestido, Record<Material, Tinta>> = {
  branco: {
    pele: { fundo: ['pele', 1], traco: CONTORNO },
    cabelo: { fundo: PRETO, traco: PRETO },
    tecido: { fundo: BRANCO, traco: PRETO },
    prega: { traco: ['preto', 0.42] },
    tule: { fundo: ['branco', 0.6], traco: CONTORNO },
    renda: { traco: CONTORNO, grosso: true },
    traco: { traco: CONTORNO },
    sapato: { fundo: PRETO, traco: PRETO },
  },
  preto: {
    pele: { fundo: BRANCO, traco: CONTORNO },
    cabelo: { fundo: PRETO, traco: PRETO },
    tecido: { fundo: PRETO, traco: PRETO },
    prega: { traco: ['branco', 0.6] },
    tule: { fundo: ['preto', 0.45], traco: PRETO },
    renda: { traco: BRANCO, grosso: true },
    traco: { traco: CONTORNO },
    sapato: { fundo: PRETO, traco: PRETO },
  },
}

type Decote = 'v' | 'um-ombro' | 'ombro-a-ombro' | 'fechado' | 'coracao' | 'alcas'
type Costas = 'fechadas' | 'renda' | 'abertas'
type Manga = 'curta' | 'curta-renda' | 'tres-quartos' | 'longa-tule' | 'capa'
type Saia =
  | 'evase'
  | 'sereia'
  | 'plissada'
  | 'drapeada'
  | 'fluida'
  | 'princesa'
  | 'tornozelo'
  | 'midi'
  | 'curta'
  | 'reta'
  | 'fenda-discreta'
  | 'fenda-marcada'
  | 'cauda-curta'
  | 'cauda-longa'
type Veu = 'curto' | 'longo' | 'flores'

/** A parte da prancheta que aparece: x, y, largura, altura. */
const QUADROS = {
  busto: '50 30 100 92',
  tronco: '40 30 120 128',
  cabeca: '58 -6 84 92',
  vestido: '0 44 200 312',
  corpo: '0 -4 200 364',
  cauda: '-6 44 212 378',
} as const

interface Desenho {
  quadro: keyof typeof QUADROS
  decote?: Decote
  /** Preenchido, a figura está de costas. */
  costas?: Costas
  manga?: Manga
  saia?: Saia
  veu?: Veu
}

const DESENHOS = {
  'decote-um-ombro': { quadro: 'busto', decote: 'um-ombro' },
  'decote-v': { quadro: 'busto', decote: 'v' },
  'decote-ombro-a-ombro': { quadro: 'busto', decote: 'ombro-a-ombro' },
  'decote-fechado': { quadro: 'busto', decote: 'fechado' },
  'decote-coracao': { quadro: 'busto', decote: 'coracao' },

  'manga-sem': { quadro: 'tronco', decote: 'v' },
  'manga-alcas': { quadro: 'tronco', decote: 'alcas' },
  'manga-curta': { quadro: 'tronco', decote: 'v', manga: 'curta' },
  'manga-curta-renda': { quadro: 'tronco', decote: 'v', manga: 'curta-renda' },
  'manga-tres-quartos': { quadro: 'tronco', decote: 'v', manga: 'tres-quartos' },
  'manga-longa-tule': { quadro: 'tronco', decote: 'v', manga: 'longa-tule' },
  'manga-capa': { quadro: 'tronco', decote: 'v', manga: 'capa' },

  'saia-evase': { quadro: 'vestido', decote: 'v', saia: 'evase' },
  'saia-sereia': { quadro: 'vestido', decote: 'v', saia: 'sereia' },
  'saia-plissada': { quadro: 'vestido', decote: 'v', saia: 'plissada' },
  'saia-drapeada': { quadro: 'vestido', decote: 'v', saia: 'drapeada' },
  'saia-fluida': { quadro: 'vestido', decote: 'v', saia: 'fluida' },
  'saia-princesa': { quadro: 'vestido', decote: 'coracao', saia: 'princesa' },

  'comprimento-longo': { quadro: 'vestido', decote: 'v', saia: 'evase' },
  'comprimento-tornozelo': { quadro: 'vestido', decote: 'v', saia: 'tornozelo' },
  'comprimento-midi': { quadro: 'vestido', decote: 'v', saia: 'midi' },
  'comprimento-curto': { quadro: 'vestido', decote: 'v', saia: 'curta' },

  'fenda-sem': { quadro: 'vestido', decote: 'v', saia: 'reta' },
  'fenda-discreta': { quadro: 'vestido', decote: 'v', saia: 'fenda-discreta' },
  'fenda-marcada': { quadro: 'vestido', decote: 'v', saia: 'fenda-marcada' },

  'costas-fechadas': { quadro: 'busto', costas: 'fechadas' },
  'costas-renda': { quadro: 'busto', costas: 'renda' },
  'costas-abertas': { quadro: 'busto', costas: 'abertas' },

  'cauda-sem': { quadro: 'cauda', costas: 'abertas', saia: 'reta' },
  'cauda-curta': { quadro: 'cauda', costas: 'abertas', saia: 'cauda-curta' },
  'cauda-longa': { quadro: 'cauda', costas: 'abertas', saia: 'cauda-longa' },

  'veu-curto': { quadro: 'corpo', decote: 'coracao', saia: 'evase', veu: 'curto' },
  'veu-longo': { quadro: 'corpo', decote: 'coracao', saia: 'evase', veu: 'longo' },
  'veu-flores': { quadro: 'cabeca', decote: 'coracao', veu: 'flores' },
} satisfies Record<string, Desenho>

export type NomeCroqui = keyof typeof DESENHOS

export const ehCroqui = (nome: unknown): nome is NomeCroqui => typeof nome === 'string' && Object.hasOwn(DESENHOS, nome)

/* ----------------------------------------------------------------- o corpo */

const TRONCO: Camada = {
  material: 'pele',
  d: 'M95.5 37 L95.5 49 C95.5 54 90 56 82 58.5 C75.5 60.5 72 63 71.5 69 C72 78 76 84 78 90 C79 100 82 110 85 120 L115 120 C118 110 121 100 122 90 C124 84 128 78 128.5 69 C128 63 124.5 60.5 118 58.5 C110 56 104.5 54 104.5 49 L104.5 37Z',
}

const BRACO: Camada = {
  material: 'pele',
  espelho: true,
  d: 'M74 62.5 C69.5 67 68 76 67 88 C66.4 98 64.2 108 62.6 119 C61.2 130 59.8 139 59 147 C57.8 152 56.6 157 57.8 162.5 C59.2 166.5 62 165 62.6 160.5 C63.8 156 64.4 151.5 65 147.5 C67 138 69.6 128 71.4 118 C72.8 108 75 98 77.6 88Z',
}

const CABECA: Camada = {
  material: 'pele',
  d: 'M90 26 C90 16 94 11 100 11 C106 11 110 16 110 26 C110 34.5 105.5 42 100 42 C94.5 42 90 34.5 90 26Z',
}

const COQUE: Camada = { material: 'cabelo', d: 'M94 5 C94 1.4 96.6 -1 100 -1 C103.4 -1 106 1.4 106 5 C106 8.6 103.4 11 100 11 C96.6 11 94 8.6 94 5Z' }

const CABELO: Camada = {
  material: 'cabelo',
  d: 'M89.4 29 C86.6 13 92 7 100 7 C108 7 113.4 13 110.6 29 C110 22.5 107.4 18 102.6 15.6 C98 19 91.4 21.6 89.4 29Z',
}

const NUCA: Camada = {
  material: 'cabelo',
  d: 'M89.4 25 C87.6 12 93 7 100 7 C107 7 112.4 12 110.6 25 C109.6 33.5 105.6 39 100 39 C94.4 39 90.4 33.5 89.4 25Z',
}

const CLAVICULA: Camada = { material: 'traco', espelho: true, d: 'M83 63.5 C88 63 93 64 97 67' }

const PERNA: Camada = {
  material: 'pele',
  espelho: true,
  d: 'M79 150 C78.6 180 84 214 87 240 C84.4 258 86.4 286 90 312 C90.2 320 88.4 328 87.4 335 C87 342 91 345 94 343 C95.6 338 95 327 95.4 314 C97.8 290 98.6 262 97 240 C99 214 100 186 100 160Z',
}

const SAPATO: Camada = {
  material: 'sapato',
  espelho: true,
  d: 'M89.4 324 C88.6 331 86 338 87 343.5 C88.4 348 94 348 95 343.5 C96 337 95.4 330 95 324 C94.4 332 91 332.6 89.4 324Z',
}

/* ------------------------------------------------------------- o corpete */

/** A lateral do corpete, da cava direita até a esquerda, passando pela cintura. */
const LATERAL = 'C121.5 100 118 110 115 120 L85 120 C82 110 78.5 100 77.5 88'

const DECOTES: Record<Decote, Camada[]> = {
  v: [
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} C78 80 80 70 79.4 59.4 L87.5 56.9 C90 68 95 80 100 90 C105 80 110 68 112.5 56.9 L120.6 59.4 C120 70 122 80 122.5 88Z`,
    },
    { material: 'prega', d: 'M100 90 C104 100 107 110 108.4 119' },
    { material: 'prega', espelho: true, d: 'M80.4 101 C86 100 91 96.6 94 92' },
  ],
  'um-ombro': [
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} L77.2 84.6 C90 80.6 104 71.4 110.6 56.3 L121 59.5 C120 70 122 80 122.5 88Z`,
    },
    { material: 'prega', d: 'M113 60 C106 76 95 88 79.4 96' },
    { material: 'prega', d: 'M115.6 61 C110 82 98 98 81.6 108' },
    { material: 'prega', d: 'M118 62 C114.6 86 106 104 90 118.6' },
  ],
  'ombro-a-ombro': [
    { material: 'tecido', d: `M122.5 88 ${LATERAL} L78 80 L122 80Z` },
    {
      material: 'tecido',
      d: 'M65.6 79 C66.4 73 70.6 71.4 74 73.6 C82 79.6 91 82 100 82 C109 82 118 79.6 126 73.6 C129.4 71.4 133.6 73 134.4 79 C135.2 84.6 135 90 134 94.4 C124 99.4 112 101.4 100 101.4 C88 101.4 76 99.4 66 94.4 C65 90 64.8 84.6 65.6 79Z',
    },
    { material: 'prega', d: 'M66.4 81 C78 88.4 89 90.4 100 90.4 C111 90.4 122 88.4 133.6 81' },
    { material: 'prega', d: 'M66 88 C78 94.4 89 96.2 100 96.2 C111 96.2 122 94.4 134 88' },
  ],
  fechado: [
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} C78 80 79 70 75.4 61.6 C77 60.2 79.4 59.3 82 58.5 C89 56.2 94.4 54.4 94.9 50 L94.9 45 C97 46.8 103 46.8 105.1 45 L105.1 50 C105.6 54.4 111 56.2 118 58.5 C120.6 59.3 123 60.2 124.6 61.6 C121 70 122 80 122.5 88Z`,
    },
    { material: 'prega', d: 'M94.9 50.6 C97 52.4 103 52.4 105.1 50.6' },
    { material: 'prega', espelho: true, d: 'M96.6 56 C93 74 90 96 91.6 119' },
  ],
  coracao: [
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} L77.4 83 C80 75.4 89.4 72.6 95 76 C98 78 99.6 81.6 100 85 C100.4 81.6 102 78 105 76 C110.6 72.6 120 75.4 122.6 83Z`,
    },
    { material: 'prega', espelho: true, d: 'M89.4 75 C87 90 90 106 92.6 119' },
    { material: 'prega', d: 'M100 85 L100 119' },
  ],
  alcas: [
    { material: 'traco', espelho: true, d: 'M86.6 57.2 C87.4 64 88.6 70 90.4 75.4' },
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} L77.4 85 C82 81 87 77.6 90.4 75 C93 80 97 85.6 100 88.6 C103 85.6 107 80 109.6 75 C113 77.6 118 81 122.6 85Z`,
    },
    { material: 'prega', espelho: true, d: 'M82 97 C88 98 94 95.4 99 90.4' },
  ],
}

const COSTAS: Record<Costas, Camada[]> = {
  fechadas: [
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} C78 80 80 70 76.6 60.8 L88 56.6 C92 60.6 108 60.6 112 56.6 L123.4 60.8 C120 70 122 80 122.5 88Z`,
    },
    { material: 'prega', d: 'M100 60 L100 119' },
    { material: 'renda', d: pontos(102.6, 64, 0, 5.4, 10) },
  ],
  renda: [
    {
      material: 'tule',
      d: 'M80 59.4 L88 56.6 C92 60.6 108 60.6 112 56.6 L120 59.4 L119 90 L100 112 L81 90Z',
    },
    {
      material: 'renda',
      d: [64, 70, 76, 82, 88, 94, 100]
        .map((y, i) => pontos(100 - 5 * (6 - Math.max(0, i - 2)) * 0.5 - (i % 2) * 2.5, y, 5, 0, 7 - Math.max(0, i - 2)))
        .join(''),
    },
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} C78 80 80 70 76.6 60.8 L82.4 58.6 C83.6 78 88 98 100 107 C112 98 116.4 78 117.6 58.6 L123.4 60.8 C120 70 122 80 122.5 88Z`,
    },
    { material: 'renda', d: pontos(100, 111, 0, 4, 3) },
  ],
  abertas: [
    { material: 'traco', d: 'M100 60 C99.4 76 99.4 92 100 106' },
    { material: 'traco', espelho: true, d: 'M88.6 72 C91.6 77 92 83 90 88' },
    {
      material: 'tecido',
      d: `M122.5 88 ${LATERAL} C78.6 80 80.4 70 79.6 59.4 L84.6 57.8 C84 78 87 100 100 113 C113 100 116 78 115.4 57.8 L120.4 59.4 C119.6 70 121.4 80 122.5 88Z`,
    },
  ],
}

/* ------------------------------------------------------------- as mangas */

const MANGAS: Record<Manga, Camada[]> = {
  curta: [
    {
      material: 'tecido',
      espelho: true,
      d: 'M80 59.2 C72 61 66 71 61.4 86 C60 91 58.4 95 56.4 98.6 C60 101.6 63.4 99 66.4 101.6 C69.4 99.2 73 101 77.8 96.6 C78 84 80.4 72 80 59.2Z',
    },
    { material: 'prega', espelho: true, d: 'M76.6 63 C71 74 66.8 87 64.4 99.6' },
    { material: 'prega', espelho: true, d: 'M78.8 67 C75.6 78 73 89 71.6 99.6' },
  ],
  'curta-renda': [
    {
      material: 'tule',
      espelho: true,
      d: 'M80 59.2 C73 61 69 66 67.6 74 C66.4 82 65.6 89 64.6 96 C65.6 98.6 68 98.6 68.8 96.6 C69.8 99 72.2 99 73 96.8 C73.8 98.4 75.6 98.2 76.2 96 C77 92 77.6 90 77.6 88 C78 80 80.4 70 80 59.2Z',
    },
    {
      material: 'renda',
      espelho: true,
      d: pontos(76, 65, -1.1, 5, 3) + pontos(72.6, 70, -0.8, 5, 5) + pontos(76, 78, -0.6, 5, 4) + pontos(69.4, 77, -0.6, 5, 4),
    },
  ],
  'tres-quartos': [
    {
      material: 'tecido',
      espelho: true,
      d: 'M80 59.2 C72 61 68 66 66.6 74 C65.4 86 63.6 98 62 108 C60.6 116 59.4 124 58.6 131 C62 133.8 67.6 134.2 70.8 132.2 C72.4 122 73.8 110 75.8 100 C76.8 95 77.6 91 77.6 88 C78 80 80.4 70 80 59.2Z',
    },
    { material: 'prega', espelho: true, d: 'M77.6 88 C75 91 71 92.4 67.4 92' },
    { material: 'prega', espelho: true, d: 'M59.2 126.6 C63 129 68 129.4 71.4 127.6' },
  ],
  'longa-tule': [
    {
      material: 'tule',
      espelho: true,
      d: 'M80 59.2 C70 61 65.4 68 63.6 78 C61.4 92 58 106 55.4 120 C53.6 131 54 141 57 147.6 L66 148.6 C70.6 141 72.6 130 73.6 118 C74.6 108 76.4 98 77.6 88 C78 80 80.4 70 80 59.2Z',
    },
    { material: 'prega', espelho: true, d: 'M74 68 C69.6 90 63 116 61.4 146' },
    { material: 'tecido', espelho: true, d: 'M56.6 147 L66.2 148 L65.6 152 L56.2 151Z' },
  ],
  capa: [
    {
      material: 'tecido',
      espelho: true,
      d: 'M87 57.2 C74 59.6 65.6 69 60 88 C54.6 106 50 124 46.4 142 C51.6 147 57 143.4 62 147 C67 143.8 72.4 146.4 77.4 142 C77.8 124 78 106 79.4 90 C80.6 78 84 67 87 57.2Z',
    },
    { material: 'prega', espelho: true, d: 'M80 62 C69.4 84 60 114 55 144' },
    { material: 'prega', espelho: true, d: 'M83.6 63 C75.6 88 70.4 116 67.6 144.6' },
  ],
}

/* -------------------------------------------------------------- as saias */

/** Saia em A com a barra na altura pedida, e as pernas aparecendo embaixo. */
function saiaEmA(barra: number): Camada[] {
  const abertura = 15 + (barra - 118) * 0.2
  const e = n(100 - abertura)
  const d = n(100 + abertura)
  const meio = n((118 + barra) / 2)
  const prega = (no: number, na: number): Camada => ({
    material: 'prega',
    espelho: true,
    d: `M${100 - no} 124 C${n(100 - no - 1)} ${meio} ${n(100 - abertura * na * 0.86)} ${meio} ${n(100 - abertura * na)} ${n(barra + 2)}`,
  })
  return [
    PERNA,
    SAPATO,
    {
      material: 'tecido',
      d: `M85 118 C81 ${n(118 + (barra - 118) * 0.2)} ${n(100 - abertura * 0.7)} ${meio} ${e} ${barra} C${n(100 - abertura * 0.5)} ${n(barra + 6)} ${n(100 + abertura * 0.5)} ${n(barra + 6)} ${d} ${barra} C${n(100 + abertura * 0.7)} ${meio} 119 ${n(118 + (barra - 118) * 0.2)} 115 118Z`,
    },
    prega(9, 0.62),
    prega(3, 0.22),
  ]
}

/** Da cintura ao quadril, justo: as saias que seguem o corpo começam assim. */
const QUADRIL_E = 'M85 118 C79.6 131 76 145 76 160'
const QUADRIL_D = '124 160 C124 145 120.4 131 115 118Z'

/** Saia reta com a fenda aberta a partir da altura pedida. */
function saiaComFenda(inicio: number, abertura: number): Camada[] {
  return [
    PERNA,
    SAPATO,
    {
      material: 'tecido',
      d: `${QUADRIL_E} C75 220 69 290 63 344 C76 350.6 89 351 101 349 C104 ${n(inicio + (349 - inicio) * 0.55)} 107 ${n(inicio + 30)} 109 ${inicio} C113 ${n(inicio + 30)} ${n(112 + abertura * 0.7)} ${n(inicio + (349 - inicio) * 0.55)} ${n(112 + abertura)} 348 L137 344 C131 290 125 220 ${QUADRIL_D}`,
    },
    { material: 'prega', d: 'M91 126 C88 190 84 280 80 347' },
    { material: 'prega', d: 'M99 126 C98 190 96 280 92 349' },
  ]
}

const SAIAS: Record<Saia, Camada[]> = {
  evase: saiaEmA(345),
  tornozelo: saiaEmA(314),
  midi: saiaEmA(256),
  curta: saiaEmA(198),
  reta: [
    {
      material: 'tecido',
      d: `${QUADRIL_E} C75 220 69 290 63 344 C76 351 89 350 100 351 C111 350 124 351 137 344 C131 290 125 220 ${QUADRIL_D}`,
    },
    { material: 'prega', espelho: true, d: 'M91 126 C88 190 84 280 80 347' },
    { material: 'prega', espelho: true, d: 'M98 126 C97.4 190 96 280 94 350' },
  ],
  'fenda-discreta': saiaComFenda(262, 6),
  'fenda-marcada': saiaComFenda(176, 18),
  sereia: [
    {
      material: 'tecido',
      d: `${QUADRIL_E} C76 192 83 224 84 258 C82 290 68 320 48 341 C62 352 82 348 100 352 C118 348 138 352 152 341 C132 320 118 290 116 258 C117 224 124 192 ${QUADRIL_D}`,
    },
    { material: 'prega', d: 'M84 258 C92 264.6 108 264.6 116 258' },
    { material: 'prega', espelho: true, d: 'M88.6 262 C86 296 76 326 66 347' },
    { material: 'prega', espelho: true, d: 'M95.6 263 C95 296 91 326 86.6 349' },
    { material: 'prega', espelho: true, d: 'M86 126 C82 146 83 180 88 212' },
  ],
  plissada: [
    {
      material: 'tecido',
      d: `M85 118 C80 150 62 250 46 340 ${Array.from({ length: 18 }, (_, i) => `L${n(46 + (i + 1) * 6)} ${n((i % 2 ? 341 : 349) + Math.sin(((i + 1) / 18) * Math.PI) * 4)}`).join(' ')} C138 250 120 150 115 118Z`,
    },
    ...Array.from({ length: 8 }, (_, i): Camada => {
      const p = (i + 1) / 9
      const noQuadril = n(85 + 30 * p)
      const naBarra = n(46 + 12 * (i + 1))
      return {
        material: 'prega',
        d: `M${noQuadril} 122 C${n(noQuadril + (naBarra - noQuadril) * 0.2)} 180 ${n(noQuadril + (naBarra - noQuadril) * 0.7)} 270 ${naBarra} ${n(341 + Math.sin(p * Math.PI) * 4)}`,
      }
    }),
  ],
  drapeada: [
    PERNA,
    SAPATO,
    {
      material: 'tecido',
      d: `${QUADRIL_E} C75 220 70 290 66 343 C76 350 88 350 97 345 C101 300 108 250 121 214 C127 250 131 300 134 343 L139 340 C134 290 126 220 ${QUADRIL_D}`,
    },
    { material: 'prega', d: 'M114.6 121 C108 133 94 141 78 143' },
    { material: 'prega', d: 'M115.8 124 C110 144 94 157 76.4 161' },
    { material: 'prega', d: 'M117 128 C113 156 97 178 75.6 186' },
    { material: 'prega', d: 'M118.4 134 C117 170 102 206 74.4 222' },
    { material: 'prega', d: 'M120 146 C120 190 106 240 73 276' },
    { material: 'prega', d: 'M83 112 C95 108 108 99 117 86' },
    { material: 'prega', d: 'M81.4 106 C92 102 103 94 110 82' },
  ],
  fluida: [
    {
      material: 'tecido',
      d: 'M85 118 C80 140 75 178 70 236 C67 280 58 318 55 343 C64 351 71 344 80 350 C88 345 94 347 101 351 C109 346 115 345 122 350 C130 344 138 351 146 342 C142 318 134 280 131 236 C126 178 120 140 115 118Z',
    },
    { material: 'prega', d: 'M90 124 C92 180 79 232 79 286 C79 312 73 332 70 346' },
    { material: 'prega', d: 'M97 124 C100 184 90 240 92 292 C93 316 90 334 89 347' },
    { material: 'prega', d: 'M104 124 C104 178 113 238 109 292 C108 318 111 334 111 347' },
    { material: 'prega', d: 'M110.6 124 C112 176 123 232 122 286 C122 314 130 332 133 346' },
  ],
  princesa: [
    {
      material: 'tecido',
      d: 'M85 118 C58 124 32 200 12 334 C34 350 66 346 100 352 C134 346 166 350 188 334 C168 200 142 124 115 118Z',
    },
    { material: 'prega', espelho: true, d: 'M88 121 C66 152 44 246 36 342' },
    { material: 'prega', espelho: true, d: 'M92.6 122 C80 170 66 262 60 345' },
    { material: 'prega', espelho: true, d: 'M97 122 C92.6 180 87 270 84 349' },
  ],
  'cauda-curta': [
    {
      material: 'tecido',
      d: `${QUADRIL_E} C76 224 66 292 50 334 C40 358 62 374 98 375 C138 375.6 162 358 150 334 C134 292 124 224 ${QUADRIL_D}`,
    },
    { material: 'prega', espelho: true, d: 'M91 126 C89 210 78 300 64 362' },
    { material: 'prega', d: 'M98 126 C97.6 210 92 300 86 374' },
    { material: 'prega', d: 'M102 126 C102.4 210 108 300 116 374' },
  ],
  'cauda-longa': [
    {
      material: 'tecido',
      d: `${QUADRIL_E} C76 222 64 282 42 330 C20 372 6 396 30 407 C70 420 150 418 186 405 C206 394 176 366 156 330 C136 284 124 222 ${QUADRIL_D}`,
    },
    { material: 'prega', d: 'M89.6 126 C88 214 66 320 28 404' },
    { material: 'prega', d: 'M95 126 C94 214 80 326 64 413' },
    { material: 'prega', d: 'M100 126 C100 214 101 330 104 415' },
    { material: 'prega', d: 'M105 126 C106 214 122 326 146 413' },
    { material: 'prega', d: 'M110.4 126 C112 214 138 318 182 404' },
  ],
}

/* --------------------------------------------------------------- os véus */

const VEUS: Record<Exclude<Veu, 'flores'>, Camada[]> = {
  curto: [
    {
      material: 'tule',
      d: 'M91 9 C76 20 60 62 54 104 C52 116 48 126 45 134 C62 144 80 138 100 142 C120 138 138 144 155 134 C152 126 148 116 146 104 C140 62 124 20 109 9Z',
    },
    { material: 'prega', espelho: true, d: 'M88 22 C76 54 66 100 60 138' },
  ],
  longo: [
    {
      material: 'tule',
      d: 'M91 9 C70 26 52 120 38 216 C30 276 16 324 6 346 C38 360 70 354 100 357 C130 354 162 360 194 346 C184 324 170 276 162 216 C148 120 130 26 109 9Z',
    },
    { material: 'prega', espelho: true, d: 'M87 24 C70 90 48 230 24 350' },
    { material: 'prega', espelho: true, d: 'M84 46 C72 110 58 240 46 354' },
  ],
}

/** Uma flor de cinco pétalas. */
function flor(x: number, y: number, raio: number): string {
  return Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    const ponta = (desvio: number, r: number) => `${n(x + Math.cos(a + desvio) * r)} ${n(y + Math.sin(a + desvio) * r)}`
    return `M${n(x)} ${n(y)} C${ponta(-0.75, raio * 1.15)} ${ponta(-0.35, raio * 1.35)} ${ponta(0, raio * 1.1)} C${ponta(0.35, raio * 1.35)} ${ponta(0.75, raio * 1.15)} ${n(x)} ${n(y)}Z`
  }).join('')
}

const FLORES: Camada[] = [
  { material: 'tecido', d: flor(88.6, 20, 4.4) + flor(91.4, 11.4, 4) + flor(111.4, 20, 4.4) + flor(108.6, 11.4, 4) },
  { material: 'tecido', d: flor(100, 7.6, 5) },
  { material: 'traco', espelho: true, d: 'M87 25 C84 28 83.4 31 84 34 M86 27 C83.6 27 82 28 81 30' },
]

/* ------------------------------------------------------------- a montagem */

/** Número curto, para o desenho não pesar na página. */
function n(valor: number): number {
  return Math.round(valor * 10) / 10
}

/** Uma fileira de pontos: botões e o miolo da renda. */
function pontos(x: number, y: number, dx: number, dy: number, quantos: number): string {
  return Array.from({ length: quantos }, (_, i) => `M${n(x + dx * i)} ${n(y + dy * i)}h.01`).join('')
}

/** As camadas de um croqui, de trás para a frente, e o recorte que aparece. */
export function croqui(nome: NomeCroqui): { quadro: string; camadas: Camada[] } {
  const { quadro, decote = 'v', costas, manga, saia = 'reta', veu }: Desenho = DESENHOS[nome]

  return {
    quadro: QUADROS[quadro],
    camadas: [
      ...(veu && veu !== 'flores' ? VEUS[veu] : []),
      COQUE,
      TRONCO,
      ...(costas ? [NUCA] : [CABECA, CABELO, CLAVICULA]),
      ...SAIAS[saia],
      ...(decote === 'ombro-a-ombro' && !costas ? [BRACO] : []),
      ...(costas ? COSTAS[costas] : DECOTES[decote]),
      ...(decote === 'ombro-a-ombro' && !costas ? [] : [BRACO]),
      ...(manga ? MANGAS[manga] : []),
      ...(veu === 'flores' ? FLORES : []),
    ],
  }
}
