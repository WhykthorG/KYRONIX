-- ============================================================
-- EduGest — Sample Fictitious Data
-- Run this after schema.sql to populate the database with sample data
-- ============================================================

-- Disable RLS temporarily for inserts
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE students DISABLE ROW LEVEL SECURITY;
ALTER TABLE teachers DISABLE ROW LEVEL SECURITY;
ALTER TABLE subjects DISABLE ROW LEVEL SECURITY;
ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance DISABLE ROW LEVEL SECURITY;
ALTER TABLE grades DISABLE ROW LEVEL SECURITY;
ALTER TABLE assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE events DISABLE ROW LEVEL SECURITY;
ALTER TABLE schedules DISABLE ROW LEVEL SECURITY;
ALTER TABLE class_diary DISABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE library_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE library_loans DISABLE ROW LEVEL SECURITY;
ALTER TABLE goals DISABLE ROW LEVEL SECURITY;
ALTER TABLE goal_tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE occurrences DISABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_calendar_events DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 1. SUBJECTS
-- ============================================================
INSERT INTO subjects (id, code, name, description, area, grade_level, weekly_hours, total_hours, syllabus, objectives, competencies, bibliography, is_mandatory, is_active) VALUES
('550e8400-e29b-41d4-a716-446655440021', 'MAT001', 'Matemática', 'Matemática básica e avançada', 'Exatas', 'Ensino Médio', 4, 160, 'Álgebra, Geometria, Trigonometria', 'Resolver equações, Calcular áreas', 'Raciocínio lógico', 'Livro de Matemática Básica', true, true),
('550e8400-e29b-41d4-a716-446655440022', 'POR001', 'Português', 'Língua Portuguesa', 'Humanas', 'Ensino Médio', 3, 120, 'Gramática, Literatura', 'Escrever textos, Analisar literatura', 'Comunicação', 'Gramática da Língua Portuguesa', true, true),
('550e8400-e29b-41d4-a716-446655440023', 'HIS001', 'História', 'História Geral', 'Humanas', 'Ensino Médio', 2, 80, 'História Antiga, Moderna, Contemporânea', 'Compreender processos históricos', 'Pensamento crítico', 'História Geral', true, true),
('550e8400-e29b-41d4-a716-446655440024', 'GEO001', 'Geografia', 'Geografia Física e Humana', 'Humanas', 'Ensino Médio', 2, 80, 'Climatologia, População', 'Analisar mapas, Entender globalização', 'Análise espacial', 'Geografia Humana', true, true),
('550e8400-e29b-41d4-a716-446655440025', 'FIS001', 'Física', 'Física Geral', 'Exatas', 'Ensino Médio', 3, 120, 'Mecânica, Termodinâmica', 'Aplicar leis físicas', 'Pensamento científico', 'Física Básica', true, true),
('550e8400-e29b-41d4-a716-446655440026', 'QUI001', 'Química', 'Química Geral', 'Exatas', 'Ensino Médio', 3, 120, 'Química Orgânica, Inorgânica', 'Entender reações químicas', 'Método científico', 'Química Geral', true, true),
('550e8400-e29b-41d4-a716-446655440027', 'BIO001', 'Biologia', 'Biologia Geral', 'Biológicas', 'Ensino Médio', 2, 80, 'Ecologia, Genética', 'Compreender vida', 'Pensamento biológico', 'Biologia Básica', true, true),
('550e8400-e29b-41d4-a716-446655440028', 'ING001', 'Inglês', 'Língua Inglesa', 'Linguagens', 'Ensino Médio', 2, 80, 'Grammar, Vocabulary', 'Comunicar em inglês', 'Multilinguismo', 'English Grammar', true, true);

