-- Guest ("Try the demo") clean-up for the AI Assistant.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run. Safe to run again.
--
-- Guests are Supabase anonymous users. Supabase never deletes them, so this removes guests older
-- than a week, together with their saved conversations and messages (on delete cascade).

create or replace function public.delete_stale_guests(max_age interval default interval '7 days')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  if max_age < interval '1 hour' then
    raise exception 'max_age must be at least 1 hour';
  end if;
  delete from auth.users
  where is_anonymous
    and created_at < now() - max_age;
  get diagnostics removed = row_count;
  return removed;
end;
$$;

-- Not callable through the API: only the database itself (the scheduled job below) runs it.
revoke all on function public.delete_stale_guests(interval) from public, anon, authenticated, service_role;

-- Run it daily at 03:17 UTC with pg_cron, where the extension is available (it is on Supabase).
-- cron.schedule with an existing job name replaces that job, so re-running this file is safe.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('delete-stale-guests', '17 3 * * *', 'select public.delete_stale_guests()');
  else
    raise notice 'pg_cron is not available: schedule public.delete_stale_guests() another way.';
  end if;
end;
$$;
