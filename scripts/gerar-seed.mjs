/**
 * GERA A CARGA INICIAL DO BANCO.
 * ==============================
 *
 *   npm run seed
 *
 * Lê o que o site já tem no código (src/data/, por meio de
 * src/lib/dados/local.ts) e escreve supabase/seed.sql: as categorias, as 29
 * peças, a foto do topo, as fotos de casamento, os vídeos, os botões da
 * página de links e as configurações. É o que faz o painel nascer com o site
 * inteiro dentro, sem ninguém digitar de novo.
 *
 * O arquivo gerado pode rodar mais de uma vez sem duplicar nada: categorias,
 * peças e configurações pulam o que já existe, e imagens e links só entram
 * se a tabela estiver vazia.
 *
 * Roda no Node 24, que lê TypeScript direto. O gancho abaixo só completa o
 * ".ts" que os imports do projeto não escrevem.
 */
import { registerHooks } from 'node:module'
import { writeFileSync } from 'node:fs'

registerHooks({
  resolve(especificador, contexto, proximo) {
    const relativo = especificador.startsWith('./') || especificador.startsWith('../')
    if (relativo && !/\.[a-z]+$/i.test(especificador)) {
      try {
        return proximo(`${especificador}.ts`, contexto)
      } catch {
        // Não era um .ts: segue o caminho normal.
      }
    }
    return proximo(especificador, contexto)
  },
})

const { pecasLocais, categoriasLocais, midiasLocais, linksLocais } = await import('../src/lib/dados/local.ts')
const { CONFIGURACOES_PADRAO } = await import('../src/lib/dados/padrao.ts')

/** Texto SQL com as aspas dobradas; null vira NULL. */
const t = (valor) => (valor === null || valor === undefined ? 'null' : `'${String(valor).replaceAll("'", "''")}'`)
const b = (valor) => (valor ? 'true' : 'false')
const lista = (valores) => (valores.length ? `array[${valores.map(t).join(', ')}]::text[]` : `'{}'::text[]`)
const json = (valor) => `${t(JSON.stringify(valor))}::jsonb`

const linhas = []
const escreve = (...l) => linhas.push(...l)

escreve(
  '-- CARGA INICIAL DO BANCO DA SIMONE.',
  '-- Gerado por scripts/gerar-seed.mjs a partir de src/data/. Não edite à mão: rode `npm run seed`.',
  '-- Roda depois de supabase/migrations/001_esquema.sql, no SQL Editor do Supabase.',
  '',
  'begin;',
  '',
  '-- Categorias',
  'insert into public.categorias (slug, nome, titulo, descricao, imagem_capa, ordem) values',
  categoriasLocais
    .map((c) => `  (${t(c.slug)}, ${t(c.nome)}, ${t(c.titulo)}, ${t(c.descricao)}, ${t(c.imagemCapa)}, ${c.ordem})`)
    .join(',\n'),
  'on conflict (slug) do nothing;',
  '',
  `-- Peças (${pecasLocais.length})`,
  'insert into public.pecas (slug, nome, categoria, descricao, tamanho, cor, destaque, ativo, etiqueta, imagens, ordem, created_at) values',
  pecasLocais
    .map(
      (p) =>
        `  (${t(p.slug)}, ${t(p.nome)}, ${t(p.categoria)}, ${t(p.descricao)}, ${t(p.tamanho)}, ${t(p.cor)}, ` +
        `${b(p.destaque)}, ${b(p.ativo)}, ${t(p.etiqueta)}, ${lista(p.imagens)}, ${p.ordem}, ${t(p.criadoEm)})`,
    )
    .join(',\n'),
  'on conflict (slug) do nothing;',
  '',
  '-- Imagens do site: só entram se a tabela estiver vazia.',
  'insert into public.midias (tipo, arquivo, url, texto_alt, legenda, formato, ordem, ativo)',
  'select * from (values',
  midiasLocais
    .map(
      (m) =>
        `  (${t(m.tipo)}, ${t(m.arquivo)}, ${t(m.url)}, ${t(m.textoAlt || null)}, ${t(m.legenda || null)}, ` +
        `${t(m.formato)}, ${m.ordem}, ${b(m.ativo)})`,
    )
    .join(',\n'),
  ') as v (tipo, arquivo, url, texto_alt, legenda, formato, ordem, ativo)',
  'where not exists (select 1 from public.midias);',
  '',
  '-- Botões da página de links: só entram se a tabela estiver vazia.',
  'insert into public.links (titulo, subtitulo, icone, url, ordem, ativo, destaque)',
  'select * from (values',
  linksLocais
    .map(
      (l) =>
        `  (${t(l.titulo)}, ${t(l.subtitulo)}, ${t(l.icone)}, ${t(l.url)}, ${l.ordem}, ${b(l.ativo)}, ${b(l.destaque)})`,
    )
    .join(',\n'),
  ') as v (titulo, subtitulo, icone, url, ordem, ativo, destaque)',
  'where not exists (select 1 from public.links);',
  '',
  '-- Configurações',
  'insert into public.configuracoes (chave, valor) values',
  [
    `  ('contato', ${json(CONFIGURACOES_PADRAO.contato)})`,
    `  ('mensagem', ${json({ peca: CONFIGURACOES_PADRAO.mensagemPeca })})`,
    `  ('aviso', ${json(CONFIGURACOES_PADRAO.aviso)})`,
  ].join(',\n'),
  'on conflict (chave) do nothing;',
  '',
  'commit;',
  '',
)

const destino = new URL('../supabase/seed.sql', import.meta.url)
writeFileSync(destino, linhas.join('\n'), 'utf8')
console.log(
  `supabase/seed.sql: ${categoriasLocais.length} categorias, ${pecasLocais.length} peças, ` +
    `${midiasLocais.length} imagens, ${linksLocais.length} links.`,
)
