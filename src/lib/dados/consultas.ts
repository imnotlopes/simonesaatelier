import { unstable_cache } from 'next/cache'

import { AVISO_PADRAO, type Aviso } from '../aviso'
import { supabaseConfigurado } from '../supabase/env'
import { clientePublico } from '../supabase/publico'
import type { Categoria, Configuracoes, LinkPagina, Midia, Peca, TipoMidia } from '../tipos'
import {
  categoriaDaLinha,
  linkDaLinha,
  midiaDaLinha,
  pecaDaLinha,
  type LinhaCategoria,
  type LinhaLink,
  type LinhaMidia,
  type LinhaPeca,
} from './linhas'
import { categoriasLocais, linksLocais, midiasLocais, pecasLocais } from './local'
import { CONFIGURACOES_PADRAO } from './padrao'

/**
 * AS LEITURAS DO SITE PÚBLICO.
 * ============================
 *
 * O catálogo inteiro é lido de uma vez e filtrado em memória (ver
 * lib/dados/catalogo.ts). São dezenas de peças, não milhares: uma consulta
 * só, guardada em cache, sai mais barata que uma consulta por categoria, e a
 * contagem de cada categoria bate sempre com a lista.
 *
 * CACHE POR ETIQUETA
 * ------------------
 * Cada leitura fica guardada com uma etiqueta (`pecas`, `categorias`,
 * `configuracoes`, `midias`, `links`). O painel, ao salvar, limpa a etiqueta
 * correspondente (ver src/app/admin/acoes/), e a mudança aparece no site na
 * hora. A revalidação de uma hora é só a rede de segurança.
 *
 * SEM SUPABASE
 * ------------
 * Enquanto as variáveis não existem, tudo vem de src/data/. O site é o
 * mesmo; só o painel fica indisponível.
 */

export const ETIQUETA_PECAS = 'pecas'
export const ETIQUETA_CATEGORIAS = 'categorias'
export const ETIQUETA_CONFIGURACOES = 'configuracoes'
export const ETIQUETA_MIDIAS = 'midias'
export const ETIQUETA_LINKS = 'links'

const UMA_HORA = 3600

/* ----------------------------------------------------------------- peças */

async function lerPecas(): Promise<Peca[]> {
  const { data, error } = await clientePublico()
    .from('pecas')
    .select('*')
    .eq('ativo', true)
    .order('ordem', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) throw new Error(`Falha ao ler o catálogo: ${error.message}`)
  // Peça sem nenhuma foto fica guardada no painel mas não entra no site: um
  // quadrado cinza no catálogo não mostra nada.
  return (data as LinhaPeca[]).map(pecaDaLinha).filter((p) => p.imagens.length > 0)
}

const pecasEmCache = unstable_cache(lerPecas, ['pecas'], { revalidate: UMA_HORA, tags: [ETIQUETA_PECAS] })

/** Todas as peças publicadas, na ordem do catálogo. */
export async function getPecas(): Promise<Peca[]> {
  return supabaseConfigurado() ? pecasEmCache() : pecasLocais
}

export async function getPecaPorSlug(slug: string): Promise<Peca | null> {
  const pecas = await getPecas()
  return pecas.find((p) => p.slug === slug) ?? null
}

/* ------------------------------------------------------------ categorias */

async function lerCategorias(): Promise<Categoria[]> {
  const { data, error } = await clientePublico().from('categorias').select('*').order('ordem', { ascending: true })
  if (error) throw new Error(`Falha ao ler as categorias: ${error.message}`)
  return (data as LinhaCategoria[]).map(categoriaDaLinha)
}

const categoriasEmCache = unstable_cache(lerCategorias, ['categorias'], {
  revalidate: UMA_HORA,
  tags: [ETIQUETA_CATEGORIAS],
})

/** Todas as categorias, na ordem do painel, inclusive as que estão sem peça. */
export async function getCategorias(): Promise<Categoria[]> {
  return supabaseConfigurado() ? categoriasEmCache() : categoriasLocais
}

/* --------------------------------------------------------- configurações */

