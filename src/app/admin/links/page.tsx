import PainelLinks from '../../../components/admin/PainelLinks'
import { getLinksAdmin } from '../../../lib/admin/consultas'
import { exigirSessao } from '../../../lib/admin/sessao'

export const metadata = { title: 'Página de links' }

/**
 * A página de links, editada aqui dentro.
 *
 * Fica no painel do site e não num painel próprio: a Simone é uma pessoa só,
 * e painel separado seria ela entrar duas vezes, com a mesma senha, em dois
 * lugares que parecem o mesmo sistema.
 */
export default async function LinksAdmin() {
  await exigirSessao()
  const links = await getLinksAdmin()

  return (
    <main className="flex flex-col gap-8 p-6 lg:p-10">
      <header className="flex flex-col gap-2">
        <h1 className="painel-titulo">Página de links</h1>
        <p className="max-w-prose text-sm text-cinza">
          Os botões da página que vai no link da bio do Instagram. O que você mudar aqui entra no ar na hora.
        </p>
        <a href="/links" target="_blank" className="self-start text-sm underline underline-offset-4">
          Ver a página
        </a>
      </header>
      {/* A chave muda quando um botão nasce, sai ou troca de lugar: a lista
          recomeça do que está gravado em vez de guardar a versão antiga. */}
      <PainelLinks key={links.map((l) => `${l.id}:${l.ordem}`).join()} links={links} />
    </main>
  )
}
