-- ============================================================
-- V008__views_and_triggers.sql
-- Views RLS (SQL SECURITY DEFINER), Validation Triggers & Automatic Audit Triggers
-- Target: MySQL 8.0+
-- ============================================================

-- 1. VIEWS RLS (Row Level Security via Views)

-- View RLS: User Profiles
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_user_profiles AS
SELECT 
  id, tenant_id, user_email, full_name, profile_type, status, phone,
  birth_date, document_id, avatar_url, registration_number, department,
  notes, approved_by, approved_at, is_first_login, created_at, updated_at
FROM user_profiles
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
  AND status != 'inativo'
WITH CHECK OPTION;

-- View RLS: Courses
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_courses AS
SELECT 
  id, tenant_id, code, name, description, degree_level, workload_hours, status, created_at, updated_at
FROM courses
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
  AND status != 'inativo'
WITH CHECK OPTION;

-- View RLS: Classes
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_classes AS
SELECT 
  id, tenant_id, course_id, series_id, code, name, academic_year, shift, max_students, status, created_at, updated_at
FROM classes
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
  AND status != 'inativa'
WITH CHECK OPTION;

-- View RLS: Subjects
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_subjects AS
SELECT 
  id, tenant_id, code, name, workload_hours, description, created_at, updated_at
FROM subjects
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
WITH CHECK OPTION;

-- View RLS: Students
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_students AS
SELECT s.*
FROM students s
JOIN user_profiles u ON s.user_id = u.id
WHERE u.tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
  AND s.enrollment_status != 'inativo'
WITH CHECK OPTION;

-- View RLS: Assessments
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_assessments AS
SELECT 
  id, tenant_id, class_offering_id, title, description, assessment_type, weight, max_score, due_date, is_second_chance, created_at, updated_at
FROM assessments
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
WITH CHECK OPTION;

-- View RLS: Chat Conversations
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_chat_conversations AS
SELECT 
  id, tenant_id, title, type, created_by, created_at, updated_at
FROM chat_conversations
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
WITH CHECK OPTION;

-- View RLS: TCC Projects
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_tcc_projects AS
SELECT 
  id, tenant_id, title, abstract_text, advisor_id, phase, status, created_at, updated_at
FROM tcc_projects
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
WITH CHECK OPTION;

-- View RLS: Library Items
CREATE OR REPLACE SQL SECURITY DEFINER VIEW v_library_items AS
SELECT 
  id, tenant_id, title, author, isbn, publication_year, category, game_type, total_copies, available_copies, created_at, updated_at
FROM library_items
WHERE tenant_id = (SELECT tenant_id FROM app_context WHERE id = 1 LIMIT 1)
WITH CHECK OPTION;

-- 2. TRIGGERS DE VALIDAÇÃO (CHECK + DUPLA PROTEÇÃO)

DELIMITER //

-- Validação de Perfil de Usuário
CREATE TRIGGER trg_check_user_profile BEFORE INSERT ON user_profiles
FOR EACH ROW
BEGIN
  IF NEW.profile_type NOT IN ('aluno','professor','coordenador','secretario','administrador','responsavel') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Erro de Validação: profile_type inválido em user_profiles';
  END IF;
  IF NEW.status NOT IN ('ativo','inativo','pendente','suspenso') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Erro de Validação: status inválido em user_profiles';
  END IF;
END //

CREATE TRIGGER trg_check_user_profile_update BEFORE UPDATE ON user_profiles
FOR EACH ROW
BEGIN
  IF NEW.profile_type NOT IN ('aluno','professor','coordenador','secretario','administrador','responsavel') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Erro de Validação: profile_type inválido em user_profiles';
  END IF;
  IF NEW.status NOT IN ('ativo','inativo','pendente','suspenso') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Erro de Validação: status inválido em user_profiles';
  END IF;
END //

-- Validação de Notas
CREATE TRIGGER trg_check_grade_score BEFORE INSERT ON grades
FOR EACH ROW
BEGIN
  IF NEW.score IS NOT NULL AND (NEW.score < 0.00 OR NEW.score > 100.00) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Erro de Validação: nota deve estar entre 0.00 e 100.00';
  END IF;
END //

CREATE TRIGGER trg_check_grade_score_update BEFORE UPDATE ON grades
FOR EACH ROW
BEGIN
  IF NEW.score IS NOT NULL AND (NEW.score < 0.00 OR NEW.score > 100.00) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Erro de Validação: nota deve estar entre 0.00 e 100.00';
  END IF;
END //

-- 3. TRIGGERS DE AUDITORIA AUTOMÁTICA

CREATE TRIGGER trg_audit_user_profiles_insert AFTER INSERT ON user_profiles
FOR EACH ROW
BEGIN
  DECLARE v_audit_id CHAR(36);
  DECLARE v_user CHAR(36);
  SELECT user_id INTO v_user FROM app_context WHERE id = 1 LIMIT 1;
  SET v_audit_id = UUID();

  INSERT INTO audit_logs (id, tenant_id, user_id, action, target_table, record_id, new_record)
  VALUES (
    v_audit_id,
    NEW.tenant_id,
    v_user,
    'INSERT',
    'user_profiles',
    NEW.id,
    JSON_OBJECT('id', NEW.id, 'email', NEW.user_email, 'full_name', NEW.full_name, 'profile_type', NEW.profile_type)
  );
END //

CREATE TRIGGER trg_audit_user_profiles_update AFTER UPDATE ON user_profiles
FOR EACH ROW
BEGIN
  DECLARE v_audit_id CHAR(36);
  DECLARE v_user CHAR(36);
  SELECT user_id INTO v_user FROM app_context WHERE id = 1 LIMIT 1;
  SET v_audit_id = UUID();

  INSERT INTO audit_logs (id, tenant_id, user_id, action, target_table, record_id, previous_record, new_record)
  VALUES (
    v_audit_id,
    NEW.tenant_id,
    v_user,
    'UPDATE',
    'user_profiles',
    NEW.id,
    JSON_OBJECT('full_name', OLD.full_name, 'status', OLD.status, 'profile_type', OLD.profile_type),
    JSON_OBJECT('full_name', NEW.full_name, 'status', NEW.status, 'profile_type', NEW.profile_type)
  );

  IF OLD.full_name <=> NEW.full_name THEN
    INSERT INTO audit_changed_fields (audit_id, field_name) VALUES (v_audit_id, 'full_name');
  END IF;
  IF OLD.status <=> NEW.status THEN
    INSERT INTO audit_changed_fields (audit_id, field_name) VALUES (v_audit_id, 'status');
  END IF;
END //

DELIMITER ;
