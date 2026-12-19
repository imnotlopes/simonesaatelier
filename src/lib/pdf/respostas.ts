import { access, readFile } from 'node:fs/promises'
import path from 'node:path'

import PDFDocument from 'pdfkit'

import { brand, SITE_URL } from '../brand'
import type { Vestido } from '../croquis'
import type { Conteudo, Linha } from '../questionario'
import { gerarSlug } from '../utils'
import { desenharCroqui } from './croqui'

/**
 * O PDF DAS RESPOSTAS.
 * ====================
 *
 * O mesmo arquivo para as duas pontas: a cliente baixa no fim do questionário
 * e a Simone baixa pelo painel. Folha A4, preto no branco, com as letras da
 * marca, para ler na tela ou imprimir e levar para a prova. Resposta que tem
 * foto ou desenho no questionário sai com a imagem, e as outras em lista.
 *
 * As fontes e a logo estão nesta pasta porque o PDF precisa delas dentro do
 * arquivo: ele não usa as do site. O next.config.ts garante que elas vão
 * junto para a Vercel.
 */

const PASTA = path.join(process.cwd(), 'src', 'lib', 'pdf')
/** As mesmas fotos do questionário. O PDF só aceita JPG e PNG. */
const FOTOS = path.join(process.cwd(), 'public', 'questionario')

const PRETO = '#1C1C1C'
const CINZA = '#6B6B6B'
const FIO = '#D9D9D9'

const MARGEM = 56
const LARGURA = 595.28 - MARGEM * 2
/** Onde começa a resposta, à direita da pergunta. */
const COLUNA = 176
/** Em cima e embaixo de cada linha. */
const RESPIRO = 6.5

/** As imagens vão em fileiras de três, em 4:5 como na tela. */
const POR_FILEIRA = 3
const VAO = 14
const LARGURA_IMAGEM = (LARGURA - VAO * (POR_FILEIRA - 1)) / POR_FILEIRA
const ALTURA_IMAGEM = LARGURA_IMAGEM * 1.25

interface DadosDoPdf {
  titulo: string
  nome: string
  data: Date
  conteudo: Conteudo
  /** O vestido dos desenhos, como na tela. */
  vestido: Vestido
}

let arquivos: Promise<Buffer[]> | undefined

/** Lidos do disco uma vez só. Se a leitura falhar, a próxima tenta de novo. */
function lerArquivos() {
  arquivos ??= Promise.all(
    [
      'cormorant-garamond-400.ttf',
      'cormorant-garamond-400-italico.ttf',
      'instrument-sans-400.ttf',
      'instrument-sans-600.ttf',
      'logo.png',
    ].map((nome) => readFile(path.join(PASTA, nome))),
  ).catch((erro) => {
    arquivos = undefined
    throw erro
  })
  return arquivos
}

const arquivoDaFoto = (nome: string) => path.join(FOTOS, `${nome}.jpg`)

/** As fotos das respostas que existem mesmo. A que faltar não derruba o PDF: a resposta sai escrita. */
async function acharFotos(linhas: Linha[]): Promise<Set<string>> {
  const achadas = new Set(linhas.flatMap((l) => l.foto ?? []))
  await Promise.all(
    [...achadas].map((nome) =>
      access(arquivoDaFoto(nome)).catch(() => {
        console.error(`Foto do questionário fora do PDF: ${nome}`)
        achadas.delete(nome)
      }),
    ),
  )
  return achadas
}

/** As letras da marca não têm emoji, e ele sairia como um quadradinho vazio. */
const semEmoji = (texto: string) =>
  texto
    .normalize('NFC')
    .replace(/\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\u200D|\u20E3|\uFE0F/gu, '')
    .replace(/ {2,}/g, ' ')
    .trim()

const ehLink = (texto: string) => /^https?:\/\/\S+$/i.test(texto)

/** A resposta como sai escrita: sem emoji e começando com maiúscula. */
function porExtenso(valor: string): string {
  const limpo = semEmoji(valor)
  return ehLink(limpo) ? limpo : limpo.charAt(0).toLocaleUpperCase('pt-BR') + limpo.slice(1)
}

