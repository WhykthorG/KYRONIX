-- ============================================================
-- V002__schema_academic.sql
-- Academic Domain: Courses, Series, Classes, Subjects, Teachers, Students & Enrollments
-- Target: MySQL 8.0+
-- ============================================================

-- 1. COURSES (Cursos)
CREATE TABLE IF NOT EXISTS courses (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT NULL,
  degree_level VARCHAR(50) NOT NULL DEFAULT 'ensino_medio',
  workload_hours INT UNSIGNED NOT NULL DEFAULT 1200,
  status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_courses_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_courses_status CHECK (status IN ('ativo','inativo','arquivado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. SERIES (Séries / Modulos)
CREATE TABLE IF NOT EXISTS series (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  course_id CHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  order_number INT NOT NULL DEFAULT 1,
  workload_hours INT UNSIGNED NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_series_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. CLASSES (Turmas)
CREATE TABLE IF NOT EXISTS classes (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  course_id CHAR(36) NOT NULL,
  series_id CHAR(36) NULL,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  academic_year VARCHAR(20) NOT NULL DEFAULT '2026',
  shift VARCHAR(50) NOT NULL DEFAULT 'matutino',
  max_students INT UNSIGNED NOT NULL DEFAULT 40,
  status VARCHAR(50) NOT NULL DEFAULT 'ativa',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_classes_tenant_code UNIQUE (tenant_id, code),
  CONSTRAINT fk_classes_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
  CONSTRAINT fk_classes_series FOREIGN KEY (series_id) REFERENCES series(id) ON DELETE SET NULL,
  CONSTRAINT chk_classes_shift CHECK (shift IN ('matutino','vespertino','noturno','integral')),
  CONSTRAINT chk_classes_status CHECK (status IN ('ativa','inativa','concluida','cancelada'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. SUBJECTS (Disciplinas)
CREATE TABLE IF NOT EXISTS subjects (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  workload_hours INT UNSIGNED NOT NULL DEFAULT 80,
  description TEXT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_subjects_tenant_code UNIQUE (tenant_id, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. TEACHERS (Professores)
CREATE TABLE IF NOT EXISTS teachers (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL,
  specialty VARCHAR(255) NULL,
  academic_degree VARCHAR(100) NULL,
  hiring_date DATE NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_teachers_user UNIQUE (user_id),
  CONSTRAINT fk_teachers_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_teachers_status CHECK (status IN ('ativo','inativo','licenca'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. STUDENTS (Alunos)
CREATE TABLE IF NOT EXISTS students (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL,
  registration_number VARCHAR(100) NOT NULL,
  enrollment_status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  entry_year INT UNSIGNED NOT NULL DEFAULT 2026,
  guardian_name VARCHAR(255) NULL,
  guardian_phone VARCHAR(50) NULL,
  guardian_email VARCHAR(255) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_students_user UNIQUE (user_id),
  CONSTRAINT uk_students_registration UNIQUE (registration_number),
  CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_students_status CHECK (enrollment_status IN ('ativo','inativo','trancado','concluido','suspenso','cancelado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Responsáveis do Aluno (1:N)
CREATE TABLE IF NOT EXISTS student_guardians (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id CHAR(36) NOT NULL,
  guardian_user_id CHAR(36) NULL,
  guardian_name VARCHAR(255) NOT NULL,
  guardian_phone VARCHAR(50) NULL,
  guardian_email VARCHAR(255) NULL,
  relationship_type VARCHAR(50) DEFAULT 'pai_mae',
  is_primary BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_student_guardians_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_student_guardians_user FOREIGN KEY (guardian_user_id) REFERENCES user_profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. CLASS OFFERINGS (Oferta de Disciplina por Turma)
CREATE TABLE IF NOT EXISTS class_offerings (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  class_id CHAR(36) NOT NULL,
  subject_id CHAR(36) NOT NULL,
  teacher_id CHAR(36) NULL,
  workload_hours INT UNSIGNED NULL,
  classroom VARCHAR(100) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_class_offerings_class_subject UNIQUE (class_id, subject_id),
  CONSTRAINT fk_class_offerings_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_class_offerings_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  CONSTRAINT fk_class_offerings_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. ENROLLMENTS (Matrículas em Turmas)
CREATE TABLE IF NOT EXISTS enrollments (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  student_id CHAR(36) NOT NULL,
  class_id CHAR(36) NOT NULL,
  enrollment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  status VARCHAR(50) NOT NULL DEFAULT 'cursando',
  final_grade DECIMAL(5,2) NULL,
  attendance_percentage DECIMAL(5,2) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_enrollments_student_class UNIQUE (student_id, class_id),
  CONSTRAINT fk_enrollments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT chk_enrollments_status CHECK (status IN ('cursando','aprovado','reprovado','trancado','cancelado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Aliada: CLASS_ENROLLMENTS (Mapeamento Direto Aluno <-> Turma)
CREATE TABLE IF NOT EXISTS class_enrollments (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  class_id CHAR(36) NOT NULL,
  student_id CHAR(36) NOT NULL,
  enrolled_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  CONSTRAINT uk_class_enrollments_class_student UNIQUE (class_id, student_id),
  CONSTRAINT fk_class_enrollments_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_class_enrollments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ÍNDICES ACADÊMICOS
CREATE INDEX idx_courses_tenant ON courses(tenant_id);
CREATE INDEX idx_classes_tenant ON classes(tenant_id);
CREATE INDEX idx_classes_course ON classes(course_id);
CREATE INDEX idx_subjects_tenant ON subjects(tenant_id);
CREATE INDEX idx_teachers_user ON teachers(user_id);
CREATE INDEX idx_students_user ON students(user_id);
CREATE INDEX idx_students_status ON students(enrollment_status);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_class ON enrollments(class_id);
CREATE INDEX idx_class_offerings_class ON class_offerings(class_id);
CREATE INDEX idx_class_offerings_teacher ON class_offerings(teacher_id);
