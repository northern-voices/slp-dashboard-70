-- =====================================================================
-- Monthly meetings: In progress / Complete status (NVSS-671)
-- =====================================================================
-- REFERENCE COPY ONLY. Applied to SSS Dashboard (tvdnhcocgvuzeonejiut)
-- on 2026-12-11 as the Supabase migration:
--   1. add_monthly_meetings_status
--
-- Do NOT run this file again: adding the column twice will fail.
-- Change the schema with a new migration.
--
-- Why: meetings are now created the moment someone clicks "Start
-- meeting" and every change saves immediately, so half-filled and
-- abandoned meetings show up in the list as real records. The status
-- marks which ones are still being worked on.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. add_monthly_meetings_status
-- ---------------------------------------------------------------------

-- Existing meetings were all submitted through the old Create page,
-- so they get 'complete' as the column is added
alter table public.monthly_meetings
  add column status text not null default 'complete'
  constraint monthly_meetings_status_check
    check (status in ('in_progress', 'complete'));

-- From now on, a new meeting starts as 'in_progress' until someone
-- clicks "Finish meeting"
alter table public.monthly_meetings
  alter column status set default 'in_progress';
