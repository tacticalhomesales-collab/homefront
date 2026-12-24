-- One Tap, home-value address, and partial-save events.
-- This file is not applied by the app deploy.
-- Apply it by hand on project gqgsbvztvwrbvgbitdua only after review.
-- It does not alter public."Leads".
-- Based on supabase/migrations/20261214223000_site_events_funnel_metadata.sql.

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
    'page_exit',
    'address_captured',
    'one_tap_shown',
    'one_tap_not_displayed',
    'one_tap_skipped',
    'one_tap_dismissed',
    'one_tap_signed_in',
    'one_tap_suppressed',
    'partial_saved'
  ));

comment on column public.site_events.metadata is
  'Non-PII event details: session_id, offer, device, area, budget, scroll_depth, time_on_page_seconds, error, reason, ua_family, form, gclid, utm_source, utm_medium, utm_campaign, utm_term.';
