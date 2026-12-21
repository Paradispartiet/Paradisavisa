\set ON_ERROR_STOP on
-- Disposable PostgreSQL only. Mock Supabase's authenticated DB role and auth.uid().
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable security invoker
set search_path=pg_catalog as $$
  select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;
insert into auth.users(id) values
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002'),
 ('00000000-0000-0000-0000-000000000003');
\ir ../redaksjon/lagring/nyhetsfinner-v26.sql
insert into public.nyhetsfinner_editor_members(user_id) values
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002');

set role anon;
do $$
begin
  begin perform * from public.nyhetsfinner_editor_workspaces;
    raise exception 'anon SELECT allowed';
  exception when insufficient_privilege then raise notice 'PASS anonymous read denied'; end;
  begin insert into public.nyhetsfinner_editor_workspaces(payload) values ('{}');
    raise exception 'anon INSERT allowed';
  exception when insufficient_privilege then raise notice 'PASS anonymous write denied'; end;
end $$;
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$
declare p jsonb := '{"schema":"paradisavisa.nyhetsfinner.redaksjonsrom.v1","decisions":{},"drafts":[]}';
begin
  if (select count(*) from public.nyhetsfinner_editor_members)<>0 then raise exception 'nonmember saw membership'; end if;
  if (select count(*) from public.nyhetsfinner_editor_workspaces)<>0 then raise exception 'nonmember saw workspace'; end if;
  raise notice 'PASS authenticated nonmember has no read access';
  begin insert into public.nyhetsfinner_editor_workspaces(payload) values (p);
    raise exception 'nonmember INSERT allowed';
  exception when insufficient_privilege then raise notice 'PASS nonmember write denied'; end;
  begin insert into public.nyhetsfinner_editor_members(user_id) values (auth.uid());
    raise exception 'self-enrollment allowed';
  exception when insufficient_privilege then raise notice 'PASS self-enrollment denied'; end;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$
declare
  p jsonb := '{"schema":"paradisavisa.nyhetsfinner.redaksjonsrom.v1","decisions":{"sak-1":"selected"},"drafts":[{"id":"sak-1","godkjent":false,"publisert":false,"faktasjekk":"kreves"}]}';
  p2 jsonb := '{"schema":"paradisavisa.nyhetsfinner.redaksjonsrom.v1","decisions":{"sak-1":"deferred"},"drafts":[]}';
  r bigint; old_token uuid; new_token uuid; n bigint;
begin
  if (select count(*) from public.nyhetsfinner_editor_members)<>1 then raise exception 'incorrect membership scope'; end if;
  insert into public.nyhetsfinner_editor_workspaces(payload) values(p) returning revision,version_token into r,old_token;
  if r<>1 or old_token is null then raise exception 'invalid initial revision'; end if;
  if (select payload from public.nyhetsfinner_editor_workspaces) is distinct from p then raise exception 'payload mismatch'; end if;
  raise notice 'PASS editor creates and reads own workspace';
  begin insert into public.nyhetsfinner_editor_workspaces(payload) values(p);
    raise exception 'duplicate workspace allowed';
  exception when unique_violation then raise notice 'PASS duplicate create denied'; end;
  begin update public.nyhetsfinner_editor_workspaces set payload=p2;
    raise exception 'unversioned update allowed';
  exception when serialization_failure then raise notice 'PASS update without token denied'; end;

  begin update public.nyhetsfinner_editor_workspaces set payload=jsonb_set(p,'{drafts,0,publisert}','true'),expected_token=old_token;
    raise exception 'published flag allowed';
  exception when check_violation then raise notice 'PASS published draft denied'; end;
  begin update public.nyhetsfinner_editor_workspaces set payload=jsonb_set(p,'{drafts,0,godkjent}','true'),expected_token=old_token;
    raise exception 'approved flag allowed';
  exception when check_violation then raise notice 'PASS approved draft denied'; end;
  begin update public.nyhetsfinner_editor_workspaces set payload=p #- '{drafts,0,publisert}',expected_token=old_token;
    raise exception 'missing required flag allowed';
  exception when check_violation then raise notice 'PASS missing flag denied'; end;
  begin update public.nyhetsfinner_editor_workspaces set payload=jsonb_set(p,'{decisions,sak-1}','"published"'),expected_token=old_token;
    raise exception 'invalid decision allowed';
  exception when check_violation then raise notice 'PASS invalid decision denied'; end;
  begin update public.nyhetsfinner_editor_workspaces set payload=jsonb_set(p,'{drafts}',jsonb_build_array(p->'drafts'->0,p->'drafts'->0)),expected_token=old_token;
    raise exception 'duplicate draft allowed';
  exception when check_violation then raise notice 'PASS duplicate draft denied'; end;

  update public.nyhetsfinner_editor_workspaces set payload=p2,expected_token=old_token
  where version_token=old_token returning revision,version_token into r,new_token;
  if r<>2 or new_token is null or new_token=old_token then raise exception 'version did not rotate'; end if;
  if (select expected_token from public.nyhetsfinner_editor_workspaces) is not null then raise exception 'expected token persisted'; end if;
  raise notice 'PASS compare-and-swap rotates revision and token';
  begin update public.nyhetsfinner_editor_workspaces set payload=p,expected_token=old_token;
    raise exception 'stale token allowed';
  exception when serialization_failure then raise notice 'PASS stale token denied by database'; end;
  update public.nyhetsfinner_editor_workspaces set payload=p,expected_token=old_token where version_token=old_token;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'stale filter updated row'; end if;
  raise notice 'PASS stale filter does not overwrite';
  begin update public.nyhetsfinner_editor_workspaces set user_id='00000000-0000-0000-0000-000000000002';
    raise exception 'owner mutation allowed';
  exception when insufficient_privilege then raise notice 'PASS owner immutable'; end;
  begin update public.nyhetsfinner_editor_workspaces set revision=999;
    raise exception 'revision mutation allowed';
  exception when insufficient_privilege then raise notice 'PASS revision immutable'; end;
  begin update public.nyhetsfinner_editor_workspaces set version_token=old_token;
    raise exception 'token mutation allowed';
  exception when insufficient_privilege then raise notice 'PASS token immutable'; end;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
