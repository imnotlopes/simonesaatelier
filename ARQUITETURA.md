# Como o site foi construído

Documento de arquitetura: o que foi decidido, por quê, e onde cada decisão mora
no código. Para instruções de operação (trocar telefone, adicionar peça, subir
para a Vercel), veja o [README](README.md).

---

## 1. O escopo, e a decisão que define tudo

O site é uma **vitrine**, não uma loja. Não há carrinho, checkout, preço,
estoque nem conta de cliente. A peça é exibida e a conversa continua no
WhatsApp, com a mensagem já preenchida com o nome da peça e a categoria.

A primeira versão (React + Vite, sem servidor) levou isso ao pé da letra: o
conteúdo morava em arquivos TypeScript e editar o catálogo era editar um array
e fazer commit. Em dezembro de 2026 o site ganhou **o mesmo banco e painel do
site da Lennys**, adaptado: sem cupons e sem preço, porque a Simone não
divulga valor. Ela passa a cadastrar peças, fotos, links e avisos pelo
celular, sem depender de ninguém.

O que não mudou: continua uma vitrine, continua sem transação, e **continua
funcionando sem o banco**. Enquanto o Supabase não está ligado, o site lê as
peças de `src/data/` como antes e o painel mostra o que falta configurar (ver
PAINEL.md).

---

## 2. Stack

| camada | escolha | motivo |
| --- | --- | --- |
| framework | Next.js 16 (App Router) | páginas prontas no servidor, cache por etiqueta, server actions para o painel |
| UI | React 19 | |
| banco, login, fotos | Supabase (`@supabase/ssr`) | o mesmo do painel da Lennys; plano grátis dá e sobra |
| tipos | TypeScript 6 | o catálogo é dado estruturado; o compilador pega erro de categoria e caminho |
| estilo | Tailwind CSS 3.4 | o design system vira restrição, não sugestão |
| ícones | lucide-react | traço fino, combina com a tipografia |
| imagens | next/image + sharp | tamanhos gerados sob demanda; `npm run webp` para as fotos locais |
| lint | oxlint | roda em milissegundos |

**Por que saiu do Vite.** Painel precisa de login, e login precisa de
servidor. Com o Next, além disso, cada página sai pronta do servidor: o
preview de link no WhatsApp passou a mostrar a foto e o nome da própria peça
(antes mostrava o genérico do atelier, ver §9).

**Tailwind 3.4 e não a 4.** A versão 4 move a configuração para dentro do CSS.
O projeto foi especificado com `tailwind.config.ts` e `theme.extend`, e a 3.4 é
a última que entrega exatamente esse formato.

**Sem biblioteca de componentes.** Nada de shadcn, MUI ou Chakra. O visual é
específico demais: raio zero em tudo, sombras quase invisíveis, versalete com
entrelinha larga. O painel usa os mesmos tokens e as mesmas classes do site.

---

## 3. Como o projeto está organizado

```
public/
  pecas/              fotos em WebP das peças que vieram com o site
  casamentos/         fotos de casamento
  atelier/            retrato da Simone, embalagens, certificado INPI
  questionario/       as fotos das opções do questionário da noiva, em 4:5
  og-image.jpg · favicon.png · apple-touch-icon.png · logo-*.webp

src/
  app/
    layout.tsx        fontes, metadados base
    (site)/           início · catalogo · peca/[slug] · sobre (com a casca do site)
    links/            a página de links, sem a casca
    questionario-*/   os três questionários das clientes, sem a casca
    admin/            o painel: telas e acoes/ (as server actions)
    acoes/eventos.ts  o registro de visita e clique (público)
    sitemap.ts · robots.ts · not-found.tsx
  components/         casca e blocos do site
  components/admin/   as telas do painel
  components/links/   o botão da página de links
  components/questionario/   a tela dos questionários
  data/               o CONTEÚDO que veio com o site
  lib/
    dados/            a leitura do site (banco ou src/data/)
    admin/            a leitura e as regras do painel
    supabase/         os clientes (navegador, servidor, público)
    brand.ts · tipos.ts · mensagens.ts · aviso.ts · utils.ts
  proxy.ts            protege /admin; subdomínio da página de links
supabase/
  migrations/001_esquema.sql   tabelas, regras de acesso, bucket
  seed.sql                     carga inicial, gerada por npm run seed
scripts/              webp.mjs · gerar-seed.mjs
```

