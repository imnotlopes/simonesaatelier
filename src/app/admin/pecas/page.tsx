import Link from 'next/link'

import ListaPecas from '../../../components/admin/ListaPecas'
import { getCategoriasAdmin, getEtiquetas, getPecasAdmin } from '../../../lib/admin/consultas'
import { exigirSessao } from '../../../lib/admin/sessao'

export const metadata = { title: 'Peças' }

export default async function Pecas() {
  await exigirSessao()
  const [pecas, etiquetas, categorias] = await Promise.all([getPecasAdmin(), getEtiquetas(), getCategoriasAdmin()])

  return (
    <main className="flex flex-col gap-6 p-6 lg:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="painel-titulo">Peças</h1>
          <p className="mt-2 text-sm text-cinza">
            O selo, "No site", "Destaque" e a ordem mudam aqui mesmo e valem no site na hora.
          </p>
        </div>
        <Link href="/admin/pecas/nova" className="btn-primario btn-sm">
          Nova peça
        </Link>
      </header>
      <ListaPecas
        pecas={pecas}
        etiquetas={etiquetas.map((e) => e.texto)}
        categorias={categorias.map((c) => ({ slug: c.slug, nome: c.nome }))}
      />
    </main>
  )
}
