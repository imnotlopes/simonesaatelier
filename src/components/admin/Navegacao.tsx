'use client'

import {
  BarChart3,
  Bookmark,
  ClipboardList,
  ExternalLink,
  FolderOpen,
  Images,
  Link2,
  LogOut,
  Menu,
  Settings,
  Shirt,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, useTransition, type ComponentType } from 'react'

import { sair } from '../../app/admin/acoes/sessao'
import { cn } from '../../lib/utils'

type Icone = ComponentType<{ size?: number; strokeWidth?: number; className?: string }>

interface Destino {
  href: string
  rotulo: string
  Icone: Icone
}

/**
 * Os quatro destinos de todo dia ficam na barra do celular; os de vez em
 * quando moram em "Mais". No computador, todos aparecem na coluna, na mesma
 * ordem: muda o arranjo, não o vocabulário.
 */
const PRINCIPAIS: Destino[] = [
  { href: '/admin', rotulo: 'Resultados', Icone: BarChart3 },
  { href: '/admin/respostas', rotulo: 'Respostas', Icone: ClipboardList },
  { href: '/admin/pecas', rotulo: 'Peças', Icone: Shirt },
  { href: '/admin/imagens', rotulo: 'Imagens', Icone: Images },
]

const SECUNDARIOS: Destino[] = [
  { href: '/admin/categorias', rotulo: 'Categorias', Icone: FolderOpen },
  { href: '/admin/links', rotulo: 'Página de links', Icone: Link2 },
  { href: '/admin/etiquetas', rotulo: 'Etiquetas', Icone: Bookmark },
  { href: '/admin/configuracoes', rotulo: 'Configurações', Icone: Settings },
]

const ativo = (href: string, pathname: string) =>
  href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

/**
 * A NAVEGAÇÃO DO PAINEL.
 * ======================
 *
 * No celular, uma barra fixa embaixo, ícone sobre o rótulo, onde o polegar
 * alcança. No computador, a coluna da esquerda. `novas` é quantas respostas
 * de questionário ainda não foram abertas.
 */
