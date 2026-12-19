'use client'

import { Check } from 'lucide-react'
import Image from 'next/image'

import {
  camposVisiveis,
  LIMITE_CURTO,
  LIMITE_LONGO,
  type Campo,
  type Opcao,
  type Pergunta,
  type Respostas,
} from '../../lib/questionario'
import { cn } from '../../lib/utils'
import Croqui from './Croqui'

/**
 * AS OPÇÕES E OS CAMPOS DE UMA PERGUNTA.
 * ======================================
 *
 * Marcar inverte a opção, branco no preto, como os botões do site. Não há cor
 * de acento na marca, e a inversão se enxerga de longe e sem depender de cor.
 *
 * Por baixo são botões de rádio e caixas de marcar de verdade, transparentes:
 * o teclado e o leitor de tela funcionam como em qualquer formulário. Cada um
 * cobre a opção inteira, para a página rolar até ela toda quando recebe o
 * foco. Os rótulos são `relative` porque o campo é absoluto.
 */

interface Props {
  pergunta: Pergunta
  respostas: Respostas
  vestido: 'branco' | 'preto'
  /** O id do título, que dá nome ao grupo de opções. */
  tituloId: string
  /** Campo obrigatório que ficou vazio, depois de tentar continuar. */
  faltando: string | null
  aoMudar: (id: string, valores: string[]) => void
}

export default function Perguntas({ pergunta, respostas, vestido, tituloId, faltando, aoMudar }: Props) {
  const campos = camposVisiveis(pergunta, respostas)

  return (
    <div className="flex flex-col gap-7">
      {pergunta.opcoes && (
        <Opcoes pergunta={pergunta} respostas={respostas} vestido={vestido} tituloId={tituloId} aoMudar={aoMudar} />
      )}
      {campos.map((campo) => (
        <CampoTexto
          key={campo.id}
          campo={campo}
          valor={respostas[campo.id]?.[0] ?? ''}
          faltando={faltando === campo.id}
          aoMudar={(v) => aoMudar(campo.id, v ? [v] : [])}
        />
      ))}
    </div>
  )
}

