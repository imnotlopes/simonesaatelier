'use client'

import { BookOpen, Globe, Mail, MapPin } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'

import { registrarEvento } from '../../app/acoes/eventos'
import type { IconeLink, LinkPagina } from '../../lib/tipos'
import { cn } from '../../lib/utils'
import { IconeInstagram, IconeWhatsapp, IconeYoutube } from '../icones'

type Icone = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>

const ICONES: Record<IconeLink, Icone> = {
  whatsapp: IconeWhatsapp,
  instagram: IconeInstagram,
  youtube: IconeYoutube,
  catalogo: BookOpen as Icone,
  site: Globe as Icone,
  mapa: MapPin as Icone,
  email: Mail as Icone,
}

/**
 * Um botão da página de links.
 *
 * O `destaque` é o botão preto: é para onde a Simone quer que a pessoa vá, e
 * numa lista de seis botões iguais nenhum é escolhido. A regra de um só por
 * vez mora no painel.
 *
 * O hover inverte o preenchimento, como os botões do site: sem cor de acento,
 * a hierarquia vem de cheio contra contorno.
 *
 * O clique é contado sem segurar a navegação: o link abre em aba nova, esta
 * página continua viva e o registro termina por trás. Se falhar, falha em
 * silêncio.
 */
export default function CartaoLink({ link }: { link: LinkPagina }) {
  const Icone = ICONES[link.icone] ?? Globe
  const externo = !link.url.startsWith('mailto:') && !link.url.startsWith('/')

  return (
    <a
      href={link.url}
      {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={() => void registrarEvento('clique_link', { linkId: link.id }).catch(() => {})}
      className={cn(
        'group flex min-h-11 items-center gap-4 border px-5 py-4',
        'transition-colors duration-300 ease-suave',
        link.destaque
          ? 'border-preto bg-preto text-branco hover:bg-branco hover:text-preto focus-visible:bg-branco focus-visible:text-preto'
          : 'border-borda bg-branco text-preto hover:border-preto hover:bg-preto hover:text-branco focus-visible:bg-preto focus-visible:text-branco',
      )}
    >
      <Icone width={20} height={20} strokeWidth={1.5} className="size-5 shrink-0" aria-hidden />

      <span className="flex min-w-0 flex-1 flex-col items-center gap-0.5 text-center">
        <span className="font-display text-h6 uppercase leading-snug tracking-luxo">{link.titulo}</span>
        {link.subtitulo && <span className="text-xs opacity-70">{link.subtitulo}</span>}
      </span>

      {/* Seta de "sai daqui". Decorativa: o destino já está no título. */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform duration-300 ease-suave group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </a>
  )
}
