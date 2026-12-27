-- Nayela only. No auth triggers or booking changes.
create schema nayela_private;
revoke all on schema nayela_private from public, anon, authenticated;
create table nayela_private.members (
  id uuid primary key references auth.users on delete cascade,
  mailbox text not null,
  access text not null default 'pending' check(access in ('pending','approved','revoked','owner')),
  check(access <> 'owner' or mailbox='sales.nayelastudio@gmail.com')
);
create unique index nayela_one_owner on nayela_private.members(access) where access='owner';
create table nayela_private.edits (
  version bigint generated always as identity primary key,
  slot text not null, value text, author uuid not null, changed timestamptz not null default now()
);
create index nayela_edits_slot on nayela_private.edits(slot,version desc);
alter table nayela_private.members enable row level security;
alter table nayela_private.edits enable row level security;
revoke all on all tables in schema nayela_private from public,anon,authenticated;

create function public.nayela_portal(op text, target text default '', content text default '', expected bigint default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  mail text;
  level_name text;
  latest bigint;
  chosen text;
  cap integer;
begin
  select lower(email) into mail from auth.users
    where id=actor and email_confirmed_at is not null and deleted_at is null
      and (banned_until is null or banned_until<now()) and not is_anonymous;
  if mail is null then raise exception 'Verified login required' using errcode='42501'; end if;
  if op='request' then
    insert into nayela_private.members(id,mailbox) values(actor,mail) on conflict(id) do nothing;
  end if;
  select access into level_name from nayela_private.members
    where id=actor and mailbox=mail for share;
  if op in ('status','request') then return to_jsonb(coalesce(level_name,'unregistered')); end if;
  if level_name is null or level_name not in ('owner','approved') then
    raise exception 'Access denied' using errcode='42501';
  end if;
  if op in ('members','approve','revoke') then
    if level_name <> 'owner' then raise exception 'Owner only' using errcode='42501'; end if;
    if op<>'members' then
      update nayela_private.members m set access=case when op='approve' then 'approved' else 'revoked' end
      from auth.users u where m.id=target::uuid and m.id=u.id and m.access<>'owner'
        and m.mailbox=lower(u.email) and u.email_confirmed_at is not null and u.deleted_at is null;
      if not found then raise exception 'Member unavailable'; end if;
    end if;
    return coalesce((select jsonb_agg(to_jsonb(m) order by mailbox) from nayela_private.members m where access<>'owner'),'[]');
  end if;
  cap:=case target when 'intro' then 130 when 'about' then 420 when 'galleryIntro' then 150
    when 'hero' then 0 when 'serviceImage' then 0 else case when target ~ '^photo[0-5]$' then 0 end end;
  if cap is null then raise exception 'Protected content'; end if;
  if op='history' then
    return coalesce((select jsonb_agg(to_jsonb(e) order by version desc) from
      (select version,value,changed from nayela_private.edits where slot=target order by version desc limit 25) e),'[]');
  end if;
  perform pg_advisory_xact_lock(hashtext('nayela/'||target));
  select coalesce(max(version),0) into latest from nayela_private.edits where slot=target;
  if expected is distinct from latest then raise exception 'Refresh history first'; end if;
  if op='publish' then
    chosen:=btrim(content);
    if chosen is null or (cap=0 and chosen not in ('6659424','2698021','6954108','20333494','6954112','6954109'))
      or (cap>0 and (length(chosen) not between 8 and cap or chosen ~ '[[:cntrl:]<>]' or chosen ~* '(https?:|www[.]|@)'))
    then raise exception 'Invalid content'; end if;
  elsif op='restore' then
    if content<>'0' then
      select value into chosen from nayela_private.edits where slot=target and version=content::bigint;
      if not found then raise exception 'Unknown revision'; end if;
    end if;
  else raise exception 'Unknown operation'; end if;
  insert into nayela_private.edits(slot,value,author) values(target,chosen,actor) returning version into latest;
  return to_jsonb(latest);
end $$;
revoke all on function public.nayela_portal(text,text,text,bigint) from public,anon,authenticated;
grant execute on function public.nayela_portal(text,text,text,bigint) to authenticated;

create function public.nayela_published() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_object_agg(slot,value) filter(where value is not null),'{}'::jsonb)
  from (select distinct on(slot) slot,value from nayela_private.edits order by slot,version desc) e
$$;
revoke all on function public.nayela_published() from public,anon,authenticated;
grant execute on function public.nayela_published() to anon, authenticated;
