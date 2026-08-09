-- ============================================================
-- V007__schema_security.sql
-- Security Storage, Student Documents & Full-Text (NGRAM) Search Workspace
-- Target: MySQL 8.0+
-- ============================================================

-- 1. STORAGE SECURE FILES (Arquivos Seguros do Storage)
CREATE TABLE IF NOT EXISTS storage_secure_files (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  bucket_name VARCHAR(100) NOT NULL DEFAULT 'documents',
  file_path VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NULL,
  file_size BIGINT UNSIGNED NULL,
  owner_id CHAR(36) NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_storage_secure_path UNIQUE (tenant_id, bucket_name, file_path),
  CONSTRAINT fk_storage_secure_owner FOREIGN KEY (owner_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. STUDENT PHOTO REQUESTS (Aprovação de Fotos de Estudantes)
CREATE TABLE IF NOT EXISTS student_photo_requests (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  student_id CHAR(36) NOT NULL,
  photo_url TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  rejection_reason TEXT NULL,
  reviewed_by CHAR(36) NULL,
  reviewed_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_photo_req_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_photo_req_reviewer FOREIGN KEY (reviewed_by) REFERENCES user_profiles(id) ON DELETE SET NULL,
  CONSTRAINT chk_photo_req_status CHECK (status IN ('pendente','aprovada','rejeitada'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. STUDENT RG (Documentos RG do Estudante)
CREATE TABLE IF NOT EXISTS student_rg (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  student_id CHAR(36) NOT NULL,
  rg_number VARCHAR(50) NOT NULL,
  issuer_org VARCHAR(50) NULL,
  issue_date DATE NULL,
  rg_front_url TEXT NULL,
  rg_back_url TEXT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_student_rg_student UNIQUE (student_id),
  CONSTRAINT fk_student_rg_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ÍNDICES FULL-TEXT COM PARSER NGRAM (Substituição de pg_trgm do PostgreSQL)
ALTER TABLE user_profiles ADD FULLTEXT INDEX ft_user_profiles_search (full_name, user_email, registration_number) WITH PARSER ngram;
ALTER TABLE courses ADD FULLTEXT INDEX ft_courses_search (name, code, description) WITH PARSER ngram;
ALTER TABLE subjects ADD FULLTEXT INDEX ft_subjects_search (name, code, description) WITH PARSER ngram;
ALTER TABLE tcc_projects ADD FULLTEXT INDEX ft_tcc_projects_search (title, abstract_text) WITH PARSER ngram;
ALTER TABLE library_items ADD FULLTEXT INDEX ft_library_items_search (title, author) WITH PARSER ngram;

-- ÍNDICES DE SEGURANÇA E ARQUIVOS
CREATE INDEX idx_storage_files_tenant ON storage_secure_files(tenant_id);
CREATE INDEX idx_storage_files_owner ON storage_secure_files(owner_id);
CREATE INDEX idx_photo_req_tenant ON student_photo_requests(tenant_id);
CREATE INDEX idx_photo_req_student ON student_photo_requests(student_id);