A separação que importa continua sendo **conteúdo versus todo o resto**.
Nenhum componente tem número de telefone, `@` do Instagram ou nome de peça
escrito direto no meio do JSX: vem das Configurações (ou de `brand.ts`, sem
banco).

---

## 4. Design system

Tudo começa em `src/app/globals.css`, no bloco `:root`. O `tailwind.config.ts` não
define cor nenhuma: ele só aponta para as variáveis. Fonte única de verdade.

### As cores são trios de canais, e isso não é decoração

```css
--preto-rgb: 28 28 28;           /* trio de canais, sem vírgula */
--preto: rgb(var(--preto-rgb));  /* versão pronta para CSS puro */
```

```ts
preto: 'rgb(var(--preto-rgb) / <alpha-value>)'
```

Esse é o único formato em que o Tailwind consegue injetar transparência. Com
hex dentro da variável, `text-preto/70` e `bg-preto/50` **falham em silêncio**:
não dão erro, não aparecem no console, simplesmente saem sólidos ou
transparentes. O projeto foi construído inteiro com hex antes de isso ser
descoberto, e metade dos gradientes e sobreposições estava invisível. Se um dia
uma cor for trocada, converta o hex para os três canais decimais.

### A paleta é estritamente preto e branco

Não existe cor de acento. Havia dourado no começo, e ele foi removido a pedido.
A hierarquia visual vem de **peso e preenchimento**, não de matiz: botão cheio
contra botão de contorno, preto sobre off-white contra branco sobre preto.

O `--cinza` (`#696969`) é o preto rebaixado para rótulos e texto de apoio. Não
foi escolhido no olho: é o cinza mais claro que ainda cumpre 4,5:1 sobre
off-white. Todos os pares de cor do site foram medidos por script; os 24 pares
passam em WCAG AA.

### Tipografia e forma

- **Cormorant Garamond** nos títulos, em versalete com `letter-spacing: 0.18em`.
- **Instrument Sans** no corpo.
- Escala de h1 a h6 em `clamp()`, então o tipo cresce com a tela sem breakpoint.
- `border-radius: 0` em absolutamente tudo. As exceções são o botão flutuante
  do WhatsApp, redondo por convenção da plataforma, e a chave liga/desliga do
  painel, que é controle e não superfície.
- Sombras quase invisíveis (5% e 7% de opacidade). O que separa os blocos é
  espaço e filete, não elevação.

---

## 5. A camada de dados

### O banco

Nove tabelas em `supabase/migrations/` (a `respostas` está no `002_respostas.sql`, o resto no
`001_esquema.sql`):

| tabela | o quê |
| --- | --- |
| `categorias` | Noiva, Festa... com título e descrição para o Google e capa opcional |
| `pecas` | nome da cliente, categoria, estilo, tamanho, cor, selo, fotos, ordem, no site, destaque |
| `etiquetas` | as sugestões de selo |
| `midias` | foto do topo, fotos de casamento, vídeos do YouTube |
| `links` | os botões da página de links (um só em destaque, garantido por índice) |
| `configuracoes` | contato, modelo da mensagem, faixa de aviso |
| `eventos` | visitas a peças, cliques no WhatsApp e na página de links |
| `respostas` | o que as clientes responderam nos questionários |
| `administradoras` | quem pode usar o painel (só muda pelo SQL Editor) |

