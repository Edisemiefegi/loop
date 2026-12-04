-- Automatic numbers (YouTube views, likes, comments) for posts with a link to the live video.
-- Written by the fetch-stats function; the app only reads them. Numbers typed in by hand
-- stay on the post itself.
create table if not exists public.post_stats (
  user_id uuid not null references auth.users (id) on delete cascade,
  post_id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
alter table public.post_stats enable row level security;

drop policy if exists "read own stats" on public.post_stats;
create policy "read own stats" on public.post_stats
  for select to authenticated
  using (user_id = auth.uid());

grant select on public.post_stats to authenticated;
grant select, insert, update, delete on public.post_stats to service_role;

-- Fetch fresh numbers once a day at 06:00 UTC. Uses the cron secret saved by 0004_schedule.sql.
-- Before running: replace <project-ref> with your project id (from the project URL).
select cron.unschedule('loop-fetch-stats') where exists (select 1 from cron.job where jobname = 'loop-fetch-stats');
select cron.schedule(
  'loop-fetch-stats',
  '0 6 * * *',
  $$
  select net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/fetch-stats',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'loop_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