do $$
declare p jsonb := '{"schema":"paradisavisa.nyhetsfinner.redaksjonsrom.v1","decisions":{},"drafts":[]}'; n bigint;
begin
  if (select count(*) from public.nyhetsfinner_editor_workspaces)<>0 then raise exception 'editor B can read editor A'; end if;
  raise notice 'PASS cross-editor read denied';
  update public.nyhetsfinner_editor_workspaces set payload=p where user_id='00000000-0000-0000-0000-000000000001';
  get diagnostics n=row_count;if n<>0 then raise exception 'cross-editor write allowed'; end if;
  delete from public.nyhetsfinner_editor_workspaces where user_id='00000000-0000-0000-0000-000000000001';
  get diagnostics n=row_count;if n<>0 then raise exception 'cross-editor delete allowed'; end if;
  raise notice 'PASS cross-editor update and delete denied';
  insert into public.nyhetsfinner_editor_workspaces(payload) values(p);
  if (select count(*) from public.nyhetsfinner_editor_workspaces)<>1 then raise exception 'workspace isolation failed'; end if;
  raise notice 'PASS second editor owns separate workspace';
end $$;

reset role;
update public.nyhetsfinner_editor_members set active=false where user_id='00000000-0000-0000-0000-000000000002';
set role authenticated;
do $$
declare n bigint;
begin
  if (select count(*) from public.nyhetsfinner_editor_workspaces)<>0 then raise exception 'revoked access still reads'; end if;
  update public.nyhetsfinner_editor_workspaces set payload='{}';get diagnostics n=row_count;
  if n<>0 then raise exception 'revoked access still writes'; end if;
  delete from public.nyhetsfinner_editor_workspaces;get diagnostics n=row_count;
  if n<>0 then raise exception 'revoked access still deletes'; end if;
  raise notice 'PASS membership revocation immediately denies access';
end $$;
reset role;
update public.nyhetsfinner_editor_members set active=true where user_id='00000000-0000-0000-0000-000000000002';
set role authenticated;
do $$
declare n bigint;
begin
  delete from public.nyhetsfinner_editor_workspaces;get diagnostics n=row_count;
  if n<>1 then raise exception 'own delete failed'; end if;
  if (select count(*) from public.nyhetsfinner_editor_workspaces)<>0 then raise exception 'deleted row visible'; end if;
  raise notice 'PASS editor can remove own private workspace';
end $$;
reset role;
do $$
begin
  if (select count(*) from public.nyhetsfinner_editor_workspaces)<>1 then raise exception 'editor A workspace lost'; end if;
  if (select revision from public.nyhetsfinner_editor_workspaces)<>2 then raise exception 'editor A version changed unexpectedly'; end if;
  raise notice 'PASS unrelated workspace preserved';
end $$;
