-- First-party save-as-they-type rows. This file is not applied by the app deploy.
-- Apply it by hand on project gqgsbvztvwrbvgbitdua only after review.
-- It creates public.partial_leads only. It does not alter public."Leads",
-- public.site_events, or any other existing table.
--
-- A partial row is not a submitted lead and is not consent to text or call.
-- sms_consent stays false unless a later submitted lead records real consent.
-- form_name is a short slug for whichever public form the visitor typed in.

create table public.partial_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  session_id text not null,
  form_name text not null,
  source text not null default 'partial',
  name text,
  phone text,
  email text,
  address text,
  area text,
  budget text,
  notes text,
  fields jsonb not null default '{}'::jsonb,
  page_path text,
  gclid text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  sms_consent boolean not null default false,
  submitted boolean not null default false,
  lead_id text,
  alerted_at timestamptz,
  alert_count integer not null default 0,
  alert_fingerprint text,
  constraint partial_leads_session_form_key unique (session_id, form_name),
  constraint partial_leads_session_id_len
    check (char_length(session_id) between 8 and 80),
  constraint partial_leads_form_name_check
    check (char_length(form_name) between 1 and 80 and form_name ~ '^[a-z0-9_/-]+$'),
  constraint partial_leads_source_check
    check (source = 'partial'),
  constraint partial_leads_name_len
    check (name is null or char_length(name) <= 100),
  constraint partial_leads_phone_len
    check (phone is null or char_length(phone) <= 24),
  constraint partial_leads_email_len
    check (email is null or char_length(email) <= 120),
  constraint partial_leads_address_len
    check (address is null or char_length(address) <= 200),
  constraint partial_leads_area_len
    check (area is null or char_length(area) <= 80),
  constraint partial_leads_budget_len
    check (budget is null or char_length(budget) <= 60),
  constraint partial_leads_notes_len
    check (notes is null or char_length(notes) <= 1000),
  constraint partial_leads_fields_object_check
    check (jsonb_typeof(fields) = 'object'),
  constraint partial_leads_page_path_len
    check (page_path is null or char_length(page_path) between 1 and 300),
  constraint partial_leads_gclid_len
    check (gclid is null or char_length(gclid) <= 200),
  constraint partial_leads_utm_source_len
    check (utm_source is null or char_length(utm_source) <= 200),
  constraint partial_leads_utm_medium_len
    check (utm_medium is null or char_length(utm_medium) <= 200),
  constraint partial_leads_utm_campaign_len
    check (utm_campaign is null or char_length(utm_campaign) <= 200),
  constraint partial_leads_utm_content_len
    check (utm_content is null or char_length(utm_content) <= 200),
  constraint partial_leads_utm_term_len
    check (utm_term is null or char_length(utm_term) <= 200),
  constraint partial_leads_lead_id_len
    check (lead_id is null or char_length(lead_id) <= 80),
  constraint partial_leads_alert_count_check
    check (alert_count between 0 and 2),
  constraint partial_leads_alert_fingerprint_len
    check (alert_fingerprint is null or char_length(alert_fingerprint) <= 40)
);

comment on table public.partial_leads is
  'Save-as-they-type drafts keyed by session and form. Not a submitted lead. Typing is not consent to text or call.';

comment on column public.partial_leads.notes is
  'Free-text the visitor typed, such as notes or a message. Password and payment fields are never stored.';

comment on column public.partial_leads.fields is
  'Other non-secret field values from the same form.';

comment on column public.partial_leads.alert_count is
  '0 before an unfinished-form alert, 1 after the first alert, 2 after one material-change update.';

create index partial_leads_updated_at_idx
  on public.partial_leads (updated_at desc);

create index partial_leads_submitted_updated_at_idx
  on public.partial_leads (submitted, updated_at desc);

alter table public.partial_leads enable row level security;
alter table public.partial_leads force row level security;

-- No policies. anon and authenticated cannot read or write.
-- The Next.js server uses the service role key for insert and update.
revoke all on table public.partial_leads from public, anon, authenticated, service_role;
grant select, insert, update on table public.partial_leads to service_role;
