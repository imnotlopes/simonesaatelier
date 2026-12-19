/**
 * Vídeos do YouTube exibidos na home, enquanto o painel não está ligado.
 * Com o painel, os vídeos passam a ser cadastrados em "Imagens do site".
 *
 * COMO ADICIONAR UM VÍDEO
 * -----------------------
 * Abra o Short no YouTube, copie o link da barra de endereço e cole na lista
 * `videos` abaixo, junto com um título curto. Só isso — o site extrai o
 * identificador do vídeo sozinho.
 *
 * Qualquer um destes formatos funciona:
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ
 *   https://youtu.be/dQw4w9WgXcQ
 *   https://www.youtube.com/watch?v=dQw4w9WgXcQ
 *   dQw4w9WgXcQ                                   (só o identificador)
 */

export const canalYoutube = {
  handle: '@SimoneSaAtelier',
  /** Preenchido a partir do handle; vira o botão "ver o canal". */
  get url() {
    return this.handle
      ? `https://www.youtube.com/${this.handle.startsWith('@') ? '' : '@'}${this.handle}`
      : 'https://www.youtube.com/'
  },
}

export interface VideoYoutube {
  /** Link do YouTube ou só o identificador — os dois funcionam. */
  link: string
  /** Título curto. É o que o leitor de tela anuncia e o que aparece no card. */
  titulo: string
}

/**
 * Os títulos abaixo são de exibição, não os do YouTube.
 * Os originais são cadeias de hashtag ("#noiva#wedding#casamento #viral"),
 * que ficariam ruins no card e piores ainda num leitor de tela.
 */
export const videos: VideoYoutube[] = [
  {
    link: 'https://www.youtube.com/shorts/rlBBAGYnOtQ',
    titulo: 'Vestido de noiva',
  },
  {
    link: 'https://www.youtube.com/shorts/_2TIbf6nlcQ',
    titulo: 'O tecido zibeline',
  },
  {
    link: 'https://www.youtube.com/shorts/KXHSt27GH0w',
    titulo: 'Corset estruturado',
  },
  {
    link: 'https://www.youtube.com/shorts/kiY2g5VdFNg',
    titulo: 'Vestido de 15 anos',
  },
  {
    link: 'https://www.youtube.com/shorts/L8Ull7J7_HI',
    titulo: 'Vestido mãe e filha',
  },
]
