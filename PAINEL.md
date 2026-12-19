# O painel da Simone

Duas partes: **ligar o painel** (uma vez, pelo Edson) e **o manual da
Simone** (para mandar para ela).

O painel é o mesmo da Lennys, sem cupons e sem preço: a Simone não divulga
valor no site, a conversa é no WhatsApp.

---

## Parte 1 · Ligar o painel (Edson, uma vez)

Enquanto isto não for feito, o site funciona com as peças que vieram com ele
(`src/data/pecas.ts`) e o `/admin` mostra "O painel ainda não está ligado".

**Situação em 19/12/2026.** Feitos: o passo 1 inteiro, as duas contas na lista
do painel (passos 2.1 e 2.2), o cadastro fechado (passo 2.3) e o `.env.local` da máquina
do Edson (passo 3). A tabela das respostas dos questionários
(`002_respostas.sql`) também já está no banco. Faltam as chaves na Vercel.

### 1. Criar o projeto no Supabase

1. supabase.com → **New project**, na conta que vai ser do site. Região: São
   Paulo. Guarde a senha do banco num lugar seguro (nunca no projeto).
2. **SQL Editor** → cole `supabase/migrations/001_esquema.sql` inteiro →
   **Run**. Cria as tabelas, as regras de acesso, as etiquetas iniciais e o
   bucket `pecas` das fotos. Depois, do mesmo jeito,
   `supabase/migrations/002_respostas.sql`: a tabela das respostas dos
   questionários.
3. No terminal do projeto, gere a carga do que o site já tem:

   ```bash
   npm run seed
   ```

   Depois cole `supabase/seed.sql` no SQL Editor → **Run**. Entram as 5
   categorias, as peças, a foto do topo, as fotos de casamento, os vídeos, os
   botões da página de links e as configurações. Pode rodar de novo sem medo:
   o que já existe é pulado, nada é sobrescrito.

   As fotos das peças que vieram com o site continuam em `public/pecas/` e
   valem do mesmo jeito. Só as fotos novas, enviadas pelo painel, vão para o
   Supabase.

   **Mudança feita direto no banco pode demorar até uma hora para aparecer.**
   O site guarda os dados em cache e só limpa quando alguém salva pelo painel.
   Carga ou edição pelo SQL Editor não avisa o site: na Vercel, faça um novo
   deploy (ou salve qualquer coisa no painel); no computador, pare o
   `npm run dev`, apague `.next/dev/cache/fetch-cache` e suba de novo.

### 2. Criar o acesso da Simone

1. **Authentication → Users → Add user → Create new user**: e-mail e senha da
   Simone, com "Auto Confirm User" marcado.
2. **Liberar o acesso para o painel.** Ter conta não basta: só mexe no painel
   quem está na lista `administradoras`. No **SQL Editor**, troque o e-mail e
   rode:

   ```sql
   insert into public.administradoras (user_id)
   select id from auth.users where email = 'email-da-simone@exemplo.com'
   on conflict do nothing;
   ```

   Deve aparecer "1 row". Se aparecer "0 rows", o e-mail não bate com o
   cadastrado no passo anterior.
3. Em **Authentication → Sign In / Providers**, desligue "Allow new users to
   sign up", para ninguém criar conta sozinho. Mesmo que fique ligado, quem
   criar conta não grava nada (não está na lista), mas não há motivo para
   deixar aberto.

Dá para fazer os passos 1 e 2 sem o site do Supabase: `npm run acessos` cria o
arquivo `.env.acessos.local` para preencher e, na segunda vez, cria as contas,
põe na lista, testa o login e apaga as senhas do arquivo. Serve também quando o
site do Supabase desloga sozinho, o que acontece com o relógio do computador
atrasado.

Para tirar o acesso de alguém: apague a conta em Authentication → Users (sai
da lista junto).

### 3. Pôr as chaves no site

Em **Project Settings → API Keys**, copie a *Publishable key*
(`sb_publishable_...`). Ela vai na variável `NEXT_PUBLIC_SUPABASE_ANON_KEY`
(o nome ficou do tempo da antiga chave *anon*, que o Supabase aposenta em
2027). A *Project URL* é `https://<id do projeto>.supabase.co`.

