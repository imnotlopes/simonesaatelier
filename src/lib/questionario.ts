import type { Metadata } from 'next'

import type { NomeCroqui, Vestido } from './croquis'

/**
 * O FORMATO DOS QUESTIONÁRIOS.
 * ============================
 *
 * As perguntas moram em src/data/questionarios.ts e a tela em
 * components/questionario/. Aqui ficam o formato das duas pontas e o que
 * chega à Simone: as respostas no painel, no PDF e na mensagem do WhatsApp.
 */

export interface Opcao {
  /** O texto da opção. É também o que chega à Simone. */
  texto: string
  /** O nome do arquivo em public/questionario/, sem o `.jpg`. */
  foto?: string
  /** O desenho, para a opção que não tem foto. */
  croqui?: NomeCroqui
  /** Amostra de cor, em hexadecimal. `varias` é para "Outra cor". */
  cor?: string
}

export interface Campo {
  id: string
  rotulo: string
  /** Como aparece no resumo e para a Simone. */
  resumo: string
  exemplo: string
  tipo?: 'texto' | 'telefone' | 'longo'
  /** O preenchimento automático do celular (`name`, `tel`, `address-level2`). */
  preencher?: string
  /** Só aparece quando esta opção da pergunta está marcada. */
  quando?: string
  /** O aviso de quando falta. Presente, a pergunta não pode ser pulada. */
  falta?: string
}

export interface Pergunta {
  id: string
  titulo: string
  /** Como aparece no resumo e para a Simone. */
  resumo: string
  dica?: string
  opcoes?: Opcao[]
  /** Pode marcar mais de uma. Não combina com imagem: o PDF mostra uma por resposta. */
  varias?: boolean
  campos?: Campo[]
  /** Pergunta sobre o vestido: em branco, vai como pedido de sugestão. */
  sugestao?: boolean
}

export interface Questionario {
  /** O endereço da página: `/questionario-noiva`. */
  caminho: string
  titulo: string
  abertura: string
  despedida: string
  capa: { arquivo: string; descricao: string; foco?: string }
  /** O vestido dos croquis: branco para a noiva, preto para as outras. */
  vestido: Vestido
  perguntas: Pergunta[]
}

/** O que a cliente marcou (pelo id da pergunta) e escreveu (pelo id do campo). */
export type Respostas = Record<string, string[]>

/** Uma pergunta respondida, como a Simone lê. */
export interface Linha {
  rotulo: string
  valor: string
  /** A imagem da opção marcada, que sai no PDF junto da resposta. */
  foto?: string
  croqui?: NomeCroqui
}

/** As respostas prontas para ler: quem é a cliente, e o vestido que ela quer. */
export interface Conteudo {
  cliente: Linha[]
  vestido: Linha[]
}

/** Quanto cabe num campo curto e num campo longo. */
export const LIMITE_CURTO = 120
export const LIMITE_LONGO = 500

export const SUGESTAO = 'ainda não sei, quero sua sugestão'
const SEM_RESPOSTA = 'não respondi'

/** O texto de um campo, numa linha só. */
export function escrito(respostas: Respostas, id: string): string {
  return (respostas[id]?.[0] ?? '').replace(/\s+/g, ' ').trim()
}

/** Os campos que estão na tela: os fixos e os da opção marcada. */
export function camposVisiveis(pergunta: Pergunta, respostas: Respostas): Campo[] {
  const marcadas = respostas[pergunta.id] ?? []
  return (pergunta.campos ?? []).filter((c) => !c.quando || marcadas.includes(c.quando))
}

export function respondida(pergunta: Pergunta, respostas: Respostas): boolean {
  if ((respostas[pergunta.id] ?? []).length > 0) return true
  return camposVisiveis(pergunta, respostas).some((c) => escrito(respostas, c.id) !== '')
}

