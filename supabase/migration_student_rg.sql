﻿-- Migracao: Campo RG na tabela students - EduGest
-- Whykthor GSV

BEGIN;

--  Adicionar coluna RG na tabela students 
DO $$ BEGIN
  ALTER TABLE students ADD COLUMN IF NOT EXISTS rg TEXT;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

--  Adicionar coluna data de emisso do RG 
DO $$ BEGIN
  ALTER TABLE students ADD COLUMN IF NOT EXISTS rg_issue_date DATE;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- â”€â”€ Adicionar coluna Ã³rgÃ£o emissor do RG â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
DO $$ BEGIN
  ALTER TABLE students ADD COLUMN IF NOT EXISTS rg_issuer TEXT;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- â”€â”€ Ãndice para busca por RG â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE INDEX IF NOT EXISTS idx_students_rg ON students(rg);

COMMIT;
