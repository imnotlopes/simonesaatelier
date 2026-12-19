-- CARGA INICIAL DO BANCO DA SIMONE.
-- Gerado por scripts/gerar-seed.mjs a partir de src/data/. Não edite à mão: rode `npm run seed`.
-- Roda depois de supabase/migrations/001_esquema.sql, no SQL Editor do Supabase.

begin;

-- Categorias
insert into public.categorias (slug, nome, titulo, descricao, imagem_capa, ordem) values
  ('noiva', 'Noiva', 'Vestidos de noiva em Timóteo, MG', 'Vestidos de noiva sob medida em Timóteo, MG. Modelagem construída do zero sobre as suas medidas, provas no atelier e acabamento feito à mão.', null, 0),
  ('festa', 'Festa', 'Vestidos de festa em Timóteo, MG', 'Vestidos de festa e madrinha sob medida em Timóteo, MG. Peças únicas, do clássico ao contemporâneo, ajustadas prova a prova até o caimento exato.', null, 1),
  ('debutante', 'Debutante', 'Vestidos de 15 anos em Timóteo, MG', 'Vestidos de 15 anos sob medida em Timóteo, MG. Do estilo princesa ao mullet, cada peça é desenhada junto com a debutante e montada só para ela.', null, 2),
  ('infantil', 'Infantil', 'Roupa infantil sob medida em Timóteo, MG', 'Roupa infantil sob medida em Timóteo, MG: vestidos de daminha e trajes de pajem, feitos com tecido confortável para a criança usar a festa inteira.', null, 3),
  ('casual', 'Casual', 'Peças casuais sob medida em Timóteo, MG', 'Peças casuais sob medida em Timóteo, MG. Alfaiataria e conjuntos para o dia a dia, com a mesma modelagem própria dos vestidos de festa.', null, 4)
on conflict (slug) do nothing;

