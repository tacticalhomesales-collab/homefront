-- Not applied by this change. Review before running anywhere.
-- Holds area market summaries posted by an automated job.
-- Sample rows in the app are not inserted here.

create table if not exists public.market_updates (
  id uuid primary key default gen_random_uuid(),
  area text not null,
  published_on date not null,
  source text not null,
  summary text not null,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.market_updates enable row level security;

drop policy if exists market_updates_public_read on public.market_updates;
create policy market_updates_public_read
  on public.market_updates
  for select
  using (true);
