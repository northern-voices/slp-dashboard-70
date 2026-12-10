-- =====================================================================
-- Monthly meeting student updates: one row per student per meeting
-- =====================================================================
-- REFERENCE COPY ONLY. Applied to SSS Dashboard (tvdnhcocgvuzeonejiut)
-- on 2026-12-09 as the Supabase migration:
--   1. add_monthly_meeting_student_updates_unique_student
--
-- Do NOT run this file again: adding the constraint twice will fail.
-- Change the schema with a new migration.
--
-- Why: monthly meetings are moving to Compass-style saving, where each
-- student is saved on its own with an upsert. An upsert needs a unique
-- rule to know which row is "this student in this meeting".
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. add_monthly_meeting_student_updates_unique_student
-- ---------------------------------------------------------------------
alter table public.monthly_meeting_student_updates
  add constraint monthly_meeting_student_updates_meeting_student_key
  unique (monthly_meeting_id, student_id);
