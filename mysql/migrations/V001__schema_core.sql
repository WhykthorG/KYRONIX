-- ============================================================
-- V001__schema_core.sql
-- Core Schema, Session Context, User Profiles, Settings & Auditing
-- Target: MySQL 8.0+
-- ============================================================

-- 1. APP CONTEXT (Simulação de RLS em MySQL)
CREATE TABLE IF NOT EXISTS app_context (
  id INT PRIMARY KEY DEFAULT 1,
  tenant_id CHAR(36) NOT NULL,
  user_id CHAR(36) NULL,
  profile_type VARCHAR(50) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_app_context_id UNIQUE (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contexto Padrão Inicial
INSERT INTO app_context (id, tenant_id, user_id, profile_type)
VALUES (1, '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'administrador')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP(6);

-- 2. FUNÇÕES CORE
DELIMITER //

CREATE FUNCTION tenant_matches_current(p_tenant_id CHAR(36))
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_current_tenant CHAR(36);
  SELECT tenant_id INTO v_current_tenant FROM app_context WHERE id = 1 LIMIT 1;
  IF p_tenant_id IS NULL OR v_current_tenant IS NULL THEN
    RETURN TRUE;
  END IF;
  RETURN (p_tenant_id = v_current_tenant);
END //

DELIMITER ;

-- 3. USER PROFILES
CREATE TABLE IF NOT EXISTS user_profiles (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NULL,
  profile_type VARCHAR(50) NOT NULL DEFAULT 'aluno',
  status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  phone VARCHAR(50) NULL,
  birth_date DATE NULL,
  document_id VARCHAR(50) NULL,
  avatar_url TEXT NULL,
  registration_number VARCHAR(100) NULL,
  department VARCHAR(100) NULL,
  notes TEXT NULL,
  approved_by CHAR(36) NULL,
  approved_at TIMESTAMP(6) NULL,
  is_first_login BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_user_profiles_email UNIQUE (user_email),
  CONSTRAINT chk_user_profiles_profile_type CHECK (profile_type IN ('aluno','professor','coordenador','secretario','administrador','responsavel')),
  CONSTRAINT chk_user_profiles_status CHECK (status IN ('ativo','inativo','pendente','suspenso'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Endereços de Usuário (Antigo JSONB user_profiles.address)
CREATE TABLE IF NOT EXISTS user_addresses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  street VARCHAR(255) NULL,
  number VARCHAR(50) NULL,
  complement VARCHAR(100) NULL,
  neighborhood VARCHAR(100) NULL,
  city VARCHAR(100) NULL,
  state VARCHAR(50) NULL,
  postal_code VARCHAR(20) NULL,
  country VARCHAR(50) DEFAULT 'Brasil',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_user_addresses_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. APP SETTINGS
CREATE TABLE IF NOT EXISTS app_settings (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'system',
  school_name VARCHAR(255) NOT NULL DEFAULT 'Whykthor GSV / KYRONIX S.E.N.O',
  school_email VARCHAR(255) NULL,
  school_phone VARCHAR(50) NULL,
  school_address TEXT NULL,
  school_logo_url TEXT NULL,
  academic_year_active VARCHAR(20) DEFAULT '2026',
  maintenance_mode BOOLEAN DEFAULT FALSE,
  system_config JSON NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT chk_app_settings_id CHECK (id = 'system')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NULL,
  user_id CHAR(36) NULL,
  action VARCHAR(100) NOT NULL,
  target_table VARCHAR(100) NOT NULL,
  record_id CHAR(36) NULL,
  previous_record JSON NULL,
  new_record JSON NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Campos Alterados na Auditoria (Antigo TEXT[] changed_fields)
CREATE TABLE IF NOT EXISTS audit_changed_fields (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  audit_id CHAR(36) NOT NULL,
  field_name VARCHAR(100) NOT NULL,
  CONSTRAINT fk_audit_changed_fields_audit FOREIGN KEY (audit_id) REFERENCES audit_logs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. OBSERVABILITY LOGS
CREATE TABLE IF NOT EXISTS observability_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tenant_id CHAR(36) NULL,
  service_name VARCHAR(100) NOT NULL DEFAULT 'backend',
  log_level VARCHAR(20) NOT NULL DEFAULT 'INFO',
  message TEXT NOT NULL,
  context JSON NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ÍNDICES CORE
CREATE INDEX idx_user_profiles_tenant ON user_profiles(tenant_id);
CREATE INDEX idx_user_profiles_status ON user_profiles(status);
CREATE INDEX idx_user_profiles_profile ON user_profiles(profile_type);
CREATE INDEX idx_user_addresses_user ON user_addresses(user_id);
CREATE INDEX idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_target ON audit_logs(target_table, record_id);
CREATE INDEX idx_audit_changed_fields_audit ON audit_changed_fields(audit_id);
CREATE INDEX idx_observability_logs_level ON observability_logs(log_level);
