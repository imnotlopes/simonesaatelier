'use client'

import { useState, useTransition } from 'react'

import {
  alternarLink,
  criarLink,
  destacarLink,
  excluirLink,
  moverLink,
  salvarLink,
} from '../../app/admin/acoes/links'
import { useAvisos } from '../../lib/admin/avisos'
import type { LinkComCliques } from '../../lib/admin/consultas'
import {
  ICONES_LINK,
  LIMITE_SUBTITULO_LINK,
  LIMITE_TITULO_LINK,
  rotulosIcone,
  type IconeLink,
} from '../../lib/tipos'
import { cn } from '../../lib/utils'
import { ConfirmarExclusao, SetasOrdem } from './Campos'
import Interruptor from './Interruptor'

const CAMPO =
  'h-10 min-w-0 rounded-none border border-borda bg-branco px-3 text-sm text-preto focus:border-preto focus:outline-none'

/**
 * OS BOTÕES DA PÁGINA DE LINKS.
 * =============================
 *
 * Lista empilhada e não tabela: cada botão tem quatro campos e quatro ações,
 * e em 375px uma tabela disso vira rolagem lateral.
 *
 * Salvar acontece ao sair do campo, sem botão de salvar: o formulário já é o
 * conteúdo, e é o mesmo jeito das etiquetas.
 */
