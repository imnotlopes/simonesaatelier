import { AVISO_PADRAO, hojeEmSaoPaulo, type Aviso } from '../aviso'
import { ehCroqui } from '../croquis'
import type { LinhaCategoria, LinhaLink, LinhaMidia, LinhaPeca } from '../dados/linhas'
import { CONFIGURACOES_PADRAO } from '../dados/padrao'
import type { Conteudo, Linha } from '../questionario'
import { clienteServidor } from '../supabase/servidor'
import type { Configuracoes } from '../tipos'
import { ehUuid } from '../utils'

/**
 * AS LEITURAS DO PAINEL.
 * ======================
 *
 * Diferente das do site: usam o cliente com sessão, não passam por cache, e
 * NÃO escondem o que está fora do ar. A Simone precisa ver e editar
 * justamente as peças, fotos e links que tirou do site.
 */

export async function getPecasAdmin(): Promise<LinhaPeca[]> {
  const supabase = await clienteServidor()
  const { data, error } = await supabase
    .from('pecas')
    .select('*')
    .order('ordem', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw new Error(`Falha ao listar as peças: ${error.message}`)
  return data as LinhaPeca[]
}

export async function getPecaAdmin(id: string): Promise<LinhaPeca | null> {
  const supabase = await clienteServidor()
  const { data, error } = await supabase.from('pecas').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(`Falha ao carregar a peça: ${error.message}`)
  return (data as LinhaPeca | null) ?? null
}

export interface CategoriaComTotal extends LinhaCategoria {
  /** Quantas peças estão nela. Zero libera a exclusão. */
  total: number
}

export async function getCategoriasAdmin(): Promise<CategoriaComTotal[]> {
  const supabase = await clienteServidor()
  const [categorias, pecas] = await Promise.all([
    supabase.from('categorias').select('*').order('ordem', { ascending: true }),
    supabase.from('pecas').select('categoria'),
  ])
  if (categorias.error) throw new Error(`Falha ao listar as categorias: ${categorias.error.message}`)

  const contagem = new Map<string, number>()
  for (const p of (pecas.data ?? []) as { categoria: string }[]) {
    contagem.set(p.categoria, (contagem.get(p.categoria) ?? 0) + 1)
  }
  return (categorias.data as LinhaCategoria[]).map((c) => ({ ...c, total: contagem.get(c.slug) ?? 0 }))
}

export interface Etiqueta {
  id: string
  texto: string
  ordem: number
  /** Quantas peças usam este selo hoje. */
  usos: number
}

/**
 * A lista de etiquetas, com o uso de cada uma. Nunca lança: sem a lista, o
 * campo de etiqueta continua aceitando texto livre.
 */
export async function getEtiquetas(): Promise<Etiqueta[]> {
  try {
    const supabase = await clienteServidor()
    const [lista, emUso] = await Promise.all([
      supabase.from('etiquetas').select('id, texto, ordem').order('ordem', { ascending: true }),
      supabase.from('pecas').select('etiqueta').not('etiqueta', 'is', null),
    ])
    if (lista.error) throw lista.error
    const contagem = new Map<string, number>()
    for (const l of (emUso.data ?? []) as { etiqueta: string | null }[]) {
      const t = l.etiqueta?.trim()
      if (t) contagem.set(t, (contagem.get(t) ?? 0) + 1)
    }
    return (lista.data as Omit<Etiqueta, 'usos'>[]).map((e) => ({ ...e, usos: contagem.get(e.texto) ?? 0 }))
  } catch (erro) {
    console.error('Falha ao ler as etiquetas:', erro)
    return []
  }
}

/** As Configurações como estão no banco, com o padrão por baixo do que estiver vazio. */
export async function getConfiguracoesAdmin(): Promise<Configuracoes> {
  const supabase = await clienteServidor()
  const { data } = await supabase.from('configuracoes').select('chave, valor')
  const porChave = new Map(((data ?? []) as { chave: string; valor: Record<string, unknown> }[]).map((l) => [l.chave, l.valor]))
  const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '')
  const contato = porChave.get('contato') ?? {}
  const mensagem = porChave.get('mensagem') ?? {}
  const aviso = porChave.get('aviso') ?? {}
  return {
    contato: {
      whatsapp: texto(contato.whatsapp) || CONFIGURACOES_PADRAO.contato.whatsapp,
      whatsappExibicao: texto(contato.whatsappExibicao) || CONFIGURACOES_PADRAO.contato.whatsappExibicao,
      instagram: texto(contato.instagram) || CONFIGURACOES_PADRAO.contato.instagram,
    },
    mensagemPeca: texto(mensagem.peca) || CONFIGURACOES_PADRAO.mensagemPeca,
    aviso: {
      ...AVISO_PADRAO,
      ativo: aviso.ativo === true,
      texto: texto(aviso.texto),
      link: texto(aviso.link),
      inicio: texto(aviso.inicio),
      fim: texto(aviso.fim),
    } satisfies Aviso,
  }
}

