import Pagina from '../../components/questionario/Pagina'
import { questionarioMae } from '../../data/questionarios'
import { metadadosDoQuestionario } from '../../lib/questionario'

export const metadata = metadadosDoQuestionario(questionarioMae)

export default function PaginaQuestionarioMae() {
  return <Pagina questionario={questionarioMae} />
}
