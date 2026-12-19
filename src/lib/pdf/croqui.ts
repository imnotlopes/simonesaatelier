import { croqui, TINTAS, type Cor, type NomeCroqui, type Vestido } from '../croquis'

const CORES: Record<Cor[0], string> = { preto: '#1C1C1C', branco: '#FFFFFF', pele: '#E2E2E2' }

/** O mesmo croqui da tela, em traço: fica nítido em qualquer zoom e na impressão. */
export function desenharCroqui(
  doc: PDFKit.PDFDocument,
  nome: NomeCroqui,
  vestido: Vestido,
  [x, y, largura, altura]: [x: number, y: number, largura: number, altura: number],
) {
  const { quadro, camadas } = croqui(nome)
  const [qx, qy, ql, qa] = quadro.split(' ').map(Number)
  const escala = Math.min(largura / ql, altura / qa)

  doc.save()
  doc.rect(x, y, largura, altura).clip()
  doc.translate(x + largura / 2, y + altura / 2).scale(escala).translate(-(qx + ql / 2), -(qy + qa / 2))
  doc.lineCap('round').lineJoin('round')

  for (const { d, material, espelho } of camadas) {
    const { fundo, traco, grosso } = TINTAS[vestido][material]
    for (const lado of espelho ? [1, -1] : [1]) {
      doc.save()
      if (lado === -1) doc.transform(-1, 0, 0, 1, 200, 0)
      if (fundo) doc.path(d).fillOpacity(fundo[1]).fill(CORES[fundo[0]])
      doc
        .path(d)
        .lineWidth((grosso ? 1.8 : 0.8) / escala)
        .strokeOpacity(traco[1])
        .stroke(CORES[traco[0]])
      doc.restore()
    }
  }
  doc.restore()
}
