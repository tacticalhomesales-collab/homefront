-- Partner accounts and attribution for the HomeFront app.
-- This file is NOT applied to production by the agent. Kienan reviews and applies it.
-- No payout, fee, or commission columns. Attribution only.
-- product_type may later include another line of business. The app does not use it yet.

-- Live inspection on 2026-12-12 found no public.partners table and no role column.
-- is_admin() referenced public.partners, but that relation did not exist.
-- If a partners table appears before this file runs, add the missing columns
-- instead of skipping the rest of the migration (policies still run below).
do $partners$
begin
  if to_regclass('public.partners') is null then
    create table public.partners (
      id uuid primary key references auth.users (id) on delete cascade,
      ref_code text not null,
      display_name text not null,
      business_name text,
      role text not null,
      email text,
      phone text,
      photo_path text,
      status text not null default 'active',
      tcpa_checked boolean not null default false,
      tcpa_accepted_at timestamptz,
      tcpa_ip text,
      tcpa_page_url text,
      tcpa_disclosure_version text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      constraint partners_ref_code_unique unique (ref_code),
      constraint partners_ref_code_format check (ref_code ~ '^[A-Z0-9][A-Z0-9-]{3,19}$'),
      constraint partners_role_check check (role in ('agent', 'referral_partner', 'military_spouse', 'veteran', 'other')),
      constraint partners_status_check check (status in ('active', 'disabled')),
      constraint partners_display_name_len check (char_length(display_name) between 2 and 120),
      constraint partners_photo_path_check check (
        photo_path is null
        or photo_path ~ '^[0-9a-f-]{36}/avatar\.(jpg|png|webp)$'
      )
    );
  else
    alter table public.partners add column if not exists ref_code text;
    alter table public.partners add column if not exists display_name text;
    alter table public.partners add column if not exists business_name text;
    alter table public.partners add column if not exists role text;
    alter table public.partners add column if not exists email text;
    alter table public.partners add column if not exists phone text;
    alter table public.partners add column if not exists photo_path text;
    alter table public.partners add column if not exists status text default 'active';
    alter table public.partners add column if not exists tcpa_checked boolean default false;
    alter table public.partners add column if not exists tcpa_accepted_at timestamptz;
    alter table public.partners add column if not exists tcpa_ip text;
    alter table public.partners add column if not exists tcpa_page_url text;
    alter table public.partners add column if not exists tcpa_disclosure_version text;
    alter table public.partners add column if not exists created_at timestamptz default now();
    alter table public.partners add column if not exists updated_at timestamptz default now();
  end if;
end
$partners$;

comment on table public.partners is
  'App accounts for HomeFront partners. id matches auth.users. ref_code is the public share code.';

create table if not exists public.referral_attributions (
  id bigint generated always as identity primary key,
  partner_id uuid references public.partners (id) on delete set null,
  ref_code text not null,
  event_type text not null,
  product_type text not null default 'real_estate',
  channel text not null,
  visitor_key text,
  landing_path text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint referral_attributions_event_check check (event_type in ('click', 'install', 'open', 'signup')),
  constraint referral_attributions_product_check check (product_type in ('real_estate', 'mortgage')),
  constraint referral_attributions_channel_check check (
    channel in (
      'web',
      'app_link',
      'universal_link',
      'install_referrer',
      'manual_code',
      'deferred_fingerprint'
    )
  )
);

comment on table public.referral_attributions is
  'Click, install, and open events for a partner code. Attribution only. No fees or payouts.';

create unique index if not exists referral_attributions_unique_event_idx
  on public.referral_attributions (ref_code, visitor_key, event_type, product_type)
  where visitor_key is not null and event_type in ('click', 'install', 'open');

create index if not exists referral_attributions_partner_event_idx
  on public.referral_attributions (partner_id, event_type, created_at desc);

create index if not exists referral_attributions_ref_code_idx
  on public.referral_attributions (ref_code, created_at desc);

create table if not exists public.referral_leads (
  id bigint generated always as identity primary key,
  partner_id uuid references public.partners (id) on delete set null,
  ref_code text not null,
  product_type text not null default 'real_estate',
  lead_id uuid references public."Leads" (id) on delete set null,
  display_name text not null default 'New signup',
  status text not null default 'signed_up',
  contact_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint referral_leads_product_check check (product_type in ('real_estate', 'mortgage')),
  constraint referral_leads_status_check check (
    status in ('signed_up', 'in_progress', 'qualified', 'closed', 'lost')
  ),
  constraint referral_leads_display_name_len check (char_length(display_name) between 1 and 120)
);

