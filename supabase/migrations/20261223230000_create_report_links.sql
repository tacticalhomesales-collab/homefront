-- Private CMA report links. This file is not applied by the app deploy.
-- Apply it by hand on project gqgsbvztvwrbvgbitdua only after review.
-- Additive only: creates public.report_links, public.report_views, and the
-- private storage bucket cma-reports. It does not alter public."Leads".

create table public.report_links (
  id uuid primary key default gen_random_uuid(),
  token text not null,
  lead_id uuid references public."Leads"(id) on delete set null,
  lead_name text not null,
  property_address text not null,
  lead_email text,
  storage_path text not null,
  created_at timestamptz not null default now(),
  created_by text not null,
  revoked_at timestamptz,
  first_viewed_at timestamptz,
  view_count integer not null default 0,
  last_alerted_at timestamptz,
  constraint report_links_token_key unique (token),
  constraint report_links_token_len
    check (char_length(token) >= 32 and char_length(token) <= 128),
  constraint report_links_token_charset
    check (token ~ '^[A-Za-z0-9_-]+$'),
  constraint report_links_lead_name_len
    check (char_length(lead_name) between 1 and 120),
  constraint report_links_property_address_len
    check (char_length(property_address) between 1 and 200),
  constraint report_links_lead_email_len
    check (lead_email is null or char_length(lead_email) <= 120),
  constraint report_links_storage_path_len
    check (char_length(storage_path) between 1 and 300),
  constraint report_links_created_by_len
    check (char_length(created_by) between 1 and 80),
  constraint report_links_view_count_check
    check (view_count >= 0)
);

comment on table public.report_links is
  'Private seller CMA links. Token is random and is not derived from the lead name or address.';

comment on column public.report_links.last_alerted_at is
  'Last time a real-view email was sent for this link. Used to throttle alerts to one per 30 minutes.';

create table public.report_views (
  id uuid primary key default gen_random_uuid(),
  report_link_id uuid not null references public.report_links(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  ip text,
  user_agent text,
  referrer text,
  is_bot boolean not null default false,
  is_test boolean not null default false,
  source text not null,
  constraint report_views_source_check
    check (source in ('page_get', 'beacon')),
  constraint report_views_ip_len
    check (ip is null or char_length(ip) <= 80),
  constraint report_views_user_agent_len
    check (user_agent is null or char_length(user_agent) <= 500),
  constraint report_views_referrer_len
    check (referrer is null or char_length(referrer) <= 500)
);

comment on table public.report_views is
  'Report page opens. page_get is the raw HTTP GET. beacon is the client ping after the page stays visible.';

comment on column public.report_views.source is
  'page_get is a raw GET, including mail-scanner prefetches. beacon is the delayed client view.';

create index report_links_created_at_idx
  on public.report_links (created_at desc);

create index report_links_lead_id_idx
  on public.report_links (lead_id)
  where lead_id is not null;

create index report_views_link_viewed_at_idx
  on public.report_views (report_link_id, viewed_at desc);

alter table public.report_links enable row level security;
alter table public.report_links force row level security;
alter table public.report_views enable row level security;
alter table public.report_views force row level security;

-- No policies. anon and authenticated cannot read or write.
-- The Next.js server uses the service role key.
revoke all on table public.report_links from public, anon, authenticated, service_role;
revoke all on table public.report_views from public, anon, authenticated, service_role;
grant select, insert, update on table public.report_links to service_role;
grant select, insert on table public.report_views to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cma-reports',
  'cma-reports',
  false,
  26214400,
  array['application/pdf']::text[]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
