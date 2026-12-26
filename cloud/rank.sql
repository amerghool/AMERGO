-- Practice leaderboard: opt-in, pseudonyms only, no names or free-text answers stored.
begin;
create table amergo_internal.practice_bank (qid text primary key, answer text not null, points int not null check(points in(10,12,15)));
create table amergo_internal.rank_members (user_id uuid primary key references auth.users(id) on delete cascade, alias text unique not null default ('Explorer-'||substr(replace(gen_random_uuid()::text,'-',''),1,12)), enabled boolean not null default false);
create table amergo_internal.rank_events (user_id uuid not null references auth.users(id) on delete cascade, qid text not null references amergo_internal.practice_bank(qid), day date not null, points integer not null check(points in(10,12,15)), primary key(user_id,qid,day));
create table amergo_internal.admin_membership (email text primary key, user_id uuid unique references auth.users(id) on delete set null);
-- Manager email reservation is provisioned separately in the private database.
alter table amergo_internal.practice_bank enable row level security;
alter table amergo_internal.rank_members enable row level security;
alter table amergo_internal.rank_events enable row level security;
alter table amergo_internal.admin_membership enable row level security;
revoke all on amergo_internal.practice_bank,amergo_internal.rank_members,amergo_internal.rank_events,amergo_internal.admin_membership from public,anon,authenticated;
create function amergo_internal.rank_preference(enabled boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or not exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and not u.is_anonymous) then return false; end if;
 insert into amergo_internal.rank_members(user_id,enabled) values(uid,$1) on conflict(user_id) do update set enabled=excluded.enabled;
 if not $1 then delete from amergo_internal.rank_events e where e.user_id=uid; end if;
 return true;
end $$;
create function amergo_internal.rank_answer(qid text,answer text) returns int language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p int; d date:=(now() at time zone 'Africa/Cairo')::date;
begin
 if uid is null or length($1)>120 or length($2)>250 then return 0; end if;
 if not exists(select 1 from amergo_internal.rank_members m join auth.users u on u.id=m.user_id where m.user_id=uid and m.enabled and u.email_confirmed_at is not null and not u.is_anonymous) then return 0; end if;
 select b.points into p from amergo_internal.practice_bank b where b.qid=$1 and b.answer=lower(regexp_replace(btrim($2),'[[:space:]]+',' ','g'));
 if p is null then return 0; end if;
 insert into amergo_internal.rank_events(user_id,qid,day,points) values(uid,$1,d,p) on conflict do nothing;
 if found then return p; else return 0; end if;
end $$;
create function amergo_internal.rank_summary() returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb; d date:=date_trunc('week',now() at time zone 'Africa/Cairo')::date;
begin
 if uid is null or not exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and not u.is_anonymous) then return null; end if;
 select jsonb_build_object('enabled',coalesce((select m.enabled from amergo_internal.rank_members m where m.user_id=uid),false),'alias',(select m.alias from amergo_internal.rank_members m where m.user_id=uid and m.enabled),'leaders',coalesce((select jsonb_agg(to_jsonb(z)) from (select m.alias,sum(e.points) as points from amergo_internal.rank_events e join amergo_internal.rank_members m on m.user_id=e.user_id where m.enabled and e.day>=d group by m.alias order by sum(e.points) desc,m.alias limit 20) z),'[]'::jsonb)) into result;
 return result;
end $$;
create function amergo_internal.admin_summary() returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or not exists(select 1 from amergo_internal.admin_membership m join auth.users u on u.id=m.user_id where m.user_id=uid and lower(u.email)=m.email and u.email_confirmed_at is not null and not u.is_anonymous) then return null; end if;
 return jsonb_build_object('students',(select count(*) from public.amergo_student_state s where jsonb_typeof(s.state->'profile')='object'),'participants',(select count(*) from amergo_internal.rank_members m where m.enabled),'questions',(select count(*) from amergo_internal.practice_bank));
end $$;
revoke all on function amergo_internal.rank_preference(boolean),amergo_internal.rank_answer(text,text),amergo_internal.rank_summary(),amergo_internal.admin_summary() from public,anon,authenticated;
grant execute on function amergo_internal.rank_preference(boolean),amergo_internal.rank_answer(text,text),amergo_internal.rank_summary(),amergo_internal.admin_summary() to authenticated;
create function public.amergo_rank_preference(enabled boolean) returns boolean language sql security invoker set search_path='' as $$select amergo_internal.rank_preference($1)$$;
create function public.amergo_rank_answer(qid text,answer text) returns int language sql security invoker set search_path='' as $$select amergo_internal.rank_answer($1,$2)$$;
create function public.amergo_rank_summary() returns jsonb language sql security invoker set search_path='' as $$select amergo_internal.rank_summary()$$;
create function public.amergo_admin_summary() returns jsonb language sql security invoker set search_path='' as $$select amergo_internal.admin_summary()$$;
revoke all on function public.amergo_rank_preference(boolean),public.amergo_rank_answer(text,text),public.amergo_rank_summary(),public.amergo_admin_summary() from public,anon,authenticated;
grant execute on function public.amergo_rank_preference(boolean),public.amergo_rank_answer(text,text),public.amergo_rank_summary(),public.amergo_admin_summary() to authenticated;
commit;