**Sem coluna de preço.** As regras de acesso (RLS): o público só lê o que está
no ar e só pode inserir eventos e respostas de questionário (nunca ler uma
resposta: ali tem nome e telefone de cliente); quem está em `administradoras` faz tudo, pela
função `privado.eh_admin()` (num esquema que a API não mostra). **Estar logado não basta**: o Supabase vem com o cadastro
aberto, e uma regra "qualquer logado escreve" deixaria qualquer pessoa que
criasse conta mexer no site. A chave pública pode ficar no site por isso.

### A leitura do site

`src/lib/dados/consultas.ts` é a única porta. Cada leitura:

1. **Sem Supabase configurado**, devolve os dados de `src/lib/dados/local.ts`,
   que transforma `src/data/` no mesmo formato do banco.
2. **Com Supabase**, lê pelo cliente público (sem cookie, então a página pode
   ser estática) dentro de `unstable_cache`, com etiqueta (`pecas`,
   `categorias`, `midias`, `links`, `configuracoes`) e validade de uma hora.
3. **Nunca derruba a página**: erro no banco vira lista vazia e log, e as
   Configurações caem no padrão campo a campo.

Quando o painel salva, `revalidarSite()` chama `updateTag` nas etiquetas
mexidas e `revalidatePath('/', 'layout')`. É `updateTag` e não `revalidateTag`
de propósito: o segundo ainda serve a versão velha uma vez, e para quem
acabou de salvar isso parece que o painel não funciona.

### As convenções da Simone

**O título da peça é o nome da cliente.** Não "Vestido de noiva em renda". Cada
peça é única e foi feita para uma pessoa, e o site fica mais forte dizendo isso.
O endereço segue: `/peca/noiva-kelly`. No painel, o endereço nasce da
categoria e do nome no cadastro e **não muda mais** na edição, porque o link
já circulou no WhatsApp.

**A descrição é o estilo e não cita tecido.** Nem sempre há certeza de qual
foi usado, e chutar numa peça sob medida é pior do que não dizer. Tamanho e
cor existem no painel e só aparecem no site quando preenchidos.

### O resto do site se deriva daí

`src/lib/dados/catalogo.ts` monta o que as páginas precisam (peças de uma
categoria, categorias com peça, a vitrine da home com capa e contagem, as
relacionadas). Ninguém mantém lista de categoria em dois lugares: categoria
sem peça some do filtro e da vitrine sozinha.

Os arquivos de `data/` que não foram para o painel continuam lá: `google.ts`
(perfil e avaliações transcritas), `faq.ts`, `depoimentos.ts`.

---

## 6. Rotas e o painel

```
/                      início
/catalogo              catálogo, filtro em ?categoria=
/peca/[slug]           a peça (estática, gerada no build, revalidada ao salvar)
/sobre                 o atelier
/links                 a página do link da bio
/questionario-noiva · /questionario-mae · /questionario-cliente
/questionario/pdf      o PDF que a cliente baixa (só POST)
/admin                 Resultados
/admin/respostas       lista, [id], [id]/pdf
/admin/pecas           lista, nova, [id]
/admin/categorias · /admin/imagens · /admin/links · /admin/etiquetas · /admin/configuracoes
/admin/entrar          login
```

O grupo `(site)` tem o layout com cabeçalho, rodapé e as três seções finais.
`/links`, os questionários e `/admin` ficam fora dele: página de links com menu
em cima vira um site pequeno, menu no questionário é saída no meio do caminho,
e o painel é ferramenta.

### Os questionários

A Simone manda o link, a cliente responde no celular e as respostas caem em
Respostas, no painel. Cada ponta baixa o seu PDF. Uma pergunta por tela, e só o
nome é obrigatório: pergunta do vestido pulada vai como "ainda não sei,
quero sua sugestão".

