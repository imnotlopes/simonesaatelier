import Pagina from '../../components/questionario/Pagina'
import { questionarioNoiva } from '../../data/questionarios'
import { metadadosDoQuestionario } from '../../lib/questionario'

export const metadata = metadadosDoQuestionario(questionarioNoiva)

export default function PaginaQuestionarioNoiva() {
  return <Pagina questionario={questionarioNoiva} />
}
