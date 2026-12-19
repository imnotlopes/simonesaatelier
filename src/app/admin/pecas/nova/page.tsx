import Link from 'next/link'

import FormularioPeca from '../../../../components/admin/FormularioPeca'
import { getCategoriasAdmin, getEtiquetas, getPecasAdmin, sugestoesDasPecas } from '../../../../lib/admin/consultas'
import { pecaVazia } from '../../../../lib/admin/peca'
import { exigirSessao } from '../../../../lib/admin/sessao'

export const metadata = { title: 'Nova peça' }

export default async function NovaPeca() {
  await exigirSessao()
  const [pecas, categorias, etiquetas] = await Promise.all([getPecasAdmin(), getCategoriasAdmin(), getEtiquetas()])

  if (categorias.length === 0) {
    return (
      <main className="flex flex-col gap-4 p-6 lg:p-10">
        <h1 className="painel-titulo">Nova peça</h1>
        <p className="text-sm text-cinza">Toda peça mora numa categoria, e ainda não há nenhuma.</p>
        <Link href="/admin/categorias" className="btn-primario btn-sm self-start">
          Criar uma categoria
        </Link>
      </main>
    )
  }

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header>
        <h1 className="painel-titulo">Nova peça</h1>
        <p className="mt-2 text-sm text-cinza">O nome e uma foto bastam para a peça entrar no site. O resto pode vir depois.</p>
      </header>
      <FormularioPeca
        inicial={pecaVazia(categorias[0].slug)}
        categorias={categorias.map((c) => ({ slug: c.slug, nome: c.nome }))}
        etiquetas={etiquetas.map((e) => e.texto)}
        sugestoes={sugestoesDasPecas(pecas)}
      />
    </main>
  )
}
