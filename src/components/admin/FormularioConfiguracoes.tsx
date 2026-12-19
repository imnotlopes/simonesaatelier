'use client'

import { useState, useTransition } from 'react'

import { salvarConfiguracoes } from '../../app/admin/acoes/configuracoes'
import { sair } from '../../app/admin/acoes/sessao'
import { useAvisos } from '../../lib/admin/avisos'
import { avisoNoAr, hojeEmSaoPaulo, type Aviso } from '../../lib/aviso'
import { linkWhatsApp } from '../../lib/brand'
import { mensagemPeca } from '../../lib/mensagens'
import type { Configuracoes, Peca } from '../../lib/tipos'
import { Campo, Chave, Contador, Secao } from './Campos'

/** Peça de exemplo, só para a prévia da mensagem. Não vai para lugar nenhum. */
const EXEMPLO: Peca = {
  id: 'exemplo',
  slug: 'noiva-kelly',
  nome: 'Kelly',
  categoria: 'noiva',
  descricao: 'Romântico e Moderno',
  tamanho: null,
  cor: null,
  destaque: false,
  ativo: true,
  etiqueta: null,
  imagens: [],
  ordem: 0,
  criadoEm: '',
}

const LIMITE_AVISO = 120

/** "2026-12-24" → "24/12/2026" */
const dataLegivel = (iso: string) => iso.split('-').reverse().join('/')

/**
 * CONFIGURAÇÕES.
 * ==============
 *
 * O WhatsApp é o que mais importa aqui: é para ele que vai toda conversa do
 * site. A mensagem da peça tem uma prévia que se monta enquanto se digita, e
 * um link para testar mandando para si mesma. A faixa de aviso é a tarja
 * preta do topo do site, com data para entrar e sair do ar sozinha.
 */