comment on table public.referral_leads is
  'A person tied to a partner code. Phone and email are not stored here. No payout is recorded.';

create unique index if not exists referral_leads_dedupe_idx
  on public.referral_leads (partner_id, contact_hash, product_type)
  where contact_hash is not null and partner_id is not null;

create index if not exists referral_leads_partner_created_idx
  on public.referral_leads (partner_id, created_at desc);

create index if not exists referral_leads_ref_code_idx
  on public.referral_leads (ref_code);

create table if not exists public.referral_opportunities (
  id bigint generated always as identity primary key,
  referral_lead_id bigint not null references public.referral_leads (id) on delete cascade,
  product_type text not null default 'real_estate',
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint referral_opportunities_product_check check (product_type in ('real_estate', 'mortgage')),
  constraint referral_opportunities_status_check check (status in ('new', 'in_progress', 'won', 'lost'))
);

comment on table public.referral_opportunities is
  'Product-specific deal attached to a referred person. Only real_estate rows are created today.';

create index if not exists referral_opportunities_lead_product_idx
  on public.referral_opportunities (referral_lead_id, product_type);

create table if not exists public.referral_match_tokens (
  id bigint generated always as identity primary key,
  ref_code text not null,
  product_type text not null default 'real_estate',
  fingerprint text not null,
  click_id text not null,
  consumed_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint referral_match_tokens_click_unique unique (click_id),
  constraint referral_match_tokens_product_check check (product_type in ('real_estate', 'mortgage'))
);

comment on table public.referral_match_tokens is
  'Short-lived hashed fingerprints for deferred install matching. Raw IP addresses are not stored.';

create index if not exists referral_match_tokens_open_idx
  on public.referral_match_tokens (fingerprint, expires_at desc)
  where consumed_at is null;

create table if not exists public.device_push_tokens (
  id bigint generated always as identity primary key,
  partner_id uuid not null references public.partners (id) on delete cascade,
  platform text not null,
  token text not null,
  created_at timestamptz not null default now(),
  constraint device_push_tokens_platform_check check (platform in ('android', 'ios', 'web')),
  constraint device_push_tokens_unique unique (platform, token),
  constraint device_push_tokens_token_len check (char_length(token) between 8 and 4096)
);

create index if not exists device_push_tokens_partner_idx
  on public.device_push_tokens (partner_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists partners_set_updated_at on public.partners;
create trigger partners_set_updated_at
  before update on public.partners
  for each row execute function public.set_updated_at();

drop trigger if exists referral_leads_set_updated_at on public.referral_leads;
create trigger referral_leads_set_updated_at
  before update on public.referral_leads
  for each row execute function public.set_updated_at();

drop trigger if exists referral_opportunities_set_updated_at on public.referral_opportunities;
create trigger referral_opportunities_set_updated_at
  before update on public.referral_opportunities
  for each row execute function public.set_updated_at();

create or replace function public.partner_dashboard()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'clicks', (select count(*)::int from public.referral_attributions where event_type = 'click'),
    'installs', (select count(*)::int from public.referral_attributions where event_type = 'install'),
    'opens', (select count(*)::int from public.referral_attributions where event_type = 'open'),
    'signups', (select count(*)::int from public.referral_leads),
    'leads', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', recent.id,
          'display_name', recent.display_name,
          'status', recent.status,
          'product_type', recent.product_type,
          'created_at', recent.created_at
        )
        order by recent.created_at desc
      )
      from (
        select id, display_name, status, product_type, created_at
        from public.referral_leads
        order by created_at desc
        limit 100
      ) recent
    ), '[]'::jsonb)
  );
$$;

comment on function public.partner_dashboard() is
  'Counts and recent referred people for the signed-in partner. SECURITY INVOKER so RLS applies. Does not return phone or email.';

revoke all on function public.partner_dashboard() from public;
revoke all on function public.partner_dashboard() from anon;
grant execute on function public.partner_dashboard() to authenticated;