- **Na sua máquina:** copie `.env.example` para `.env.local` e preencha.
- **Na Vercel:** Settings → Environment Variables → as mesmas duas
  (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`), para
  Production e Preview. Depois, um novo deploy.

A chave publicável pode ficar no site: quem protege os dados são as regras
do SQL (o público só lê o que está no ar; escrever exige estar logada **e** na
lista do painel). A chave secreta (*secret* ou *service_role*) **nunca** vai
para o site, para o código nem para conversa.

### 4. Página de links num endereço próprio (opcional)

Sem fazer nada, a página de links fica em `/links` (é esse endereço que vai
na bio do Instagram). Para usar um subdomínio, como
`links.simonesaatelier.com.br`:

1. Na Vercel, **Settings → Domains**, adicione o subdomínio ao mesmo projeto.
2. Em **Environment Variables**, crie `HOST_LINKS` com o subdomínio, sem
   `https://` (ex.: `links.simonesaatelier.com.br`). Novo deploy.

A raiz do subdomínio passa a mostrar a página de links (ver `src/proxy.ts`).

### 5. Conferir

1. Abra `/admin`, entre com o acesso da Simone.
2. **Configurações**: confira o WhatsApp e salve. Toque em "Testar no
   WhatsApp".
3. **Peças**: desligue "No site" de uma peça e veja que ela some do
   catálogo. Ligue de novo.
4. **Nova peça**: cadastre uma de teste com uma foto do celular, veja no
   site, e exclua.
5. Abra `/links` e toque num botão; em **Resultados**, o clique aparece.
6. Responda um questionário com um nome de teste e envie: ele aparece em
   **Respostas**, marcado como novo. Abra, baixe o PDF e exclua.

A partir daqui, **a fonte da verdade é o painel**. `src/data/pecas.ts` não é
mais lido pelo site.

### Antes de publicar

`SITE_URL` em `src/lib/brand.ts` é o endereço do site no ar
(`https://www.simonesaatelier.com.br`): vai nas mensagens do WhatsApp, no
Google e na página de links. Se o domínio mudar, troque lá e também nos
botões da página de links, pelo painel.

---

## Parte 2 · Manual da Simone

Texto para mandar a ela (ou imprimir). Não precisa saber nada de computador
além de usar o celular.

### Entrar

Abra **seusite.com.br/admin** e digite o e-mail e a senha. Na barra de baixo
ficam **Resultados, Respostas, Peças e Imagens**. Em **Mais** ficam as
**Categorias**, a **Página de links**, as **Etiquetas**, as **Configurações**,
o "Ver o site" e o "Sair".

### Cadastrar uma peça nova

**Peças → Nova peça.**

- **Nome**: o nome da cliente que vestiu, como aparece no site. Ex.: Kelly.
- **Categoria**: Noiva, Festa, Debutante, Infantil ou Casual.
- **Estilo**: uma linha curta, do jeito que você descreve a peça. Ex.:
  "Romântico e Moderno".
- **Tamanho** e **Cor**: opcionais. Se ficarem em branco, não aparecem no
  site.
- **Fotos**: toque em **Tirar ou escolher fotos**. Pode tirar na hora ou
  escolher da galeria, várias de uma vez. **A primeira é a capa**: é a que
  aparece no catálogo e quando alguém manda o link no WhatsApp. Use as
  setinhas para mudar a ordem.
- Toque em **Cadastrar peça** (a barra fica presa embaixo da tela).

Peça sem foto não entra no site. Para guardar sem foto por enquanto, desligue
"Mostrar no site".

### Tirar uma peça do site sem apagar

Na lista de **Peças**, desligue a chave **No site**. Ela some do site e fica
guardada aqui, com as fotos, pronta para voltar.

**Só exclua** quando a peça saiu para sempre: excluir apaga as fotos também, e
não dá para desfazer.

### Ordem e destaque

As **setinhas** na lista de peças mudam a ordem do catálogo: a de cima aparece
primeiro. Peça nova entra no começo.

A chave **Destaque** põe a peça na vitrine da página inicial. Umas seis a oito
peças funcionam bem. Destaque em tudo é destaque em nada.

### Selo

O **selo** é a palavrinha no canto da foto ("Novidade", "Exclusivo"). Escreva
direto na lista de peças; some quando você apaga o texto. As sugestões ficam
em **Etiquetas**.

### Categorias

Em **Categorias** você muda o nome, a foto da capa (a que aparece na página
inicial) e a ordem. O título e a descrição são o que aparece no Google quando
alguém busca, por exemplo, "vestido de noiva em Timóteo". Para criar uma
categoria nova, use o quadro de baixo. Categoria com peças não pode ser
apagada: mude as peças de categoria antes.

### Imagens do site

Três abas:

- **Topo da página inicial**: a foto grande do começo do site. Vale a
  primeira ligada.
- **Casamentos**: as fotos das noivas no grande dia, com o nome do casal.
  "Em pé" ocupa mais espaço no mosaico que "Quadrada".
- **Vídeos**: cole o link do vídeo no YouTube e escreva um título curto.

Desligar "No site" tira a imagem do ar sem apagar.

### Página de links

É a página que vai no link da bio do Instagram. Cada botão tem um nome, uma
frase de baixo, um ícone e o endereço para onde leva. Mude o texto e toque
fora do campo: salva sozinho. O **botão principal** é o preto, o primeiro que
chama atenção (normalmente o WhatsApp). Ao lado de cada botão aparece quantas
pessoas clicaram nos últimos 30 dias.

### Questionários e respostas

São três links para mandar para a cliente, conforme o caso:

- **Noiva**: `simonesaatelier.com.br/questionario-noiva`
- **Mãe do noivo**: `simonesaatelier.com.br/questionario-mae`
- **Madrinha, formanda, convidada e outras**: `simonesaatelier.com.br/questionario-cliente`

Ela responde pelo celular, toca em **Enviar respostas** e pronto: aparece em
**Respostas**, aqui no painel. Ela também pode baixar uma cópia em PDF.

O número ao lado de **Respostas** é quantas você ainda não abriu. **O celular
não avisa quando chega uma nova**: depois de mandar um questionário, dê uma
olhada no painel.

Toque no nome da cliente para ler tudo. Ali também tem:

- **Baixar em PDF**: para imprimir ou guardar. Sai com a foto ou o desenho de
  cada modelo que ela escolheu.
- **Falar com ela**: abre o WhatsApp da cliente, se ela deixou o telefone.
- **Excluir esta resposta**: apaga de vez, não dá para desfazer.

Se a cliente corrigir alguma coisa e enviar de novo, chegam as duas. Vale a de
cima, que é a mais nova. E se a internet dela falhar na hora de enviar, o
questionário oferece mandar pelo WhatsApp, como mensagem.

Os questionários não aparecem no Google nem no menu do site. Para mudar uma
pergunta, fale com o Edson.

### Configurações

- **WhatsApp**: o mais importante. É para ele que vai toda conversa do site.
  Só números, com 55 e o DDD.
- **Mensagem da peça**: o texto que já vem escrito quando a cliente pede uma
  peça. Tem uma prévia de como chega para você, e um link para testar.
- **Faixa de aviso**: a tarja preta no topo do site, para recados como
  férias ou agenda aberta. Dá para escolher o dia em que entra e o dia em que
  sai do ar sozinha.

### Resultados

Dos últimos 30 dias: quantas pessoas abriram peças, quantas foram conversar no
WhatsApp, quais peças são mais vistas e quais botões da página de links são
mais clicados. Peça muito vista e pouco pedida costuma pedir uma foto melhor.

### Se aparecer um aviso

| Aviso | O que fazer |
| --- | --- |
| "Envie pelo menos uma foto, ou desligue No site" | Ponha uma foto, ou desligue "Mostrar no site" para salvar sem |
| "Esta categoria tem 3 peças" | Mude as peças para outra categoria antes de apagar |
| "A mensagem precisa conter {peca}" | Deixe a palavra {peca} na mensagem: é onde entra o nome da peça |
| "Não foi possível salvar. Tente de novo em instantes" | Geralmente é a internet. Espere e tente de novo |
| "Este acesso ainda não foi liberado para o painel" | O Edson precisa liberar o seu e-mail (PAINEL.md, parte 1, passo 2) |

Se um aviso não fizer sentido, tire um print e mande para o Edson.
