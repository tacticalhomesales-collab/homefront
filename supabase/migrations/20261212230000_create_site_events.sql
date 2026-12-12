-- First-party visit log. This file is not applied by the app deploy.
--
-- Creates public.site_events only. It does not alter public."Leads" or any other table.
-- Text consent is a jsonb boolean, public."Leads".journey.sms_consent.
-- That uses the existing journey column, so this migration adds no lead column.
-- A new Leads column would reject inserts until the migration ran.
--
-- Columns:
--   id           bigint identity primary key
--   created_at   timestamptz, default now() (server timestamp)
--   event_type   page_view | text_tap | call_tap | form_start
--   path         page path only
--   gclid        ad click id, when the landing URL had one
--   utm_source, utm_medium, utm_campaign, utm_content, utm_term
--   referrer
--
-- No name, phone, email, or IP column.
--
-- Access:
--   RLS enabled and forced.
--   No policies, so anon and authenticated cannot read or write rows.
--   Grants on the new table are revoked from anon and authenticated
--   (this project otherwise grants those roles full table privileges by default).
--   service_role receives INSERT only. That role bypasses RLS and is used
--   by the server route /api/event. It cannot select, update, or delete.
--   The table owner can still query the log from the SQL editor.

create table public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event_type text not null,
  path text not null,
  gclid text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  referrer text,
  constraint site_events_event_type_check
    check (event_type in ('page_view', 'text_tap', 'call_tap', 'form_start')),
  constraint site_events_path_length_check
    check (char_length(path) between 1 and 300),
  constraint site_events_gclid_length_check
    check (gclid is null or char_length(gclid) <= 200),
  constraint site_events_utm_source_length_check
    check (utm_source is null or char_length(utm_source) <= 200),
  constraint site_events_utm_medium_length_check
    check (utm_medium is null or char_length(utm_medium) <= 200),
  constraint site_events_utm_campaign_length_check
    check (utm_campaign is null or char_length(utm_campaign) <= 200),
  constraint site_events_utm_content_length_check
    check (utm_content is null or char_length(utm_content) <= 200),
  constraint site_events_utm_term_length_check
    check (utm_term is null or char_length(utm_term) <= 200),
  constraint site_events_referrer_length_check
    check (referrer is null or char_length(referrer) <= 500)
);

comment on table public.site_events is
  'First-party visit log: page views, text taps, call taps, and form starts. No names, phones, emails, or IP addresses.';

create index site_events_created_at_idx
  on public.site_events (created_at desc);

create index site_events_event_type_created_at_idx
  on public.site_events (event_type, created_at desc);

create index site_events_gclid_created_at_idx
  on public.site_events (created_at desc)
  where gclid is not null;

alter table public.site_events enable row level security;
alter table public.site_events force row level security;

revoke all on table public.site_events from public, anon, authenticated, service_role;
grant insert on table public.site_events to service_role;

do $$
declare
  seq regclass;
begin
  select pg_get_serial_sequence('public.site_events', 'id')::regclass into seq;
  if seq is not null then
    execute format('revoke all on sequence %s from public, anon, authenticated', seq);
    execute format('grant usage, select on sequence %s to service_role', seq);
  end if;
end $$;
