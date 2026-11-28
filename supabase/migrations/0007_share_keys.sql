-- Personal share keys for "Save to Loopee" from an iPhone Shortcut.
-- The app makes a random key, shows it once and stores only its SHA-256 hash here.
-- The save-shared function looks the hash up to know whose Ideas to add to.
-- A key can only add ideas; it can't read or change anything else.
create table if not exists public.share_keys (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
alter table public.share_keys enable row level security;

drop policy if exists "own share key" on public.share_keys;
create policy "own share key" on public.share_keys
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, insert, update, delete on public.share_keys to authenticated;
grant select, insert, update, delete on public.share_keys to service_role;