export default function FormularioConfiguracoes({ inicial }: { inicial: Configuracoes }) {
  const avisar = useAvisos()
  const [c, setC] = useState(inicial)
  const [salvando, iniciar] = useTransition()
  const [saindo, iniciarSaida] = useTransition()

  const contato = (campo: keyof Configuracoes['contato']) => (e: { target: { value: string } }) =>
    setC((atual) => ({ ...atual, contato: { ...atual.contato, [campo]: e.target.value } }))
  const aviso = (parcial: Partial<Aviso>) => setC((atual) => ({ ...atual, aviso: { ...atual.aviso, ...parcial } }))

  const previa = mensagemPeca(c.mensagemPeca, EXEMPLO, 'Noiva')

  return (
    <div className="flex max-w-2xl flex-col gap-10">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          iniciar(async () => {
            const r = await salvarConfiguracoes(c)
            avisar(
              r.ok ? 'Configurações salvas. Já valem no site.' : (r.erro ?? 'Não foi possível salvar.'),
              r.ok ? 'sucesso' : 'erro',
            )
          })
        }}
        className="flex flex-col gap-10"
      >
        <Secao titulo="Contato">
          <Campo
            rotulo="WhatsApp"
            dica="Só números, com 55 e o DDD. Ex.: 5531988843406. É para cá que vão todas as conversas do site."
          >
            <input
              value={c.contato.whatsapp}
              onChange={contato('whatsapp')}
              inputMode="numeric"
              required
              className="input"
            />
          </Campo>
          <Campo rotulo="WhatsApp escrito" dica="Como o número aparece no rodapé e no mapa. Ex.: (31) 98884-3406.">
            <input value={c.contato.whatsappExibicao} onChange={contato('whatsappExibicao')} className="input" />
          </Campo>
          <Campo rotulo="Instagram" dica="Com arroba. Ex.: @simonesaatelier">
            <input value={c.contato.instagram} onChange={contato('instagram')} placeholder="@" className="input" />
          </Campo>
        </Secao>

        <Secao titulo="Mensagem da peça" dica="O texto que já vem escrito quando a cliente toca em pedir uma peça.">
          <Campo
            rotulo="Mensagem"
            dica="{peca} vira o nome da peça com a categoria e o estilo; {link}, o endereço da página dela."
          >
            <textarea
              value={c.mensagemPeca}
              onChange={(e) => setC((atual) => ({ ...atual, mensagemPeca: e.target.value }))}
              rows={3}
              className="input resize-y"
            />
          </Campo>
          <div className="border border-borda-sutil bg-off-white p-4">
            <span className="painel-rotulo">Como chega para você</span>
            <p className="mt-2 whitespace-pre-line break-words text-sm">{previa}</p>
            <a
              href={linkWhatsApp(c.contato.whatsapp.replace(/\D/g, ''), previa)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs text-cinza underline underline-offset-4"
            >
              Testar no WhatsApp
            </a>
          </div>
        </Secao>

        <Secao
          titulo="Faixa de aviso"
          dica="A tarja preta no topo de todas as páginas, para recados como férias, agenda aberta ou data especial."
        >
          <Chave
            rotulo="Mostrar a faixa"
            explicacao="Desligada, não aparece, mesmo dentro das datas."
            ligado={c.aviso.ativo}
            aoMudar={(v) => aviso({ ativo: v })}
          />
          <Campo
            rotulo="Recado"
            dica={
              <>
                Uma linha no celular: <Contador atual={c.aviso.texto.length} limite={LIMITE_AVISO} />
              </>
            }
          >
            <input
              value={c.aviso.texto}
              onChange={(e) => aviso({ texto: e.target.value })}
              placeholder="Ex.: Agenda de 2027 aberta. Garanta sua data."
              className="input"
            />
          </Campo>
          <Campo rotulo="Link" dica="Opcional. Para onde a faixa leva ao ser tocada. Ex.: /catalogo">
            <input
              value={c.aviso.link}
              onChange={(e) => aviso({ link: e.target.value })}
              inputMode="url"
              className="input"
            />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Começa em" dica="Vazio: já começa.">
              <input
                type="date"
                value={c.aviso.inicio}
                onChange={(e) => aviso({ inicio: e.target.value })}
                className="input"
              />
            </Campo>
            <Campo rotulo="Termina em" dica="O dia escrito ainda mostra. Vazio: não termina.">
              <input
                type="date"
                value={c.aviso.fim}
                onChange={(e) => aviso({ fim: e.target.value })}
                className="input"
              />
            </Campo>
          </div>
          <p className="text-sm">
            <SituacaoAviso aviso={c.aviso} />
          </p>
        </Secao>

        <button type="submit" disabled={salvando} className="btn-primario btn-sm self-start">
          {salvando ? 'Salvando' : 'Salvar configurações'}
        </button>
      </form>

      {/* No celular, sair também está em "Mais"; aqui fica à mão para quem procura. */}
      <div className="border-t border-borda-sutil pt-6 lg:hidden">
        <button
          type="button"
          disabled={saindo}
          onClick={() => iniciarSaida(() => sair())}
          className="btn-contorno btn-sm"
        >
          {saindo ? 'Saindo' : 'Sair do painel'}
        </button>
      </div>
    </div>
  )
}

/** Diz, em uma frase, se a faixa está no ar hoje, e por quê. */
function SituacaoAviso({ aviso }: { aviso: Aviso }) {
  const hoje = hojeEmSaoPaulo()
  if (avisoNoAr(aviso, hoje)) {
    return (
      <span className="text-sucesso">
        No ar hoje{aviso.fim ? `, até ${dataLegivel(aviso.fim)}` : ''} (depois de salvar).
      </span>
    )
  }
  if (!aviso.ativo) return <span className="text-cinza">Fora do ar: a faixa está desligada.</span>
  if (!aviso.texto.trim()) return <span className="text-cinza">Fora do ar: falta escrever o recado.</span>
  if (aviso.inicio && hoje < aviso.inicio) {
    return <span className="text-cinza">Entra no ar sozinha em {dataLegivel(aviso.inicio)}.</span>
  }
  return <span className="text-cinza">Fora do ar: a data de fim já passou.</span>
}
