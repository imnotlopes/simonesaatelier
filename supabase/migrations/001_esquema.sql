-- ============================================================================
-- Simone Sá Atelier: o banco do site e do painel.
--
-- Rode este arquivo inteiro no SQL Editor do Supabase, de uma vez. É
-- idempotente: pode rodar de novo sem quebrar. Depois dele, rode o
-- supabase/seed.sql (as peças, categorias, fotos e links que já estão no site).
--
-- Mesma estrutura do projeto da Lennys (peças, categorias, etiquetas, imagens
-- do site, página de links, configurações com a faixa de aviso, e a contagem
-- de visitas e cliques), sem os cupons e sem preço: a Simone não divulga
-- valor no site, o atendimento é pelo WhatsApp.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabelas
-- ----------------------------------------------------------------------------

create table if not exists public.categorias (
  id          uuid primary key default gen_random_uuid(),
  -- O endereço da categoria (`/catalogo?categoria=noiva`). Nasce do nome e
  -- não muda: as peças guardam a categoria por ele.
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Como aparece no filtro e nos cartões: "Noiva".
  nome        text not null check (char_length(trim(nome)) between 1 and 30),
  -- O título da página da categoria na busca do Google: "Vestidos de noiva
  -- em Timóteo, MG". Vazio usa o nome.
  titulo      text,
  -- A descrição que o Google mostra. Vazia usa um texto padrão.
  descricao   text,
  -- Foto da categoria na home. Vazia usa a capa da primeira peça.
  imagem_capa text,
  ordem       int  not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.pecas (
  id          uuid primary key default gen_random_uuid(),
  -- O endereço da página: `/peca/noiva-kelly`.
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- O nome da cliente que vestiu a peça, como a Simone identifica.
  nome        text not null check (char_length(trim(nome)) between 1 and 60),
  categoria   text not null references public.categorias (slug) on update cascade on delete restrict,
  -- O estilo, em uma linha curta: "Romântico e Moderno".
  descricao   text not null default '',
  -- Opcionais. Vazios, não aparecem no site.
  tamanho     text check (tamanho is null or char_length(tamanho) <= 30),
  cor         text check (cor is null or char_length(cor) <= 30),
  destaque    boolean not null default false,
  ativo       boolean not null default true,
  -- O selo no canto da foto ("Novidade"). Texto solto: apagar uma sugestão
  -- da lista de etiquetas não tira o selo de quem já usa.
  etiqueta    text check (etiqueta is null or char_length(etiqueta) <= 18),
  -- Caminhos no bucket `pecas`, ou em public/ (começam com "/") para as fotos
  -- que já vieram com o site. A primeira é a capa.
  imagens     text[] not null default '{}',
  ordem       int not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.etiquetas (
  id         uuid primary key default gen_random_uuid(),
  texto      text not null unique check (char_length(trim(texto)) between 1 and 18),
  ordem      int not null default 0,
  created_at timestamptz not null default now()
);

-- Contato, mensagem do WhatsApp e faixa de aviso. Uma linha por assunto.
create table if not exists public.configuracoes (
  chave text primary key,
  valor jsonb not null default '{}'::jsonb
);

-- As imagens do site que não são peça: a foto do topo da home, as fotos dos
-- casamentos e os vídeos do YouTube.
create table if not exists public.midias (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null check (tipo in ('hero', 'casamento', 'video')),
  -- Caminho no bucket ou em public/. Vídeo não tem: a capa vem do YouTube.
  arquivo    text,
  -- O link do vídeo no YouTube.
  url        text,
  -- O que a foto mostra, para quem não enxerga.
  texto_alt  text,
  -- O nome do casal, ou o título do vídeo.
  legenda    text,
  -- Na grade dos casamentos: retrato ocupa duas linhas, quadrado uma.
  formato    text check (formato is null or formato in ('retrato', 'quadrado')),
  ordem      int not null default 0,
  ativo      boolean not null default true,
  created_at timestamptz not null default now(),
  constraint midias_tem_conteudo check (
    (tipo = 'video' and url is not null) or (tipo <> 'video' and arquivo is not null)
  )
);

-- A página de links (/links), a que vai na bio do Instagram.
create table if not exists public.links (
  id            uuid primary key default gen_random_uuid(),
  titulo        text not null check (char_length(trim(titulo)) between 1 and 28),
  subtitulo     text check (subtitulo is null or char_length(subtitulo) <= 34),
  icone         text not null default 'site'
                check (icone in ('whatsapp', 'instagram', 'youtube', 'catalogo', 'site', 'mapa', 'email')),
  url           text not null check (url ~ '^(https://|mailto:|/)'),
  ordem         int not null default 0,
  ativo         boolean not null default true,
  -- Um só por vez: o botão cheio, no topo da lista.
  destaque      boolean not null default false,
  created_at    timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.eventos (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null check (tipo in ('visita_peca', 'clique_whatsapp', 'clique_link')),
  peca_id    uuid references public.pecas (id) on delete set null,
  link_id    uuid references public.links (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Índices
-- ----------------------------------------------------------------------------

create index if not exists pecas_ativo_idx       on public.pecas (ativo);
create index if not exists pecas_categoria_idx   on public.pecas (categoria);
create index if not exists midias_tipo_idx       on public.midias (tipo, ordem);
create index if not exists links_ordem_idx       on public.links (ordem);
create index if not exists eventos_criado_idx    on public.eventos (created_at desc);
create index if not exists eventos_peca_idx      on public.eventos (peca_id);
create index if not exists eventos_link_idx      on public.eventos (link_id);
create unique index if not exists links_um_destaque on public.links (destaque) where destaque;

-- ----------------------------------------------------------------------------
-- Quem é do painel
--
-- Estar logado não basta. O Supabase vem com o cadastro aberto, e se alguém
-- esquecer de fechar, qualquer pessoa que criasse uma conta passaria a gravar
-- no site. Só mexe no painel quem está nesta lista. O acesso da Simone entra
-- aqui à mão, pelo SQL Editor, depois de criado em Authentication (ver
-- PAINEL.md, passo 2).
-- ----------------------------------------------------------------------------

create table if not exists public.administradoras (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Cada conta logada só consegue ver a própria linha: é assim que o site
-- confere se quem entrou é do painel. Ninguém altera a lista pela API: ela só
-- muda pelo SQL Editor.
alter table public.administradoras enable row level security;

drop policy if exists "administradoras: ve a si mesma" on public.administradoras;
create policy "administradoras: ve a si mesma" on public.administradoras
  for select to authenticated using (user_id = (select auth.uid()));

-- A função que as regras abaixo usam mora num esquema que a API não mostra
-- (`privado`): ninguém a chama de fora, só as regras do próprio banco.
-- `security definer` para ler a lista inteira; `search_path` vazio para
-- ninguém trocar a tabela por outra de mesmo nome.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create or replace function privado.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.administradoras where user_id = auth.uid());
$$;

revoke all on function privado.eh_admin() from public, anon;
grant execute on function privado.eh_admin() to authenticated;

-- ----------------------------------------------------------------------------
-- Quem pode o quê (Row Level Security)
--
-- O público só LÊ o que está publicado. Qualquer escrita, e a leitura do que
-- está fora do ar, exige ser do painel (`privado.eh_admin()`). A exceção é `eventos`,
-- que aceita insert público porque é o que conta as visitas de quem não tem
-- conta, e só o painel lê.
--
-- `(select privado.eh_admin())` entre parênteses: o Postgres calcula uma vez
-- por consulta, e não uma vez por linha.
-- ----------------------------------------------------------------------------

alter table public.categorias    enable row level security;
alter table public.pecas         enable row level security;
alter table public.etiquetas     enable row level security;
alter table public.configuracoes enable row level security;
alter table public.midias        enable row level security;
alter table public.links         enable row level security;
alter table public.eventos       enable row level security;

drop policy if exists "categorias: leitura publica" on public.categorias;
create policy "categorias: leitura publica" on public.categorias for select to anon, authenticated using (true);
drop policy if exists "categorias: escrita do painel" on public.categorias;
create policy "categorias: escrita do painel" on public.categorias for all to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));

drop policy if exists "pecas: leitura publica das ativas" on public.pecas;
create policy "pecas: leitura publica das ativas" on public.pecas for select to anon, authenticated using (ativo = true);
drop policy if exists "pecas: leitura total do painel" on public.pecas;
create policy "pecas: leitura total do painel" on public.pecas for select to authenticated using ((select privado.eh_admin()));
drop policy if exists "pecas: escrita do painel" on public.pecas;
create policy "pecas: escrita do painel" on public.pecas for all to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));

drop policy if exists "etiquetas: so o painel" on public.etiquetas;
create policy "etiquetas: so o painel" on public.etiquetas for all to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));

