-- The app now downloads only what changed since a device's last visit
-- (where user_id = me and updated_at >= last time). These indexes keep that
-- quick as the number of users and rows grows.
create index if not exists brands_user_updated on public.brands (user_id, updated_at);
create index if not exists ideas_user_updated on public.ideas (user_id, updated_at);
create index if not exists pieces_user_updated on public.pieces (user_id, updated_at);
create index if not exists posts_user_updated on public.posts (user_id, updated_at);
create index if not exists reminders_user_updated on public.reminders (user_id, updated_at);
create index if not exists key_dates_user_updated on public.key_dates (user_id, updated_at);
create index if not exists collections_user_updated on public.collections (user_id, updated_at);
create index if not exists sent_notifications_sent_at on public.sent_notifications (sent_at);