As perguntas moram em `src/data/questionarios.ts`. A tela, o resumo, o painel e
o PDF (`montarConteudo`, em `lib/questionario.ts`) saem desse arquivo, então
mudar uma opção é mudar uma linha. A mãe do noivo e a cliente usam
`croqui`, um desenho feito em código em `lib/croquis.ts`. A noiva usa as fotos
que a Simone escolheu: `foto: 'noiva-decote-v'` é o arquivo
`public/questionario/noiva-decote-v.jpg`, recortado em 4:5 (640x800 no máximo) e
sempre em JPG, que é o que o PDF aceita,
e as da pergunta seguinte baixam enquanto a cliente responde a atual. Só as
costas da noiva, que não têm foto, ficam em desenho.

**O envio** (`app/acoes/respostas.ts`) não confia no navegador: `limparRespostas`
só deixa passar opção que existe e texto no tamanho do campo. O banco guarda
perguntas e respostas já escritas (`conteudo`), então mudar uma pergunta amanhã
não altera o que já foi respondido. O identificador vem do celular e é o mesmo
em toda tentativa: se a internet cair depois de gravar, tocar de novo não
repete. Se o envio falha, a tela oferece tentar de novo ou mandar pelo WhatsApp
(`montarMensagem`), porque resposta de cliente não pode se perder.

**O PDF** (`lib/pdf/respostas.ts`, com o `pdfkit`) é um só para as duas pontas. O
da cliente sai do que o celular dela manda na hora, e não do banco: assim não
existe endereço público que abra as respostas de alguém. A resposta que tem
imagem no questionário sai com ela: a foto é a mesma da tela, e o desenho é
refeito em traço (`lib/pdf/croqui.ts`). A linha guardada no banco leva o nome da
imagem (`foto` ou `croqui`), e imagem que sumir não derruba o PDF: a resposta sai
escrita. Trocar uma foto troca também nos PDFs antigos baixados de novo; para
não mexer neles, use um nome de arquivo novo. As fontes ficam em
`lib/pdf/` porque o arquivo precisa delas dentro, e o `next.config.ts` garante
que tudo isso vai junto para a Vercel.

Antes do envio, o rascunho vive só no `sessionStorage` da aba, para a cliente
não perder tudo se a página recarregar. As páginas têm
`noindex` e ficam fora do sitemap. Cada passo entra no histórico, então o
voltar do celular volta uma pergunta em vez de sair.

### O filtro do catálogo mora na URL

`?categoria=noiva` é a fonte de verdade. Os cards da home entram direto
filtrados, o botão voltar funciona, o link filtrado pode ser compartilhado e
cada categoria tem título e descrição próprios no Google. Categoria
desconhecida na URL cai em "Todas".

### O painel

Copiado do painel da Lennys (pelo do Carlos, que já tinha tirado os cupons),
com os tokens da Simone:

- **Três trancas.** O banco recusa escrita de quem não está em
  `administradoras`. `src/proxy.ts` barra `/admin` sem sessão, desloga conta
  que não é do painel e renova o token; `exigirSessao()` repete a checagem em
  cada tela, para o caso de o proxy ser contornado. Não existe cadastro pelo
  site: o acesso é criado à mão no Supabase e posto na lista.
- **Server actions** em `src/app/admin/acoes/`, com o cliente da sessão: o
  banco recusa escrita sem login, então uma chamada de fora volta com erro.
- **Mensagens de erro dizem o que fazer**, não o que está errado.
- **Fotos comprimidas no aparelho** antes de subir (`comprimir-imagem.ts`):
  4 a 8 MB de celular viram algumas centenas de kB. Webp, ou JPEG no Safari
  antigo, nunca um arquivo mentindo o formato.
- **Apagar apaga o arquivo do bucket primeiro**, para não deixar foto órfã.
- **Celular primeiro.** Barra fixa embaixo com Resultados, Respostas, Peças,
  Imagens e Mais, com o número de respostas ainda não abertas; no computador, coluna à esquerda. Listas em cartões, nunca
  tabela larga.

### Os números de Resultados