-- Peças (28)
insert into public.pecas (slug, nome, categoria, descricao, tamanho, cor, destaque, ativo, etiqueta, imagens, ordem, created_at) values
  ('noiva-kelly', 'Kelly', 'noiva', 'Romântico, Minimalista e Contemporâneo', null, null, true, true, null, array['/pecas/kelly-romantico-minimalista-e-contemporaneo.webp', '/pecas/kelly-romantico-minimalista-e-contemporaneo2.webp']::text[], 0, '2026-08-01T00:00:00.000Z'),
  ('noiva-richelli', 'Richelli', 'noiva', 'Romântico e Moderno', null, null, true, true, null, array['/pecas/richelli-romantico-e-moderno.webp', '/pecas/richelli-romantico-e-moderno2.webp']::text[], 1, '2026-08-01T00:00:00.000Z'),
  ('noiva-glaucia', 'Gláucia', 'noiva', 'Minimalista, Romântico e Fluido', null, null, false, true, null, array['/pecas/glaucia-minimalista-romantico-e-fluido.webp', '/pecas/glaucia-minimalista-romantico-e-fluido2.webp', '/pecas/glaucia-minimalista-romantico-e-fluido3.webp', '/pecas/glaucia-e-augusto.webp']::text[], 2, '2026-08-01T00:00:00.000Z'),
  ('noiva-isabella', 'Isabella', 'noiva', 'Minimalista Contemporâneo', null, null, true, true, null, array['/pecas/isabella-minimalista-contemporaneo.webp', '/pecas/isabella-minimalista-contemporaneo1.webp', '/pecas/isabella-minimalista-contemporaneo2.webp']::text[], 3, '2026-08-01T00:00:00.000Z'),
  ('festa-esther', 'Esther', 'festa', 'Fluido e Minimalista', null, null, false, true, null, array['/pecas/esther.webp', '/pecas/festa-vermelho-2.webp']::text[], 4, '2026-08-01T00:00:00.000Z'),
  ('festa-julia', 'Júlia', 'festa', 'Fluido e Minimalista', null, null, false, true, null, array['/pecas/julia-fluido-e-minimalista.webp', '/pecas/julia-fluido-e-minimalista2.webp', '/pecas/julia.webp']::text[], 5, '2026-08-01T00:00:00.000Z'),
  ('festa-paloma', 'Paloma', 'festa', 'Moderno e Romântico', null, null, false, true, null, array['/pecas/paloma-moderno-e-romantico.webp']::text[], 6, '2026-08-01T00:00:00.000Z'),
  ('festa-marcia', 'Márcia', 'festa', 'Formal e Clássico', null, null, false, true, null, array['/pecas/marcia-formal-e-classico.webp', '/pecas/marcia-formal-e-classico1.webp']::text[], 7, '2026-08-01T00:00:00.000Z'),
  ('festa-marcia-classico-e-elegante', 'Márcia', 'festa', 'Clássico e Elegante', null, null, false, true, null, array['/pecas/marcia-classico-e-elegante.webp']::text[], 8, '2026-08-01T00:00:00.000Z'),
  ('festa-junia', 'Júnia', 'festa', 'Clássico e Dramático', null, null, true, true, null, array['/pecas/junia-classico-e-dramatico.webp', '/pecas/junia-classico-e-dramatico1.webp', '/pecas/junia-classico-e-dramatico2.webp']::text[], 9, '2026-08-01T00:00:00.000Z'),
  ('festa-juliana', 'Juliana', 'festa', 'Estilo Flapper', null, null, false, true, null, array['/pecas/juliana-estilo-flapper.webp']::text[], 10, '2026-08-01T00:00:00.000Z'),
  ('festa-laura', 'Laura', 'festa', 'Romântico e Dramático', null, null, false, true, null, array['/pecas/laura-romantico-dramatico.webp']::text[], 11, '2026-08-01T00:00:00.000Z'),
  ('festa-vania', 'Vânia', 'festa', 'Elegante e Sofisticado', null, null, true, true, null, array['/pecas/vania-elegante-e-sofisticado.webp', '/pecas/vania-elegante-e-sofisticado2.webp']::text[], 12, '2026-08-01T00:00:00.000Z'),
  ('festa-lucimar', 'Lucimar', 'festa', 'Estilo Cape Dress, com elementos modernos e sofisticados', null, null, false, true, null, array['/pecas/lucimar-estilo-cape-dress-combinado-elementos-modernos-e-sofisticados.webp']::text[], 13, '2026-08-01T00:00:00.000Z'),
  ('festa-munique', 'Munique', 'festa', 'Sofisticada', null, null, false, true, null, array['/pecas/munique-sofisticada.webp', '/pecas/festa-corselet-coral.webp']::text[], 14, '2026-08-01T00:00:00.000Z'),
  ('festa-valesca', 'Valesca', 'festa', 'Romântico, Fluido e Sofisticado', null, null, false, true, null, array['/pecas/valesca-romantico-fluido-e-sofisticado.webp']::text[], 15, '2026-08-01T00:00:00.000Z'),
  ('festa-carla', 'Carla', 'festa', 'Romântico e Sofisticado', null, null, false, true, null, array['/pecas/carla-romantico-e-sofisticado.webp', '/pecas/carla-romantico-e-sofisticado2.webp']::text[], 16, '2026-08-01T00:00:00.000Z'),
  ('festa-ellen', 'Ellen', 'festa', 'Clássico, Romântico e Dramático', null, null, false, true, null, array['/pecas/ellen.webp', '/pecas/ellen2.webp', '/pecas/ellen3.webp']::text[], 17, '2026-08-01T00:00:00.000Z'),
  ('festa-maria-alice', 'Maria Alice', 'festa', 'Romântico, Fluido e Minimalista', null, null, false, true, null, array['/pecas/maria-alice-romantico-fluido-e-minimalista.webp', '/pecas/maria-alice-romantico-fluido-e-minimalista2.webp']::text[], 18, '2026-08-01T00:00:00.000Z'),
  ('debutante-isabella-princesa', 'Isabella', 'debutante', 'Estilo Princesa', null, null, true, true, null, array['/pecas/isabella-estilo-princesa.webp', '/pecas/isabella-estilo-princesa1.webp', '/pecas/isabella-estilo-princesa2.webp', '/pecas/debutante-dourado.webp']::text[], 19, '2026-08-01T00:00:00.000Z'),
  ('debutante-isabella-moderno-romantico', 'Isabella', 'debutante', 'Estilo Princesa com toque Moderno e Romântico', null, null, false, true, null, array['/pecas/isabella-princesa-toque-moderno-e-romantico.webp']::text[], 20, '2026-08-01T00:00:00.000Z'),
  ('debutante-isabella-mullet', 'Isabella', 'debutante', 'Estilo Mullet', null, null, false, true, null, array['/pecas/isabella-estilo-mullet.webp']::text[], 21, '2026-08-01T00:00:00.000Z'),
  ('infantil-isis', 'Isis', 'infantil', 'Romântico', null, null, true, true, null, array['/pecas/isis-romantico.webp', '/pecas/isis-romantico1.webp', '/pecas/isis-romantico2.webp']::text[], 22, '2026-08-01T00:00:00.000Z'),
  ('infantil-geovana', 'Geovana', 'infantil', 'Moderno e Romântico', null, null, false, true, null, array['/pecas/geovana.webp', '/pecas/geovana2.webp', '/pecas/geovana3.webp']::text[], 23, '2026-08-01T00:00:00.000Z'),
  ('infantil-antonio-miguel', 'Antônio Miguel', 'infantil', 'Clássico e Confortável', null, null, false, true, null, array['/pecas/antonio-miguel.webp', '/pecas/antonio-miguel2.webp', '/pecas/antonio-miguel3.webp']::text[], 24, '2026-08-01T00:00:00.000Z'),
  ('infantil-henrique', 'Henrique', 'infantil', 'Clássico e Temático', null, null, false, true, null, array['/pecas/henrique.webp']::text[], 25, '2026-08-01T00:00:00.000Z'),
  ('casual-marli', 'Marli', 'casual', 'Elegante e Sofisticado', null, null, true, true, null, array['/pecas/marli-elegante-e-sofisticado.webp']::text[], 26, '2026-08-01T00:00:00.000Z'),
  ('casual-maria-lucia', 'Maria Lúcia', 'casual', 'Elegante, Atemporal e Minimalista', null, null, false, true, null, array['/pecas/maria-lucia-elegante-atemporal-e-minimalista.webp']::text[], 27, '2026-08-01T00:00:00.000Z')
