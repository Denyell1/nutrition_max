-- Cada linha é um registro do usuário: perfil, alimento comido, resumo do dia, pesagem,
-- alimento cadastrado ou refeição salva. Uma linha por registro, então dois aparelhos
-- gravando ao mesmo tempo não apagam o que o outro gravou. Nada é apagado de verdade pelo
-- app no dia a dia: ele marca "apagado" dentro de data.
create table if not exists public.nutri_registros (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tipo text not null check (tipo in ('config', 'item', 'dia', 'peso', 'alimento', 'combo')),
  id text not null check (char_length(id) between 1 and 40),
  dia date,
  data jsonb not null check (octet_length(data::text) < 60000),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, tipo, id)
);

create index if not exists nutri_registros_por_dia on public.nutri_registros (user_id, tipo, dia);

create or replace function public.nutri_carimbo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end
$$;

drop trigger if exists nutri_carimbo on public.nutri_registros;
create trigger nutri_carimbo before insert or update on public.nutri_registros
  for each row execute function public.nutri_carimbo();

alter table public.nutri_registros enable row level security;

revoke all on table public.nutri_registros from anon, authenticated;
grant select, insert, update, delete on table public.nutri_registros to authenticated;

drop policy if exists "nutri: cada um ve os seus" on public.nutri_registros;
drop policy if exists "nutri: cada um cria os seus" on public.nutri_registros;
drop policy if exists "nutri: cada um altera os seus" on public.nutri_registros;
drop policy if exists "nutri: cada um apaga os seus" on public.nutri_registros;

create policy "nutri: cada um ve os seus" on public.nutri_registros
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "nutri: cada um cria os seus" on public.nutri_registros
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "nutri: cada um altera os seus" on public.nutri_registros
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "nutri: cada um apaga os seus" on public.nutri_registros
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Usada pelo workflow que evita a pausa do plano gratuito: faz uma consulta real no banco sem expor dados.
create or replace function public.keepalive()
returns integer
language sql
security invoker
set search_path = ''
as $$ select 1 $$;

revoke execute on function public.keepalive() from public, authenticated;
grant execute on function public.keepalive() to anon;
