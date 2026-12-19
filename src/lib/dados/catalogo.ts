import type { Categoria, Peca } from '../tipos'

/**
 * As contas do catálogo, feitas em memória sobre a leitura única de
 * lib/dados/consultas.ts. Funções puras: servem igual com e sem banco.
 */

export function pecasDaCategoria(pecas: Peca[], categoria: string): Peca[] {
  return pecas.filter((p) => p.categoria === categoria)
}

/** Categorias que de fato têm peça publicada, evitando filtro vazio na tela. */
export function categoriasComPecas(categorias: Categoria[], pecas: Peca[]): Categoria[] {
  return categorias.filter((c) => pecas.some((p) => p.categoria === c.slug))
}

export interface ItemVitrine {
  categoria: string
  rotulo: string
  capa: string
  quantidade: number
}

/**
 * As categorias da home, já com capa e contagem. A capa é a que a Simone
 * escolheu no painel ou, sem ela, a foto da primeira peça da categoria.
 */
export function vitrineDeCategorias(categorias: Categoria[], pecas: Peca[]): ItemVitrine[] {
  return categoriasComPecas(categorias, pecas).map((c) => {
    const doGrupo = pecasDaCategoria(pecas, c.slug)
    return {
      categoria: c.slug,
      rotulo: c.nome,
      capa: c.imagemCapa ?? doGrupo[0].imagens[0],
      quantidade: doGrupo.length,
    }
  })
}

/** O nome de exibição de uma categoria pelo slug ("noiva" → "Noiva"). */
export function rotuloDaCategoria(categorias: Categoria[], slug: string): string {
  return categorias.find((c) => c.slug === slug)?.nome ?? slug
}

/** Até três peças da mesma categoria, sem a própria. */
export function relacionadas(pecas: Peca[], peca: Peca, quantas = 3): Peca[] {
  return pecasDaCategoria(pecas, peca.categoria)
    .filter((outra) => outra.slug !== peca.slug)
    .slice(0, quantas)
}