on conflict (slug) do nothing;

-- Imagens do site: só entram se a tabela estiver vazia.
insert into public.midias (tipo, arquivo, url, texto_alt, legenda, formato, ordem, ativo)
select * from (values
  ('hero', '/pecas/isabella-minimalista-contemporaneo.webp', null, null, null, null, 0, true),
  ('casamento', '/casamentos/kely-e-carlos-1.webp', null, 'Noiva em vestido branco de ombro único, com laço estruturado no ombro, abraçada ao noivo.', 'Kely e Carlos', 'retrato', 0, true),
  ('casamento', '/casamentos/kely-e-carlos-2.webp', null, 'Casal de noivos diante de parede escura; o vestido de ombro único com laço aparece por inteiro.', 'Kely e Carlos', 'quadrado', 1, true),
  ('casamento', '/casamentos/kely-e-carlos-3.webp', null, 'Noiva assinando o registro civil, com o laço estruturado do vestido em primeiro plano.', 'Kely e Carlos', 'quadrado', 2, true),
  ('casamento', '/casamentos/richelli-e-vinicius-1.webp', null, 'Noiva em vestido longo branco de ombro único, com rosetas de tecido aplicadas no decote.', 'Richelli e Vinicius', 'retrato', 3, true),
  ('casamento', '/casamentos/richelli-e-vinicius-2.webp', null, 'Noiva de vestido branco com gola alta franzida e rosetas, diante do bolo de casamento.', 'Richelli e Vinicius', 'quadrado', 4, true),
  ('casamento', '/casamentos/richelli-e-vinicius-3.webp', null, 'Detalhe do decote do vestido de noiva, com aplicações de tecido em relevo.', 'Richelli e Vinicius', 'retrato', 5, true),
  ('casamento', '/casamentos/glaucia-e-augusto.webp', null, 'Noiva sentada em vestido branco de gola alta e cauda longa e fluida, ao lado do noivo.', 'Gláucia e Augusto', 'quadrado', 6, true),
  ('casamento', '/casamentos/glaucia-e-augusto-2.webp', null, 'Noiva de pé com o buquê, mostrando o corpo do vestido em gola alta e as aplicações de tecido na frente.', 'Gláucia e Augusto', 'retrato', 7, true),
  ('casamento', '/casamentos/isabella-e-higor-1.webp', null, 'Noiva em vestido branco de alça fina com cauda longa espalhada no deque de madeira, ao lado do noivo.', 'Isabella e Higor', 'quadrado', 8, true),
  ('casamento', '/casamentos/isabella-e-higor-3.webp', null, 'Noivos na escada da igreja; o véu comprido do vestido abre ao vento.', 'Isabella e Higor', 'quadrado', 9, true),
  ('casamento', '/casamentos/isabella-e-higor-2.webp', null, 'Cerimônia na igreja vista do fundo, com a cauda do vestido estendida sobre o tapete vermelho.', 'Isabella e Higor', 'quadrado', 10, true),
  ('video', null, 'https://www.youtube.com/shorts/rlBBAGYnOtQ', null, 'Vestido de noiva', null, 0, true),
  ('video', null, 'https://www.youtube.com/shorts/_2TIbf6nlcQ', null, 'O tecido zibeline', null, 1, true),
  ('video', null, 'https://www.youtube.com/shorts/KXHSt27GH0w', null, 'Corset estruturado', null, 2, true),
  ('video', null, 'https://www.youtube.com/shorts/kiY2g5VdFNg', null, 'Vestido de 15 anos', null, 3, true),
  ('video', null, 'https://www.youtube.com/shorts/L8Ull7J7_HI', null, 'Vestido mãe e filha', null, 4, true)
) as v (tipo, arquivo, url, texto_alt, legenda, formato, ordem, ativo)
where not exists (select 1 from public.midias);

