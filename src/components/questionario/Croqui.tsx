import { croqui, TINTAS, type Cor, type NomeCroqui, type Vestido } from '../../lib/croquis'

const pintar = ([nome, opacidade]: Cor) => (nome === 'pele' ? '#E2E2E2' : `rgb(var(--${nome}-rgb) / ${opacidade})`)

/**
 * Um croqui do questionário. Para o leitor de tela é decoração: a opção já
 * tem o nome escrito embaixo.
 */
export default function Croqui({
  nome,
  vestido,
  className,
}: {
  nome: NomeCroqui
  vestido: Vestido
  className?: string
}) {
  const { quadro, camadas } = croqui(nome)

  return (
    <svg viewBox={quadro} className={className} aria-hidden strokeLinecap="round" strokeLinejoin="round">
      {camadas.map(({ d, material, espelho }, i) => {
        const { fundo, traco: cor, grosso } = TINTAS[vestido][material]
        const traco = (
          <path
            d={d}
            fill={fundo ? pintar(fundo) : 'none'}
            stroke={pintar(cor)}
            strokeWidth={grosso ? 2.2 : 1.1}
            // O traço tem a mesma espessura em qualquer tamanho de desenho.
            vectorEffect="non-scaling-stroke"
          />
        )
        return (
          <g key={i}>
            {traco}
            {espelho && <g transform="matrix(-1 0 0 1 200 0)">{traco}</g>}
          </g>
        )
      })}
    </svg>
  )
}
