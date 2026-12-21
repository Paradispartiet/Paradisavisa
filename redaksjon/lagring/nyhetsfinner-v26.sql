-- Proposed migration. Review and test against a dedicated Paradisavisa project first.
-- No users are granted editorial access automatically; no publication tables are touched.
begin;

create schema nyhetsfinner_private;
revoke all on schema nyhetsfinner_private from public, anon, authenticated;
grant usage on schema nyhetsfinner_private to authenticated;

-- Validate shape and flags on both clients and server. No table reads or privileged code.
create function nyhetsfinner_private.valid_payload(p jsonb)
returns boolean language plpgsql immutable security invoker
set search_path = pg_catalog
as $$
declare
  pair record;
  draft jsonb;
  id text;
  seen text[] := '{}';
begin
  if p is null or jsonb_typeof(p) is distinct from 'object'
    or p->>'schema' is distinct from 'paradisavisa.nyhetsfinner.redaksjonsrom.v1'
    or jsonb_typeof(p->'decisions') is distinct from 'object'
    or jsonb_typeof(p->'drafts') is distinct from 'array'
    or p - 'schema' - 'decisions' - 'drafts' <> '{}'::jsonb
    or octet_length(p::text) > 524288 then return false; end if;
  for pair in select * from jsonb_each(p->'decisions') loop
    if length(pair.key) > 180 or pair.key !~ '^[-a-z0-9]+$'
       or pair.value not in ('"selected"'::jsonb, '"deferred"'::jsonb) then return false; end if;
  end loop;
  for draft in select * from jsonb_array_elements(p->'drafts') loop
    id := draft->>'id';
    if jsonb_typeof(draft) is distinct from 'object'
       or jsonb_typeof(draft->'id') is distinct from 'string'
       or length(id) > 180 or id !~ '^[-a-z0-9]+$' or id = any(seen)
       or draft->'godkjent' is distinct from 'false'::jsonb
       or draft->'publisert' is distinct from 'false'::jsonb
       or draft->>'faktasjekk' is distinct from 'kreves' then return false; end if;
    seen := array_append(seen,id);
  end loop;
  return true;
end;
$$;
revoke all on function nyhetsfinner_private.valid_payload(jsonb) from public, anon, authenticated;
grant execute on function nyhetsfinner_private.valid_payload(jsonb) to authenticated;

create table public.nyhetsfinner_editor_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true
);

create table public.nyhetsfinner_editor_workspaces (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision between 1 and 9007199254740991),
  version_token uuid not null default gen_random_uuid(),
  expected_token uuid check (expected_token is null),
  updated_at timestamptz not null default statement_timestamp(),
  payload jsonb not null,
  constraint nyhetsfinner_workspace_shape check (nyhetsfinner_private.valid_payload(payload) is true)
);

-- No SECURITY DEFINER functions. The database owns revision and version tokens.
create function nyhetsfinner_private.bump_revision()
returns trigger language plpgsql security invoker
set search_path = pg_catalog
as $$
begin
  if new.expected_token is distinct from old.version_token then
    raise exception using errcode = '40001', message = 'Utdatert arbeidsromversjon';
  end if;
  new.user_id := old.user_id;
  new.revision := old.revision + 1;
  new.version_token := gen_random_uuid();
  new.expected_token := null;
  new.updated_at := statement_timestamp();
  return new;
end;
$$;
revoke all on function nyhetsfinner_private.bump_revision() from public, anon, authenticated;
create trigger nyhetsfinner_editor_revision
before update on public.nyhetsfinner_editor_workspaces
for each row execute function nyhetsfinner_private.bump_revision();

alter table public.nyhetsfinner_editor_members enable row level security;
alter table public.nyhetsfinner_editor_workspaces enable row level security;
alter table public.nyhetsfinner_editor_members force row level security;
alter table public.nyhetsfinner_editor_workspaces force row level security;

revoke all on public.nyhetsfinner_editor_members from public, anon, authenticated;
revoke all on public.nyhetsfinner_editor_workspaces from public, anon, authenticated;
grant select on public.nyhetsfinner_editor_members to authenticated;
grant select, delete on public.nyhetsfinner_editor_workspaces to authenticated;
grant insert(payload), update(payload, expected_token) on public.nyhetsfinner_editor_workspaces to authenticated;

create policy nyhetsfinner_editor_own_membership on public.nyhetsfinner_editor_members
for select to authenticated using (user_id = (select auth.uid()) and active);

-- One private, multi-device workspace per explicitly enrolled editor.
create policy nyhetsfinner_editor_read on public.nyhetsfinner_editor_workspaces
for select to authenticated using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.nyhetsfinner_editor_members m
    where m.user_id = (select auth.uid()) and m.active
  )
);
create policy nyhetsfinner_editor_create on public.nyhetsfinner_editor_workspaces
for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.nyhetsfinner_editor_members m
    where m.user_id = (select auth.uid()) and m.active
  )
);
create policy nyhetsfinner_editor_update on public.nyhetsfinner_editor_workspaces
for update to authenticated using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.nyhetsfinner_editor_members m
    where m.user_id = (select auth.uid()) and m.active
  )
) with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.nyhetsfinner_editor_members m
    where m.user_id = (select auth.uid()) and m.active
  )
);
create policy nyhetsfinner_editor_delete on public.nyhetsfinner_editor_workspaces
for delete to authenticated using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.nyhetsfinner_editor_members m
    where m.user_id = (select auth.uid()) and m.active
  )
);

commit;
