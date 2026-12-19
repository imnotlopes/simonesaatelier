import Pagina from '../../components/questionario/Pagina'
import { questionarioCliente } from '../../data/questionarios'
import { metadadosDoQuestionario } from '../../lib/questionario'

export const metadata = metadadosDoQuestionario(questionarioCliente)

export default function PaginaQuestionarioCliente() {
  return <Pagina questionario={questionarioCliente} />
}
