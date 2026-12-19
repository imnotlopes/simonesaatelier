'use client'

import { useState, useTransition } from 'react'

import { excluirCategoria, salvarCategoria, trocarOrdem } from '../../app/admin/acoes/categorias'
import { useAvisos } from '../../lib/admin/avisos'
import type { CategoriaComTotal } from '../../lib/admin/consultas'
import { cn } from '../../lib/utils'
import { Campo, ConfirmarExclusao, Contador, SetasOrdem } from './Campos'
import EnvioFotos from './EnvioFotos'

const LIMITE_DESCRICAO = 170

/**
 * AS CATEGORIAS.
 * ==============
 *
 * Noiva, Festa, Debutante... A ordem daqui é a ordem das capas na página
 * inicial e dos filtros do catálogo. Cada categoria se edita no próprio
 * cartão; a capa é opcional (sem ela, vale a foto da primeira peça).
 *
 * O título e a descrição são o que aparece no Google quando alguém busca
 * "vestido de noiva em Timóteo": vazios, o site monta um texto a partir do
 * nome.
 */
export default function PainelCategorias({ categorias }: { categorias: CategoriaComTotal[] }) {
  const avisar = useAvisos()
  const [ocupado, iniciar] = useTransition()

  function mover(i: number, para: number) {
    const a = categorias[i]
    const b = categorias[para]
    if (!a || !b) return
    iniciar(async () => {
      const r = await trocarOrdem({ id: a.id, ordem: a.ordem }, { id: b.id, ordem: b.ordem })
      if (!r.ok) avisar(r.erro ?? 'Não foi possível mudar a ordem.', 'erro')
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <ul className={cn('flex flex-col gap-4', ocupado && 'opacity-60')}>
        {categorias.map((c, i) => (
          <li key={c.id}>
            <CartaoCategoria
              categoria={c}
              primeira={i === 0}
              ultima={i === categorias.length - 1}
              aoMover={(direcao) => mover(i, direcao === 'sobe' ? i - 1 : i + 1)}
              ocupado={ocupado}
            />
          </li>
        ))}
      </ul>
      <NovaCategoria />
    </div>
  )
}

function CartaoCategoria({
  categoria,
  primeira,
  ultima,
  aoMover,
  ocupado,
}: {
  categoria: CategoriaComTotal
  primeira: boolean
  ultima: boolean
  aoMover: (direcao: 'sobe' | 'desce') => void
  ocupado: boolean
}) {
  const avisar = useAvisos()
  const [salvando, iniciar] = useTransition()
  const [nome, setNome] = useState(categoria.nome)
  const [titulo, setTitulo] = useState(categoria.titulo ?? '')
  const [descricao, setDescricao] = useState(categoria.descricao ?? '')
  const [capa, setCapa] = useState(categoria.imagem_capa ?? '')
  const [excluindo, setExcluindo] = useState(false)

  function salvar(novaCapa = capa) {
    iniciar(async () => {
      const r = await salvarCategoria(categoria.id, { nome, titulo, descricao, imagemCapa: novaCapa })
      avisar(r.ok ? `${nome} salva.` : (r.erro ?? 'Não foi possível salvar.'), r.ok ? 'sucesso' : 'erro')
    })
  }

  return (
    <div className={cn('grid gap-5 border border-borda-sutil p-5 sm:grid-cols-[10rem_1fr]', salvando && 'opacity-60')}>
      <EnvioFotos
        uma
        pasta="categorias"
        valor={capa ? [capa] : []}
        textoVazio="Sem capa, vale a foto da primeira peça da categoria."
        aoMudar={(v) => {
          const nova = v[0] ?? ''
          setCapa(nova)
          salvar(nova)
        }}
        avisar={avisar}
      />
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="painel-rotulo">{categoria.total === 1 ? '1 peça' : `${categoria.total} peças`}</span>
            <a
              href={`/catalogo?categoria=${categoria.slug}`}
              target="_blank"
              className="ml-3 text-xs text-cinza underline underline-offset-4"
            >
              Ver no site
            </a>
          </div>
          <SetasOrdem nome={categoria.nome} primeiro={primeira} ultimo={ultima} aoMover={aoMover} desligado={ocupado} />
        </div>
        <Campo rotulo="Nome" dica="O que aparece no filtro do catálogo e na capa da página inicial.">
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={30} className="input" />
        </Campo>
        <Campo rotulo="Título no Google" dica={`Vazio, vale "${nome} sob medida em Timóteo, MG".`}>
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={70} className="input" />
        </Campo>
        <Campo
          rotulo="Descrição no Google"
          dica={
            <>
              Duas frases sobre a categoria. O Google mostra até {LIMITE_DESCRICAO} letras:{' '}
              <Contador atual={descricao.length} limite={LIMITE_DESCRICAO} />
            </>
          }
        >
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            rows={3}
            className="input resize-y"
          />
        </Campo>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => salvar()} disabled={salvando} className="btn-primario btn-sm">
            {salvando ? 'Salvando' : 'Salvar'}
          </button>
          <button
            type="button"
            onClick={() => setExcluindo(true)}
            className="text-sm text-cinza underline underline-offset-4 hover:text-erro"
          >
            Apagar categoria
          </button>
        </div>
      </div>

      {excluindo && (
        <ConfirmarExclusao
          titulo={`Apagar a categoria ${categoria.nome}?`}
          texto={
            categoria.total
              ? `Ela tem ${categoria.total === 1 ? '1 peça' : `${categoria.total} peças`}. Mude as peças para outra categoria antes; enquanto houver peça nela, o painel não deixa apagar.`
              : 'A categoria sai do site e a capa dela é apagada. Não dá para desfazer.'
          }
          acao={async () => {
            const r = await excluirCategoria(categoria.id)
            if (!r.ok) avisar(r.erro ?? 'Não foi possível apagar.', 'erro')
            return r
          }}
          aoConcluir={() => avisar(`A categoria ${categoria.nome} foi apagada.`)}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </div>
  )
}

function NovaCategoria() {
  const avisar = useAvisos()
  const [nome, setNome] = useState('')
  const [salvando, iniciar] = useTransition()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        iniciar(async () => {
          const r = await salvarCategoria(null, { nome, titulo: '', descricao: '', imagemCapa: '' })
          if (r.ok) {
            avisar(`Categoria ${nome} criada.`)
            setNome('')
          } else avisar(r.erro ?? 'Não foi possível criar.', 'erro')
        })
      }}
      className="flex flex-col gap-4 border border-dashed border-borda p-5"
    >
      <h2 className="font-display text-h5 uppercase tracking-luxo">Nova categoria</h2>
      <Campo rotulo="Nome" dica="O endereço da categoria nasce do nome e não muda mais. Dá para renomear depois.">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex.: Madrinha"
          maxLength={30}
          className="input"
          required
        />
      </Campo>
      <button type="submit" disabled={salvando} className="btn-contorno btn-sm self-start">
        {salvando ? 'Criando' : 'Criar categoria'}
      </button>
    </form>
  )
}
