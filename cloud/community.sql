create function amergo_internal.safe_attempts(items jsonb) returns jsonb language sql immutable set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',e->>'id','ok',e->>'ok'='true','at',e->>'at')),'[]') from jsonb_array_elements(case when jsonb_typeof(items)='array' then items else '[]' end)e where e->>'id' ~ '^g[1-9]-t[12]-u[1-6]-[a-z0-9-]{1,70}$' and e->>'at' ~ '^[0-9]{13}$'
$$;
revoke all on function amergo_internal.safe_attempts(jsonb) from public,anon,authenticated;
create table amergo_internal.clubs(
 code uuid primary key default gen_random_uuid(), title text not null check(length(title) between 1 and 60), grade int not null check(grade between 1 and 9),tasks jsonb not null default '[]');
create table amergo_internal.enrol(
 member uuid primary key references auth.users on delete cascade,club uuid references amergo_internal.clubs on delete cascade,tag uuid not null default gen_random_uuid());
create table amergo_internal.family(
 child uuid primary key references auth.users on delete cascade,guardian uuid references auth.users on delete set null,invite uuid unique default gen_random_uuid(),expires timestamptz default now()+interval '10 min');
create table amergo_internal.duels(
 code uuid primary key default gen_random_uuid(),host uuid not null references auth.users on delete cascade,guest uuid references auth.users on delete cascade,
 kind text check(kind in ('chess','quiz')),grade int check(grade between 1 and 9),created timestamptz default now(),qs text[] default '{}',moves text[] default '{}',a int default 0,b int default 0,sa int default 0,sb int default 0);
