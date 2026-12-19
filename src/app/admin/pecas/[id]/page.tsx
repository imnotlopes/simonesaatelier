import { notFound } from 'next/navigation'

import FormularioPeca from '../../../../components/admin/FormularioPeca'
import {
  getCategoriasAdmin,
  getEtiquetas,
  getPecaAdmin,
  getPecasAdmin,
  sugestoesDasPecas,
} from '../../../../lib/admin/consultas'
import { dadosDaLinha } from '../../../../lib/admin/peca'
import { exigirSessao } from '../../../../lib/admin/sessao'

export const metadata = { title: 'Editar peça' }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function EditarPeca({ params }: { params: Promise<{ id: string }> }) {
  await exigirSessao()
  const { id } = await params
  // Endereço digitado errado não vira erro do banco: vira "não encontrada".
  if (!UUID.test(id)) notFound()
  const peca = await getPecaAdmin(id)
  if (!peca) notFound()

  const [pecas, categorias, etiquetas] = await Promise.all([getPecasAdmin(), getCategoriasAdmin(), getEtiquetas()])
  const nomeCategoria = categorias.find((c) => c.slug === peca.categoria)?.nome ?? peca.categoria

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header>
        <span className="painel-rotulo">{nomeCategoria}</span>
        <h1 className="painel-titulo mt-2">{peca.nome}</h1>
        {peca.ativo && (peca.imagens ?? []).length > 0 ? (
          <a
            href={`/peca/${peca.slug}`}
            target="_blank"
            className="mt-2 inline-block text-sm text-cinza underline underline-offset-4"
          >
            Ver como está no site
          </a>
        ) : (
          <p className="mt-2 text-sm text-cinza">
            {peca.ativo
              ? 'Ainda não aparece no site: falta pelo menos uma foto.'
              : 'Fora do site: a chave "Mostrar no site" está desligada.'}
          </p>
        )}
      </header>
      <FormularioPeca
        id={peca.id}
        inicial={dadosDaLinha(peca)}
        categorias={categorias.map((c) => ({ slug: c.slug, nome: c.nome }))}
        etiquetas={etiquetas.map((e) => e.texto)}
        sugestoes={sugestoesDasPecas(pecas)}
      />
    </main>
  )
}