function Opcoes({ pergunta, respostas, vestido, tituloId, aoMudar }: Omit<Props, 'faltando'>) {
  const marcadas = respostas[pergunta.id] ?? []
  const opcoes = pergunta.opcoes ?? []
  const ilustradas = opcoes.filter((o) => o.foto || o.croqui)
  const escritas = opcoes.filter((o) => !ilustradas.includes(o))

  const marcar = (texto: string) => {
    if (!pergunta.varias) return aoMudar(pergunta.id, [texto])
    const novas = marcadas.includes(texto) ? marcadas.filter((m) => m !== texto) : [...marcadas, texto]
    // Na ordem da lista, e não na do toque: as respostas saem sempre iguais.
    aoMudar(
      pergunta.id,
      opcoes.map((o) => o.texto).filter((t) => novas.includes(t)),
    )
  }

  const entrada = (opcao: Opcao) => (
    <input
      type={pergunta.varias ? 'checkbox' : 'radio'}
      name={pergunta.id}
      value={opcao.texto}
      checked={marcadas.includes(opcao.texto)}
      onChange={() => marcar(opcao.texto)}
      className="peer pointer-events-none absolute inset-0 size-full opacity-0"
    />
  )

  return (
    <div role={pergunta.varias ? 'group' : 'radiogroup'} aria-labelledby={tituloId} className="flex flex-col gap-3">
      {ilustradas.length > 0 && (
        <div className={cn('grid grid-cols-2 gap-3', ilustradas.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3')}>
          {ilustradas.map((opcao, i) => {
            const marcada = marcadas.includes(opcao.texto)
            // Com número ímpar, a última ocupa a linha inteira no celular, com
            // a imagem de um lado e o nome do outro.
            const sozinha = ilustradas.length % 2 === 1 && i === ilustradas.length - 1
            return (
              <label key={opcao.texto} className={cn('relative cursor-pointer', sozinha && 'col-span-2 sm:col-span-1')}>
                {entrada(opcao)}
                <span
                  className={cn(
                    'flex h-full border bg-branco transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-preto',
                    sozinha ? 'flex-row sm:flex-col' : 'flex-col',
                    marcada ? 'border-preto' : 'border-borda hover:border-preto/50',
                  )}
                >
                  <span className={cn('relative block bg-[#F1F1F1]', sozinha && 'w-1/2 sm:w-auto')}>
                    {opcao.foto ? (
                      <Foto nome={opcao.foto} className="block aspect-[4/5] h-auto w-full object-cover" />
                    ) : (
                      <Croqui nome={opcao.croqui!} vestido={vestido} className="block aspect-[4/5] h-auto w-full" />
                    )}
                    {marcada && (
                      <span className="absolute right-2 top-2 flex size-7 items-center justify-center bg-preto text-branco">
                        <Check size={16} strokeWidth={2} aria-hidden />
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      'flex flex-1 items-center justify-center px-2.5 py-3 text-center text-[0.9375rem] leading-snug transition-colors duration-200',
                      sozinha && 'px-4',
                      marcada ? 'bg-preto text-branco' : 'text-preto',
                    )}
                  >
                    {opcao.texto}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      )}

      {escritas.map((opcao) => {
        const marcada = marcadas.includes(opcao.texto)
        return (
          <label key={opcao.texto} className="relative block cursor-pointer">
            {entrada(opcao)}
            <span
              className={cn(
                'flex min-h-[3.5rem] items-center gap-3.5 border px-4 py-3 text-base leading-snug transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-preto',
                marcada ? 'border-preto bg-preto text-branco' : 'border-borda bg-branco text-preto hover:border-preto/50',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center border',
                  !pergunta.varias && 'rounded-full',
                  marcada ? 'border-branco' : 'border-preto/45',
                )}
              >
                {marcada && pergunta.varias && <Check size={14} strokeWidth={2.5} />}
                {marcada && !pergunta.varias && <span className="size-2.5 rounded-full bg-branco" />}
              </span>
              {opcao.cor && <Amostra cor={opcao.cor} />}
              <span className="min-w-0">{opcao.texto}</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}

/**
 * Uma foto do questionário. Sem texto alternativo: a opção já tem o nome
 * escrito embaixo, e o leitor de tela leria duas vezes.
 */
export function Foto({ nome, className }: { nome: string; className?: string }) {
  return (
    <Image
      src={`/questionario/${nome}.jpg`}
      alt=""
      width={640}
      height={800}
      loading="eager"
      sizes="(min-width: 640px) 220px, 45vw"
      className={className}
    />
  )
}

/** A amostra de tecido ao lado do nome da cor. */
function Amostra({ cor }: { cor: string }) {
  return (
    <span
      aria-hidden
      className="size-8 shrink-0 border border-preto/25"
      style={{
        background:
          cor === 'varias' ? 'conic-gradient(#7B9CC4, #829A78, #C4A053, #CC6B49, #D3A0A5, #AF9ECB, #7B9CC4)' : cor,
      }}
    />
  )
}

function CampoTexto({
  campo,
  valor,
  faltando,
  aoMudar,
}: {
  campo: Campo
  valor: string
  faltando: boolean
  aoMudar: (valor: string) => void
}) {
  const id = `campo-${campo.id}`
  const comum = {
    id,
    name: campo.id,
    value: valor,
    placeholder: campo.exemplo,
    'aria-invalid': faltando || undefined,
    'aria-describedby': faltando ? `${id}-falta` : undefined,
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium leading-snug">
        {campo.rotulo}
      </label>
      {campo.tipo === 'longo' ? (
        <textarea
          {...comum}
          rows={5}
          maxLength={LIMITE_LONGO}
          onChange={(e) => aoMudar(e.target.value)}
          className="input resize-none"
        />
      ) : (
        <input
          {...comum}
          type={campo.tipo === 'telefone' ? 'tel' : 'text'}
          autoComplete={campo.preencher ?? 'off'}
          maxLength={LIMITE_CURTO}
          onChange={(e) => aoMudar(e.target.value)}
          className={cn('input', faltando && 'border-erro')}
        />
      )}
      {faltando && (
        <p id={`${id}-falta`} role="alert" className="mt-2 text-sm text-erro">
          {campo.falta}
        </p>
      )}
    </div>
  )
}