export default function PainelLinks({ links }: { links: LinkComCliques[] }) {
  const avisar = useAvisos()
  const [lista, setLista] = useState(links)
  const [salvando, iniciar] = useTransition()
  const [paraExcluir, setParaExcluir] = useState<LinkComCliques | null>(null)

  /** O que está gravado hoje. Serve para desfazer quando o servidor recusa. */
  const [salvos, setSalvos] = useState(() => new Map(links.map((l) => [l.id, l])))

  function editar(id: string, campo: 'titulo' | 'subtitulo' | 'url', valor: string) {
    setLista((l) => l.map((x) => (x.id === id ? { ...x, [campo]: valor } : x)))
  }

  function gravar(id: string, icone?: IconeLink) {
    const atual = lista.find((l) => l.id === id)
    const anterior = salvos.get(id)
    if (!atual || !anterior) return
    const link = icone ? { ...atual, icone } : atual

    const mudou =
      link.titulo !== anterior.titulo ||
      (link.subtitulo ?? '') !== (anterior.subtitulo ?? '') ||
      link.icone !== anterior.icone ||
      link.url !== anterior.url
    if (!mudou) return

    iniciar(async () => {
      const r = await salvarLink(id, {
        titulo: link.titulo,
        subtitulo: link.subtitulo ?? '',
        icone: link.icone,
        url: link.url,
      })
      if (r.ok) {
        setSalvos((m) => new Map(m).set(id, link))
        avisar('Botão salvo.')
      } else {
        setLista((l) => l.map((x) => (x.id === id ? anterior : x)))
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
      }
    })
  }

  function alternar(id: string, ativo: boolean) {
    setLista((l) => l.map((x) => (x.id === id ? { ...x, ativo } : x)))
    iniciar(async () => {
      const r = await alternarLink(id, ativo)
      if (r.ok) avisar(ativo ? 'Botão de volta na página.' : 'Botão fora da página.')
      else {
        setLista((l) => l.map((x) => (x.id === id ? { ...x, ativo: !ativo } : x)))
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
      }
    })
  }

  function destacar(id: string) {
    setLista((l) => l.map((x) => ({ ...x, destaque: x.id === id })))
    iniciar(async () => {
      const r = await destacarLink(id)
      if (r.ok) avisar('Esse virou o botão principal.')
      else {
        setLista(links)
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
      }
    })
  }

  function mover(indice: number, destino: number) {
    if (destino < 0 || destino >= lista.length) return
    const atual = lista[indice]
    const vizinho = lista[destino]
    const copia = [...lista]
    copia[indice] = vizinho
    copia[destino] = atual
    setLista(copia)

    iniciar(async () => {
      const r = await moverLink(atual.id, atual.ordem, vizinho.id, vizinho.ordem)
      if (!r.ok) {
        setLista(links)
        avisar(r.erro ?? 'Não foi possível mudar a ordem.', 'erro')
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-3">
        {lista.map((link, i) => (
          <li
            key={link.id}
            className={cn(
              'flex flex-col gap-3 border border-borda-sutil p-4',
              link.destaque && 'border-preto',
              // Desligado fica apagado na lista: ela precisa ver de relance o
              // que está no ar e o que não está.
              (salvando || !link.ativo) && 'opacity-60',
            )}
          >
            <div className="flex items-center gap-2">
              <SetasOrdem
                nome={link.titulo}
                primeiro={i === 0}
                ultimo={i === lista.length - 1}
                aoMover={(d) => mover(i, d === 'sobe' ? i - 1 : i + 1)}
              />
              <input
                aria-label={`Nome do botão ${link.titulo}`}
                value={link.titulo}
                maxLength={LIMITE_TITULO_LINK}
                onChange={(e) => editar(link.id, 'titulo', e.target.value)}
                onBlur={() => gravar(link.id)}
                className={cn(CAMPO, 'flex-1')}
              />
              <span className="shrink-0 whitespace-nowrap text-xs text-cinza">
                {link.cliques === 0 ? 'nenhum clique' : link.cliques === 1 ? '1 clique' : `${link.cliques} cliques`}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                aria-label={`Frase de baixo do botão ${link.titulo}`}
                value={link.subtitulo ?? ''}
                maxLength={LIMITE_SUBTITULO_LINK}
                placeholder="Frase de baixo (opcional)"
                onChange={(e) => editar(link.id, 'subtitulo', e.target.value)}
                onBlur={() => gravar(link.id)}
                className={cn(CAMPO, 'sm:flex-1')}
              />
              <select
                aria-label={`Ícone do botão ${link.titulo}`}
                value={link.icone}
                onChange={(e) => {
                  const icone = e.target.value as IconeLink
                  setLista((l) => l.map((x) => (x.id === link.id ? { ...x, icone } : x)))
                  gravar(link.id, icone)
                }}
                className={cn(CAMPO, 'shrink-0 cursor-pointer px-2')}
              >
                {ICONES_LINK.map((icone) => (
                  <option key={icone} value={icone}>
                    {rotulosIcone[icone]}
                  </option>
                ))}
              </select>
            </div>

            <input
              aria-label={`Endereço do botão ${link.titulo}`}
              value={link.url}
              inputMode="url"
              onChange={(e) => editar(link.id, 'url', e.target.value)}
              onBlur={() => gravar(link.id)}
              className={cn(CAMPO, 'w-full')}
            />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <label className="flex items-center gap-2 text-xs">
                <Interruptor
                  rotulo={`Mostrar ${link.titulo} na página`}
                  ligado={link.ativo}
                  aoMudar={(v) => alternar(link.id, v)}
                />
                Aparece na página
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="radio"
                  name="destaque"
                  checked={link.destaque}
                  onChange={() => destacar(link.id)}
                  className="size-4 accent-preto"
                />
                Botão principal (o preto)
              </label>
              <button
                type="button"
                onClick={() => setParaExcluir(link)}
                className="ml-auto text-xs text-cinza underline underline-offset-4 hover:text-erro"
              >
                Apagar
              </button>
            </div>
          </li>
        ))}
      </ul>

      {lista.length === 0 && <p className="text-sm text-cinza">Nenhum botão ainda. Crie o primeiro abaixo.</p>}

      <NovoLink />

      <p className="max-w-prose text-xs leading-relaxed text-cinza">
        Estes são os botões da sua página de links, o endereço que vai no link da bio do Instagram. A contagem é
        dos últimos 30 dias. Só um botão pode ser o principal: ao marcar um, o anterior deixa de ser. Para uma
        página do próprio site, basta o caminho, como /catalogo.
      </p>

      {paraExcluir && (
        <ConfirmarExclusao
          titulo={`Apagar o botão ${paraExcluir.titulo}?`}
          texto='O botão sai da página de links. Não dá para desfazer. Para tirar só por um tempo, desligue "Aparece na página".'
          acao={async () => {
            const r = await excluirLink(paraExcluir.id)
            if (!r.ok) avisar(r.erro ?? 'Não foi possível apagar.', 'erro')
            return r
          }}
          aoConcluir={() => avisar('Botão apagado.')}
          aoFechar={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}

function NovoLink() {
  const avisar = useAvisos()
  const [titulo, setTitulo] = useState('')
  const [url, setUrl] = useState('')
  const [icone, setIcone] = useState<IconeLink>('site')
  const [salvando, iniciar] = useTransition()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        iniciar(async () => {
          const r = await criarLink({ titulo, subtitulo: '', icone, url })
          if (r.ok) {
            avisar(`Botão ${titulo} criado.`)
            setTitulo('')
            setUrl('')
          } else avisar(r.erro ?? 'Não foi possível criar.', 'erro')
        })
      }}
      className="flex flex-col gap-3 border border-dashed border-borda p-4"
    >
      <h2 className="font-display text-h6 uppercase tracking-luxo">Novo botão</h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Nome do novo botão"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={LIMITE_TITULO_LINK}
          placeholder="Nome do botão"
          required
          className={cn(CAMPO, 'sm:flex-1')}
        />
        <select
          aria-label="Ícone do novo botão"
          value={icone}
          onChange={(e) => setIcone(e.target.value as IconeLink)}
          className={cn(CAMPO, 'shrink-0 cursor-pointer px-2')}
        >
          {ICONES_LINK.map((i) => (
            <option key={i} value={i}>
              {rotulosIcone[i]}
            </option>
          ))}
        </select>
      </div>
      <input
        aria-label="Endereço do novo botão"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        inputMode="url"
        placeholder="https://..."
        required
        className={cn(CAMPO, 'w-full')}
      />
      <button type="submit" disabled={salvando} className="btn-contorno btn-sm self-start">
        {salvando ? 'Criando' : 'Criar botão'}
      </button>
    </form>
  )
}