-- ============================================================
-- 2. TEACHERS
-- ============================================================
INSERT INTO teachers (id, employee_id, full_name, cpf, rg, birth_date, gender, photo_url, email, phone, address, education_level, degree_area, institution, certifications, specializations, subject_ids, hire_date, contract_type, workload_hours, salary, status, bank_info, notes) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'PROF001', 'Maria Silva Santos', '12345678901', '1234567', '1980-05-15', 'feminino', null, 'maria.santos@escola.com', '(11) 99999-0001', '{"rua": "Rua das Flores", "numero": "123", "cidade": "São Paulo", "estado": "SP"}', 'Mestrado', 'Matemática', 'USP', '["Certificação em Ensino de Matemática"]', '["Matemática Avançada"]', '{"550e8400-e29b-41d4-a716-446655440021"}', '2015-02-01', 'clt', 40, 4500.00, 'ativo', '{"banco": "001", "agencia": "1234", "conta": "56789"}', 'Professora dedicada'),
('550e8400-e29b-41d4-a716-446655440002', 'PROF002', 'João Pereira Oliveira', '23456789012', '2345678', '1975-08-20', 'masculino', null, 'joao.oliveira@escola.com', '(11) 99999-0002', '{"rua": "Av. Paulista", "numero": "456", "cidade": "São Paulo", "estado": "SP"}', 'Doutorado', 'Português', 'UNESP', '["Certificação em Literatura"]', '["Literatura Brasileira"]', '{"550e8400-e29b-41d4-a716-446655440022"}', '2010-03-15', 'clt', 40, 4800.00, 'ativo', '{"banco": "001", "agencia": "2345", "conta": "67890"}', 'Especialista em literatura'),
('550e8400-e29b-41d4-a716-446655440003', 'PROF003', 'Ana Costa Rodrigues', '34567890123', '3456789', '1982-12-10', 'feminino', null, 'ana.rodrigues@escola.com', '(11) 99999-0003', '{"rua": "Rua do Comércio", "numero": "789", "cidade": "São Paulo", "estado": "SP"}', 'Mestrado', 'História', 'UFSC', '["Certificação em Ensino de História"]', '["História Contemporânea"]', '{"550e8400-e29b-41d4-a716-446655440023"}', '2018-08-01', 'clt', 40, 4200.00, 'ativo', '{"banco": "001", "agencia": "3456", "conta": "78901"}', 'Apaixonada por história'),
('550e8400-e29b-41d4-a716-446655440004', 'PROF004', 'Carlos Eduardo Lima', '45678901234', '4567890', '1978-03-25', 'masculino', null, 'carlos.lima@escola.com', '(11) 99999-0004', '{"rua": "Rua São João", "numero": "321", "cidade": "São Paulo", "estado": "SP"}', 'Mestrado', 'Física', 'UNICAMP', '["Certificação em Física"]', '["Física Moderna"]', '{"550e8400-e29b-41d4-a716-446655440025"}', '2012-05-10', 'clt', 40, 4600.00, 'ativo', '{"banco": "001", "agencia": "4567", "conta": "89012"}', 'Professor de física experimental');

-- ============================================================
-- 3. CLASSES
-- ============================================================
INSERT INTO classes (id, name, year, grade_level, shift, classroom, max_students, current_students, coordinator_id, teacher_ids, subject_ids, status, start_date, end_date, notes) VALUES
('550e8400-e29b-41d4-a716-446655440031', '3º Ano A - Manhã', 2024, '3º Ano Ensino Médio', 'matutino', 'Sala 101', 35, 30, '550e8400-e29b-41d4-a716-446655440001', '{"550e8400-e29b-41d4-a716-446655440001","550e8400-e29b-41d4-a716-446655440002","550e8400-e29b-41d4-a716-446655440003","550e8400-e29b-41d4-a716-446655440004"}', '{"550e8400-e29b-41d4-a716-446655440021","550e8400-e29b-41d4-a716-446655440022","550e8400-e29b-41d4-a716-446655440023","550e8400-e29b-41d4-a716-446655440024","550e8400-e29b-41d4-a716-446655440025","550e8400-e29b-41d4-a716-446655440026","550e8400-e29b-41d4-a716-446655440027","550e8400-e29b-41d4-a716-446655440028"}', 'ativa', '2024-02-05', '2024-12-20', 'Turma do 3º ano manhã'),
('550e8400-e29b-41d4-a716-446655440032', '3º Ano B - Tarde', 2024, '3º Ano Ensino Médio', 'vespertino', 'Sala 102', 35, 28, '550e8400-e29b-41d4-a716-446655440002', '{"550e8400-e29b-41d4-a716-446655440001","550e8400-e29b-41d4-a716-446655440002","550e8400-e29b-41d4-a716-446655440003","550e8400-e29b-41d4-a716-446655440004"}', '{"550e8400-e29b-41d4-a716-446655440021","550e8400-e29b-41d4-a716-446655440022","550e8400-e29b-41d4-a716-446655440023","550e8400-e29b-41d4-a716-446655440024","550e8400-e29b-41d4-a716-446655440025","550e8400-e29b-41d4-a716-446655440026","550e8400-e29b-41d4-a716-446655440027","550e8400-e29b-41d4-a716-446655440028"}', 'ativa', '2024-02-05', '2024-12-20', 'Turma do 3º ano tarde');