`eventos` recebe `visita_peca` (uma por peça por sessão do navegador),
`clique_whatsapp` (com a peça, quando há) e `clique_link`. O registro roda no
navegador, depois que a página abriu, e nunca segura a navegação. O banco só
aceita evento com a data de agora, para ninguém gravar visita no passado e
bagunçar os números. Os dias são
contados no fuso de São Paulo.

---

## 7. As três seções que fecham toda página

Ficam em `EstruturaSite`, dentro do `<main>`, depois do conteúdo da página:

```tsx
<SecaoAvaliacoes />   {/* prova social */}
<Faq />               {/* dúvidas */}
<SecaoMapa />         {/* onde encontrar */}
```

A ordem é intencional: convence, tira a dúvida, diz onde fica. Repetem em todas
as rotas porque em site de vitrine não se controla por onde a visita entra, e
qualquer página precisa conseguir fechar sozinha.

`SecaoGoogle.tsx` exporta dois componentes justamente para o FAQ poder ficar no
meio dos dois. As avaliações rolam na horizontal, com cards de largura em `rem`
(nunca `vw`, ver §11) e o carrossel dentro de um contêiner com `overflow-hidden`.

**A seção do YouTube usa fachada.** Em vez de carregar cinco iframes do YouTube
(cada um custa centenas de KB e cookies de rastreamento), mostra a thumbnail e
só troca pelo iframe do `youtube-nocookie.com` depois do clique.

---

## 8. Imagens

**As fotos que vieram com o site moram em `public/`**, referenciadas por
caminho em texto (`'/pecas/kelly.webp'`). As fotos novas, enviadas pelo
painel, vão para o bucket `pecas` do Supabase; `urlDaImagem()` trata os dois
casos, e o banco guarda só o caminho.

**Toda imagem passa pelo `next/image`**, que gera os tamanhos certos para cada
tela (avif ou webp). O host do Supabase entra nos `remotePatterns` do
`next.config.ts` a partir da variável de ambiente.

**As fotos locais são WebP**, convertidas por `npm run webp`
(`scripts/webp.mjs`, usando sharp). Preserva `og-image.jpg`, `favicon.png` e
`apple-touch-icon.png`, porque robô de preview e ícone de sistema nem sempre
entendem WebP.

**As fotos são exibidas em 3:4** no card e na galeria. Foto muito vertical
perde altura no corte: uma foto 1:2,6 mostra só 51% de si mesma. Quando isso
acontece e não há foto melhor, a saída usada foi preencher as laterais com uma
versão desfocada da própria imagem até chegar em 3:4. É o caso de
`marcia-classico-e-elegante.webp`.

---

## 9. SEO

Cada página sai pronta do servidor, com título, descrição, canonical e Open
Graph próprios (`metadata` e `generateMetadata`). Compartilhar o link de uma
peça mostra a foto e o nome dela. A página de cada categoria
(`/catalogo?categoria=noiva`) tem título e descrição editáveis no painel.

Dados estruturados em JSON-LD, sempre por `jsonLd()` em `lib/utils.ts` (que
escapa `<` para o texto não fechar a tag): `ClothingStore` no layout do site,
`ItemList` no catálogo, `BreadcrumbList` na peça. `sitemap.ts` lista as
peças; `robots.ts` bloqueia `/admin`.

**SEO local:** "Timóteo, MG" aparece nas descrições, no bloco do mapa e no
rodapé, com endereço, horário e nota do perfil do Google.

---

## 10. Acessibilidade, performance e deploy

**Acessibilidade.** Contraste medido por script (24 de 24 pares em AA), `alt`
descritivo em toda imagem de conteúdo e `alt=""` nas decorativas, carrossel com
`role="region"` e `tabIndex`, foco visível, hierarquia de heading sem pular
nível. No painel, toda chave e seta tem nome para leitor de tela, e foto de
casamento exige descrição para ser salva.

**Performance.** Início, peças, sobre e links são estáticos e revalidados por
etiqueta; o catálogo é dinâmico por causa do filtro. Fontes pelo `next/font`,
sem pedido ao Google no navegador. As duas primeiras imagens da home entram
com prioridade; o resto, sob demanda.