/** As linhas de uma pergunta: a opção marcada e o que foi escrito nela. */
export function linhasDaPergunta(pergunta: Pergunta, respostas: Respostas): Linha[] {
  const campos = camposVisiveis(pergunta, respostas).map((c) => ({ rotulo: c.resumo, valor: escrito(respostas, c.id) }))
  if (!pergunta.opcoes) return campos.map((c) => ({ ...c, valor: c.valor || SEM_RESPOSTA }))

  const marcadas = respostas[pergunta.id] ?? []
  const preenchidos = campos.filter((c) => c.valor)
  if (marcadas.length > 0) {
    const { foto, croqui } = pergunta.opcoes.find((o) => o.texto === marcadas[0]) ?? {}
    return [{ rotulo: pergunta.resumo, valor: marcadas.join('; '), foto, croqui }, ...preenchidos]
  }
  if (preenchidos.length > 0) return preenchidos
  return [{ rotulo: pergunta.resumo, valor: pergunta.sugestao ? SUGESTAO : SEM_RESPOSTA }]
}

/** O fim do endereço (`noiva`), que é como a resposta fica marcada no banco. */
export const paginaDoQuestionario = ({ caminho }: Questionario) => caminho.replace('/questionario-', '')

/**
 * AS RESPOSTAS PRONTAS PARA A SIMONE LER.
 *
 * Quem é a cliente vem primeiro, depois como ela chegou ao atelier, e o
 * vestido num bloco separado.
 */
export function montarConteudo(questionario: Questionario, respostas: Respostas): Conteudo {
  const linhas = (perguntas: Pergunta[]) => perguntas.flatMap((p) => linhasDaPergunta(p, respostas))
  const deQuem = ['quem', 'conheceu'].flatMap((id) => questionario.perguntas.filter((p) => p.id === id))
  return {
    cliente: linhas(deQuem),
    vestido: linhas(questionario.perguntas.filter((p) => !deQuem.includes(p))),
  }
}

/** As mesmas respostas em mensagem, para quando o envio direto falha. Os asteriscos são o negrito do WhatsApp. */
export function montarMensagem(questionario: Questionario, respostas: Respostas): string {
  const { cliente, vestido } = montarConteudo(questionario, respostas)
  const bloco = (linhas: Linha[]) => linhas.map((l) => `*${l.rotulo}:* ${l.valor}`).join('\n')
  return [`Olá, Simone! Respondi o ${questionario.titulo}.`, bloco(cliente), bloco(vestido)].join('\n\n')
}

/**
 * Do que chegou de fora, só o que existe no questionário: opção que está na
 * lista e texto no tamanho que o campo deixa. O servidor não confia no que o
 * navegador manda.
 */
export function limparRespostas(questionario: Questionario, bruto: unknown): Respostas {
  const origem = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>
  const textos = (id: string) => {
    const valor = origem[id]
    return Array.isArray(valor) ? valor.filter((v): v is string => typeof v === 'string') : []
  }

  const limpas: Respostas = {}
  for (const pergunta of questionario.perguntas) {
    const enviadas = textos(pergunta.id)
    const marcadas = (pergunta.opcoes ?? []).map((o) => o.texto).filter((t) => enviadas.includes(t))
    if (marcadas.length > 0) limpas[pergunta.id] = pergunta.varias ? marcadas : marcadas.slice(0, 1)
    for (const campo of pergunta.campos ?? []) {
      const texto = textos(campo.id)[0]?.slice(0, campo.tipo === 'longo' ? LIMITE_LONGO : LIMITE_CURTO)
      if (texto?.trim()) limpas[campo.id] = [texto]
    }
  }
  return limpas
}

/**
 * Fora da busca do Google: é página para quem recebeu o link. O título e a
 * foto são os que aparecem na prévia quando a Simone manda no WhatsApp.
 */
export function metadadosDoQuestionario({ titulo, caminho }: Questionario): Metadata {
  const completo = `${titulo} | Simone Sá Atelier`
  const description = 'Me conte como você imagina o seu vestido. Suas respostas chegam direto para mim.'
  return {
    title: { absolute: completo },
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: caminho },
    openGraph: {
      title: completo,
      description,
      url: caminho,
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Atelier Simone Sá, alta-costura sob medida' }],
    },
  }
}
