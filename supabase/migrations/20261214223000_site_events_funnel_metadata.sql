-- Funnel details for consultation drop-off.
-- This file is not applied by the app deploy.
-- The same SQL was applied on project gqgsbvztvwrbvgbitdua.
-- It does not alter public."Leads".

alter table public.site_events
  drop constraint site_events_event_type_check;

alter table public.site_events
  add constraint site_events_event_type_check
  check (event_type in (
    'page_view',
    'text_tap',
    'call_tap',
    'form_start',
    'area_selected',
    'budget_selected',
    'name_entered',
    'phone_entered',
    'consent_checked',
    'submit_clicked',
    'submit_success',
    'submit_error',
    'scroll_depth',
    'page_exit'
  ));

alter table public.site_events
  add column metadata jsonb not null default '{}'::jsonb;

alter table public.site_events
  add constraint site_events_metadata_object_check
  check (
    jsonb_typeof(metadata) = 'object'
    and not (metadata ?| array[
      'name', 'phone', 'email', 'address', 'notes',
      'lead_name', 'lead_phone', 'lead_email'
    ])
  );

comment on column public.site_events.metadata is
  'Non-PII event details: session_id, offer, device, area, budget, scroll_depth, time_on_page_seconds, error.';
