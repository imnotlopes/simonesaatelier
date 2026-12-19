import PainelMidias from '../../../components/admin/PainelMidias'
import { getMidiasAdmin } from '../../../lib/admin/consultas'
import { exigirSessao } from '../../../lib/admin/sessao'

export const metadata = { title: 'Imagens do site' }

export default async function Imagens() {
  await exigirSessao()
  const midias = await getMidiasAdmin()

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header>
        <h1 className="painel-titulo">Imagens do site</h1>
        <p className="mt-2 max-w-prose text-sm text-cinza">
          As fotos e os vídeos que não são de peça: o topo da página inicial, os casamentos e os vídeos do
          YouTube. O que você mudar aqui entra no ar na hora.
        </p>
      </header>
      <PainelMidias midias={midias} />
    </main>
  )
}
