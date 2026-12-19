import { questionarioDaPagina } from '../../../data/questionarios'
import { responderComPdf } from '../../../lib/pdf/respostas'
import { escrito, limparRespostas, montarConteudo } from '../../../lib/questionario'

/**
 * O PDF que a cliente baixa no fim do questionário.
 *
 * Sai do que o celular dela acabou de mandar, e não do banco: assim não
 * existe endereço público que abra as respostas de alguém.
 */
export async function POST(request: Request) {
  const formulario = await request.formData().catch(() => null)
  const pagina = String(formulario?.get('pagina') ?? '')
  const questionario = questionarioDaPagina(pagina)
  if (!questionario) return naoDeu()

  const respostas = limparRespostas(questionario, lerJson(formulario?.get('respostas')))
  const nome = escrito(respostas, 'nome')
  if (!nome) return naoDeu()

  return responderComPdf(pagina, {
    titulo: questionario.titulo,
    nome,
    data: new Date(),
    conteudo: montarConteudo(questionario, respostas),
    vestido: questionario.vestido,
  })
}

function lerJson(valor: FormDataEntryValue | null | undefined): unknown {
  try {
    return typeof valor === 'string' ? JSON.parse(valor) : null
  } catch {
    return null
  }
}

const naoDeu = () =>
  new Response('Não consegui montar o PDF. Volte para o questionário e toque em baixar de novo.', {
    status: 400,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
