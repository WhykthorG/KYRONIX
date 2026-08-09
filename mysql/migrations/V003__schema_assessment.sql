-- ============================================================
-- V003__schema_assessment.sql
-- Assessment & Attendance Domain: Assessments, Grades, Gradebook & Absences
-- Target: MySQL 8.0+
-- ============================================================

-- 1. ASSESSMENTS (Avaliações)
CREATE TABLE IF NOT EXISTS assessments (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  class_offering_id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  assessment_type VARCHAR(50) NOT NULL DEFAULT 'prova',
  weight DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  max_score DECIMAL(5,2) NOT NULL DEFAULT 10.00,
  due_date DATETIME NULL,
  is_second_chance BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_assessments_offering FOREIGN KEY (class_offering_id) REFERENCES class_offerings(id) ON DELETE CASCADE,
  CONSTRAINT chk_assessments_type CHECK (assessment_type IN ('prova','trabalho','seminario','projeto','recuperacao','outros')),
  CONSTRAINT chk_assessments_score CHECK (max_score >= 0.00 AND max_score <= 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Anexos da Avaliação (1:N)
CREATE TABLE IF NOT EXISTS assessment_attachments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assessment_id CHAR(36) NOT NULL,
  url TEXT NOT NULL,
  file_name VARCHAR(255) NULL,
  file_size BIGINT UNSIGNED NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_assessment_attachments_assessment FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. GRADES (Notas Individuais de Avaliações)
CREATE TABLE IF NOT EXISTS grades (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  assessment_id CHAR(36) NOT NULL,
  student_id CHAR(36) NOT NULL,
  score DECIMAL(5,2) NULL,
  feedback TEXT NULL,
  graded_by CHAR(36) NULL,
  graded_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_grades_assessment_student UNIQUE (assessment_id, student_id),
  CONSTRAINT fk_grades_assessment FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
  CONSTRAINT fk_grades_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_grades_graded_by FOREIGN KEY (graded_by) REFERENCES user_profiles(id) ON DELETE SET NULL,
  CONSTRAINT chk_grades_score CHECK (score IS NULL OR (score >= 0.00 AND score <= 100.00))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. GRADEBOOK (Diário de Classe / Consolidação Bimestral/Semestral)
CREATE TABLE IF NOT EXISTS gradebook (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  student_id CHAR(36) NOT NULL,
  class_offering_id CHAR(36) NOT NULL,
  bimester INT UNSIGNED NOT NULL DEFAULT 1,
  partial_grade DECIMAL(5,2) NULL,
  exam_grade DECIMAL(5,2) NULL,
  final_grade DECIMAL(5,2) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'cursando',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_gradebook_student_offering_bimester UNIQUE (student_id, class_offering_id, bimester),
  CONSTRAINT fk_gradebook_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_gradebook_offering FOREIGN KEY (class_offering_id) REFERENCES class_offerings(id) ON DELETE CASCADE,
  CONSTRAINT chk_gradebook_bimester CHECK (bimester BETWEEN 1 AND 4),
  CONSTRAINT chk_gradebook_status CHECK (status IN ('aprovado','reprovado','recuperacao','cursando'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ABSENCES (Frequência / Faltas)
CREATE TABLE IF NOT EXISTS absences (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  class_offering_id CHAR(36) NOT NULL,
  student_id CHAR(36) NOT NULL,
  date DATE NOT NULL,
  periods INT UNSIGNED NOT NULL DEFAULT 1,
  justified BOOLEAN NOT NULL DEFAULT FALSE,
  justification TEXT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_absences_offering FOREIGN KEY (class_offering_id) REFERENCES class_offerings(id) ON DELETE CASCADE,
  CONSTRAINT fk_absences_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. ABSENCE ALERTS (Alertas de Infrequência)
CREATE TABLE IF NOT EXISTS absence_alerts (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  student_id CHAR(36) NOT NULL,
  class_id CHAR(36) NOT NULL,
  total_absences INT UNSIGNED NOT NULL DEFAULT 0,
  total_periods INT UNSIGNED NOT NULL DEFAULT 0,
  attendance_percentage DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  status VARCHAR(50) NOT NULL DEFAULT 'normal',
  alert_sent_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_absence_alerts_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_absence_alerts_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT chk_absence_alerts_status CHECK (status IN ('normal','atencao','critico'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ÍNDICES DE AVALIAÇÃO E FREQUÊNCIA
CREATE INDEX idx_assessments_tenant ON assessments(tenant_id);
CREATE INDEX idx_assessments_offering ON assessments(class_offering_id);
CREATE INDEX idx_grades_assessment ON grades(assessment_id);
CREATE INDEX idx_grades_student ON grades(student_id);
CREATE INDEX idx_gradebook_student ON gradebook(student_id);
CREATE INDEX idx_gradebook_offering ON gradebook(class_offering_id);
CREATE INDEX idx_absences_offering ON absences(class_offering_id);
CREATE INDEX idx_absences_student ON absences(student_id);
CREATE INDEX idx_absence_alerts_student ON absence_alerts(student_id);
