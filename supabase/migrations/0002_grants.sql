-- Let signed-in users use the tables. Row Level Security (from 0001) still limits
-- each person to their own rows. Signed-out visitors (anon) get no access.
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles, public.brands, public.ideas, public.pieces,
  public.posts, public.reminders, public.key_dates
to authenticated;