drop policy if exists "configuracoes: leitura publica" on public.configuracoes;
create policy "configuracoes: leitura publica" on public.configuracoes for select to anon, authenticated using (true);
drop policy if exists "configuracoes: escrita do painel" on public.configuracoes;
create policy "configuracoes: escrita do painel" on public.configuracoes for all to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));

drop policy if exists "midias: leitura publica das ativas" on public.midias;
create policy "midias: leitura publica das ativas" on public.midias for select to anon, authenticated using (ativo = true);
drop policy if exists "midias: leitura total do painel" on public.midias;
create policy "midias: leitura total do painel" on public.midias for select to authenticated using ((select privado.eh_admin()));
drop policy if exists "midias: escrita do painel" on public.midias;
create policy "midias: escrita do painel" on public.midias for all to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));

drop policy if exists "links: leitura publica dos ativos" on public.links;
create policy "links: leitura publica dos ativos" on public.links for select to anon, authenticated using (ativo = true);
drop policy if exists "links: leitura total do painel" on public.links;
create policy "links: leitura total do painel" on public.links for select to authenticated using ((select privado.eh_admin()));
drop policy if exists "links: escrita do painel" on public.links;
create policy "links: escrita do painel" on public.links for all to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));

drop policy if exists "eventos: insert publico" on public.eventos;
-- A data é sempre a de agora: ninguém grava visita no passado para bagunçar
-- os Resultados.
create policy "eventos: insert publico" on public.eventos for insert to anon, authenticated
  with check (created_at between now() - interval '1 minute' and now() + interval '1 minute');
