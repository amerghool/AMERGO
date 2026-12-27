-- Separate protected daily budgets. Existing progress and shared voice quota remain unchanged.
begin;
create table amergo_internal.ai_feature_daily_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 usage_day date not null,
 feature text not null check(feature in ('study_chat','practice')),
 operations integer not null check(operations between 0 and 30),
 primary key(user_id,usage_day,feature)
);
alter table amergo_internal.ai_feature_daily_usage enable row level security;
revoke all on amergo_internal.ai_feature_daily_usage from public,anon,authenticated;
create function amergo_internal.take_feature_quota(feature_name text) returns boolean
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'UTC')::date; used integer; total bigint; user_limit integer; project_limit integer;
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then return false; end if;
 case feature_name when 'study_chat' then user_limit:=30;project_limit:=240;
 when 'practice' then user_limit:=10;project_limit:=80; else return false; end case;
 perform pg_catalog.pg_advisory_xact_lock(727981237);
 select coalesce(sum(operations),0) into total from amergo_internal.ai_feature_daily_usage where usage_day=d and feature=feature_name;
 if total>=project_limit then return false; end if;
 select operations into used from amergo_internal.ai_feature_daily_usage where user_id=uid and usage_day=d and feature=feature_name;
 if coalesce(used,0)>=user_limit then return false; end if;
 insert into amergo_internal.ai_feature_daily_usage(user_id,usage_day,feature,operations) values(uid,d,feature_name,1)
 on conflict(user_id,usage_day,feature) do update set operations=amergo_internal.ai_feature_daily_usage.operations+1;
 return true;
end $$;
revoke all on function amergo_internal.take_feature_quota(text) from public,anon,authenticated;
grant usage on schema amergo_internal to authenticated;
grant execute on function amergo_internal.take_feature_quota(text) to authenticated;
create function public.amergo_take_feature_quota(feature_name text) returns boolean
language sql security invoker set search_path='' as $$ select amergo_internal.take_feature_quota(feature_name) $$;
revoke all on function public.amergo_take_feature_quota(text) from public,anon,authenticated;
grant execute on function public.amergo_take_feature_quota(text) to authenticated;
commit;
