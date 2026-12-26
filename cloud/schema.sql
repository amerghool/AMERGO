-- AMERGO personal practice state. Not an authoritative grade or exam record.
-- Run via a reviewed migration on the designated AMERGO project only.
begin;
create table public.amergo_student_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{"profile":null,"profiles":{},"prefs":{"sound":true,"reduce":false}}'::jsonb,
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now(),
  constraint amergo_state_shape check (
    jsonb_typeof(state) = 'object'
    and state ?& array['profile','profiles','prefs']
    and jsonb_typeof(state->'profiles') = 'object'
    and jsonb_typeof(state->'prefs') = 'object'
    and jsonb_typeof(state->'profile') in ('null','object')
    and octet_length(state::text) <= 524288
  )
);
alter table public.amergo_student_state enable row level security;
revoke all on table public.amergo_student_state from public, anon, authenticated;
grant select, insert, update on table public.amergo_student_state to authenticated;
create policy amergo_state_read_own on public.amergo_student_state for select to authenticated
  using ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
create policy amergo_state_insert_own on public.amergo_student_state for insert to authenticated
  with check ((select auth.uid()) = user_id and revision = 0 and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
create policy amergo_state_update_own on public.amergo_student_state for update to authenticated
  using ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false)
  with check ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
commit;