drop policy if exists "eventos: leitura do painel" on public.eventos;
create policy "eventos: leitura do painel" on public.eventos for select to authenticated using ((select privado.eh_admin()));

-- ----------------------------------------------------------------------------
-- As fotos: bucket `pecas`, público (as fotos aparecem no site pelo endereço
-- público, sem login e sem passar por regra nenhuma). Pela API, listar,
-- enviar, trocar e apagar é só para quem é do painel: sem isso, qualquer um
-- conseguiria listar todos os arquivos do bucket. As imagens do
-- site (topo da home, casamentos) moram no mesmo bucket, na pasta `site/`.
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('pecas', 'pecas', true)
on conflict (id) do update set public = true;

drop policy if exists "pecas bucket: leitura publica" on storage.objects;
drop policy if exists "pecas bucket: leitura do painel" on storage.objects;
create policy "pecas bucket: leitura do painel" on storage.objects for select to authenticated using (bucket_id = 'pecas' and (select privado.eh_admin()));
drop policy if exists "pecas bucket: envio do painel" on storage.objects;
create policy "pecas bucket: envio do painel" on storage.objects for insert to authenticated with check (bucket_id = 'pecas' and (select privado.eh_admin()));
drop policy if exists "pecas bucket: troca do painel" on storage.objects;
create policy "pecas bucket: troca do painel" on storage.objects for update to authenticated using (bucket_id = 'pecas' and (select privado.eh_admin())) with check (bucket_id = 'pecas' and (select privado.eh_admin()));
drop policy if exists "pecas bucket: exclusao do painel" on storage.objects;
create policy "pecas bucket: exclusao do painel" on storage.objects for delete to authenticated using (bucket_id = 'pecas' and (select privado.eh_admin()));

-- A versão anterior deste arquivo deixava a função em `public`, à vista da
-- API. As regras acima já usam a de `privado`; a antiga pode sair.
drop function if exists public.eh_admin();

-- ----------------------------------------------------------------------------
-- Para a Simone não começar com a lista de etiquetas vazia.
-- ----------------------------------------------------------------------------

insert into public.etiquetas (texto, ordem) values
  ('Novidade', 1),
  ('Exclusivo', 2),
  ('Mais procurado', 3),
  ('Nova coleção', 4)
on conflict (texto) do nothing;
