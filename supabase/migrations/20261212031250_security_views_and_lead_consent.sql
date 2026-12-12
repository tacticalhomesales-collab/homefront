-- Review before applying. Do not run this against production until Kienan approves it.
-- Fixes:
-- 1. Partners and Agents views were security definer, so they bypassed RLS and exposed contact info.
-- 2. is_admin() looked for a partners.role value that does not exist. Admins are marked in app_metadata.
-- 3. Leads gain explicit attribution and consent columns. The app keeps writing journey JSON until
--    LEADS_EXTENDED_COLUMNS=1 is set after this migration is applied.
-- No payout or commission columns.

drop view if exists public."Partners";
drop view if exists public."Agents";

create view public."Partners"
with (security_invoker = true) as
select id, ref_code, name, email, phone, kind, referred_by_ref_code, created_at
from public."Referrers"
where kind = 'partner';

create view public."Agents"
with (security_invoker = true) as
select id, ref_code, name, email, phone, kind, referred_by_ref_code, created_at
from public."Referrers"
where kind = 'agent';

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
