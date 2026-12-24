-- Allow seller estimate lookup events on public.site_events.
-- This file is not applied by the app deploy.
-- Apply it by hand on project gqgsbvztvwrbvgbitdua only after the owner approves.
-- It does not alter public."Leads", grants, or any other table.
-- Includes every type currently allowed on main, the seller video types from
-- the open seller-video site_events PR, and the new estimate lookup types so a
-- later apply of either CHECK rewrite does not drop the other PR's names if
-- this file is applied last. If the video PR is applied after this file, that
-- later rewrite must also keep estimate_clicked and estimate_failed.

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
    'report_engagement',
    'seller_video_play',
    'seller_video_unmute',
    'seller_video_complete',
    'seller_video_autoplay_sound',
    'seller_video_autoplay_muted',
    'seller_video_progress',
    'estimate_clicked',
    'estimate_failed'
  ));
