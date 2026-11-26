-- Phone notifications for reminders.

-- Each device that turned on notifications.
create table if not exists public.push_subscriptions (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "own subscriptions" on public.push_subscriptions;
create policy "own subscriptions" on public.push_subscriptions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- What has already been sent, so nothing is sent twice. Only the server writes here.
create table if not exists public.sent_notifications (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.sent_notifications enable row level security;
