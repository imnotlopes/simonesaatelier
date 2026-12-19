-- ============================================================================
-- As respostas dos questionários (/questionario-noiva, -mae e -cliente).
--
-- Rode este arquivo inteiro no SQL Editor do Supabase, depois do
-- 001_esquema.sql. É idempotente: pode rodar de novo sem quebrar.
--
-- Aqui moram nome e telefone de cliente. Por isso o público só consegue
-- ACRESCENTAR uma resposta: ler, marcar como lida e apagar é só para quem é
-- do painel.
-- ============================================================================

create table if not exists public.respostas (
  -- Vem do celular da cliente. Se o envio cair no meio e ela tocar de novo, o
  -- segundo não entra repetido.
  id           uuid primary key,
  -- "noiva", "mae" ou "cliente": o fim do endereço da página.
  questionario text not null check (questionario ~ '^[a-z0-9-]{1,40}$'),
  nome         text not null check (char_length(trim(nome)) between 1 and 120),
  telefone     text check (telefone is null or char_length(telefone) <= 40),
  -- { "cliente": [{ "rotulo", "valor" }], "vestido": [...] }. São as perguntas
  -- e respostas como a cliente viu: mudar uma pergunta no site amanhã não
  -- altera o que já foi respondido.
  conteudo     jsonb not null check (
    jsonb_typeof(conteudo) = 'object' and octet_length(conteudo::text) <= 60000
  ),
  lida         boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists respostas_criada_idx on public.respostas (created_at desc);

alter table public.respostas enable row level security;

-- Coluna por coluna: nem pela API dá para gravar uma resposta já marcada como
-- lida ou com data inventada.
revoke all on public.respostas from anon, authenticated;
grant insert (id, questionario, nome, telefone, conteudo) on public.respostas to anon, authenticated;
grant select, delete on public.respostas to authenticated;
grant update (lida) on public.respostas to authenticated;

drop policy if exists "respostas: envio publico" on public.respostas;
create policy "respostas: envio publico" on public.respostas for insert to anon, authenticated with check (not lida);
drop policy if exists "respostas: leitura do painel" on public.respostas;
create policy "respostas: leitura do painel" on public.respostas for select to authenticated using ((select privado.eh_admin()));
drop policy if exists "respostas: marcar como lida" on public.respostas;
create policy "respostas: marcar como lida" on public.respostas for update to authenticated using ((select privado.eh_admin())) with check ((select privado.eh_admin()));
drop policy if exists "respostas: exclusao do painel" on public.respostas;
create policy "respostas: exclusao do painel" on public.respostas for delete to authenticated using ((select privado.eh_admin()));