function objeto(valor: unknown): Record<string, unknown> {
  return valor && typeof valor === 'object' && !Array.isArray(valor) ? (valor as Record<string, unknown>) : {}
}

/** Campo vazio no banco não apaga o padrão: só texto preenchido vale. */
function preenchidos(valor: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(valor).filter((par): par is [string, string] => typeof par[1] === 'string' && par[1].trim() !== ''),
  )
}

/** O aviso é lido campo a campo: texto vazio aqui é escolha, não falta. */
function avisoDoBanco(valor: unknown): Aviso {
  const bruto = objeto(valor)
  const texto = (campo: keyof Aviso) => (typeof bruto[campo] === 'string' ? (bruto[campo] as string) : '')
  return {
    ...AVISO_PADRAO,
    ativo: bruto.ativo === true,
    texto: texto('texto'),
    link: texto('link'),
    inicio: texto('inicio'),
    fim: texto('fim'),
  }
}

async function lerConfiguracoes(): Promise<Configuracoes> {
  try {
    const { data, error } = await clientePublico().from('configuracoes').select('chave, valor')
    if (error) throw error
    const porChave = new Map((data ?? []).map((l: { chave: string; valor: unknown }) => [l.chave, l.valor]))
    const contato = preenchidos(objeto(porChave.get('contato')))
    const mensagem = preenchidos(objeto(porChave.get('mensagem')))
    return {
      contato: { ...CONFIGURACOES_PADRAO.contato, ...contato },
      mensagemPeca: mensagem.peca ?? CONFIGURACOES_PADRAO.mensagemPeca,
      aviso: avisoDoBanco(porChave.get('aviso')),
    }
  } catch (erro) {
    // O rodapé e o WhatsApp aparecem em toda página: banco fora do ar cai no
    // padrão em vez de derrubar o site.
    console.error('Falha ao ler as configurações:', erro)
    return CONFIGURACOES_PADRAO
  }
}

const configuracoesEmCache = unstable_cache(lerConfiguracoes, ['configuracoes'], {
  revalidate: UMA_HORA,
  tags: [ETIQUETA_CONFIGURACOES],
})

export async function getConfiguracoes(): Promise<Configuracoes> {
  return supabaseConfigurado() ? configuracoesEmCache() : CONFIGURACOES_PADRAO
}

/* ---------------------------------------------------------------- mídias */

async function lerMidias(): Promise<Midia[]> {
  try {
    const { data, error } = await clientePublico()
      .from('midias')
      .select('*')
      .eq('ativo', true)
      .order('ordem', { ascending: true })
      .order('created_at', { ascending: true })
    if (error) throw error
    return (data as LinhaMidia[]).map(midiaDaLinha)
  } catch (erro) {
    // Nunca derruba a home: sem as mídias, a seção some sozinha e o topo usa
    // a foto padrão.
    console.error('Falha ao ler as imagens do site:', erro)
    return []
  }
}

const midiasEmCache = unstable_cache(lerMidias, ['midias'], { revalidate: UMA_HORA, tags: [ETIQUETA_MIDIAS] })

/** As imagens ligadas de uma seção do site, na ordem que a Simone definiu. */
export async function getMidias(tipo: TipoMidia): Promise<Midia[]> {
  const todas = supabaseConfigurado() ? await midiasEmCache() : midiasLocais
  return todas.filter((m) => m.tipo === tipo)
}

/* ----------------------------------------------------------------- links */

async function lerLinks(): Promise<LinkPagina[]> {
  try {
    const { data, error } = await clientePublico()
      .from('links')
      .select('*')
      .eq('ativo', true)
      .order('ordem', { ascending: true })
      .order('created_at', { ascending: true })
    if (error) throw error
    return (data as LinhaLink[]).map(linkDaLinha)
  } catch (erro) {
    console.error('Falha ao ler os links:', erro)
    return []
  }
}

const linksEmCache = unstable_cache(lerLinks, ['links'], { revalidate: UMA_HORA, tags: [ETIQUETA_LINKS] })

/** Os botões da página de links, só os ligados, na ordem do painel. */
export async function getLinks(): Promise<LinkPagina[]> {
  return supabaseConfigurado() ? linksEmCache() : linksLocais
}