export default function Navegacao({ usuario, novas }: { usuario: string; novas: number }) {
  const pathname = usePathname()
  const [saindo, iniciar] = useTransition()
  const [maisAberto, setMaisAberto] = useState(false)

  // Trocou de tela, fecha o "Mais".
  useEffect(() => setMaisAberto(false), [pathname])

  const sairDoPainel = () => iniciar(() => sair())
  const secundarioAtivo = SECUNDARIOS.some((d) => ativo(d.href, pathname))

  return (
    <>
      {/* ------------------------------------------------ computador */}
      <nav
        aria-label="Painel"
        className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-borda-sutil bg-off-white px-3 py-6 lg:flex"
      >
        <Link href="/admin" className="px-3 pb-8">
          <span className="block font-display text-h5 uppercase tracking-luxo">Simone Sá</span>
          <span className="mt-1 block text-xs text-cinza">Painel do atelier</span>
        </Link>
        <ul className="flex flex-1 flex-col gap-0.5">
          {[...PRINCIPAIS, ...SECUNDARIOS].map(({ href, rotulo, Icone }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={ativo(href, pathname) ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 text-sm transition-colors duration-200',
                  ativo(href, pathname) ? 'bg-preto text-branco' : 'text-preto/80 hover:bg-borda-sutil',
                )}
              >
                <Icone size={18} strokeWidth={1.5} />
                {rotulo}
                {href === '/admin/respostas' && novas > 0 && (
                  <Novas
                    total={novas}
                    className={cn('ml-auto', ativo(href, pathname) ? 'bg-branco text-preto' : 'bg-preto text-branco')}
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-1 border-t border-borda-sutil pt-4">
          <a href="/" target="_blank" className="flex items-center gap-3 px-3 py-2 text-sm text-cinza hover:text-preto">
            <ExternalLink size={16} strokeWidth={1.5} />
            Ver o site
          </a>
          <span className="truncate px-3 text-xs text-cinza" title={usuario}>
            {usuario}
          </span>
          <button
            type="button"
            disabled={saindo}
            onClick={sairDoPainel}
            className="flex items-center gap-3 px-3 py-2 text-left text-sm text-cinza hover:text-preto disabled:opacity-50"
          >
            <LogOut size={16} strokeWidth={1.5} />
            {saindo ? 'Saindo' : 'Sair'}
          </button>
        </div>
      </nav>

      {/* ------------------------------------------------ celular */}
      {maisAberto && (
        <div className="fixed inset-0 z-40 bg-preto/30 lg:hidden" onClick={() => setMaisAberto(false)} aria-hidden />
      )}
      <div
        id="painel-mais"
        hidden={!maisAberto}
        className="fixed inset-x-0 bottom-[3.75rem] z-50 border-t border-borda bg-branco px-2 py-2 lg:hidden"
      >
        <ul className="flex flex-col">
          {SECUNDARIOS.map(({ href, rotulo, Icone }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={ativo(href, pathname) ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 px-4 py-3 text-sm',
                  ativo(href, pathname) ? 'font-semibold' : 'text-preto/80',
                )}
              >
                <Icone size={18} strokeWidth={1.5} />
                {rotulo}
              </Link>
            </li>
          ))}
          <li>
            <a href="/" target="_blank" className="flex min-h-11 items-center gap-3 px-4 py-3 text-sm text-preto/80">
              <ExternalLink size={18} strokeWidth={1.5} />
              Ver o site
            </a>
          </li>
          <li className="border-t border-borda-sutil">
            <button
              type="button"
              disabled={saindo}
              onClick={sairDoPainel}
              className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left text-sm text-preto/80 disabled:opacity-50"
            >
              <LogOut size={18} strokeWidth={1.5} />
              {saindo ? 'Saindo' : 'Sair'}
              <span className="ml-auto truncate text-xs text-cinza">{usuario}</span>
            </button>
          </li>
        </ul>
      </div>

      <nav aria-label="Painel" className="fixed inset-x-0 bottom-0 z-50 flex border-t border-borda bg-branco lg:hidden">
        {PRINCIPAIS.map(({ href, rotulo, Icone }) => (
          <Link
            key={href}
            href={href}
            aria-current={ativo(href, pathname) ? 'page' : undefined}
            className={cn(
              'relative flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-[0.6875rem]',
              ativo(href, pathname) ? 'font-semibold text-preto' : 'text-cinza',
            )}
          >
            <Icone size={21} strokeWidth={1.5} />
            <span className="w-full truncate text-center">{rotulo}</span>
            {href === '/admin/respostas' && novas > 0 && (
              <Novas total={novas} className="absolute left-1/2 top-1 ml-1.5 bg-preto text-branco" />
            )}
          </Link>
        ))}
        <button
          type="button"
          aria-expanded={maisAberto}
          aria-controls="painel-mais"
          onClick={() => setMaisAberto((v) => !v)}
          className={cn(
            'flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[0.6875rem]',
            maisAberto || secundarioAtivo ? 'font-semibold text-preto' : 'text-cinza',
          )}
        >
          {maisAberto ? <X size={21} strokeWidth={1.5} /> : <Menu size={21} strokeWidth={1.5} />}
          <span>Mais</span>
        </button>
      </nav>
    </>
  )
}

/** Quantas respostas novas, ao lado do nome. */
function Novas({ total, className }: { total: number; className: string }) {
  return (
    <span className={cn('min-w-5 px-1 py-0.5 text-center text-[0.6875rem] font-semibold leading-none tabular-nums', className)}>
      {total > 99 ? '99+' : total}
      <span className="sr-only"> {total === 1 ? 'nova' : 'novas'}</span>
    </span>
  )
}
