-- On-page chat. This file is not applied by the app deploy.
-- Apply it by hand on project gqgsbvztvwrbvgbitdua after review.
-- It creates two new tables only. It does not alter public."Leads",
-- public.site_events, or any other existing table.

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  visitor_name text,
  visitor_contact text,
  page_url text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  gclid text,
  gbraid text,
  wbraid text,
  is_test boolean not null default false,
  visitor_token_hash text not null,
  admin_token_hash text not null,
  last_message_at timestamptz,
  status text not null default 'open',
  constraint chat_conversations_status_check
    check (status in ('open', 'closed')),
  constraint chat_conversations_visitor_name_len
    check (visitor_name is null or char_length(visitor_name) between 1 and 80),
  constraint chat_conversations_visitor_contact_len
    check (visitor_contact is null or char_length(visitor_contact) between 1 and 200),
  constraint chat_conversations_page_url_len
    check (page_url is null or char_length(page_url) between 1 and 500),
  constraint chat_conversations_utm_source_len
    check (utm_source is null or char_length(utm_source) <= 200),
  constraint chat_conversations_utm_medium_len
    check (utm_medium is null or char_length(utm_medium) <= 200),
  constraint chat_conversations_utm_campaign_len
    check (utm_campaign is null or char_length(utm_campaign) <= 200),
  constraint chat_conversations_utm_content_len
    check (utm_content is null or char_length(utm_content) <= 200),
  constraint chat_conversations_utm_term_len
    check (utm_term is null or char_length(utm_term) <= 200),
  constraint chat_conversations_gclid_len
    check (gclid is null or char_length(gclid) <= 200),
  constraint chat_conversations_gbraid_len
    check (gbraid is null or char_length(gbraid) <= 200),
  constraint chat_conversations_wbraid_len
    check (wbraid is null or char_length(wbraid) <= 200),
  constraint chat_conversations_visitor_token_hash_len
    check (char_length(visitor_token_hash) = 64),
  constraint chat_conversations_admin_token_hash_len
    check (char_length(admin_token_hash) = 64)
);

comment on table public.chat_conversations is
  'Website chat threads. Tokens are stored only as SHA-256 hashes. Contact is optional and is written only when the visitor saves the prompt.';

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations (id) on delete cascade,
  sender text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint chat_messages_sender_check
    check (sender in ('visitor', 'agent')),
  constraint chat_messages_body_len
    check (char_length(body) between 1 and 2000)
);

comment on table public.chat_messages is
  'Chat lines. Visitor text is stored after HTML is stripped. A phone or email typed in a message is not contact consent.';

create index chat_conversations_last_message_at_idx
  on public.chat_conversations (last_message_at desc nulls last, created_at desc);

create index chat_messages_conversation_created_idx
  on public.chat_messages (conversation_id, created_at);

alter table public.chat_conversations enable row level security;
alter table public.chat_conversations force row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_messages force row level security;

-- No policies. anon and authenticated have no access.
-- The Next.js server uses the service role key.
revoke all on table public.chat_conversations from public, anon, authenticated, service_role;
revoke all on table public.chat_messages from public, anon, authenticated, service_role;
grant select, insert, update on table public.chat_conversations to service_role;
grant select, insert on table public.chat_messages to service_role;