-- ============================================================
-- 4. STUDENTS
-- ============================================================
INSERT INTO students (id, registration_number, full_name, birth_date, cpf, gender, nationality, place_of_birth, marital_status, photo_url, email, phone, mobile_phone, address, course, entry_period, entry_method, guardian_name, guardian_cpf, guardian_relationship, guardian_phone, guardian_mobile, attachments, notes, enrollment_status, enrollment_date, current_class_id, current_grade, shift, uses_transport, transport_route, scholarship_percentage, blood_type, allergies, medical_conditions, medications, special_needs, emergency_contact, emergency_phone) VALUES
('550e8400-e29b-41d4-a716-446655440011', 'RA20240001', 'Lucas Gabriel Silva', '2006-03-15', '11122233344', 'masculino', 'Brasileiro', 'São Paulo', 'solteiro', null, 'lucas.silva@aluno.escola.com', '(11) 88888-0001', '(11) 99999-1001', '{"rua": "Rua dos Estudantes", "numero": "100", "cidade": "São Paulo", "estado": "SP"}', 'Ensino Médio', '2024.1', 'vestibular', 'Maria Silva', '55566677788', 'mae', '(11) 77777-0001', '(11) 99999-2001', '[]', 'Bom aluno', 'ativo', '2024-02-05', '550e8400-e29b-41d4-a716-446655440031', '3º Ano', 'matutino', false, null, 0, 'O+', null, null, null, null, 'Maria Silva', '(11) 99999-2001'),
('550e8400-e29b-41d4-a716-446655440012', 'RA20240002', 'Sofia Carolina Santos', '2006-07-22', '22233344455', 'feminino', 'Brasileira', 'São Paulo', 'solteiro', null, 'sofia.santos@aluno.escola.com', '(11) 88888-0002', '(11) 99999-1002', '{"rua": "Av. dos estudantes", "numero": "200", "cidade": "São Paulo", "estado": "SP"}', 'Ensino Médio', '2024.1', 'enem', 'José Santos', '66677788899', 'pai', '(11) 77777-0002', '(11) 99999-2002', '[]', 'Interessada em artes', 'ativo', '2024-02-05', '550e8400-e29b-41d4-a716-446655440031', '3º Ano', 'matutino', true, 'Linha 1', 10, 'A-', null, null, null, null, 'José Santos', '(11) 99999-2002'),
('550e8400-e29b-41d4-a716-446655440013', 'RA20240003', 'Pedro Henrique Oliveira', '2006-11-08', '33344455566', 'masculino', 'Brasileira', 'São Paulo', 'solteiro', null, 'pedro.oliveira@aluno.escola.com', '(11) 88888-0003', '(11) 99999-1003', '{"rua": "Rua da Educação", "numero": "300", "cidade": "São Paulo", "estado": "SP"}', 'Ensino Médio', '2024.1', 'transferencia', 'Ana Oliveira', '77788899900', 'mae', '(11) 77777-0003', '(11) 99999-2003', '[]', 'Atleta da escola', 'ativo', '2024-02-05', '550e8400-e29b-41d4-a716-446655440031', '3º Ano', 'matutino', false, null, 0, 'O+', null, null, null, null, 'Ana Oliveira', '(11) 99999-2003'),
('550e8400-e29b-41d4-a716-446655440014', 'RA20240004', 'Isabella Fernandes Costa', '2006-01-30', '44455566677', 'feminino', 'Brasileira', 'São Paulo', 'solteiro', null, 'isabella.costa@aluno.escola.com', '(11) 88888-0004', '(11) 99999-1004', '{"rua": "Rua do Saber", "numero": "400", "cidade": "São Paulo", "estado": "SP"}', 'Ensino Médio', '2024.1', 'vestibular', 'Roberto Costa', '88899900011', 'pai', '(11) 77777-0004', '(11) 99999-2004', '[]', 'Excelente em matemática', 'ativo', '2024-02-05', '550e8400-e29b-41d4-a716-446655440031', '3º Ano', 'matutino', false, null, 15, 'AB+', null, null, null, null, 'Roberto Costa', '(11) 99999-2004'),
('550e8400-e29b-41d4-a716-446655440015', 'RA20240005', 'Gabriel Rodrigues Lima', '2006-09-12', '55566677788', 'masculino', 'Brasileira', 'São Paulo', 'solteiro', null, 'gabriel.lima@aluno.escola.com', '(11) 88888-0005', '(11) 99999-1005', '{"rua": "Av. do Conhecimento", "numero": "500", "cidade": "São Paulo", "estado": "SP"}', 'Ensino Médio', '2024.1', 'enem', 'Carla Lima', '99900011122', 'mae', '(11) 77777-0005', '(11) 99999-2005', '[]', 'Interessado em programação', 'ativo', '2024-02-05', '550e8400-e29b-41d4-a716-446655440032', '3º Ano', 'vespertino', true, 'Linha 2', 0, 'B+', null, null, null, null, 'Carla Lima', '(11) 99999-2005'),
('550e8400-e29b-41d4-a716-446655440016', 'RA20240006', 'Manuela Pereira Alves', '2006-05-18', '66677788899', 'feminino', 'Brasileira', 'São Paulo', 'solteiro', null, null, '(11) 88888-0006', '(11) 99999-1006', '{"rua": "Rua da Inovação", "numero": "600", "cidade": "São Paulo", "estado": "SP"}', 'Ensino Médio', '2024.1', 'transferencia', 'Fernando Alves', '00011122233', 'pai', '(11) 77777-0006', '(11) 99999-2006', '[]', 'Participa do coral', 'ativo', '2024-02-05', '550e8400-e29b-41d4-a716-446655440032', '3º Ano', 'vespertino', false, null, 5, 'O-', null, null, null, null, 'Fernando Alves', '(11) 99999-2006');

