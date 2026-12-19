import { canalYoutube } from '../data/youtube'
import type { Midia } from '../lib/tipos'
import { idDoVideo } from '../lib/youtube'
import CardVideo from './CardVideo'
import { IconeYoutube } from './icones'
import SecaoTitulo from './SecaoTitulo'

/**
 * Vitrine dos Shorts do canal.
 *
 * Os cards mostram a capa do vídeo e só carregam o player do YouTube depois
 * do clique. Isso não é detalhe: cada iframe do YouTube puxa perto de 1 MB
 * de script e planta cookies de rastreio antes mesmo de alguém dar play:
 * seis deles na home deixariam a página lenta para todo mundo, inclusive
 * para quem nunca vai assistir.
 */
export default function SecaoYoutube({ videos }: { videos: Midia[] }) {
  // Os vídeos vêm do painel ("Imagens do site"). Link que não é do YouTube
  // fica de fora, e sem nenhum vídeo a seção simplesmente não existe.
  const validos = videos
    .map((video) => ({ id: idDoVideo(video.url ?? ''), titulo: video.legenda || 'Vídeo do atelier' }))
    .filter((video): video is { id: string; titulo: string } => video.id !== null)
  if (validos.length === 0) return null

  return (
    <section className="secao bg-off-white">
      <div className="container-luxo">
        <SecaoTitulo
          eyebrow="No YouTube"
          titulo="Bastidores em vídeo"
          descricao="O processo por trás das peças, do corte à última prova."
          centralizado
        />

        <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {validos.map((video) => (
            <li key={video.id}>
              <CardVideo id={video.id} titulo={video.titulo} />
            </li>
          ))}
        </ul>

        <div className="mt-14 flex justify-center">
          <a
            href={canalYoutube.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-contorno"
          >
            <IconeYoutube className="size-[1.15em] shrink-0" strokeWidth={1.75} />
            Ver o canal
          </a>
        </div>
      </div>
    </section>
  )
}
