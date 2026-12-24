-- Allow one upserted report engagement row per CMA view.
-- This file is not applied by the app deploy.
-- Applied by hand on project gqgsbvztvwrbvgbitdua so preview heartbeats could write.
-- No new tables or columns. Does not alter public."Leads".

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
    'partial_saved',
    'report_engagement'
  ));

-- Heartbeats update the same row. service_role was insert-only.
grant select, update on table public.site_events to service_role;
