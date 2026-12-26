-- Per-account and project-wide daily operation ceilings. No messages/audio stored.
begin;
create schema amergo_internal;
revoke all on schema amergo_internal from public, anon, authenticated;
create table amergo_internal.ai_daily_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_day date not null,
  operations integer not null check (operations between 0 and 15),
  primary key (user_id,usage_day)
);
alter table amergo_internal.ai_daily_usage enable row level security;
revoke all on amergo_internal.ai_daily_usage from public,anon,authenticated;
create function amergo_internal.take_ai_quota() returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'UTC')::date; used integer; total bigint;
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(727981235);
 select coalesce(sum(operations),0) into total from amergo_internal.ai_daily_usage where usage_day=d;
 if total>=120 then return false; end if;
 select operations into used from amergo_internal.ai_daily_usage where user_id=uid and usage_day=d;
 if coalesce(used,0)>=15 then return false; end if;
 insert into amergo_internal.ai_daily_usage(user_id,usage_day,operations) values(uid,d,1)
 on conflict(user_id,usage_day) do update set operations=amergo_internal.ai_daily_usage.operations+1;
 return true;
end $$;
revoke all on function amergo_internal.take_ai_quota() from public,anon,authenticated;
grant usage on schema amergo_internal to authenticated;
grant execute on function amergo_internal.take_ai_quota() to authenticated;
create function public.amergo_take_ai_quota() returns boolean
language sql security invoker set search_path = '' as $$ select amergo_internal.take_ai_quota() $$;
revoke all on function public.amergo_take_ai_quota() from public,anon,authenticated;
grant execute on function public.amergo_take_ai_quota() to authenticated;
commit;
