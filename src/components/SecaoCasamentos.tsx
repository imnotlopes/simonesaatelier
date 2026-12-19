import Image from 'next/image'
import Link from 'next/link'

import type { Midia } from '../lib/tipos'
import { cn } from '../lib/utils'
import SecaoTitulo from './SecaoTitulo'

/**
 * Vitrine dos casamentos atendidos.
 *
 * Grade em mosaico: as fotos em retrato ocupam duas linhas, as quadradas
 * uma só. Assim o bloco respira sem precisar recortar todas no mesmo
 * formato, que é o que costuma decapitar noiva em foto de casamento.
 *
 * As fotos vêm do painel ("Imagens do site"). Sem nenhuma ligada, a seção
 * some.
 */
export default function SecaoCasamentos({ fotos }: { fotos: Midia[] }) {
  const comFoto = fotos.filter((foto): foto is Midia & { arquivo: string } => Boolean(foto.arquivo))
  if (comFoto.length === 0) return null

  return (
    <section className="secao bg-off-white">
      <div className="container-luxo">
        <SecaoTitulo
          eyebrow="Casamentos"
          titulo="No dia delas"
          descricao="Vestidos que saíram do atelier e foram para o altar."
          centralizado
        />

        <ul className="mt-14 grid auto-rows-[minmax(0,180px)] grid-cols-2 gap-4 sm:auto-rows-[minmax(0,220px)] lg:grid-cols-4 lg:gap-5">
          {comFoto.map((foto) => (
            <li
              key={foto.id}
              className={cn(
                'group relative overflow-hidden bg-borda-sutil',
                foto.formato === 'retrato' ? 'row-span-2' : 'row-span-1',
              )}
            >
              <Image
                src={foto.arquivo}
                alt={foto.textoAlt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-700 ease-suave group-hover:scale-[1.04]"
              />

              {foto.legenda && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-preto/80 to-transparent p-4 pt-10 font-display text-h6 uppercase tracking-luxo text-branco">
                  {foto.legenda}
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-col items-center gap-5 text-center">
          <p className="text-preto/70">
            Noivas vestidas pelo atelier. O seu pode ser o próximo.
          </p>
          <Link href="/catalogo?categoria=noiva" className="btn-primario">
            Ver vestidos de noiva
          </Link>
        </div>
      </div>
    </section>
  )
}
