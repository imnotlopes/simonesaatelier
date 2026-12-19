'use client'

import { Search } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState, useTransition } from 'react'

import { alternarCampo, excluirPeca, moverPeca, salvarEtiquetaDaPeca } from '../../app/admin/acoes/pecas'
import { useAvisos } from '../../lib/admin/avisos'
import { LIMITE_ETIQUETA } from '../../lib/admin/peca'
import type { LinhaPeca } from '../../lib/dados/linhas'
import { urlDaImagem } from '../../lib/supabase/env'
import { cn, normalizar } from '../../lib/utils'
import { ConfirmarExclusao, SetasOrdem } from './Campos'
import Interruptor from './Interruptor'

type Avisar = (texto: string, tom?: 'sucesso' | 'erro') => void

/**
 * A LISTA DE PEÇAS DO PAINEL.
 * ===========================
 *
 * O selo, "No site" e "Destaque" mudam direto aqui, sem abrir o formulário,
 * e salvam na hora. As setas mudam a ordem do catálogo. O resto (fotos,
 * estilo, categoria) fica no "Editar".
 *
 * Um cartão por peça em vez de tabela: o painel vai ser usado no celular, e
 * uma tabela larga em 375px vira rolagem de lado.
 */
export default function ListaPecas({
  pecas,
  etiquetas,
  categorias,
}: {
  pecas: LinhaPeca[]
  etiquetas: string[]
  categorias: { slug: string; nome: string }[]
}) {
  const avisar = useAvisos()
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('')
  const [paraExcluir, setParaExcluir] = useState<LinhaPeca | null>(null)
  const nomeCategoria = useMemo(() => new Map(categorias.map((c) => [c.slug, c.nome])), [categorias])

  // Filtro no navegador: sem ida ao servidor, a busca responde enquanto se digita.
  const visiveis = useMemo(() => {
    const termo = normalizar(busca)
    return pecas.filter(
      (p) =>
        (!termo || normalizar(`${p.nome} ${p.descricao ?? ''}`).includes(termo)) &&
        (!categoria || p.categoria === categoria),
    )
  }, [pecas, busca, categoria])

  // A ordem só muda com a lista inteira à vista: com filtro, a vizinha na
  // tela não é a vizinha no catálogo, e a seta faria outra coisa.
  const filtrando = Boolean(busca.trim() || categoria)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="relative min-w-[14rem] flex-1">
          <span className="sr-only">Buscar pelo nome</span>
          <Search
            size={16}
            strokeWidth={1.5}
            aria-hidden
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cinza"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar pelo nome"
            className="input pl-10"
          />
        </label>
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="input w-auto cursor-pointer"
          aria-label="Categoria"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nome}
            </option>
          ))}
        </select>
        <p aria-live="polite" className="ml-auto text-xs text-cinza">
          {visiveis.length} de {pecas.length}
        </p>
      </div>

      {filtrando && (
        <p className="text-xs text-cinza">Para mudar a ordem do catálogo, limpe a busca e o filtro.</p>
      )}

      {/* Uma lista de sugestões só, para todas as linhas. */}
      <datalist id="etiquetas-sugeridas">
        {etiquetas.map((e) => (
          <option key={e} value={e} />
        ))}
      </datalist>

      <ul className="flex flex-col border-t border-borda-sutil">
        {visiveis.map((peca, i) => (
          <Linha
            key={peca.id}
            peca={peca}
            categoria={nomeCategoria.get(peca.categoria) ?? peca.categoria}
            primeira={i === 0}
            ultima={i === visiveis.length - 1}
            ordenavel={!filtrando}
            aoExcluir={() => setParaExcluir(peca)}
            avisar={avisar}
          />
        ))}
      </ul>

      {visiveis.length === 0 && (
        <p className="py-6 text-sm text-cinza">
          {pecas.length === 0 ? 'Nenhuma peça cadastrada ainda.' : 'Nenhuma peça com essa busca.'}
        </p>
      )}

      {paraExcluir && (
        <ConfirmarExclusao
          titulo={`Excluir ${paraExcluir.nome}?`}
          texto='A peça sai do site e as fotos dela são apagadas. Não dá para desfazer. Se é só para tirar do site por um tempo, feche esta janela e desligue "No site".'
          acao={async () => {
            const r = await excluirPeca(paraExcluir.id)
            if (!r.ok) avisar(r.erro ?? 'Não foi possível excluir.', 'erro')
            return r
          }}
          aoConcluir={() => avisar(`A peça ${paraExcluir.nome} foi excluída.`)}
          aoFechar={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}

function Linha({
  peca,
  categoria,
  primeira,
  ultima,
  ordenavel,
  aoExcluir,
  avisar,
}: {
  peca: LinhaPeca
  categoria: string
  primeira: boolean
  ultima: boolean
  ordenavel: boolean
  aoExcluir: () => void
  avisar: Avisar
}) {
  const [ativo, setAtivo] = useState(peca.ativo)
  const [destaque, setDestaque] = useState(peca.destaque)
  const [etiqueta, setEtiqueta] = useState(peca.etiqueta ?? '')
  const [salvando, iniciar] = useTransition()
  const capa = peca.imagens?.[0]

  /** Muda na tela na hora e desfaz se o servidor recusar: esperar cada clique deixaria a lista lenta. */
  function alternar(campo: 'ativo' | 'destaque', valor: boolean) {
    const definir = campo === 'ativo' ? setAtivo : setDestaque
    definir(valor)
    iniciar(async () => {
      const r = await alternarCampo(peca.id, campo, valor)
      if (!r.ok) {
        definir(!valor)
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
      }
    })
  }

  /** Grava o selo ao sair do campo: um botão por linha seria uma parede de botões. */
  function gravarEtiqueta() {
    const limpo = etiqueta.trim()
    if (limpo === (peca.etiqueta ?? '')) return
    iniciar(async () => {
      const r = await salvarEtiquetaDaPeca(peca.id, limpo)
      if (r.ok) avisar(limpo ? `${peca.nome}: selo "${limpo}".` : `${peca.nome} ficou sem selo.`)
      else {
        setEtiqueta(peca.etiqueta ?? '')
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
      }
    })
  }

  function mover(direcao: 'sobe' | 'desce') {
    iniciar(async () => {
      const r = await moverPeca(peca.id, direcao)
      if (!r.ok) avisar(r.erro ?? 'Não foi possível mudar a ordem.', 'erro')
    })
  }

  return (
    <li
      className={cn(
        'flex flex-col gap-4 border-b border-borda-sutil py-4 lg:flex-row lg:items-center',
        salvando && 'opacity-60',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden bg-borda-sutil">
          {capa && (
            // São dezenas de peças na lista: com a foto inteira, o painel
            // baixaria megabytes para mostrar quadradinhos de 56 px.
            <Image src={urlDaImagem(capa)} alt="" fill sizes="56px" className="object-cover" />
          )}
        </div>
        <div className="min-w-0">
          <span className="painel-rotulo">{categoria}</span>
          <p className="truncate font-display text-h5 uppercase tracking-luxo">{peca.nome}</p>
          <p className="truncate text-xs text-cinza">
            {peca.descricao || 'Sem estilo escrito'}
            {!capa && ' · sem foto'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:shrink-0">
        <input
          aria-label={`Selo de ${peca.nome}`}
          list="etiquetas-sugeridas"
          value={etiqueta}
          maxLength={LIMITE_ETIQUETA}
          placeholder="sem selo"
          onChange={(e) => setEtiqueta(e.target.value)}
          onBlur={gravarEtiqueta}
          className="h-10 w-32 border border-borda bg-branco px-2 text-sm focus:border-preto focus:outline-none"
        />

        <label className="flex items-center gap-2 text-xs">
          <Interruptor rotulo={`Mostrar ${peca.nome} no site`} ligado={ativo} aoMudar={(v) => alternar('ativo', v)} />
          No site
        </label>
        <label className="flex items-center gap-2 text-xs">
          <Interruptor
            rotulo={`Destacar ${peca.nome} no início`}
            ligado={destaque}
            aoMudar={(v) => alternar('destaque', v)}
          />
          Destaque
        </label>

        <SetasOrdem nome={peca.nome} primeiro={primeira} ultimo={ultima} aoMover={mover} desligado={!ordenavel || salvando} />

        <div className="flex gap-4">
          <Link href={`/admin/pecas/${peca.id}`} className="text-sm underline underline-offset-4">
            Editar
          </Link>
          <button
            type="button"
            onClick={aoExcluir}
            className="text-sm text-cinza underline underline-offset-4 hover:text-erro"
          >
            Excluir
          </button>
        </div>
      </div>
    </li>
  )
}
