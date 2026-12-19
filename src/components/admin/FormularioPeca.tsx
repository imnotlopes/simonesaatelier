'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { atualizarPeca, criarPeca } from '../../app/admin/acoes/pecas'
import { useAvisos } from '../../lib/admin/avisos'
import { LIMITE_CURTO, LIMITE_ETIQUETA, LIMITE_NOME, type DadosPeca } from '../../lib/admin/peca'
import { Campo, Chave, Secao } from './Campos'
import EnvioFotos from './EnvioFotos'

interface FormularioPecaProps {
  /** Ausente na peça nova. */
  id?: string
  inicial: DadosPeca
  categorias: { slug: string; nome: string }[]
  etiquetas: string[]
  /** Estilos, tamanhos e cores já usados, para sugerir em vez de digitar de novo. */
  sugestoes: { estilos: string[]; tamanhos: string[]; cores: string[] }
}

/**
 * O CADASTRO DE UMA PEÇA.
 * =======================
 *
 * Na ordem em que a Simone pensa: de quem foi e que tipo de vestido é,
 * depois as fotos, depois onde a peça aparece. Sem preço: o atelier não
 * divulga valor no site, a conversa é no WhatsApp.
 */
export default function FormularioPeca({ id, inicial, categorias, etiquetas, sugestoes }: FormularioPecaProps) {
  const router = useRouter()
  const avisar = useAvisos()
  const [salvando, iniciar] = useTransition()
  const [d, setD] = useState<DadosPeca>(inicial)
  const [erro, setErro] = useState<string | null>(null)

  const muda = <K extends keyof DadosPeca>(campo: K, valor: DadosPeca[K]) =>
    setD((atual) => ({ ...atual, [campo]: valor }))
  const texto = (campo: keyof DadosPeca) => (e: { target: { value: string } }) => muda(campo, e.target.value as never)

  function salvar() {
    setErro(null)
    iniciar(async () => {
      const r = id ? await atualizarPeca(id, d) : await criarPeca(d)
      if (!r.ok) {
        setErro(r.erro ?? 'Não foi possível salvar.')
        avisar(r.erro ?? 'Não foi possível salvar.', 'erro')
        return
      }
      avisar(id ? 'Alterações salvas. Já estão no site.' : `A peça ${d.nome} foi cadastrada.`)
      // Peça nova vai para a edição dela: quem acabou de cadastrar costuma
      // querer conferir ou pôr mais uma foto.
      if (!id && r.id) router.push(`/admin/pecas/${r.id}`)
      else router.refresh()
    })
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        salvar()
      }}
      className="flex max-w-3xl flex-col gap-10"
    >
      <Secao titulo="A peça">
        <Campo rotulo="Nome" dica="O nome da cliente que vestiu, como aparece no site. Ex.: Kelly">
          <input value={d.nome} onChange={texto('nome')} required maxLength={LIMITE_NOME} className="input" />
        </Campo>
        <Campo rotulo="Categoria">
          <select value={d.categoria} onChange={texto('categoria')} className="input cursor-pointer">
            {categorias.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.nome}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Estilo" dica='Uma linha curta, como você descreve a peça. Ex.: "Romântico e Moderno"'>
          <input
            value={d.descricao}
            onChange={texto('descricao')}
            list="estilos"
            maxLength={120}
            className="input"
          />
          <datalist id="estilos">
            {sugestoes.estilos.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Tamanho" dica="Opcional. Vazio, não aparece no site.">
            <input
              value={d.tamanho}
              onChange={texto('tamanho')}
              list="tamanhos"
              maxLength={LIMITE_CURTO}
              placeholder="Ex.: 38"
              className="input"
            />
            <datalist id="tamanhos">
              {sugestoes.tamanhos.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </Campo>
          <Campo rotulo="Cor" dica="Opcional. Vazio, não aparece no site.">
            <input
              value={d.cor}
              onChange={texto('cor')}
              list="cores"
              maxLength={LIMITE_CURTO}
              placeholder="Ex.: Off-white"
              className="input"
            />
            <datalist id="cores">
              {sugestoes.cores.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </Campo>
        </div>
      </Secao>

      <Secao titulo="Fotos" dica="A primeira é a capa: aparece no catálogo e quando o link é enviado no WhatsApp.">
        <EnvioFotos valor={d.imagens} aoMudar={(v) => muda('imagens', v)} avisar={avisar} />
      </Secao>

      <Secao titulo="Onde aparece">
        <Campo rotulo="Selo" dica={`O selinho no canto da foto, no catálogo. Até ${LIMITE_ETIQUETA} letras. Vazio, sem selo.`}>
          <input
            value={d.etiqueta}
            onChange={texto('etiqueta')}
            list="etiquetas"
            maxLength={LIMITE_ETIQUETA}
            className="input"
          />
          <datalist id="etiquetas">
            {etiquetas.map((e) => (
              <option key={e} value={e} />
            ))}
          </datalist>
        </Campo>
        <Chave
          rotulo="Mostrar no site"
          explicacao="Desligado, a peça fica guardada aqui e ninguém vê."
          ligado={d.ativo}
          aoMudar={(v) => muda('ativo', v)}
        />
        <Chave
          rotulo="Destacar no início"
          explicacao="Entra na vitrine da página inicial."
          ligado={d.destaque}
          aoMudar={(v) => muda('destaque', v)}
        />
      </Secao>

      {/* A barra de salvar fica presa embaixo: o formulário é longo, e o
          botão no fim obrigaria a rolar tudo depois de trocar uma foto. */}
      <div className="sticky bottom-16 z-10 -mx-6 flex flex-wrap items-center gap-4 border-t border-borda-sutil bg-branco/95 px-6 py-4 backdrop-blur-sm lg:bottom-0">
        <button type="submit" disabled={salvando} className="btn-primario btn-sm">
          {salvando ? 'Salvando' : id ? 'Salvar alterações' : 'Cadastrar peça'}
        </button>
        <Link href="/admin/pecas" className="text-sm text-cinza underline underline-offset-4">
          Voltar sem salvar
        </Link>
        {erro && (
          <p role="alert" className="w-full text-sm text-erro">
            {erro}
          </p>
        )}
      </div>
    </form>
  )
}
