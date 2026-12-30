-- Server-only exam definitions and attempts; no direct student writes.
begin;
create table amergo_internal.exam_key (hash text primary key check(length(hash)=64));
create table amergo_internal.exam_definitions (
 id text primary key, definition jsonb not null, created_at timestamptz not null default now()
);
create table amergo_internal.exam_attempts (
 user_id uuid not null references auth.users(id) on delete cascade,
 test_id text not null, definition jsonb not null, questions jsonb not null,
 answers jsonb, results jsonb, created_at timestamptz not null default now(),
 primary key(user_id,test_id)
);
alter table amergo_internal.exam_key enable row level security;
alter table amergo_internal.exam_definitions enable row level security;
alter table amergo_internal.exam_attempts enable row level security;
revoke all on amergo_internal.exam_key,amergo_internal.exam_definitions,amergo_internal.exam_attempts from public,anon,authenticated;
create function amergo_internal.exam_access(server_key text, cmd text, p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); a amergo_internal.exam_attempts%rowtype; k text:=p->>'id'; idx integer;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid and email_confirmed_at is not null and not is_anonymous)
 or not exists(select 1 from amergo_internal.exam_key where hash=encode(sha256(convert_to(server_key,'UTF8')),'hex')) then
  raise exception 'not authorized' using errcode='42501';
 end if;
 case cmd
 when 'list' then
  return jsonb_build_object('definitions',coalesce((select jsonb_agg(definition) from amergo_internal.exam_definitions where definition->>'grade'=p->>'grade' and definition->>'term'=p->>'term'),'[]'::jsonb),
   'attempts',coalesce((select jsonb_agg(jsonb_build_object('id',test_id,'submitted',answers is not null,'pending',case when results is null then false else exists(select 1 from jsonb_array_elements(results) r where r='null'::jsonb) end)) from amergo_internal.exam_attempts where user_id=uid and definition->>'grade'=p->>'grade' and definition->>'term'=p->>'term'),'[]'::jsonb));
 when 'publish' then
  if amergo_internal.admin_summary() is null then raise exception 'admin only' using errcode='42501'; end if;
  insert into amergo_internal.exam_definitions(id,definition) values(k,p->'definition');
  return jsonb_build_object('ok',true);
 when 'start' then
  insert into amergo_internal.exam_attempts(user_id,test_id,definition,questions) values(uid,k,p->'definition',p->'questions') on conflict do nothing;
 when 'submit' then
  update amergo_internal.exam_attempts set answers=p->'answers',results=p->'results' where user_id=uid and test_id=k and answers is null;
 when 'grade' then
  idx:=(p->>'index')::integer;
  update amergo_internal.exam_attempts set results=jsonb_set(results,array[idx::text],p->'result',false)
  where user_id=uid and test_id=k and answers is not null and idx>=0 and results->idx='null'::jsonb;
 when 'read' then null;
 else raise exception 'unknown operation';
 end case;
 select * into a from amergo_internal.exam_attempts where user_id=uid and test_id=k;
 if not found then return null; end if;
 return to_jsonb(a)-'user_id';
end $$;
revoke all on function amergo_internal.exam_access(text,text,jsonb) from public,anon,authenticated;
grant execute on function amergo_internal.exam_access(text,text,jsonb) to authenticated;
create function public.amergo_exam_access(server_key text, cmd text, p jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select amergo_internal.exam_access(server_key,cmd,p) $$;
revoke all on function public.amergo_exam_access(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.amergo_exam_access(text,text,jsonb) to authenticated;
commit;