const quando = (data: Date) =>
  new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(data)

export async function gerarPdf({ titulo, nome, data, conteudo, vestido }: DadosDoPdf): Promise<Buffer> {
  const [[display, italico, corpo, forte, logo], fotos] = await Promise.all([
    lerArquivos(),
    acharFotos([...conteudo.cliente, ...conteudo.vestido]),
  ])

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: MARGEM, bottom: 72, left: MARGEM, right: MARGEM },
    // As páginas ficam abertas até o fim, para o rodapé saber quantas são.
    bufferPages: true,
    // Sem isto ele abre a Helvetica que vem no pacote, e não usamos.
    font: path.join(PASTA, 'instrument-sans-400.ttf'),
    lang: 'pt-BR',
    info: { Title: `${titulo}: ${semEmoji(nome)}`, Author: `${brand.nome} ${brand.subtitulo}` },
  })
  doc.registerFont('display', display)
  doc.registerFont('italico', italico)
  doc.registerFont('corpo', corpo)
  doc.registerFont('forte', forte)

  const partes: Buffer[] = []
  const pronto = new Promise<Buffer>((resolver, recusar) => {
    doc.on('data', (parte: Buffer) => partes.push(parte))
    doc.on('end', () => resolver(Buffer.concat(partes)))
    doc.on('error', recusar)
  })

  /* ---------------------------------------------------------- cabeçalho */

  const larguraLogo = 92
  doc.image(logo, (doc.page.width - larguraLogo) / 2, MARGEM - 12, { width: larguraLogo })
  doc.y = MARGEM + 88
  doc
    .font('display')
    .fontSize(21)
    .fillColor(PRETO)
    .text(titulo.toLocaleUpperCase('pt-BR'), MARGEM, doc.y, { width: LARGURA, align: 'center', characterSpacing: 2.4 })
  doc
    .font('italico')
    .fontSize(17)
    .text(semEmoji(nome), { width: LARGURA, align: 'center' })
    .moveDown(0.2)
  doc.font('corpo').fontSize(9).fillColor(CINZA).text(`Respondido em ${quando(data)}`, { width: LARGURA, align: 'center' })
  doc.y += 22

  /* ---------------------------------------------------------- respostas */

  const fimDaPagina = () => doc.page.height - doc.page.margins.bottom
  const fio = (cor: string) => doc.moveTo(MARGEM, doc.y).lineTo(MARGEM + LARGURA, doc.y).lineWidth(0.6).strokeColor(cor).stroke()

  const temFoto = (linha: Linha) => linha.foto !== undefined && fotos.has(linha.foto)

  /** A altura do que vai embaixo da imagem: a pergunta e a resposta. */
  const medirLegenda = ({ rotulo, valor }: Linha) => {
    const opcoes = { width: LARGURA_IMAGEM }
    const doRotulo = doc.font('corpo').fontSize(8.5).heightOfString(semEmoji(rotulo), opcoes)
    return { doRotulo, total: doRotulo + 2 + doc.font('forte').fontSize(10).heightOfString(porExtenso(valor), opcoes) }
  }
  const alturaDaFileira = (fileira: Linha[]) =>
    ALTURA_IMAGEM + 8 + Math.max(...fileira.map((linha) => medirLegenda(linha).total))

  const desenharFileira = (fileira: Linha[]) => {
    const altura = alturaDaFileira(fileira)
    if (doc.y + altura > fimDaPagina()) doc.addPage()
    const topo = doc.y
    fileira.forEach((linha, i) => {
      const x = MARGEM + i * (LARGURA_IMAGEM + VAO)
      if (temFoto(linha)) {
        // Pelo caminho, e não pelo conteúdo: assim a foto repetida entra uma vez só no arquivo.
        doc.image(arquivoDaFoto(linha.foto!), x, topo, { width: LARGURA_IMAGEM, height: ALTURA_IMAGEM })
      } else if (linha.croqui) {
        doc.rect(x, topo, LARGURA_IMAGEM, ALTURA_IMAGEM).fill('#F1F1F1')
        desenharCroqui(doc, linha.croqui, vestido, [x, topo, LARGURA_IMAGEM, ALTURA_IMAGEM])
      }
      const legenda = topo + ALTURA_IMAGEM + 8
      const { doRotulo } = medirLegenda(linha)
      doc.font('corpo').fontSize(8.5).fillColor(CINZA).text(semEmoji(linha.rotulo), x, legenda, { width: LARGURA_IMAGEM })
      doc
        .font('forte')
        .fontSize(10)
        .fillColor(PRETO)
        .text(porExtenso(linha.valor), x, legenda + doRotulo + 2, { width: LARGURA_IMAGEM })
    })
    doc.y = topo + altura + 18
  }

  const bloco = (nomeDoBloco: string, todas: Linha[]) => {
    if (todas.length === 0) return
    const comImagem = todas.filter((l) => l.croqui || temFoto(l))
    const linhas = todas.filter((l) => !comImagem.includes(l))
    const fileiras = Array.from({ length: Math.ceil(comImagem.length / POR_FILEIRA) }, (_, i) =>
      comImagem.slice(i * POR_FILEIRA, (i + 1) * POR_FILEIRA),
    )
    // Título de bloco nunca fica sozinho no pé da página.
    const comeco = fileiras.length > 0 ? 40 + alturaDaFileira(fileiras[0]) : 90
    if (doc.y + comeco > fimDaPagina()) doc.addPage()
    doc
      .font('display')
      .fontSize(14)
      .fillColor(PRETO)
      .text(nomeDoBloco.toLocaleUpperCase('pt-BR'), MARGEM, doc.y, { width: LARGURA, characterSpacing: 1.6 })
    doc.y += 6
    fio(PRETO)

    if (fileiras.length > 0) {
      doc.y += 14
      fileiras.forEach(desenharFileira)
      if (linhas.length > 0) fio(FIO)
    }

    for (const linha of linhas) {
      const rotulo = semEmoji(linha.rotulo)
      const valor = porExtenso(linha.valor)
      const larguraValor = LARGURA - COLUNA

      doc.font('corpo').fontSize(9.5)
      const alturaRotulo = doc.heightOfString(rotulo, { width: COLUNA - 18 })
      doc.font('forte').fontSize(10.5)
      const altura = Math.max(alturaRotulo, doc.heightOfString(valor, { width: larguraValor, lineGap: 1.5 })) + RESPIRO * 2

      if (doc.y + altura > fimDaPagina()) doc.addPage()
      const topo = doc.y
      doc.font('corpo').fontSize(9.5).fillColor(CINZA).text(rotulo, MARGEM, topo + RESPIRO, { width: COLUNA - 18 })
      doc
        .font('forte')
        .fontSize(10.5)
        .fillColor(PRETO)
        .text(valor, MARGEM + COLUNA, topo + RESPIRO - 0.5, {
          width: larguraValor,
          lineGap: 1.5,
          ...(ehLink(valor) && { link: valor, underline: true }),
        })
      doc.y = topo + altura
      fio(FIO)
    }
  }

  bloco('A cliente', conteudo.cliente)
  doc.y += 22
  bloco('O vestido', conteudo.vestido)

  /* ------------------------------------------------------------- rodapé */

  const { start, count } = doc.bufferedPageRange()
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i)
    // Sem zerar a margem, escrever tão embaixo abriria uma página nova.
    doc.page.margins.bottom = 0
    const y = doc.page.height - 44
    doc.font('corpo').fontSize(8).fillColor(CINZA)
    doc.text(SITE_URL.replace('https://', ''), MARGEM, y, { width: LARGURA / 2, lineBreak: false })
    doc.text(`${i + 1} de ${count}`, MARGEM + LARGURA / 2, y, { width: LARGURA / 2, align: 'right', lineBreak: false })
  }

  doc.end()
  return pronto
}

/** A resposta que faz o navegador baixar o arquivo, com o nome da cliente. */
export async function responderComPdf(pagina: string, dados: DadosDoPdf): Promise<Response> {
  const pdf = await gerarPdf(dados)
  const arquivo = `${['questionario', pagina, gerarSlug(dados.nome)].filter(Boolean).join('-')}.pdf`
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${arquivo}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
