-- ============================================================
-- V005__schema_administration.sql
-- Administration, RBAC & Security Request Domain
-- Target: MySQL 8.0+
-- ============================================================

-- 1. ENROLLMENT TRANSACTIONS (Transações de Secretaria)
CREATE TABLE IF NOT EXISTS enrollment_transactions (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  student_id CHAR(36) NOT NULL,
  class_id CHAR(36) NOT NULL,
  transaction_type VARCHAR(50) NOT NULL DEFAULT 'matricula',
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  payload JSON NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_enrollment_tx_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollment_tx_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT chk_enrollment_tx_type CHECK (transaction_type IN ('matricula','rematricula','cancelamento','transferencia')),
  CONSTRAINT chk_enrollment_tx_status CHECK (status IN ('pendente','concluido','falha'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ENROLLMENT LOCKS (Bloqueio Concorrente de Matrícula)
CREATE TABLE IF NOT EXISTS enrollment_locks (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  class_id CHAR(36) NOT NULL,
  locked_by CHAR(36) NOT NULL,
  locked_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  expires_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT uk_enrollment_locks_class UNIQUE (class_id),
  CONSTRAINT fk_enrollment_locks_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollment_locks_user FOREIGN KEY (locked_by) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. GUARDIAN REQUESTS (Solicitações do Portal dos Responsáveis)
CREATE TABLE IF NOT EXISTS guardian_requests (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  guardian_id CHAR(36) NOT NULL,
  student_id CHAR(36) NOT NULL,
  request_type VARCHAR(50) NOT NULL DEFAULT 'justificativa_falta',
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  details TEXT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_guardian_req_guardian FOREIGN KEY (guardian_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_guardian_req_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT chk_guardian_req_type CHECK (request_type IN ('justificativa_falta','alteracao_dados','solicitacao_documento','outro')),
  CONSTRAINT chk_guardian_req_status CHECK (status IN ('pendente','aprovado','rejeitado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. RBAC: PERMISSIONS, ROLES, ROLE_PERMISSIONS, USER_PERMISSIONS
CREATE TABLE IF NOT EXISTS permissions (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  code VARCHAR(100) NOT NULL,
  description VARCHAR(255) NULL,
  module VARCHAR(50) NOT NULL DEFAULT 'core',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_permissions_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS roles (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(50) NOT NULL,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_roles_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id CHAR(36) NOT NULL,
  permission_id CHAR(36) NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_role_perm_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_role_perm_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_permissions (
  user_id CHAR(36) NOT NULL,
  permission_id CHAR(36) NOT NULL,
  PRIMARY KEY (user_id, permission_id),
  CONSTRAINT fk_user_perm_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_perm_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SECURITY REQUESTS & CONTROLS
CREATE TABLE IF NOT EXISTS security_requests (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id CHAR(36) NOT NULL,
  action VARCHAR(100) NOT NULL,
  scope_key VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  reason TEXT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_security_req_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_security_req_status CHECK (status IN ('pending','approved','rejected','expired'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS security_request_windows (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  security_request_id CHAR(36) NOT NULL,
  window_start TIMESTAMP(6) NOT NULL,
  window_end TIMESTAMP(6) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_sec_req_windows_req FOREIGN KEY (security_request_id) REFERENCES security_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS proxy_tenant_headers (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  header_name VARCHAR(100) NOT NULL,
  header_value VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. STORED PROCEDURES (Substituição de RPCs)
DELIMITER //

CREATE PROCEDURE enroll_student(
  IN p_student_id CHAR(36),
  IN p_class_id CHAR(36),
  IN p_tenant_id CHAR(36),
  OUT p_status VARCHAR(50)
)
BEGIN
  DECLARE v_current_count INT;
  DECLARE v_max_students INT;

  SELECT max_students INTO v_max_students FROM classes WHERE id = p_class_id AND tenant_id = p_tenant_id;
  SELECT COUNT(*) INTO v_current_count FROM enrollments WHERE class_id = p_class_id AND status = 'cursando';

  IF v_current_count >= v_max_students THEN
    SET p_status = 'TURMA_CHEIA';
  ELSE
    INSERT INTO enrollments (student_id, class_id, enrollment_date, status)
    VALUES (p_student_id, p_class_id, CURRENT_DATE, 'cursando')
    ON DUPLICATE KEY UPDATE status = 'cursando';

    INSERT INTO class_enrollments (class_id, student_id, status)
    VALUES (p_class_id, p_student_id, 'ativo')
    ON DUPLICATE KEY UPDATE status = 'ativo';

    SET p_status = 'SUCESSO';
  END IF;
END //

CREATE PROCEDURE lock_enrollment(
  IN p_class_id CHAR(36),
  IN p_user_id CHAR(36),
  IN p_duration_minutes INT
)
BEGIN
  INSERT INTO enrollment_locks (class_id, locked_by, locked_at, expires_at)
  VALUES (p_class_id, p_user_id, NOW(6), DATE_ADD(NOW(6), INTERVAL p_duration_minutes MINUTE))
  ON DUPLICATE KEY UPDATE
    locked_by = p_user_id,
    locked_at = NOW(6),
    expires_at = DATE_ADD(NOW(6), INTERVAL p_duration_minutes MINUTE);
END //

DELIMITER ;

-- ÍNDICES ADMINISTRATIVOS E RBAC
CREATE INDEX idx_enrollment_tx_tenant ON enrollment_transactions(tenant_id);
CREATE INDEX idx_enrollment_tx_student ON enrollment_transactions(student_id);
CREATE INDEX idx_guardian_req_tenant ON guardian_requests(tenant_id);
CREATE INDEX idx_guardian_req_guardian ON guardian_requests(guardian_id);
CREATE INDEX idx_permissions_code ON permissions(code);
CREATE INDEX idx_security_req_tenant ON security_requests(tenant_id);
CREATE INDEX idx_security_req_user ON security_requests(user_id);
