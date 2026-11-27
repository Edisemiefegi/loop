-- Campaigns and series.
create table if not exists public.collections (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.collections enable row level security;
drop policy if exists "own rows" on public.collections;
create policy "own rows" on public.collections
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.collections to authenticated;
drop trigger if exists touch on public.collections;
create trigger touch before update on public.collections for each row execute function public.touch_updated_at();
