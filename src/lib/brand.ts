/**
 * Constantes da marca: fonte única de verdade.
 * Tudo que é "identidade" mora aqui; nenhum componente deve hardcodar nome
 * ou endereço do atelier.
 *
 * WhatsApp e Instagram também estão aqui, mas como VALOR PADRÃO: o que vale
 * no site é o que a Simone salvar em Configurações, no painel. Ver
 * lib/dados/padrao.ts.
 */
export const brand = {
  /**
   * Nome corrente. Use em texto que a cliente lê como conversa:
   * mensagens de WhatsApp, descrições, meta tags.
   */
  nome: 'Simone Sá',

  /**
   * Nome com o símbolo de marca registrada no INPI, como aparece na logo.
   * Use onde a marca é exibida como marca: assinatura do cabeçalho,
   * rodapé, aviso de direitos. Fora daí, prefira `nome`: o ® no meio de
   * uma frase de WhatsApp fica estranho.
   */
  nomeRegistrado: 'Simone Sá®',

  subtitulo: 'Atelier',

  instagram: '@simonesaatelier',

  /** Formato internacional, apenas dígitos: 55 + DDD + número. */
  whatsapp: '5531988843406',
  /** Mesmo número, formatado para leitura. */
  whatsappExibicao: '(31) 98884-3406',

  cidade: 'Timóteo, MG',
  email: '',
} as const

/** Título usado como sufixo em todas as páginas. */
export const TITULO_BASE = 'Simone Sá Atelier | Alta-costura sob medida'

/**
 * O endereço do site no ar. Com `www`, porque o endereço sem `www` redireciona
 * para ele.
 *
 * Usado nas URLs canônicas, no sitemap, no link que vai na mensagem do
 * WhatsApp e nas imagens de Open Graph, que precisam ser absolutas: robô de
 * preview não resolve caminho relativo. Sem barra no final.
 */
export const SITE_URL = 'https://www.simonesaatelier.com.br'

export const navegacao = [
  { href: '/', rotulo: 'Início' },
  { href: '/catalogo', rotulo: 'Catálogo' },
  { href: '/sobre', rotulo: 'Sobre' },
] as const

/** URL do perfil no Instagram, derivada do @. */
export function linkInstagram(instagram: string = brand.instagram): string {
  return `https://instagram.com/${instagram.replace(/^@/, '')}`
}

/**
 * Monta o link de conversa no WhatsApp com mensagem pré-preenchida.
 *
 * @example
 * linkWhatsApp('5531988843406', 'Olá! Tenho interesse na peça Kelly.')
 * // → https://wa.me/5531988843406?text=Ol%C3%A1!%20Tenho%20interesse...
 */
export function linkWhatsApp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}