alter table public.partners enable row level security;
alter table public.referral_attributions enable row level security;
alter table public.referral_leads enable row level security;
alter table public.referral_opportunities enable row level security;
alter table public.referral_match_tokens enable row level security;
alter table public.device_push_tokens enable row level security;

revoke all on table public.partners from anon, authenticated;
revoke all on table public.referral_attributions from anon, authenticated;
revoke all on table public.referral_leads from anon, authenticated;
revoke all on table public.referral_opportunities from anon, authenticated;
revoke all on table public.referral_match_tokens from anon, authenticated;
revoke all on table public.device_push_tokens from anon, authenticated;

grant select on table public.partners to authenticated;
grant update (display_name, business_name, role, phone, photo_path) on table public.partners to authenticated;
grant select on table public.referral_attributions to authenticated;
grant select on table public.referral_leads to authenticated;
grant select on table public.referral_opportunities to authenticated;
grant select, insert, update, delete on table public.device_push_tokens to authenticated;
grant usage, select on sequence public.device_push_tokens_id_seq to authenticated;

grant all privileges on table
  public.partners,
  public.referral_attributions,
  public.referral_leads,
  public.referral_opportunities,
  public.referral_match_tokens,
  public.device_push_tokens
to service_role;

grant usage, select on sequence
  public.referral_attributions_id_seq,
  public.referral_leads_id_seq,
  public.referral_opportunities_id_seq,
  public.referral_match_tokens_id_seq,
  public.device_push_tokens_id_seq
to service_role;

drop policy if exists partners_select_own on public.partners;
create policy partners_select_own on public.partners
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists partners_update_own on public.partners;
create policy partners_update_own on public.partners
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists attributions_select_own on public.referral_attributions;
create policy attributions_select_own on public.referral_attributions
  for select to authenticated
  using (partner_id = (select auth.uid()));

drop policy if exists referral_leads_select_own on public.referral_leads;
create policy referral_leads_select_own on public.referral_leads
  for select to authenticated
  using (partner_id = (select auth.uid()));

drop policy if exists opportunities_select_own on public.referral_opportunities;
create policy opportunities_select_own on public.referral_opportunities
  for select to authenticated
  using (
    exists (
      select 1
      from public.referral_leads owned
      where owned.id = referral_lead_id
        and owned.partner_id = (select auth.uid())
    )
  );

drop policy if exists push_select_own on public.device_push_tokens;
create policy push_select_own on public.device_push_tokens
  for select to authenticated
  using (partner_id = (select auth.uid()));

drop policy if exists push_insert_own on public.device_push_tokens;
create policy push_insert_own on public.device_push_tokens
  for insert to authenticated
  with check (partner_id = (select auth.uid()));

drop policy if exists push_update_own on public.device_push_tokens;
create policy push_update_own on public.device_push_tokens
  for update to authenticated
  using (partner_id = (select auth.uid()))
  with check (partner_id = (select auth.uid()));

drop policy if exists push_delete_own on public.device_push_tokens;
create policy push_delete_own on public.device_push_tokens
  for delete to authenticated
  using (partner_id = (select auth.uid()));

-- Match tokens have no policies. Only the service role, which bypasses RLS, writes them.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types, type, versioning_status)
values (
  'partner-avatars',
  'partner-avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[],
  'STANDARD',
  'DISABLED'
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists partner_avatars_public_read on storage.objects;
create policy partner_avatars_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'partner-avatars');

drop policy if exists partner_avatars_insert_own on storage.objects;
create policy partner_avatars_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'partner-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists partner_avatars_update_own on storage.objects;
create policy partner_avatars_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'partner-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'partner-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists partner_avatars_delete_own on storage.objects;
create policy partner_avatars_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'partner-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create table if not exists public.consents (
  id bigint generated always as identity primary key,
  subject_type text not null,
  subject_ref text,
  disclosure_version text not null,
  checked boolean not null,
  accepted_at timestamptz not null default now(),
  ip text,
  page_url text,
  created_at timestamptz not null default now(),
  constraint consents_subject_type_check check (subject_type in ('partner_signup', 'lead')),
  constraint consents_checked_true check (checked)
);

comment on table public.consents is
  'TCPA consent records. Not written into Referrers.notes. Service role only.';

alter table public.consents enable row level security;
revoke all on table public.consents from public, anon, authenticated;
grant all privileges on table public.consents to service_role;
grant usage, select on sequence public.consents_id_seq to service_role;
