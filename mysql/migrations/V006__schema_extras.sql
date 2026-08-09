-- ============================================================
-- V006__schema_extras.sql
-- Extra Modules: Library, Laboratories, Internships, TCC, Certificates & Signatures
-- Target: MySQL 8.0+
-- ============================================================

-- 1. LIBRARY (Biblioteca)
CREATE TABLE IF NOT EXISTS library_items (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  isbn VARCHAR(50) NULL,
  publication_year INT UNSIGNED NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'livro',
  game_type VARCHAR(100) NULL,
  total_copies INT UNSIGNED NOT NULL DEFAULT 1,
  available_copies INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS library_loans (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  item_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  loan_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  due_date DATE NOT NULL,
  returned_at DATE NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_library_loans_item FOREIGN KEY (item_id) REFERENCES library_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_library_loans_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_library_loans_status CHECK (status IN ('ativo','devolvido','atrasado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS library_reservations (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  item_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  reservation_date TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  status VARCHAR(50) NOT NULL DEFAULT 'ativa',
  CONSTRAINT fk_library_res_item FOREIGN KEY (item_id) REFERENCES library_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_library_res_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_library_res_status CHECK (status IN ('ativa','atendida','cancelada'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS library_fines (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  loan_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  amount DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_library_fines_loan FOREIGN KEY (loan_id) REFERENCES library_loans(id) ON DELETE CASCADE,
  CONSTRAINT fk_library_fines_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_library_fines_status CHECK (status IN ('pendente','pago','cancelado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. LABORATORIES (Laboratórios)
CREATE TABLE IF NOT EXISTS laboratories (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  capacity INT UNSIGNED NOT NULL DEFAULT 30,
  location VARCHAR(255) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'disponivel',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_laboratories_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_laboratories_status CHECK (status IN ('disponivel','manutencao','inativo'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lab_schedules (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  lab_id CHAR(36) NOT NULL,
  teacher_id CHAR(36) NOT NULL,
  class_id CHAR(36) NULL,
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  purpose VARCHAR(255) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_lab_schedules_lab FOREIGN KEY (lab_id) REFERENCES laboratories(id) ON DELETE CASCADE,
  CONSTRAINT fk_lab_schedules_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
  CONSTRAINT fk_lab_schedules_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lab_equipment (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  lab_id CHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  status VARCHAR(50) NOT NULL DEFAULT 'operacional',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_lab_equipment_lab FOREIGN KEY (lab_id) REFERENCES laboratories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. INTERNSHIPS (Estágios)
CREATE TABLE IF NOT EXISTS internship_companies (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  company_name VARCHAR(255) NOT NULL,
  cnpj VARCHAR(20) NOT NULL,
  contact_email VARCHAR(255) NULL,
  contact_phone VARCHAR(50) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_internship_companies_tenant_cnpj UNIQUE (tenant_id, cnpj)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS internship_supervisors (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  company_id CHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(50) NULL,
  role VARCHAR(100) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_internship_sup_company FOREIGN KEY (company_id) REFERENCES internship_companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS internships (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  student_id CHAR(36) NOT NULL,
  company_id CHAR(36) NOT NULL,
  supervisor_id CHAR(36) NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  workload_hours INT UNSIGNED NOT NULL DEFAULT 300,
  status VARCHAR(50) NOT NULL DEFAULT 'em_andamento',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_internships_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_internships_company FOREIGN KEY (company_id) REFERENCES internship_companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_internships_supervisor FOREIGN KEY (supervisor_id) REFERENCES internship_supervisors(id) ON DELETE SET NULL,
  CONSTRAINT chk_internships_status CHECK (status IN ('em_andamento','concluido','cancelado','interrompido'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TCC (Trabalho de Conclusão de Curso)
CREATE TABLE IF NOT EXISTS tcc_projects (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  title VARCHAR(255) NOT NULL,
  abstract_text TEXT NULL,
  advisor_id CHAR(36) NULL,
  phase VARCHAR(50) NOT NULL DEFAULT 'proposta',
  status VARCHAR(50) NOT NULL DEFAULT 'em_andamento',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_tcc_projects_advisor FOREIGN KEY (advisor_id) REFERENCES teachers(id) ON DELETE SET NULL,
  CONSTRAINT chk_tcc_projects_phase CHECK (phase IN ('proposta','desenvolvimento','qualificacao','defesa_final','concluido')),
  CONSTRAINT chk_tcc_projects_status CHECK (status IN ('em_andamento','aprovado','reprovado','trancado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Palavras-Chave de TCC (1:N)
CREATE TABLE IF NOT EXISTS tcc_keywords (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id CHAR(36) NOT NULL,
  keyword VARCHAR(100) NOT NULL,
  CONSTRAINT fk_tcc_keywords_project FOREIGN KEY (project_id) REFERENCES tcc_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Membros do Grupo de TCC
CREATE TABLE IF NOT EXISTS tcc_members (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  project_id CHAR(36) NOT NULL,
  student_id CHAR(36) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'autor',
  joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_tcc_members_proj_student UNIQUE (project_id, student_id),
  CONSTRAINT fk_tcc_members_project FOREIGN KEY (project_id) REFERENCES tcc_projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_tcc_members_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Entregas de TCC
CREATE TABLE IF NOT EXISTS tcc_deliveries (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  project_id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  due_date DATETIME NOT NULL,
  submitted_at DATETIME NULL,
  score DECIMAL(5,2) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_tcc_deliveries_project FOREIGN KEY (project_id) REFERENCES tcc_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Anexos da Entrega de TCC (1:N)
CREATE TABLE IF NOT EXISTS tcc_attachments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  delivery_id CHAR(36) NOT NULL,
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_tcc_attachments_delivery FOREIGN KEY (delivery_id) REFERENCES tcc_deliveries(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Defesas de TCC (Banca)
CREATE TABLE IF NOT EXISTS tcc_defenses (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  project_id CHAR(36) NOT NULL,
  defense_date DATETIME NOT NULL,
  location VARCHAR(255) NULL,
  final_score DECIMAL(5,2) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'agendada',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_tcc_defenses_project FOREIGN KEY (project_id) REFERENCES tcc_projects(id) ON DELETE CASCADE,
  CONSTRAINT chk_tcc_defenses_status CHECK (status IN ('agendada','realizada','cancelada'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. CERTIFICATES & SIGNATURES (Certificados e Assinaturas Digitais)
CREATE TABLE IF NOT EXISTS certificates (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  issue_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  validation_code VARCHAR(100) NOT NULL,
  template_name VARCHAR(100) DEFAULT 'padrao',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_certificates_code UNIQUE (validation_code),
  CONSTRAINT fk_certificates_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS signatures (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id CHAR(36) NOT NULL,
  signature_hash TEXT NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_signatures_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS signature_requests (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  document_type VARCHAR(100) NOT NULL,
  document_id CHAR(36) NOT NULL,
  requested_to CHAR(36) NOT NULL,
  signed_at TIMESTAMP(6) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_sig_req_user FOREIGN KEY (requested_to) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_sig_req_status CHECK (status IN ('pendente','assinado','recusado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ÍNDICES DOS MÓDULOS EXTRAS
CREATE INDEX idx_library_items_tenant ON library_items(tenant_id);
CREATE INDEX idx_library_loans_user ON library_loans(user_id);
CREATE INDEX idx_laboratories_tenant ON laboratories(tenant_id);
CREATE INDEX idx_internships_student ON internships(student_id);
CREATE INDEX idx_tcc_projects_tenant ON tcc_projects(tenant_id);
CREATE INDEX idx_tcc_projects_phase ON tcc_projects(phase);
CREATE INDEX idx_certificates_tenant ON certificates(tenant_id);
