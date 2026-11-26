-- Runs the send-reminders function every minute.
-- Before running: replace the two placeholders below.
--   <project-ref>  your project id (from the project URL)
--   <cron-secret>  the CRON_SECRET value in supabase/functions.env
create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret('<cron-secret>', 'loop_cron_secret')
where not exists (select 1 from vault.secrets where name = 'loop_cron_secret');

select cron.unschedule('loop-send-reminders') where exists (select 1 from cron.job where jobname = 'loop-send-reminders');
select cron.schedule(
  'loop-send-reminders',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'loop_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
  $$
);
