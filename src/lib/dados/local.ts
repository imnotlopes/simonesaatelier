import { fotosCasamentos } from '../../data/casamentos'
import { googleNegocio } from '../../data/google'
import { descricoesCategoria, pecas, rotulosCategoria, titulosCategoria, type CategoriaPeca } from '../../data/pecas'
import { videos } from '../../data/youtube'
import { SITE_URL, brand, linkInstagram, linkWhatsApp } from '../brand'
import type { Categoria, LinkPagina, Midia, Peca } from '../tipos'

/**
 * O QUE JÁ ESTAVA NO CÓDIGO, ENQUANTO O SUPABASE NÃO EXISTE.
 * =========================================================
 *
 * src/data/ vira aqui o mesmo formato que o Supabase devolve, para o site
 * funcionar igual com ou sem banco. Os mesmos arquivos são a origem do
 * `npm run seed`, que monta a carga inicial do Supabase: as peças, as fotos
 * dos casamentos e os vídeos entram no painel sem ninguém digitar de novo.
 */

/** A data em que o catálogo foi montado; sem banco não há `created_at`. */
const CRIADO_EM = '2026-08-01T00:00:00.000Z'

export const pecasLocais: Peca[] = pecas.map((p, indice) => ({
  // Sem banco não há uuid: o slug é único e serve de chave.
  id: p.slug,
  slug: p.slug,
  nome: p.nome,
  categoria: p.categoria,
  descricao: p.descricao,
  tamanho: null,
  cor: null,
  destaque: Boolean(p.destaque),
  ativo: true,
  etiqueta: null,
  imagens: p.imagens,
  ordem: indice,
  criadoEm: CRIADO_EM,
}))

export const categoriasLocais: Categoria[] = (Object.keys(rotulosCategoria) as CategoriaPeca[]).map(
  (slug, indice) => ({
    id: slug,
    slug,
    nome: rotulosCategoria[slug],
    titulo: titulosCategoria[slug],
    descricao: descricoesCategoria[slug],
    imagemCapa: null,
    ordem: indice,
  }),
)

/** A foto do topo da home, a mesma que o site usou desde o começo. */
export const IMAGEM_HERO_PADRAO = '/pecas/isabella-minimalista-contemporaneo.webp'

export const midiasLocais: Midia[] = [
  {
    id: 'hero-1',
    tipo: 'hero',
    arquivo: IMAGEM_HERO_PADRAO,
    url: null,
    textoAlt: '',
    legenda: '',
    formato: null,
    ordem: 0,
    ativo: true,
  },
  ...fotosCasamentos.map(
    (foto, indice): Midia => ({
      id: `casamento-${indice}`,
      tipo: 'casamento',
      arquivo: foto.src,
      url: null,
      textoAlt: foto.alt,
      legenda: foto.casal,
      formato: foto.formato,
      ordem: indice,
      ativo: true,
    }),
  ),
  ...videos.map(
    (video, indice): Midia => ({
      id: `video-${indice}`,
      tipo: 'video',
      arquivo: null,
      url: video.link,
      textoAlt: '',
      legenda: video.titulo,
      formato: null,
      ordem: indice,
      ativo: true,
    }),
  ),
]

/**
 * Os botões da página de links antes de a Simone cadastrar os dela. São os
 * caminhos que o site já oferece: conversa, catálogo, Instagram, vídeos e o
 * endereço do atelier.
 */
export const linksLocais: LinkPagina[] = [
  {
    id: 'link-whatsapp',
    titulo: 'Falar no WhatsApp',
    subtitulo: 'Orçamentos e horários',
    icone: 'whatsapp',
    url: linkWhatsApp(brand.whatsapp, `Olá! Vim pelo Instagram do Atelier ${brand.nome} e gostaria de conversar.`),
    ordem: 0,
    ativo: true,
    destaque: true,
  },
  {
    id: 'link-catalogo',
    titulo: 'Ver o catálogo',
    subtitulo: 'Noiva, festa, debutante e mais',
    icone: 'catalogo',
    url: `${SITE_URL}/catalogo`,
    ordem: 1,
    ativo: true,
    destaque: false,
  },
  {
    id: 'link-instagram',
    titulo: 'Instagram',
    subtitulo: brand.instagram,
    icone: 'instagram',
    url: linkInstagram(),
    ordem: 2,
    ativo: true,
    destaque: false,
  },
  {
    id: 'link-youtube',
    titulo: 'Vídeos no YouTube',
    subtitulo: 'Bastidores do atelier',
    icone: 'youtube',
    url: 'https://www.youtube.com/@SimoneSaAtelier',
    ordem: 3,
    ativo: true,
    destaque: false,
  },
  {
    id: 'link-site',
    titulo: 'Conheça o atelier',
    subtitulo: brand.cidade,
    icone: 'site',
    url: `${SITE_URL}/sobre`,
    ordem: 4,
    ativo: true,
    destaque: false,
  },
  {
    id: 'link-mapa',
    titulo: 'Como chegar',
    subtitulo: googleNegocio.endereco,
    icone: 'mapa',
    url: googleNegocio.url,
    ordem: 5,
    ativo: true,
    destaque: false,
  },
]
