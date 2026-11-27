-- Let the server-side functions (send-reminders, delete-account) use the tables.
-- They run as service_role, which newer Supabase projects don't grant table access
-- by default. Without this, send-reminders reads no devices and never sends anything.
-- service_role skips Row Level Security, and its key never leaves Supabase.
grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.profiles, public.brands, public.ideas, public.pieces,
  public.posts, public.reminders, public.key_dates, public.collections,
  public.push_subscriptions, public.sent_notifications
to service_role;