**Deploy.** Vercel, detecta o Next sozinha (`vercel.json` só fixa o
framework). As chaves do Supabase entram em Environment Variables; sem elas,
o site sobe com os dados de `src/data/`.

---

## 11. Armadilhas encontradas no caminho

Vale registrar, porque custaram tempo e voltariam a custar.

**`tailwind.config.ts` não recarrega a quente.** Mudou o config, reinicie o
`npm run dev`. Sem isso a alteração parece não ter efeito e leva a diagnóstico
errado.

**Alpha modifier com hex falha em silêncio.** Já descrito na §4. É o tipo de
bug que não aparece em erro nenhum, só no visual.

**`overflow-x: clip`, e não `hidden`, no `html`.** `overflow: hidden` na raiz
transforma o elemento em contêiner de rolagem e **quebra o `position: sticky`**
do cabeçalho. `clip` prende a largura sem esse efeito colateral. Ressalva: o
Safari anterior à 16 ignora `clip`, então isso é uma barreira, não a única.

**Nunca dimensione elemento em `vw` dentro de contêiner rolável.** `100vw`
inclui a barra de rolagem e vira estouro horizontal. Os cards do carrossel usam
`rem`.

**iOS Safari dimensiona iframe pelo conteúdo** e ignora largura percentual. O
contorno usado nos dois iframes do site é `w-px min-w-full` mais um wrapper com
`overflow-hidden`.

**A capa de Short do YouTube mente.** `oardefault.jpg` responde **200** com um
placeholder cinza de 120x90 para vídeo sem capa vertical, então `onError` nunca
dispara. A detecção real é testar `naturalWidth <= 120` no `onLoad`.

**O Next roda a página em paralelo ao layout.** O layout do painel mostra "não
está ligado" sem desenhar a tela, mas a tela roda mesmo assim. Por isso
`exigirSessao()` confere se o Supabase existe antes de pedir a sessão.

**Arquivo `'use server'` só exporta funções assíncronas.** Constante ou limite
compartilhado mora em `lib/`, e a ação importa de lá.

**Não rode regex em massa sobre arquivo-fonte pelo PowerShell.** Um substituto
mal escapado corrompeu sete arquivos de uma vez neste projeto. Edição de código
é feita arquivo a arquivo.

---

## 12. Diagnóstico embutido

`src/lib/diagnosticoOverflow.ts` existe por um motivo específico: houve relato
de rolagem lateral no aparelho da cliente que não se reproduzia em teste. O
componente `DiagnosticoOverflow` só carrega o módulo com `?overflow` na URL,
por import dinâmico, então **visitante nenhum baixa**. Ligado, ele desenha um
painel na própria tela listando os elementos que passam da largura da
viewport e tenta rolar a página para provar se ela de fato se move.

Quando o problema for confirmado resolvido, os dois arquivos e esta seção
podem sair.

---

## 13. Em aberto

- **Terminar de ligar o banco.** O projeto no Supabase existe e o site local já
  lê dele; falta criar os acessos ao painel e pôr as chaves na Vercel (passo a
  passo em PAINEL.md).
- **O texto do site fala em "sob medida" e "orçamento".** O atelier também
  trabalha com aluguel; se for para o site dizer isso, é mudança de texto
  (home, sobre, FAQ e o modelo da mensagem, que já é editável no painel).
- **As respostas do FAQ** são suposições (prazo de 45 dias, três provas,
  atendimento com hora marcada) e precisam de confirmação da Simone.
- **Três estilos** (Geovana, Antônio Miguel, Henrique) foram escritos aqui,
  porque os arquivos de imagem trazem só o nome.
- **O texto institucional da página Sobre** também foi escrito aqui e ganharia
  em ser reescrito na voz dela.
- **`isis-romantico1.webp`** perde 35% da altura no corte 3:4 e renderia mais
  com o tratamento descrito na §8.