-- Botões da página de links: só entram se a tabela estiver vazia.
insert into public.links (titulo, subtitulo, icone, url, ordem, ativo, destaque)
select * from (values
  ('Falar no WhatsApp', 'Orçamentos e horários', 'whatsapp', 'https://wa.me/5531988843406?text=Ol%C3%A1!%20Vim%20pelo%20Instagram%20do%20Atelier%20Simone%20S%C3%A1%20e%20gostaria%20de%20conversar.', 0, true, true),
  ('Ver o catálogo', 'Noiva, festa, debutante e mais', 'catalogo', 'https://www.simonesaatelier.com.br/catalogo', 1, true, false),
  ('Instagram', '@simonesaatelier', 'instagram', 'https://instagram.com/simonesaatelier', 2, true, false),
  ('Vídeos no YouTube', 'Bastidores do atelier', 'youtube', 'https://www.youtube.com/@SimoneSaAtelier', 3, true, false),
  ('Conheça o atelier', 'Timóteo, MG', 'site', 'https://www.simonesaatelier.com.br/sobre', 4, true, false),
  ('Como chegar', 'R. Santa Catarina, 620, Timotinho', 'mapa', 'https://share.google/VhzpX0ojnGr80s6zZ', 5, true, false)
) as v (titulo, subtitulo, icone, url, ordem, ativo, destaque)
where not exists (select 1 from public.links);

-- Configurações
insert into public.configuracoes (chave, valor) values
  ('contato', '{"whatsapp":"5531988843406","whatsappExibicao":"(31) 98884-3406","instagram":"@simonesaatelier"}'::jsonb),
  ('mensagem', '{"peca":"Olá! Vi no site a peça {peca} e gostaria de um orçamento sob medida.\n{link}"}'::jsonb),
  ('aviso', '{"ativo":false,"texto":"","link":"","inicio":"","fim":""}'::jsonb)
on conflict (chave) do nothing;

commit;
