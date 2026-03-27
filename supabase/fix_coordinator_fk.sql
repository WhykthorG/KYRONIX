-- ============================================================
-- FIX: Remove FK constraint on classes.coordinator_id
-- 
-- The coordinator_id previously referenced teachers(id), but 
-- coordinators are now managed through user_profiles, not teachers.
-- This drops the old FK so coordinators from user_profiles can be 
-- assigned to classes without a foreign key violation.
--
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

ALTER TABLE classes DROP CONSTRAINT IF EXISTS classes_coordinator_id_fkey;
