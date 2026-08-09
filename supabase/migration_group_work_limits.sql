-- Projeto: Sistema de Gestao Escolar (Whykthor GSV)
BEGIN;

ALTER TABLE assignments
  ADD COLUMN IF NOT EXISTS min_group_size INTEGER;

COMMIT;
