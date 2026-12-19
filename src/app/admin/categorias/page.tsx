import PainelCategorias from '../../../components/admin/PainelCategorias'
import { getCategoriasAdmin } from '../../../lib/admin/consultas'
import { exigirSessao } from '../../../lib/admin/sessao'

export const metadata = { title: 'Categorias' }

export default async function Categorias() {
  await exigirSessao()
  const categorias = await getCategoriasAdmin()

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header>
        <h1 className="painel-titulo">Categorias</h1>
        <p className="mt-2 max-w-prose text-sm text-cinza">
          A ordem daqui é a ordem das capas na página inicial e dos filtros do catálogo. Cada peça mora numa
          categoria, escolhida no cadastro dela.
        </p>
      </header>
      <PainelCategorias categorias={categorias} />
    </main>
  )
}
