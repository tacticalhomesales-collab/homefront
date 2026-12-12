-- Review before applying. Do not run this against production until Kienan approves it.
-- Read-only inspection on 2026-12-12:
--   public.partners table: absent. No role column.
--   public."Partners" and public."Agents" views: present, no dependent views.
--   is_admin() selected from the missing public.partners table.
-- If a dependent view appears later, this file sets security_invoker instead of dropping the views.

do $views$
declare
  dep_count int;
begin
  select count(*) into dep_count
  from pg_depend d
  join pg_rewrite rw on rw.oid = d.objid
  join pg_class c on c.oid = rw.ev_class
  join pg_class src on src.oid = d.refobjid
  join pg_namespace sn on sn.oid = src.relnamespace
  where sn.nspname = 'public'
    and src.relname in ('Partners', 'Agents')
    and c.oid <> src.oid
    and c.relkind in ('v', 'm');

  if dep_count > 0 then
    raise notice 'Partners/Agents have % dependent views. Setting security_invoker without dropping them.', dep_count;
    execute 'alter view if exists public."Partners" set (security_invoker = true)';
    execute 'alter view if exists public."Agents" set (security_invoker = true)';
  else
    execute 'drop view if exists public."Partners"';
    execute 'drop view if exists public."Agents"';
    execute $v$
      create view public."Partners" with (security_invoker = true) as
      select id, ref_code, name, email, phone, kind, referred_by_ref_code, created_at
      from public."Referrers"
      where kind = 'partner'
    $v$;
    execute $v$
      create view public."Agents" with (security_invoker = true) as
      select id, ref_code, name, email, phone, kind, referred_by_ref_code, created_at
      from public."Referrers"
      where kind = 'agent'
    $v$;
  end if;
end
$views$;

revoke all on table public."Partners" from public, anon, authenticated;
revoke all on table public."Agents" from public, anon, authenticated;
grant select on table public."Partners" to service_role;
grant select on table public."Agents" to service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

comment on function public.is_admin() is
  'True only when the signed-in user has app_metadata.role = admin. Not derived from partner profiles.';

alter table public."Leads" add column if not exists partner_code text;
alter table public."Leads" add column if not exists gclid text;
alter table public."Leads" add column if not exists attribution jsonb;
alter table public."Leads" add column if not exists tcpa_checked boolean;
alter table public."Leads" add column if not exists tcpa_accepted_at timestamptz;
alter table public."Leads" add column if not exists tcpa_ip text;
alter table public."Leads" add column if not exists tcpa_page_url text;
alter table public."Leads" add column if not exists tcpa_disclosure_version text;

comment on column public."Leads".partner_code is 'Partner code captured from ?ref= or the hf_partner_code cookie. Attribution only.';
comment on column public."Leads".attribution is 'utm and click ids. No fees.';
