-- ============================================================
-- V009__seed_data.sql
-- Initial Seed Data: Tenant, Administrators, Teachers, Students & Settings
-- Target: MySQL 8.0+
-- ============================================================

-- 1. TENANT & APP SETTINGS INITIAL SEED
INSERT INTO app_settings (id, school_name, school_email, school_phone, academic_year_active, maintenance_mode)
VALUES (
  'system',
  'Whykthor GSV / KYRONIX S.E.N.O - Escola Exemplo',
  'contato@kyronix.edu.br',
  '(11) 3344-5566',
  '2026',
  FALSE
) ON DUPLICATE KEY UPDATE school_name = VALUES(school_name);

-- 2. USER PROFILES SEED (Administradores)
INSERT INTO user_profiles (id, tenant_id, user_email, full_name, profile_type, status, phone, is_first_login)
VALUES
(
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'admin.christian@kyronix.edu.br',
  'Christian Guilherme',
  'administrador',
  'ativo',
  '(11) 98888-0001',
  FALSE
),
(
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  'admin.rogerinho@kyronix.edu.br',
  'Rogerinho Carneirinho Lealzinho',
  'administrador',
  'ativo',
  '(11) 98888-0002',
  FALSE
)
ON DUPLICATE KEY UPDATE status = VALUES(status);

-- 3. PROFESSOR SEED (André Miranda - Química)
INSERT INTO user_profiles (id, tenant_id, user_email, full_name, profile_type, status, phone)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'andre.miranda@prof.kyronix.edu.br',
  'André Miranda',
  'professor',
  'ativo',
  '(11) 97777-1234'
) ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO teachers (id, user_id, specialty, academic_degree, hiring_date, status)
VALUES (
  '11111111-1111-1111-1111-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Química Orgânica e Geral',
  'Mestrado em Química',
  '2024-02-01',
  'ativo'
) ON DUPLICATE KEY UPDATE specialty = VALUES(specialty);

-- 4. ALUNO SEED (Mariana Alves Ferreira)
INSERT INTO user_profiles (id, tenant_id, user_email, full_name, profile_type, status, phone, registration_number)
VALUES (
  '550e8400-e29b-41d4-a716-446655449901',
  '00000000-0000-0000-0000-000000000001',
  'mariana.ferreira@aluno.kyronix.edu.br',
  'Mariana Alves Ferreira',
  'aluno',
  'ativo',
  '(11) 98765-4321',
  'RA20260001'
) ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO students (id, user_id, registration_number, enrollment_status, entry_year, guardian_name, guardian_phone, guardian_email)
VALUES (
  '550e8400-e29b-41d4-a716-446655449902',
  '550e8400-e29b-41d4-a716-446655449901',
  'RA20260001',
  'ativo',
  2026,
  'Carlos Ferreira',
  '(11) 2345-6789',
  'carlos.ferreira@responsavel.com'
) ON DUPLICATE KEY UPDATE enrollment_status = VALUES(enrollment_status);

INSERT INTO user_addresses (user_id, street, number, complement, neighborhood, city, state, postal_code)
VALUES (
  '550e8400-e29b-41d4-a716-446655449901',
  'Rua das Orquídeas',
  '245',
  'Apto 12',
  'Jardim Primavera',
  'São Paulo',
  'SP',
  '01234-567'
);

-- 5. CURSO E DISCIPLINA SEED
INSERT INTO courses (id, tenant_id, code, name, degree_level, workload_hours, status)
VALUES (
  '22222222-2222-2222-2222-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'EM-BIO-QUI',
  'Ensino Médio com Técnica em Química',
  'ensino_medio',
  1200,
  'ativo'
) ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO subjects (id, tenant_id, code, name, workload_hours, description)
VALUES (
  '33333333-3333-3333-3333-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'QUI-101',
  'Química Geral I',
  80,
  'Estudo das reações químicas, ligações e estequiometria'
) ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO classes (id, tenant_id, course_id, code, name, academic_year, shift, max_students, status)
VALUES (
  '44444444-4444-4444-4444-111111111111',
  '00000000-0000-0000-0000-000000000001',
  '22222222-2222-2222-2222-111111111111',
  'TURMA-3A-2026',
  '3º Ano A - Matutino',
  '2026',
  'matutino',
  40,
  'ativa'
) ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO class_offerings (id, class_id, subject_id, teacher_id, workload_hours, classroom)
VALUES (
  '55555555-5555-5555-5555-111111111111',
  '44444444-4444-4444-4444-111111111111',
  '33333333-3333-3333-3333-111111111111',
  '11111111-1111-1111-1111-222222222222',
  80,
  'Laboratório de Química 02'
) ON DUPLICATE KEY UPDATE classroom = VALUES(classroom);

INSERT INTO enrollments (student_id, class_id, enrollment_date, status)
VALUES (
  '550e8400-e29b-41d4-a716-446655449902',
  '44444444-4444-4444-4444-111111111111',
  '2026-02-03',
  'cursando'
) ON DUPLICATE KEY UPDATE status = VALUES(status);
