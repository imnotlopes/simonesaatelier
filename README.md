# Atelier Simone Sá: vitrine e painel

Catálogo de alta-costura sob medida. Sem carrinho, sem checkout e sem preço:
as peças são exibidas em vitrine e todo contato acontece pelo WhatsApp, com a
mensagem já preenchida conforme a peça.

Next.js (App Router) + TypeScript + Tailwind CSS, com banco e painel no
Supabase. O painel é o mesmo do site da Lennys, sem cupons e sem preço.

**Sem o Supabase ligado, o site funciona igual**, lendo as peças de
`src/data/`. O passo a passo para ligar o banco e o manual da Simone estão em
[PAINEL.md](PAINEL.md). A arquitetura está em [ARQUITETURA.md](ARQUITETURA.md).

---

## Rodar localmente

```bash
npm install
```

```bash
npm run dev
```

Abre em `http://localhost:3000`. O painel fica em `/admin` e a página de links
(a do link da bio) em `/links`. Os questionários que a Simone manda para as
clientes ficam em `/questionario-noiva`, `/questionario-mae` e
`/questionario-cliente`; as perguntas estão em `src/data/questionarios.ts`.

| comando | o que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção (`.next/`) |
| `npm run start` | serve o build, para conferir antes do deploy |
| `npm run lint` | roda o oxlint |
| `npm run tipos` | confere os tipos do TypeScript |
| `npm run seed` | gera `supabase/seed.sql` a partir de `src/data/` |
| `npm run webp` | converte fotos novas de `public/` para webp |

> Ao alterar `tailwind.config.ts`, **reinicie o `npm run dev`**: esse arquivo
> não recarrega a quente.

Para ligar o banco na sua máquina, copie `.env.example` para `.env.local` e
preencha (ver PAINEL.md). `.env.local` nunca vai para o git.

---

## Quem manda em quê

| O quê | Sem banco | Com banco |
| --- | --- | --- |
| Peças e categorias | `src/data/pecas.ts` | Painel → Peças, Categorias |
| Foto do topo, casamentos, vídeos | `src/data/casamentos.ts`, `youtube.ts` | Painel → Imagens |
| Botões da página de links | `src/lib/dados/local.ts` | Painel → Página de links |
| WhatsApp, Instagram, mensagem, faixa de aviso | `src/lib/brand.ts` | Painel → Configurações |
| Avaliações do Google, FAQ, depoimentos | `src/data/` | `src/data/` (não vão para o painel) |
| Domínio (`SITE_URL`) | `src/lib/brand.ts` | `src/lib/brand.ts` |

Depois de ligado, **mexer em `src/data/pecas.ts` não muda mais o site**: ele
só serve de origem para o `npm run seed`.

O WhatsApp usa **formato internacional, apenas dígitos**: `55` + DDD +
número, sem `+`, espaço, parêntese ou traço. Exemplo para (31) 98884-3406 →
`5531988843406`.

---

## Adicionar peças sem o painel

Enquanto o banco não está ligado, cada peça é um objeto em
`src/data/pecas.ts`:

```ts
{
  slug: 'noiva-kelly',                 // vira o endereço /peca/noiva-kelly
  nome: 'Kelly',                       // o nome da cliente que vestiu
  categoria: 'noiva',                  // noiva | festa | debutante | infantil | casual
  descricao: 'Romântico e Moderno',    // o estilo, em uma linha
  imagens: ['/pecas/kelly-1.webp', '/pecas/kelly-2.webp'],
  destaque: true,                      // opcional: aparece na home
}
```

O `slug` precisa ser único e sem acento ou espaço.

---

## Onde colocar as imagens

Fotos que vêm com o site ficam em **`public/pecas/`** (e
`public/casamentos/`), referenciadas com caminho começando em barra:
`/pecas/nome-do-arquivo.webp`. Fotos enviadas pelo painel vão para o bucket
`pecas` do Supabase.

Recomendações: proporção retrato **3:4**, largura de 1200 a 1600 px, webp. O
`next/image` gera os tamanhos menores sozinho.

### Sobre os arquivos da logo

O original (`logo-original.jpg`) é preto sobre fundo branco. As versões
recortadas têm fundo transparente, para assentar sobre qualquer cor.

O header usa **só o símbolo** e escreve "SIMONE SÁ / ATELIER" com a tipografia
do site: a logo original é vertical e, reduzida à altura do header, o nome
ficaria ilegível. No rodapé e na página de links, onde há espaço, vai o
lockup completo.

---

## Deploy na Vercel

1. Na Vercel, **Add New → Project** e importe o repositório. A Vercel detecta
   o Next.js sozinha.
2. Com o banco ligado, ponha `NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` em **Environment Variables** (ver
   PAINEL.md). Sem elas, o site sobe normalmente com as peças de `src/data/`.
3. Deploy.

Cada página sai pronta do servidor, então o preview de link no WhatsApp e no
Instagram mostra a foto e o nome da própria peça.

O domínio é `www.simonesaatelier.com.br`. Se mudar, troque `SITE_URL` em
`src/lib/brand.ts`.

---

## Estrutura

```
public/pecas/          fotos das peças que vieram com o site
src/
  app/(site)/          as páginas públicas: início, catálogo, peça, sobre
  app/links/           a página de links (link da bio)
  app/questionario-*/  os três questionários das clientes
  app/admin/           o painel e as ações que gravam no banco
  components/          as peças das páginas (Header, CardPeca, ...)
  components/admin/    as telas do painel
  data/                o conteúdo que veio com o site
  lib/dados/           a leitura: banco quando ligado, src/data/ quando não
  lib/supabase/        os clientes do Supabase
  proxy.ts             protege /admin e serve o subdomínio de links
supabase/
  migrations/          o esquema do banco
  seed.sql             a carga inicial (gerada por npm run seed)
tailwind.config.ts     mapeia os tokens para o Tailwind
```

### Sobre as cores

As cores ficam em `src/app/globals.css` como **trio de canais RGB**, não hex:

```css
--preto-rgb: 28 28 28;           /* #1C1C1C */
```

É o único formato em que o Tailwind consegue aplicar opacidade: sem ele,
`text-preto/70` é ignorado sem aviso. Para trocar uma cor, converta o hex
para os três canais decimais.

A paleta é estritamente **preto e branco**, sem cor de acento. A hierarquia
vem de peso e preenchimento (botão cheio x contorno), não de matiz. O
`--cinza` (`#696969`) é o preto rebaixado usado em rótulos e texto
secundário; é o mais claro que ainda cumpre 4,5:1 sobre off-white. O painel
usa os mesmos tokens.
