'use client'

import { useState, useTransition, type FormEvent } from 'react'

import {
  alternarMidia,
  atualizarMidia,
  criarMidia,
  excluirMidia,
  moverMidia,
  type DadosMidia,
} from '../../app/admin/acoes/midias'
import { useAvisos } from '../../lib/admin/avisos'
import type { LinhaMidia } from '../../lib/dados/linhas'
import { urlDaImagem } from '../../lib/supabase/env'
import type { FormatoFoto, TipoMidia } from '../../lib/tipos'
import { cn } from '../../lib/utils'
import { idDoVideo } from '../../lib/youtube'
import { Campo, Chave, ConfirmarExclusao, SetasOrdem } from './Campos'
import EnvioFotos from './EnvioFotos'
import Interruptor from './Interruptor'

interface Aba {
  tipo: TipoMidia
  rotulo: string
  ondeAparece: string
  explicacao: string
}

const ABAS: Aba[] = [
  {
    tipo: 'hero',
    rotulo: 'Topo da página inicial',
    ondeAparece: 'A primeira coisa que a cliente vê ao abrir o site.',
    explicacao:
      'Vale a primeira foto ligada da lista. Use uma foto em pé, de boa qualidade: ela ocupa a tela inteira. Sem nenhuma ligada, o site usa a foto que veio com ele.',
  },
  {
    tipo: 'casamento',
    rotulo: 'Casamentos',
    ondeAparece: 'Seção de casamentos da página inicial.',
    explicacao:
      'Fotos das noivas no grande dia. "Em pé" ocupa duas linhas do mosaico; "Quadrada", uma. Sem nenhuma foto, a seção some do site.',
  },
  {
    tipo: 'video',
    rotulo: 'Vídeos',
    ondeAparece: 'Seção de vídeos da página inicial.',
    explicacao:
      'Cole o link do vídeo no YouTube: a capa vem sozinha. O vídeo só carrega quando a cliente toca nele. Sem nenhum vídeo, a seção some.',
  },
]

const VAZIA = (tipo: TipoMidia): DadosMidia => ({
  tipo,
  arquivo: '',
  url: '',
  textoAlt: '',
  legenda: '',
  formato: tipo === 'casamento' ? 'quadrado' : null,
  ativo: true,
})

/**
 * AS IMAGENS DO SITE.
 * ===================
 *
 * O topo da página inicial, as fotos de casamento e os vídeos do YouTube,
 * cada um na sua aba. Mesma lógica da Lennys: ligar, desligar, ordem, apagar.
 */