-- ============================================================
-- 5. USER PROFILES
-- ============================================================
INSERT INTO user_profiles (id, user_email, full_name, profile_type, status, phone, birth_date, document_id, address, avatar_url, registration_number, department, notes, approved_by, approved_at) VALUES
('550e8400-e29b-41d4-a716-446655440101', 'maria.santos@escola.com', 'Maria Silva Santos', 'professor', 'ativo', '(11) 99999-0001', '1980-05-15', '12345678901', '{"rua": "Rua das Flores", "numero": "123", "cidade": "São Paulo", "estado": "SP"}', null, null, 'Matemática', null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440102', 'joao.oliveira@escola.com', 'João Pereira Oliveira', 'professor', 'ativo', '(11) 99999-0002', '1975-08-20', '23456789012', '{"rua": "Av. Paulista", "numero": "456", "cidade": "São Paulo", "estado": "SP"}', null, null, 'Português', null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440103', 'ana.rodrigues@escola.com', 'Ana Costa Rodrigues', 'professor', 'ativo', '(11) 99999-0003', '1982-12-10', '34567890123', '{"rua": "Rua do Comércio", "numero": "789", "cidade": "São Paulo", "estado": "SP"}', null, null, 'História', null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440104', 'carlos.lima@escola.com', 'Carlos Eduardo Lima', 'professor', 'ativo', '(11) 99999-0004', '1978-03-25', '45678901234', '{"rua": "Rua São João", "numero": "321", "cidade": "São Paulo", "estado": "SP"}', null, null, 'Física', null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440111', 'lucas.silva@aluno.escola.com', 'Lucas Gabriel Silva', 'aluno', 'ativo', '(11) 99999-1001', '2006-03-15', '11122233344', '{"rua": "Rua dos Estudantes", "numero": "100", "cidade": "São Paulo", "estado": "SP"}', null, 'RA20240001', null, null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440112', 'sofia.santos@aluno.escola.com', 'Sofia Carolina Santos', 'aluno', 'ativo', '(11) 99999-1002', '2006-07-22', '22233344455', '{"rua": "Av. dos estudantes", "numero": "200", "cidade": "São Paulo", "estado": "SP"}', null, 'RA20240002', null, null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440113', 'pedro.oliveira@aluno.escola.com', 'Pedro Henrique Oliveira', 'aluno', 'ativo', '(11) 99999-1003', '2006-11-08', '33344455566', '{"rua": "Rua da Educação", "numero": "300", "cidade": "São Paulo", "estado": "SP"}', null, 'RA20240003', null, null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440114', 'isabella.costa@aluno.escola.com', 'Isabella Fernandes Costa', 'aluno', 'ativo', '(11) 99999-1004', '2006-01-30', '44455566677', '{"rua": "Rua do Saber", "numero": "400", "cidade": "São Paulo", "estado": "SP"}', null, 'RA20240004', null, null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440115', 'gabriel.lima@aluno.escola.com', 'Gabriel Rodrigues Lima', 'aluno', 'ativo', '(11) 99999-1005', '2006-09-12', '55566677788', '{"rua": "Av. do Conhecimento", "numero": "500", "cidade": "São Paulo", "estado": "SP"}', null, 'RA20240005', null, null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440116', 'manuela.alves@aluno.escola.com', 'Manuela Pereira Alves', 'aluno', 'ativo', '(11) 99999-1006', '2006-05-18', '66677788899', '{"rua": "Rua da Inovação", "numero": "600", "cidade": "São Paulo", "estado": "SP"}', null, 'RA20240006', null, null, 'admin@escola.com', '2024-01-01 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440100', 'admin@escola.com', 'Administrador Sistema', 'administrador', 'ativo', '(11) 99999-9999', '1980-01-01', '00000000000', '{"rua": "Rua Admin", "numero": "1", "cidade": "São Paulo", "estado": "SP"}', null, null, 'Administração', null, null, '2024-01-01 00:00:00+00');

-- ============================================================
-- 6. GRADES
-- ============================================================
INSERT INTO grades (id, student_id, subject_id, class_id, teacher_id, evaluation_type, evaluation_name, bimester, year, max_score, score, weight, evaluation_date, feedback, status) VALUES
('550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440001', 'prova', 'Prova 1º Bimestre', 1, 2024, 10, 8.5, 1, '2024-04-15', 'Bom desempenho', 'publicado'),
('550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440002', 'prova', 'Prova 1º Bimestre', 1, 2024, 10, 9.0, 1, '2024-04-16', 'Excelente redação', 'publicado'),
('550e8400-e29b-41d4-a716-446655440203', '550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440001', 'prova', 'Prova 1º Bimestre', 1, 2024, 10, 7.5, 1, '2024-04-15', 'Precisa melhorar cálculo', 'publicado'),
('550e8400-e29b-41d4-a716-446655440204', '550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440002', 'prova', 'Prova 1º Bimestre', 1, 2024, 10, 8.0, 1, '2024-04-16', 'Boa análise textual', 'publicado'),
('550e8400-e29b-41d4-a716-446655440205', '550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440001', 'prova', 'Prova 1º Bimestre', 1, 2024, 10, 6.5, 1, '2024-04-15', 'Dificuldade em geometria', 'publicado'),
('550e8400-e29b-41d4-a716-446655440206', '550e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440001', 'prova', 'Prova 1º Bimestre', 1, 2024, 10, 9.5, 1, '2024-04-15', 'Excelente em matemática', 'publicado');

-- ============================================================
-- 7. ATTENDANCE
-- ============================================================
INSERT INTO attendance (id, student_id, class_id, subject_id, teacher_id, date, status, lesson_number, justification, justification_document_url, notes) VALUES
('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', '2024-04-15', 'presente', 1, null, null, null),
('550e8400-e29b-41d4-a716-446655440302', '550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440002', '2024-04-16', 'presente', 1, null, null, null),
('550e8400-e29b-41d4-a716-446655440303', '550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', '2024-04-15', 'ausente', 1, 'Consulta médica', null, 'Justificado'),
('550e8400-e29b-41d4-a716-446655440304', '550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440002', '2024-04-16', 'presente', 1, null, null, null),
('550e8400-e29b-41d4-a716-446655440305', '550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', '2024-04-15', 'presente', 1, null, null, null),
('550e8400-e29b-41d4-a716-446655440306', '550e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', '2024-04-15', 'presente', 1, null, null, null);

-- ============================================================
-- 8. ASSIGNMENTS
-- ============================================================
INSERT INTO assignments (id, title, description, instructions, class_id, subject_id, teacher_id, type, bimester, max_score, weight, due_date, allow_late_submission, late_penalty_percent, attachment_urls, allowed_formats, is_group_work, max_group_size, plagiarism_check, status, published_at) VALUES
('550e8400-e29b-41d4-a716-446655440401', 'Trabalho de Matemática - Equações', 'Resolver problemas de equações do 1º grau', 'Resolver os exercícios 1 a 10 da página 45', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', 'trabalho', 1, 10, 1, '2024-04-30 23:59:59+00', false, 0, '[]', '{"pdf","docx"}', false, null, true, 'publicado', '2024-04-10 00:00:00+00'),
('550e8400-e29b-41d4-a716-446655440402', 'Redação - Tema Livre', 'Escrever uma redação sobre um tema de interesse pessoal', 'Mínimo 30 linhas, máximo 50 linhas', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440002', 'redacao', 1, 10, 1, '2024-05-05 23:59:59+00', true, 10, '[]', '{"pdf","docx"}', false, null, true, 'publicado', '2024-04-12 00:00:00+00');

-- ============================================================
-- 9. SUBMISSIONS
-- ============================================================
INSERT INTO submissions (id, assignment_id, student_id, group_members, content, file_urls, submitted_at, is_late, status, score, feedback, feedback_file_url, graded_at, graded_by, plagiarism_score, revision_count) VALUES
('550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440011', '{}', 'Resolução dos exercícios', '["https://example.com/trabalho_lucas.pdf"]', '2024-04-28 14:30:00+00', false, 'corrigido', 8.5, 'Bom trabalho, mas revise o exercício 7', null, '2024-05-02 10:00:00+00', '550e8400-e29b-41d4-a716-446655440001', 0, 0),
('550e8400-e29b-41d4-a716-446655440502', '550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440011', '{}', 'Redação sobre tecnologia', '["https://example.com/redacao_lucas.pdf"]', '2024-05-03 16:00:00+00', false, 'corrigido', 9.0, 'Excelente argumentação', null, '2024-05-06 09:00:00+00', '550e8400-e29b-41d4-a716-446655440002', 0, 0),
('550e8400-e29b-41d4-a716-446655440503', '550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440012', '{}', 'Exercícios resolvidos', '["https://example.com/trabalho_sofia.pdf"]', '2024-04-29 12:00:00+00', false, 'enviado', null, null, null, null, null, null, 0);

-- ============================================================
-- 10. EVENTS
-- ============================================================
INSERT INTO events (id, title, description, type, start_date, end_date, all_day, location, is_online, meeting_url, target_audience, class_ids, color, is_mandatory, reminder_days_before, status) VALUES
('550e8400-e29b-41d4-a716-446655440601', 'Reunião de Pais', 'Reunião com os pais dos alunos', 'reuniao', '2024-05-10', null, true, 'Auditório', false, null, 'pais', '{"550e8400-e29b-41d4-a716-446655440031","550e8400-e29b-41d4-a716-446655440032"}', '#3b82f6', true, 7, 'confirmado'),
('550e8400-e29b-41d4-a716-446655440602', 'Festa Junina', 'Celebração da festa junina', 'evento', '2024-06-24', '2024-06-24', true, 'Pátio', false, null, 'todos', '{}', '#f59e0b', false, 3, 'planejado'),
('550e8400-e29b-41d4-a716-446655440603', 'Prova Final', 'Aplicação da prova final', 'avaliacao', '2024-12-15', null, true, 'Sala 101', false, null, 'alunos', '{"550e8400-e29b-41d4-a716-446655440031"}', '#ef4444', true, 1, 'confirmado');

-- ============================================================
-- 11. SCHEDULES
-- ============================================================
INSERT INTO schedules (id, class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room, is_active, year, semester) VALUES
('550e8400-e29b-41d4-a716-446655440701', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', 1, '07:00', '08:40', 'Sala 101', true, 2024, 1),
('550e8400-e29b-41d4-a716-446655440702', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440002', 1, '08:50', '10:30', 'Sala 101', true, 2024, 1),
('550e8400-e29b-41d4-a716-446655440703', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440003', 2, '07:00', '08:40', 'Sala 101', true, 2024, 1),
('550e8400-e29b-41d4-a716-446655440704', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440004', 2, '08:50', '10:30', 'Laboratório', true, 2024, 1);

-- ============================================================
-- 12. LIBRARY ITEMS
-- ============================================================
INSERT INTO library_items (id, title, type, author, isbn, publisher, publication_year, edition, category, subject_area, description, cover_url, file_url, total_copies, available_copies, location, tags, is_digital, is_available) VALUES
('550e8400-e29b-41d4-a716-446655440801', 'Cálculo I', 'livro', 'James Stewart', '978-85-216-1234-5', 'Cengage', 2015, '7ª', 'Matemática', 'Cálculo', 'Livro de cálculo diferencial e integral', null, null, 5, 4, 'Estante A1', '{"calculo","matematica"}', false, true),
('550e8400-e29b-41d4-a716-446655440802', 'Gramática da Língua Portuguesa', 'livro', 'Evanildo Bechara', '978-85-216-5678-9', 'Nova Fronteira', 2018, '1ª', 'Português', 'Gramática', 'Referência completa de gramática', null, null, 3, 3, 'Estante B2', '{"gramatica","portugues"}', false, true),
('550e8400-e29b-41d4-a716-446655440803', 'História do Brasil', 'livro', 'Boris Fausto', '978-85-216-9012-3', 'USP', 2016, '2ª', 'História', 'História Brasileira', 'História completa do Brasil', null, null, 4, 4, 'Estante C3', '{"historia","brasil"}', false, true);

-- ============================================================
-- 13. GOALS
-- ============================================================
INSERT INTO goals (id, student_id, title, description, category, subject_id, target_metric, current_value, target_value, unit, start_date, target_date, time_frame, priority, status, progress_percentage, shared_with, milestones, reflections, obstacles, strategies) VALUES
('550e8400-e29b-41d4-a716-446655440901', '550e8400-e29b-41d4-a716-446655440011', 'Melhorar em Matemática', 'Atingir nota 9.0 em matemática', 'academico', '550e8400-e29b-41d4-a716-446655440021', 'nota', 8.5, 9.0, 'pontos', '2024-04-01', '2024-06-30', 'bimestral', 'alta', 'ativo', 50, '{}', '[{"title": "Estudar álgebra", "completed": true}, {"title": "Praticar geometria", "completed": false}]', 'Estou progredindo bem', 'Dificuldade em geometria', 'Mais exercícios práticos'),
('550e8400-e29b-41d4-a716-446655440902', '550e8400-e29b-41d4-a716-446655440012', 'Ler mais livros', 'Ler 12 livros no ano', 'pessoal', null, 'livros', 3, 12, 'livros', '2024-01-01', '2024-12-31', 'anual', 'media', 'ativo', 25, '{}', '[{"title": "Ler 3 livros", "completed": true}]', 'Gostando de ler ficção', 'Pouco tempo', 'Ler 30 minutos por dia');

-- ============================================================
-- 14. MESSAGES
-- ============================================================
INSERT INTO messages (id, sender_id, sender_name, sender_type, recipient_type, recipient_ids, class_id, subject, content, priority, category, attachment_urls, channels, scheduled_at, sent_at, status, read_count, read_by) VALUES
('550e8400-e29b-41d4-a716-446655441001', '550e8400-e29b-41d4-a716-446655440001', 'Maria Silva Santos', 'professor', 'turma', '{}', '550e8400-e29b-41d4-a716-446655440031', 'Lembrete: Prova Amanhã', 'Lembrem-se da prova de matemática amanhã. Estudem os capítulos 5 e 6.', 'normal', 'academico', '[]', '{"email","app"}', null, '2024-04-14 08:00:00+00', 'enviado', 25, '{}'),
('550e8400-e29b-41d4-a716-446655441002', '550e8400-e29b-41d4-a716-446655440100', 'Administrador Sistema', 'administrador', 'todos', '{}', null, 'Manutenção do Sistema', 'O sistema ficará indisponível para manutenção das 22h às 24h hoje.', 'alta', 'sistema', '[]', '{"email","app","sms"}', null, '2024-04-15 10:00:00+00', 'enviado', 150, '{}');

-- Re-enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_diary ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE goal_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE occurrences ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_calendar_events ENABLE ROW LEVEL SECURITY;