/** Todas as imagens do site, inclusive as desligadas. */
export async function getMidiasAdmin(): Promise<LinhaMidia[]> {
  const supabase = await clienteServidor()
  const { data, error } = await supabase
    .from('midias')
    .select('*')
    .order('tipo', { ascending: true })
    .order('ordem', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw new Error(`Falha ao carregar as imagens do site: ${error.message}`)
  return data as LinhaMidia[]
}

export interface LinkComCliques extends LinhaLink {
  /** Cliques dos últimos 30 dias. */
  cliques: number
}

/** Todos os botões da página de links, com os cliques de cada um. */
export async function getLinksAdmin(): Promise<LinkComCliques[]> {
  const supabase = await clienteServidor()
  const desde = new Date(Date.now() - DIAS_DO_RESUMO * 24 * 60 * 60 * 1000).toISOString()
  const [links, cliques] = await Promise.all([
    supabase.from('links').select('*').order('ordem', { ascending: true }).order('created_at', { ascending: true }),
    supabase.from('eventos').select('link_id').eq('tipo', 'clique_link').gte('created_at', desde),
  ])
  if (links.error) throw new Error(`Falha ao carregar os links: ${links.error.message}`)

  const contagem = new Map<string, number>()
  for (const e of (cliques.data ?? []) as { link_id: string | null }[]) {
    if (e.link_id) contagem.set(e.link_id, (contagem.get(e.link_id) ?? 0) + 1)
  }
  return (links.data as LinhaLink[]).map((l) => ({ ...l, cliques: contagem.get(l.id) ?? 0 }))
}

/* ------------------------------------------------------------- respostas */

export interface RespostaNaLista {
  id: string
  /** "noiva", "mae" ou "cliente". */
  questionario: string
  nome: string
  telefone: string | null
  lida: boolean
  created_at: string
}

export interface Resposta extends RespostaNaLista {
  conteudo: Conteudo
}

const COLUNAS_DA_LISTA = 'id, questionario, nome, telefone, lida, created_at'

/** As respostas dos questionários, da mais nova para a mais antiga. */
export async function getRespostas(): Promise<RespostaNaLista[]> {
  const supabase = await clienteServidor()
  const { data, error } = await supabase
    .from('respostas')
    .select(COLUNAS_DA_LISTA)
    .order('created_at', { ascending: false })
  if (error) throw new Error(`Falha ao listar as respostas: ${error.message}`)
  return data as RespostaNaLista[]
}

export async function getResposta(id: string): Promise<Resposta | null> {
  if (!ehUuid(id)) return null
  const supabase = await clienteServidor()
  const { data, error } = await supabase.from('respostas').select(`${COLUNAS_DA_LISTA}, conteudo`).eq('id', id).maybeSingle()
  if (error) throw new Error(`Falha ao carregar a resposta: ${error.message}`)
  if (!data) return null
  const { conteudo, ...resto } = data as RespostaNaLista & { conteudo: unknown }
  return { ...resto, conteudo: lerConteudo(conteudo) }
}

/**
 * O envio é aberto ao público, então o que está no banco pode ter vindo de
 * fora do site: aqui só passa o que tem o formato certo.
 */
function lerConteudo(valor: unknown): Conteudo {
  const origem = (valor && typeof valor === 'object' ? valor : {}) as Record<string, unknown>
  const linhas = (lista: unknown): Linha[] =>
    (Array.isArray(lista) ? lista : []).flatMap((l) =>
      typeof l?.rotulo === 'string' && typeof l?.valor === 'string'
        ? {
            rotulo: l.rotulo,
            valor: l.valor,
            // Vira nome de arquivo no PDF, então não pode ter ponto nem barra.
            foto: typeof l.foto === 'string' && /^[a-z0-9-]+$/.test(l.foto) ? l.foto : undefined,
            croqui: ehCroqui(l.croqui) ? l.croqui : undefined,
          }
        : [],
    )
  return { cliente: linhas(origem.cliente), vestido: linhas(origem.vestido) }
}

/** Quantas a Simone ainda não abriu, para o número no menu. Nunca lança: o menu não pode derrubar o painel. */
export async function contarRespostasNovas(): Promise<number> {
  const supabase = await clienteServidor()
  const { count, error } = await supabase.from('respostas').select('id', { count: 'exact', head: true }).eq('lida', false)
  if (error) console.error('Falha ao contar as respostas novas:', error.message)
  return count ?? 0
}

/* ------------------------------------------------------------ resultados */

export interface DiaDeCliques {
  /** "2026-09-24", no fuso de São Paulo */
  dia: string
  cliques: number
}

export interface PecaNoRanking {
  id: string
  nome: string
  slug: string
  visitas: number
  cliques: number
}

export interface LinkNoRanking {
  id: string
  titulo: string
  cliques: number
}

export interface Resumo {
  pecasNoAr: number
  visitas: number
  cliquesWhatsapp: number
  cliquesLinks: number
  porDia: DiaDeCliques[]
  ranking: PecaNoRanking[]
  links: LinkNoRanking[]
  vazio: boolean
}

export const DIAS_DO_RESUMO = 30

const UM_DIA = 24 * 60 * 60 * 1000

/**
 * Os números da tela de Resultados, dos últimos 30 dias, todos tirados de
 * `eventos`. Todo dia do período entra no gráfico, inclusive os sem clique:
 * pular os dias vazios faria a linha mentir. Os dias são contados no fuso de
 * São Paulo: um clique às 22h é do dia em que a Simone estava acordada.
 */
export async function getResumo(): Promise<Resumo> {
  const supabase = await clienteServidor()
  const agora = Date.now()

  const porDia = new Map<string, number>()
  for (let i = DIAS_DO_RESUMO - 1; i >= 0; i--) porDia.set(hojeEmSaoPaulo(new Date(agora - i * UM_DIA)), 0)
  // Um dia a mais na consulta, para não perder a madrugada do primeiro dia;
  // o que cair fora do período é descartado abaixo.
  const desde = new Date(agora - DIAS_DO_RESUMO * UM_DIA).toISOString()

  const [eventos, noAr] = await Promise.all([
    supabase
      .from('eventos')
      .select('tipo, created_at, peca_id, link_id, peca:pecas(nome, slug), link:links(titulo)')
      .gte('created_at', desde),
    supabase.from('pecas').select('id', { count: 'exact', head: true }).eq('ativo', true),
  ])
  if (eventos.error) throw new Error(`Falha ao ler os números: ${eventos.error.message}`)

  const linhas = (
    eventos.data as unknown as {
      tipo: string
      created_at: string
      peca_id: string | null
      link_id: string | null
      peca: { nome: string; slug: string } | null
      link: { titulo: string } | null
    }[]
  ).filter((l) => porDia.has(hojeEmSaoPaulo(new Date(l.created_at))))

  const porPeca = new Map<string, PecaNoRanking>()
  const porLink = new Map<string, LinkNoRanking>()
  let visitas = 0
  let cliquesWhatsapp = 0
  let cliquesLinks = 0

  for (const l of linhas) {
    if (l.tipo === 'visita_peca') visitas++
    if (l.tipo === 'clique_whatsapp') {
      cliquesWhatsapp++
      const dia = hojeEmSaoPaulo(new Date(l.created_at))
      porDia.set(dia, (porDia.get(dia) ?? 0) + 1)
    }
    if (l.tipo === 'clique_link') {
      cliquesLinks++
      if (l.link_id && l.link) {
        const atual = porLink.get(l.link_id) ?? { id: l.link_id, titulo: l.link.titulo, cliques: 0 }
        atual.cliques++
        porLink.set(l.link_id, atual)
      }
    }
    if (l.peca_id && l.peca) {
      const atual = porPeca.get(l.peca_id) ?? { id: l.peca_id, ...l.peca, visitas: 0, cliques: 0 }
      if (l.tipo === 'visita_peca') atual.visitas++
      if (l.tipo === 'clique_whatsapp') atual.cliques++
      porPeca.set(l.peca_id, atual)
    }
  }

  return {
    pecasNoAr: noAr.count ?? 0,
    visitas,
    cliquesWhatsapp,
    cliquesLinks,
    porDia: [...porDia.entries()].map(([dia, cliques]) => ({ dia, cliques })),
    ranking: [...porPeca.values()].sort((a, b) => b.visitas - a.visitas || b.cliques - a.cliques).slice(0, 10),
    links: [...porLink.values()].sort((a, b) => b.cliques - a.cliques).slice(0, 6),
    vazio: linhas.length === 0,
  }
}

/** Estilos, tamanhos e cores já usados, sem repetir, para o formulário sugerir. */
export function sugestoesDasPecas(pecas: LinhaPeca[]) {
  const unicos = (valores: (string | null)[]) =>
    [...new Set(valores.map((v) => v?.trim()).filter((v): v is string => Boolean(v)))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    )
  return {
    estilos: unicos(pecas.map((p) => p.descricao)),
    tamanhos: unicos(pecas.map((p) => p.tamanho)),
    cores: unicos(pecas.map((p) => p.cor)),
  }
}
