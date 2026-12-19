import Image from 'next/image'
import Link from 'next/link'

import { caminhoPeca } from '../lib/mensagens'
import type { Peca } from '../lib/tipos'
import { cn } from '../lib/utils'

interface CardPecaProps {
  peca: Peca
  /** "Noiva", "Festa": o nome da categoria, para o rótulo acima do nome. */
  rotuloCategoria: string
  /** A primeira fileira carrega adiantada; o resto é lazy. */
  prioridade?: boolean
  className?: string
}

/**
 * Card de vitrine. Usado na home (destaques), no catálogo e nas
 * relacionadas. O selo no canto ("Novidade") vem do painel; sem ele, o card
 * é o mesmo de sempre.
 */
export default function CardPeca({ peca, rotuloCategoria, prioridade = false, className }: CardPecaProps) {
  return (
    <Link href={caminhoPeca(peca)} className={cn('group block', className)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-borda-sutil">
        <Image
          src={peca.imagens[0]}
          alt={peca.nome}
          fill
          priority={prioridade}
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-suave group-hover:scale-[1.04]"
        />

        {peca.etiqueta && (
          <span className="absolute left-3 top-3 bg-branco px-3 py-1.5 font-display text-[0.6875rem] uppercase leading-none tracking-luxo text-preto">
            {peca.etiqueta}
          </span>
        )}
      </div>

      <div className="pt-5">
        <span className="eyebrow block">{rotuloCategoria}</span>
        <h3 className="mt-2 text-h4 uppercase tracking-luxo transition-colors duration-300 ease-suave group-hover:text-cinza">
          {peca.nome}
        </h3>
        {peca.descricao && <p className="mt-1 text-sm text-preto/65">{peca.descricao}</p>}
      </div>
    </Link>
  )
}
