import { avisoNoAr, type Aviso } from '../lib/aviso'

/**
 * Faixa de recado do atelier, no topo de toda página.
 *
 * Texto, link e período vêm do painel (Configurações). Serve para "agenda de
 * dezembro lotada", "atelier fechado para férias até dia 10" ou uma
 * campanha, sem precisar mexer no código.
 *
 * POR QUE PRETA E PEQUENA
 * -----------------------
 * Fica acima de tudo, em toda página: ninguém deixa de ver, então o volume
 * pode baixar. Fundo preto com texto branco, em caixa alta pequena com o
 * mesmo espaçamento largo dos rótulos do site. Lê-se como parte da marca, não
 * como banner colado por cima dela.
 *
 * O ATRASO DE ATÉ UMA HORA
 * ------------------------
 * As configurações ficam uma hora em cache. Ligar ou desligar pelo painel é
 * imediato, porque o painel limpa o cache ao salvar. Já a virada automática
 * pela data de fim não limpa nada, então a faixa pode sobreviver até uma
 * hora depois da meia-noite. Para um recado isso não tem consequência.
 */
export default function FaixaAviso({ aviso }: { aviso: Aviso }) {
  if (!avisoNoAr(aviso)) return null

  const texto = aviso.texto.trim()
  const link = aviso.link.trim()

  // `text-balance`: um recado curto em caixa alta quebra feio no celular sem
  // ele, com a última palavra sozinha na segunda linha.
  const conteudo = (
    <span className="font-display text-[0.75rem] uppercase leading-snug tracking-luxo text-balance">{texto}</span>
  )

  return (
    <div className="bg-preto text-branco">
      <div className="container-luxo flex items-center justify-center py-2.5 text-center">
        {link ? (
          <a
            href={link}
            className="underline decoration-branco/40 underline-offset-4 transition-colors duration-300 ease-suave hover:decoration-branco"
          >
            {conteudo}
          </a>
        ) : (
          conteudo
        )}
      </div>
    </div>
  )
}
