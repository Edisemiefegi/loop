-- Loopee: first schema.
-- Each record is stored as JSON in `data`, keyed by (user_id, id), so the app's
-- shapes can keep changing while it is young. Columns can be pulled out of `data`
-- later when queries need them.
-- Row Level Security: every person can only see and change their own rows.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['brands', 'ideas', 'pieces', 'posts', 'reminders', 'key_dates'] loop
    execute format($f$
      create table if not exists public.%1$I (
        user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
        id text not null,
        data jsonb not null,
        updated_at timestamptz not null default now(),
        primary key (user_id, id)
      );
      alter table public.%1$I enable row level security;
      drop policy if exists "own rows" on public.%1$I;
      create policy "own rows" on public.%1$I
        for all to authenticated
        using (user_id = (select auth.uid()))
        with check (user_id = (select auth.uid()));
    $f$, t);
  end loop;
end $$;

alter table public.profiles enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- keep updated_at current
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'brands', 'ideas', 'pieces', 'posts', 'reminders', 'key_dates'] loop
    execute format('drop trigger if exists touch on public.%1$I; create trigger touch before update on public.%1$I for each row execute function public.touch_updated_at();', t);
  end loop;
end $$;

-- Projects that don't expose new tables automatically need these grants (see 0002).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.brands, public.ideas, public.pieces, public.posts, public.reminders, public.key_dates to authenticated;