alter table amergo_internal.clubs enable row level security;
alter table amergo_internal.enrol enable row level security;
alter table amergo_internal.family enable row level security;
alter table amergo_internal.duels enable row level security;
revoke all on amergo_internal.clubs,amergo_internal.enrol,amergo_internal.family,amergo_internal.duels from public,anon,authenticated;
create function amergo_internal.community(cmd text,p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); k uuid:=(p->>'code')::uuid; g int; outp jsonb; d amergo_internal.duels; i int; delta int; task jsonb;
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null and not is_anonymous) or length(p::text)>3500 then raise exception 'unauthorized';end if;
 if cmd in ('manage','create','assign') then
  if amergo_internal.admin_summary() is null then raise exception 'admin only';end if;
  if cmd='create' then insert into amergo_internal.clubs(title,grade) values(trim(p->>'title'),(p->>'grade')::int);end if;
  if cmd='assign' then
   if not coalesce((p->>'unit')~'^[1-6]$' and p->>'track' in ('words','verbs','grammar','all') and length(p->>'title') between 1 and 70,false) then raise exception 'bad task';end if;
   task=jsonb_build_object('id',gen_random_uuid(),'unit',p->>'unit','track',p->>'track','title',p->>'title','at',now(),'question',left(p->>'question',200),'answer',left(p->>'answer',90));
   update amergo_internal.clubs set tasks=jsonb_build_array(task)||(select coalesce(jsonb_agg(t),'[]') from (select t from jsonb_array_elements(tasks) t limit 19) z) where code=k;
  end if;
  return jsonb_build_object('usage',(select coalesce(sum(operations),0) from amergo_internal.ai_feature_daily_usage where usage_day=(now() at time zone 'UTC')::date),
  'clubs',(select coalesce(jsonb_agg(jsonb_build_object('title',c.title,'grade',c.grade,'code',c.code,'tasks',c.tasks,'members',
  (select coalesce(jsonb_agg(jsonb_build_object('tag',left(e.tag::text,8),'attempts',amergo_internal.safe_attempts(s.state->'profiles'->(c.grade||'-1')->'attempts'))),'[]') from amergo_internal.enrol e join public.amergo_student_state s on s.user_id=e.member where e.club=c.code))),'[]') from amergo_internal.clubs c));
 end if;
 select case when (state->'profile'->>'grade')~'^[1-9]$' then (state->'profile'->>'grade')::int end into g from public.amergo_student_state where user_id=me;
 if cmd='join' then
  if not exists(select from amergo_internal.clubs where code=k and grade=g) then raise exception 'grade';end if;
  insert into amergo_internal.enrol(member,club) values(me,k) on conflict(member) do update set club=k;
 elsif cmd='leave' then delete from amergo_internal.enrol where member=me;
 end if;
 if cmd in ('join','leave','club') then
  select jsonb_build_object('title',c.title,'grade',c.grade,'tasks',c.tasks,'tag',left(e.tag::text,8)) into outp from amergo_internal.enrol e join amergo_internal.clubs c on c.code=e.club where e.member=me;
  return coalesce(outp,'{}');
 end if;
 if cmd='invite' then
  insert into amergo_internal.family(child) values(me) on conflict(child) do update set invite=gen_random_uuid(),expires=now()+interval '10 min' where amergo_internal.family.guardian is null returning invite into k;
  return jsonb_build_object('invite',k);
 elsif cmd='unlink' then delete from amergo_internal.family where child=me;
 elsif cmd='accept' then
  update amergo_internal.family set guardian=me,invite=null where child<>me and invite=k and expires>now() and guardian is null;
  if not found then raise exception 'expired';end if;
 end if;
 if cmd in ('family','unlink','accept') then
 return jsonb_build_object('linked',exists(select from amergo_internal.family where child=me and guardian is not null),
 'reports',(select coalesce(jsonb_agg(jsonb_build_object('grade',s.state->'profile'->>'grade','xp',s.state->'profiles'->((s.state->'profile'->>'grade')||'-'||(s.state->'profile'->>'term'))->>'xp','attempts',amergo_internal.safe_attempts(s.state->'profiles'->((s.state->'profile'->>'grade')||'-'||(s.state->'profile'->>'term'))->'attempts'))),'[]') from amergo_internal.family f join public.amergo_student_state s on s.user_id=f.child where f.guardian=me));
 end if;
 if cmd='league' then
 return (select coalesce(jsonb_agg(t),'[]') from (select m.alias,sum(e.points) points from amergo_internal.rank_members m join amergo_internal.rank_events e using(user_id) where m.enabled and e.day>=date_trunc('week',now() at time zone 'Africa/Cairo')::date and e.qid like 'g'||g||'-t%' group by m.alias order by points desc limit 20)t);
 end if;
 if cmd='new' then
  delete from amergo_internal.duels where created<now()-interval '24 hours';
  if g is null or (select count(*) from amergo_internal.duels where host=me and created>now()-interval '1 hour')>=15 then raise exception 'limit';end if;
  insert into amergo_internal.duels(host,kind,grade,qs) values(me,p->>'kind',g,array(select qid from amergo_internal.practice_bank where qid like 'g'||g||'-t1-%' and points=10 order by random() limit 6)) returning code into k;
 end if;
 if cmd='enter' then update amergo_internal.duels set guest=me where code=k and host<>me and guest is null and created>now()-interval '1 hour' and (kind='chess' or grade=g);end if;
 select * into d from amergo_internal.duels where code=k and me in(host,guest) and created>now()-interval '1 hour' for update;
 if not found then raise exception 'no room';end if;
 if cmd='move' and d.guest is not null then
  if d.kind='chess' then
   i=cardinality(d.moves);
   if i>=400 or (i%2=0)<>(me=d.host) or i is distinct from (p->>'step')::int or not coalesce(p->>'move'~'^[a-h][1-8][a-h][1-8][qrbn]?$',false) then raise exception 'move';end if;
   update amergo_internal.duels set moves=array_append(moves,p->>'move') where code=k returning * into d;
  else
   i=case when me=d.host then d.a else d.b end;
   if i>=cardinality(d.qs) or i is distinct from (p->>'step')::int then raise exception 'step';end if;
   delta=case when exists(select from amergo_internal.practice_bank where qid=d.qs[i+1] and answer=lower(regexp_replace(btrim(p->>'answer'),'[[:space:]]+',' ','g'))) then 1 else 0 end;
   if me=d.host then update amergo_internal.duels set a=a+1,sa=sa+delta where code=k returning * into d;
   else update amergo_internal.duels set b=b+1,sb=sb+delta where code=k returning * into d;end if;
  end if;
 end if;
 return (to_jsonb(d)-'host'-'guest')||jsonb_build_object('white',me=d.host,'ready',d.guest is not null);
end $$;
create function public.amergo_community(cmd text,p jsonb) returns jsonb language sql security invoker set search_path='' as $$select amergo_internal.community($1,$2)$$;
revoke all on function public.amergo_community(text,jsonb),amergo_internal.community(text,jsonb) from public,anon;
grant execute on function public.amergo_community(text,jsonb),amergo_internal.community(text,jsonb) to authenticated;