export default function PainelMidias({ midias }: { midias: LinhaMidia[] }) {
  const avisar = useAvisos()
  const [abaAtiva, setAbaAtiva] = useState<TipoMidia>('hero')
  const [editando, setEditando] = useState<string | 'nova' | null>(null)
  const [form, setForm] = useState<DadosMidia>(VAZIA('hero'))
  const [paraExcluir, setParaExcluir] = useState<LinhaMidia | null>(null)
  const [salvando, iniciar] = useTransition()

  const aba = ABAS.find((a) => a.tipo === abaAtiva) as Aba
  const daAba = midias.filter((m) => m.tipo === abaAtiva)
  const muda = (parcial: Partial<DadosMidia>) => setForm((f) => ({ ...f, ...parcial }))

  function abrirNova() {
    setForm(VAZIA(abaAtiva))
    setEditando('nova')
  }

  function abrirEdicao(m: LinhaMidia) {
    setForm({
      tipo: m.tipo,
      arquivo: m.arquivo ?? '',
      url: m.url ?? '',
      textoAlt: m.texto_alt ?? '',
      legenda: m.legenda ?? '',
      formato: m.formato,
      ativo: m.ativo,
    })
    setEditando(m.id)
  }

  function salvar(evento: FormEvent) {
    evento.preventDefault()
    iniciar(async () => {
      const r = editando === 'nova' ? await criarMidia(form) : await atualizarMidia(editando as string, form)
      if (!r.ok) {
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
        return
      }
      avisar('Salvo. Já está no site.')
      setEditando(null)
    })
  }

  function acao(fn: () => Promise<{ ok: boolean; erro?: string }>) {
    iniciar(async () => {
      const r = await fn()
      if (!r.ok) avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
    })
  }

  const idVideo = form.tipo === 'video' ? idDoVideo(form.url) : null

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Seções do site" className="flex flex-wrap gap-2 border-b border-borda-sutil pb-4">
        {ABAS.map((a) => {
          const quantas = midias.filter((m) => m.tipo === a.tipo && m.ativo).length
          return (
            <button
              key={a.tipo}
              type="button"
              aria-current={abaAtiva === a.tipo ? 'page' : undefined}
              onClick={() => {
                setAbaAtiva(a.tipo)
                setEditando(null)
              }}
              className={cn('btn-sm', abaAtiva === a.tipo ? 'btn-primario' : 'btn-contorno')}
            >
              {a.rotulo}
              <span className="opacity-70">({quantas})</span>
            </button>
          )
        })}
      </nav>

      <div className="flex flex-col gap-1">
        <p className="text-sm">{aba.ondeAparece}</p>
        <p className="max-w-prose text-xs leading-relaxed text-cinza">{aba.explicacao}</p>
      </div>

      {editando ? (
        <form onSubmit={salvar} className="flex flex-col gap-5 border border-borda-sutil bg-off-white p-5">
          <h2 className="font-display text-h5 uppercase tracking-luxo">
            {editando === 'nova' ? (form.tipo === 'video' ? 'Novo vídeo' : 'Nova foto') : 'Editando'}
          </h2>

          {form.tipo === 'video' ? (
            <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
              <div className="aspect-video w-full overflow-hidden border border-borda bg-borda-sutil">
                {idVideo && (
                  // Capa do próprio YouTube, só para conferir. Não passa pelo
                  // next/image porque o domínio dela não está liberado lá.
                  <img
                    src={`https://i.ytimg.com/vi/${idVideo}/hqdefault.jpg`}
                    alt=""
                    className="size-full object-cover"
                  />
                )}
              </div>
              <div className="flex flex-col gap-4">
                <Campo rotulo="Link do vídeo no YouTube" dica="Abra o vídeo, copie o endereço e cole aqui. Shorts também valem.">
                  <input
                    value={form.url}
                    onChange={(e) => muda({ url: e.target.value })}
                    inputMode="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="input"
                  />
                </Campo>
                <Campo rotulo="Título" dica="Curto, aparece embaixo do vídeo. Até 40 letras.">
                  <input
                    value={form.legenda}
                    onChange={(e) => muda({ legenda: e.target.value })}
                    maxLength={40}
                    className="input"
                  />
                </Campo>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
              <EnvioFotos
                uma
                pasta="midias"
                valor={form.arquivo ? [form.arquivo] : []}
                aoMudar={(v) => muda({ arquivo: v[0] ?? '' })}
                avisar={avisar}
              />
              <div className="flex flex-col gap-4">
                {form.tipo === 'casamento' && (
                  <>
                    <Campo rotulo="Nome do casal" dica='Aparece em cima da foto. Ex.: "Ana e Lucas". Até 40 letras.'>
                      <input
                        value={form.legenda}
                        onChange={(e) => muda({ legenda: e.target.value })}
                        maxLength={40}
                        className="input"
                      />
                    </Campo>
                    <fieldset>
                      <legend className="label">Formato no mosaico</legend>
                      <div className="flex gap-2">
                        {(['quadrado', 'retrato'] as FormatoFoto[]).map((f) => (
                          <button
                            key={f}
                            type="button"
                            aria-pressed={form.formato === f}
                            onClick={() => muda({ formato: f })}
                            className={cn(
                              'border px-4 py-2.5 text-sm transition-colors',
                              form.formato === f ? 'border-preto bg-preto text-branco' : 'border-borda hover:border-preto',
                            )}
                          >
                            {f === 'retrato' ? 'Em pé' : 'Quadrada'}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </>
                )}
                <Campo
                  rotulo="Descrição da foto"
                  dica={
                    form.tipo === 'casamento'
                      ? 'Uma frase sobre o que aparece na foto. É o que uma pessoa cega vai ouvir, e o que o Google lê.'
                      : 'Opcional. Uma frase sobre o que aparece na foto.'
                  }
                >
                  <textarea
                    value={form.textoAlt}
                    onChange={(e) => muda({ textoAlt: e.target.value })}
                    rows={3}
                    maxLength={200}
                    className="input resize-y"
                  />
                </Campo>
              </div>
            </div>
          )}

          <Chave
            rotulo="Aparecendo no site"
            explicacao="Desligado, some do site mas continua aqui."
            ligado={form.ativo}
            aoMudar={(v) => muda({ ativo: v })}
          />

          <div className="flex flex-wrap items-center gap-4 border-t border-borda-sutil pt-4">
            <button type="submit" disabled={salvando} className="btn-primario btn-sm">
              {salvando ? 'Salvando' : 'Salvar'}
            </button>
            <button
              type="button"
              onClick={() => setEditando(null)}
              className="text-sm text-cinza underline underline-offset-4 hover:text-preto"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={abrirNova} className="btn-primario btn-sm self-start">
          {abaAtiva === 'video' ? 'Adicionar vídeo' : 'Adicionar foto'}
        </button>
      )}

      <ul className={cn('grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5', salvando && 'opacity-60')}>
        {daAba.map((m, i) => {
          const id = m.tipo === 'video' ? idDoVideo(m.url ?? '') : null
          const nome = m.legenda || (m.tipo === 'video' ? 'vídeo' : 'foto')
          return (
            <li
              key={m.id}
              className={cn('flex flex-col gap-2 border border-borda-sutil p-3', !m.ativo && 'opacity-55')}
            >
              <div
                className={cn(
                  'w-full overflow-hidden bg-borda-sutil',
                  m.tipo === 'video' ? 'aspect-video' : m.formato === 'retrato' || m.tipo === 'hero' ? 'aspect-[3/4]' : 'aspect-square',
                )}
              >
                {/* Miniatura: o painel mostra dezenas destas, e o original pesa. */}
                <img
                  src={id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : urlDaImagem(m.arquivo ?? '')}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                />
              </div>

              {m.legenda && <p className="truncate text-sm">{m.legenda}</p>}
              {m.texto_alt && <p className="line-clamp-2 text-xs text-cinza">{m.texto_alt}</p>}

              <div className="mt-auto flex flex-wrap items-center gap-2">
                <SetasOrdem
                  nome={nome}
                  primeiro={i === 0}
                  ultimo={i === daAba.length - 1}
                  aoMover={(d) => acao(() => moverMidia(m.id, d))}
                  desligado={salvando}
                />
                <button
                  type="button"
                  onClick={() => abrirEdicao(m)}
                  className="ml-auto text-sm underline underline-offset-4"
                >
                  Editar
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-borda-sutil pt-2">
                <label className="flex items-center gap-2 text-xs">
                  <Interruptor
                    rotulo={`Mostrar ${nome} no site`}
                    ligado={m.ativo}
                    aoMudar={(v) => acao(() => alternarMidia(m.id, v))}
                  />
                  No site
                </label>
                <button
                  type="button"
                  disabled={salvando}
                  onClick={() => setParaExcluir(m)}
                  className="text-xs text-cinza underline underline-offset-4 hover:text-erro disabled:opacity-50"
                >
                  Apagar
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {daAba.length === 0 && (
        <p className="text-sm text-cinza">
          {abaAtiva === 'hero'
            ? 'Nenhuma foto aqui: o topo usa a foto que veio com o site.'
            : 'Nada aqui ainda. A seção não aparece no site enquanto estiver vazia.'}
        </p>
      )}

      {paraExcluir && (
        <ConfirmarExclusao
          titulo={paraExcluir.tipo === 'video' ? 'Apagar este vídeo?' : 'Apagar esta foto?'}
          texto={
            paraExcluir.tipo === 'video'
              ? 'O vídeo sai do site (no YouTube ele continua). Não dá para desfazer.'
              : 'A foto sai do site e o arquivo é apagado. Não dá para desfazer. Para tirar só por um tempo, desligue "No site".'
          }
          acao={async () => {
            const r = await excluirMidia(paraExcluir.id)
            if (!r.ok) avisar(r.erro ?? 'Não foi possível apagar.', 'erro')
            return r
          }}
          aoConcluir={() => avisar('Apagada.')}
          aoFechar={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}
