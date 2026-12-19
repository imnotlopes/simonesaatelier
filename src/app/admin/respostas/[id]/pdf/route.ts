import { questionarioDaPagina } from '../../../../../data/questionarios'
import { getResposta } from '../../../../../lib/admin/consultas'
import { exigirSessao } from '../../../../../lib/admin/sessao'
import { responderComPdf } from '../../../../../lib/pdf/respostas'

/** O PDF que a Simone baixa. Só com sessão do painel, como as telas. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await exigirSessao()
  const resposta = await getResposta((await params).id)
  if (!resposta) return new Response('Resposta não encontrada.', { status: 404 })

  const questionario = questionarioDaPagina(resposta.questionario)
  return responderComPdf(resposta.questionario, {
    titulo: questionario?.titulo ?? 'Questionário',
    nome: resposta.nome,
    data: new Date(resposta.created_at),
    conteudo: resposta.conteudo,
    vestido: questionario?.vestido ?? 'preto',
  })
}
