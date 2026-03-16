-- ============================================================
-- EduGest — Supabase Database Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- ── Extensions ───────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fuzzy search

-- ── Helpers ──────────────────────────────────────────────────
-- Automatically sets updated_at on every UPDATE
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. USER PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email        TEXT NOT NULL UNIQUE,
  full_name         TEXT,
  profile_type      TEXT NOT NULL DEFAULT 'aluno'
                    CHECK (profile_type IN ('aluno','professor','coordenador','secretario','administrador')),
  status            TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo','inativo','pendente')),
  phone             TEXT,
  birth_date        DATE,
  document_id       TEXT,
  address           JSONB,
  avatar_url        TEXT,
  registration_number TEXT,
  department        TEXT,
  notes             TEXT,
  approved_by       TEXT,
  approved_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 2. STUDENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_number   TEXT UNIQUE,
  full_name             TEXT NOT NULL,
  birth_date            DATE NOT NULL,
  cpf                   TEXT NOT NULL UNIQUE,
  gender                TEXT CHECK (gender IN ('masculino','feminino','outro')),
  nationality           TEXT,
  place_of_birth        TEXT,
  marital_status        TEXT CHECK (marital_status IN ('solteiro','casado','viuvo','divorciado','outro')),
  photo_url             TEXT,
  email                 TEXT,
  phone                 TEXT,
  mobile_phone          TEXT,
  address               JSONB,
  course                TEXT,
  entry_period          TEXT,
  entry_method          TEXT CHECK (entry_method IN ('vestibular','enem','transferencia','portador_diploma','outro')),
  guardian_name         TEXT,
  guardian_cpf          TEXT,
  guardian_relationship TEXT CHECK (guardian_relationship IN ('pai','mae','avo','tio','responsavel_legal','outro')),
  guardian_phone        TEXT,
  guardian_mobile       TEXT,
  attachments           JSONB DEFAULT '[]',
  notes                 TEXT,
  enrollment_status     TEXT NOT NULL DEFAULT 'pendente'
                        CHECK (enrollment_status IN ('ativo','inativo','transferido','formado','evadido','pendente')),
  enrollment_date       DATE,
  current_class_id      UUID,
  current_grade         TEXT,
  shift                 TEXT CHECK (shift IN ('matutino','vespertino','noturno','integral')),
  uses_transport        BOOLEAN DEFAULT FALSE,
  transport_route       TEXT,
  scholarship_percentage NUMERIC(5,2) DEFAULT 0,
  blood_type            TEXT,
  allergies             TEXT,
  medical_conditions    TEXT,
  medications           TEXT,
  special_needs         TEXT,
  emergency_contact     TEXT,
  emergency_phone       TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_cpf   ON students(cpf);
CREATE INDEX idx_students_name  ON students USING GIN (full_name gin_trgm_ops);
CREATE INDEX idx_students_class ON students(current_class_id);

CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-generate registration_number before insert
CREATE OR REPLACE FUNCTION generate_registration_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.registration_number IS NULL THEN
    NEW.registration_number := 'RA' || TO_CHAR(NOW(), 'YYYY') ||
      LPAD(NEXTVAL('students_ra_seq')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE IF NOT EXISTS students_ra_seq START 1;

CREATE TRIGGER trg_students_ra
  BEFORE INSERT ON students
  FOR EACH ROW EXECUTE FUNCTION generate_registration_number();

-- ============================================================
-- 3. TEACHERS
-- ============================================================
CREATE TABLE IF NOT EXISTS teachers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     TEXT UNIQUE,
  full_name       TEXT NOT NULL,
  cpf             TEXT NOT NULL UNIQUE,
  rg              TEXT,
  birth_date      DATE,
  gender          TEXT CHECK (gender IN ('masculino','feminino','outro')),
  photo_url       TEXT,
  email           TEXT,
  phone           TEXT,
  address         JSONB,
  education_level TEXT,
  degree_area     TEXT,
  institution     TEXT,
  certifications  JSONB DEFAULT '[]',
  specializations JSONB DEFAULT '[]',
  subject_ids     UUID[] DEFAULT '{}',
  hire_date       DATE,
  contract_type   TEXT CHECK (contract_type IN ('clt','pj','temporario','substituto')),
  workload_hours  INTEGER,
  salary          NUMERIC(10,2),
  status          TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo','inativo','licenca','demitido')),
  bank_info       JSONB,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_teachers_email ON teachers(email);
CREATE INDEX idx_teachers_cpf   ON teachers(cpf);
CREATE INDEX idx_teachers_name  ON teachers USING GIN (full_name gin_trgm_ops);

CREATE TRIGGER trg_teachers_updated_at
  BEFORE UPDATE ON teachers FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 4. SUBJECTS
-- ============================================================
CREATE TABLE IF NOT EXISTS subjects (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code          TEXT UNIQUE,
  name          TEXT NOT NULL,
  description   TEXT,
  area          TEXT,
  grade_level   TEXT,
  weekly_hours  INTEGER,
  total_hours   INTEGER,
  syllabus      TEXT,
  objectives    TEXT,
  competencies  TEXT,
  bibliography  TEXT,
  is_mandatory  BOOLEAN DEFAULT TRUE,
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_subjects_updated_at
  BEFORE UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 5. CLASSES
-- ============================================================
CREATE TABLE IF NOT EXISTS classes (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL,
  year             INTEGER NOT NULL,
  grade_level      TEXT,
  shift            TEXT CHECK (shift IN ('matutino','vespertino','noturno','integral')),
  classroom        TEXT,
  max_students     INTEGER DEFAULT 40,
  current_students INTEGER DEFAULT 0,
  coordinator_id   UUID REFERENCES teachers(id) ON DELETE SET NULL,
  teacher_ids      UUID[] DEFAULT '{}',
  subject_ids      UUID[] DEFAULT '{}',
  status           TEXT NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa','encerrada','planejada')),
  start_date       DATE,
  end_date         DATE,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_classes_updated_at
  BEFORE UPDATE ON classes FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- FK from students
ALTER TABLE students
  ADD CONSTRAINT fk_students_class
  FOREIGN KEY (current_class_id) REFERENCES classes(id) ON DELETE SET NULL;

-- ============================================================
-- 6. ATTENDANCE
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id                UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  class_id                  UUID NOT NULL REFERENCES classes(id)  ON DELETE CASCADE,
  subject_id                UUID REFERENCES subjects(id) ON DELETE SET NULL,
  teacher_id                UUID REFERENCES teachers(id) ON DELETE SET NULL,
  date                      DATE NOT NULL,
  status                    TEXT NOT NULL CHECK (status IN ('presente','ausente','justificado','atrasado')),
  lesson_number             INTEGER,
  justification             TEXT,
  justification_document_url TEXT,
  notes                     TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_class   ON attendance(class_id);
CREATE INDEX idx_attendance_date    ON attendance(date);

CREATE TRIGGER trg_attendance_updated_at
  BEFORE UPDATE ON attendance FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 7. GRADES
-- ============================================================
CREATE TABLE IF NOT EXISTS grades (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id      UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id      UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  class_id        UUID NOT NULL REFERENCES classes(id)  ON DELETE CASCADE,
  teacher_id      UUID REFERENCES teachers(id) ON DELETE SET NULL,
  evaluation_type TEXT,
  evaluation_name TEXT,
  bimester        INTEGER CHECK (bimester BETWEEN 1 AND 4),
  year            INTEGER,
  max_score       NUMERIC(5,2) DEFAULT 10,
  score           NUMERIC(5,2),
  weight          NUMERIC(4,2) DEFAULT 1,
  evaluation_date DATE,
  feedback        TEXT,
  status          TEXT DEFAULT 'publicado' CHECK (status IN ('rascunho','publicado','revisado')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_grades_student ON grades(student_id);
CREATE INDEX idx_grades_class   ON grades(class_id);
CREATE INDEX idx_grades_subject ON grades(subject_id);

CREATE TRIGGER trg_grades_updated_at
  BEFORE UPDATE ON grades FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 8. ASSIGNMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS assignments (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title                 TEXT NOT NULL,
  description           TEXT,
  instructions          TEXT,
  class_id              UUID REFERENCES classes(id)  ON DELETE CASCADE,
  subject_id            UUID REFERENCES subjects(id) ON DELETE SET NULL,
  teacher_id            UUID REFERENCES teachers(id) ON DELETE SET NULL,
  type                  TEXT,
  bimester              INTEGER CHECK (bimester BETWEEN 1 AND 4),
  max_score             NUMERIC(5,2) DEFAULT 10,
  weight                NUMERIC(4,2) DEFAULT 1,
  due_date              TIMESTAMPTZ,
  allow_late_submission BOOLEAN DEFAULT FALSE,
  late_penalty_percent  NUMERIC(5,2) DEFAULT 0,
  attachment_urls       JSONB DEFAULT '[]',
  allowed_formats       TEXT[],
  is_group_work         BOOLEAN DEFAULT FALSE,
  max_group_size        INTEGER,
  plagiarism_check      BOOLEAN DEFAULT FALSE,
  status                TEXT NOT NULL DEFAULT 'rascunho'
                        CHECK (status IN ('rascunho','publicado','encerrado','arquivado')),
  published_at          TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_assignments_class ON assignments(class_id);

CREATE TRIGGER trg_assignments_updated_at
  BEFORE UPDATE ON assignments FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 9. SUBMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS submissions (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id      UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id         UUID NOT NULL REFERENCES students(id)    ON DELETE CASCADE,
  group_members      UUID[] DEFAULT '{}',
  content            TEXT,
  file_urls          JSONB DEFAULT '[]',
  submitted_at       TIMESTAMPTZ,
  is_late            BOOLEAN DEFAULT FALSE,
  status             TEXT DEFAULT 'enviado'
                     CHECK (status IN ('rascunho','enviado','em_revisao','corrigido','devolvido')),
  score              NUMERIC(5,2),
  feedback           TEXT,
  feedback_file_url  TEXT,
  graded_at          TIMESTAMPTZ,
  graded_by          UUID REFERENCES teachers(id) ON DELETE SET NULL,
  plagiarism_score   NUMERIC(5,2),
  revision_count     INTEGER DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX idx_submissions_student    ON submissions(student_id);

CREATE TRIGGER trg_submissions_updated_at
  BEFORE UPDATE ON submissions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 10. MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id       UUID,
  sender_name     TEXT,
  sender_type     TEXT CHECK (sender_type IN ('professor','coordenador','secretario','administrador','aluno')),
  recipient_type  TEXT CHECK (recipient_type IN ('todos','turma','aluno','professor','coordenador')),
  recipient_ids   UUID[] DEFAULT '{}',
  class_id        UUID REFERENCES classes(id) ON DELETE SET NULL,
  subject         TEXT,
  content         TEXT NOT NULL,
  priority        TEXT DEFAULT 'normal' CHECK (priority IN ('baixa','normal','alta','urgente')),
  category        TEXT,
  attachment_urls JSONB DEFAULT '[]',
  channels        TEXT[] DEFAULT '{}',
  scheduled_at    TIMESTAMPTZ,
  sent_at         TIMESTAMPTZ,
  status          TEXT DEFAULT 'rascunho' CHECK (status IN ('rascunho','agendado','enviado','falhou')),
  read_count      INTEGER DEFAULT 0,
  read_by         UUID[] DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_sender   ON messages(sender_id);
CREATE INDEX idx_messages_class    ON messages(class_id);

CREATE TRIGGER trg_messages_updated_at
  BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 11. EVENTS (school calendar)
-- ============================================================
CREATE TABLE IF NOT EXISTS events (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title                TEXT NOT NULL,
  description          TEXT,
  type                 TEXT,
  start_date           DATE NOT NULL,
  end_date             DATE,
  all_day              BOOLEAN DEFAULT TRUE,
  location             TEXT,
  is_online            BOOLEAN DEFAULT FALSE,
  meeting_url          TEXT,
  target_audience      TEXT,
  class_ids            UUID[] DEFAULT '{}',
  color                TEXT DEFAULT '#6366f1',
  is_mandatory         BOOLEAN DEFAULT FALSE,
  reminder_days_before INTEGER DEFAULT 1,
  status               TEXT DEFAULT 'confirmado' CHECK (status IN ('planejado','confirmado','cancelado','concluido')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_start ON events(start_date);

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 12. SCHEDULES
-- ============================================================
CREATE TABLE IF NOT EXISTS schedules (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id    UUID NOT NULL REFERENCES classes(id)  ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id  UUID REFERENCES teachers(id) ON DELETE SET NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sun
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  room        TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  year        INTEGER,
  semester    INTEGER CHECK (semester IN (1,2)),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_schedules_class ON schedules(class_id);

CREATE TRIGGER trg_schedules_updated_at
  BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 13. CLASS DIARY
-- ============================================================
CREATE TABLE IF NOT EXISTS class_diary (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id             UUID NOT NULL REFERENCES classes(id)  ON DELETE CASCADE,
  subject_id           UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id           UUID REFERENCES teachers(id) ON DELETE SET NULL,
  date                 DATE NOT NULL,
  lesson_number        INTEGER,
  start_time           TIME,
  end_time             TIME,
  content              TEXT,
  objectives           TEXT,
  methodology          TEXT,
  homework             TEXT,
  observations         TEXT,
  attachment_urls      JSONB DEFAULT '[]',
  lesson_plan_id       UUID,
  status               TEXT DEFAULT 'rascunho' CHECK (status IN ('rascunho','publicado','revisado')),
  attendance_registered BOOLEAN DEFAULT FALSE,
  total_students       INTEGER DEFAULT 0,
  present_count        INTEGER DEFAULT 0,
  absent_count         INTEGER DEFAULT 0,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_class_diary_class ON class_diary(class_id);
CREATE INDEX idx_class_diary_date  ON class_diary(date);

CREATE TRIGGER trg_class_diary_updated_at
  BEFORE UPDATE ON class_diary FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 14. LESSON PLANS
-- ============================================================
CREATE TABLE IF NOT EXISTS lesson_plans (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  subject_id       UUID REFERENCES subjects(id) ON DELETE SET NULL,
  grade_level      TEXT,
  teacher_id       UUID REFERENCES teachers(id) ON DELETE SET NULL,
  duration_minutes INTEGER,
  theme            TEXT,
  objectives       TEXT,
  content          TEXT,
  methodology      TEXT,
  resources        TEXT,
  evaluation       TEXT,
  homework         TEXT,
  references       TEXT,
  competencies     TEXT,
  attachment_urls  JSONB DEFAULT '[]',
  status           TEXT DEFAULT 'rascunho' CHECK (status IN ('rascunho','publicado','arquivado')),
  times_used       INTEGER DEFAULT 0,
  tags             TEXT[] DEFAULT '{}',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_lesson_plans_updated_at
  BEFORE UPDATE ON lesson_plans FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 15. LIBRARY ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS library_items (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  type             TEXT CHECK (type IN ('livro','periodico','dvd','ebook','outro')),
  author           TEXT,
  isbn             TEXT,
  publisher        TEXT,
  publication_year INTEGER,
  edition          TEXT,
  category         TEXT,
  subject_area     TEXT,
  description      TEXT,
  cover_url        TEXT,
  file_url         TEXT,
  total_copies     INTEGER DEFAULT 1,
  available_copies INTEGER DEFAULT 1,
  location         TEXT,
  tags             TEXT[] DEFAULT '{}',
  is_digital       BOOLEAN DEFAULT FALSE,
  is_available     BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_library_items_title  ON library_items USING GIN (title gin_trgm_ops);
CREATE INDEX idx_library_items_author ON library_items USING GIN (author gin_trgm_ops);

CREATE TRIGGER trg_library_items_updated_at
  BEFORE UPDATE ON library_items FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 16. LIBRARY LOANS
-- ============================================================
CREATE TABLE IF NOT EXISTS library_loans (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id       UUID NOT NULL REFERENCES library_items(id) ON DELETE RESTRICT,
  borrower_id   UUID NOT NULL,
  borrower_type TEXT CHECK (borrower_type IN ('aluno','professor','funcionario')),
  loan_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date      DATE NOT NULL,
  return_date   DATE,
  renewed_count INTEGER DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'emprestado'
                CHECK (status IN ('emprestado','devolvido','atrasado','perdido')),
  fine_amount   NUMERIC(8,2) DEFAULT 0,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_library_loans_item     ON library_loans(item_id);
CREATE INDEX idx_library_loans_borrower ON library_loans(borrower_id);

CREATE TRIGGER trg_library_loans_updated_at
  BEFORE UPDATE ON library_loans FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 17. GOALS
-- ============================================================
CREATE TABLE IF NOT EXISTS goals (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id          UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title               TEXT NOT NULL,
  description         TEXT,
  category            TEXT,
  subject_id          UUID REFERENCES subjects(id) ON DELETE SET NULL,
  target_metric       TEXT,
  current_value       NUMERIC,
  target_value        NUMERIC,
  unit                TEXT,
  start_date          DATE,
  target_date         DATE,
  time_frame          TEXT,
  priority            TEXT DEFAULT 'media' CHECK (priority IN ('baixa','media','alta')),
  status              TEXT DEFAULT 'ativo'
                      CHECK (status IN ('ativo','concluido','pausado','cancelado')),
  progress_percentage NUMERIC(5,2) DEFAULT 0,
  shared_with         UUID[] DEFAULT '{}',
  milestones          JSONB DEFAULT '[]',
  reflections         TEXT,
  obstacles           TEXT,
  strategies          TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_goals_student ON goals(student_id);

CREATE TRIGGER trg_goals_updated_at
  BEFORE UPDATE ON goals FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 18. GOAL TASKS
-- ============================================================
CREATE TABLE IF NOT EXISTS goal_tasks (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  goal_id         UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  student_id      UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT,
  due_date        DATE,
  estimated_hours NUMERIC(5,2),
  actual_hours    NUMERIC(5,2),
  priority        TEXT DEFAULT 'media' CHECK (priority IN ('baixa','media','alta')),
  status          TEXT DEFAULT 'pendente'
                  CHECK (status IN ('pendente','em_progresso','concluido','cancelado')),
  completed_at    TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_goal_tasks_goal ON goal_tasks(goal_id);

CREATE TRIGGER trg_goal_tasks_updated_at
  BEFORE UPDATE ON goal_tasks FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 19. OCCURRENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS occurrences (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id          UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  reporter_id         UUID,
  reporter_name       TEXT,
  type                TEXT,
  severity            TEXT CHECK (severity IN ('leve','moderada','grave','critica')),
  title               TEXT NOT NULL,
  description         TEXT,
  date                DATE NOT NULL,
  location            TEXT,
  witnesses           TEXT,
  action_taken        TEXT,
  guardian_notified   BOOLEAN DEFAULT FALSE,
  notification_date   DATE,
  guardian_response   TEXT,
  follow_up_date      DATE,
  follow_up_notes     TEXT,
  status              TEXT DEFAULT 'aberta'
                      CHECK (status IN ('aberta','em_acompanhamento','resolvida','arquivada')),
  attachment_urls     JSONB DEFAULT '[]',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_occurrences_student ON occurrences(student_id);

CREATE TRIGGER trg_occurrences_updated_at
  BEFORE UPDATE ON occurrences FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 20. PAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id       UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  guardian_id      UUID,
  type             TEXT CHECK (type IN ('mensalidade','taxa','material','uniforme','outro')),
  description      TEXT,
  reference_month  INTEGER CHECK (reference_month BETWEEN 1 AND 12),
  reference_year   INTEGER,
  original_amount  NUMERIC(10,2) NOT NULL,
  discount_amount  NUMERIC(10,2) DEFAULT 0,
  discount_reason  TEXT,
  late_fee         NUMERIC(10,2) DEFAULT 0,
  final_amount     NUMERIC(10,2) NOT NULL,
  due_date         DATE NOT NULL,
  payment_date     DATE,
  payment_method   TEXT,
  boleto_url       TEXT,
  boleto_barcode   TEXT,
  pix_code         TEXT,
  transaction_id   TEXT,
  status           TEXT NOT NULL DEFAULT 'pendente'
                   CHECK (status IN ('pendente','pago','atrasado','cancelado','estornado')),
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_payments_due     ON payments(due_date);
CREATE INDEX idx_payments_status  ON payments(status);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 21. TEACHER CALENDAR EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS teacher_calendar_events (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id             UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  title                  TEXT NOT NULL,
  description            TEXT,
  event_type             TEXT,
  start_datetime         TIMESTAMPTZ NOT NULL,
  end_datetime           TIMESTAMPTZ,
  all_day                BOOLEAN DEFAULT FALSE,
  location               TEXT,
  is_online              BOOLEAN DEFAULT FALSE,
  meeting_url            TEXT,
  related_class_id       UUID REFERENCES classes(id) ON DELETE SET NULL,
  related_student_ids    UUID[] DEFAULT '{}',
  visibility             TEXT DEFAULT 'privado' CHECK (visibility IN ('privado','equipe','todos')),
  color                  TEXT DEFAULT '#6366f1',
  reminder_minutes_before INTEGER DEFAULT 30,
  recurrence             TEXT,
  external_calendar_id   TEXT,
  external_calendar_type TEXT,
  notes                  TEXT,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_teacher_cal_teacher ON teacher_calendar_events(teacher_id);
CREATE INDEX idx_teacher_cal_start   ON teacher_calendar_events(start_datetime);

CREATE TRIGGER trg_teacher_cal_updated_at
  BEFORE UPDATE ON teacher_calendar_events FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE user_profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE students                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance                ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments               ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions               ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE events                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_diary               ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans              ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_items             ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_loans             ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE goal_tasks                ENABLE ROW LEVEL SECURITY;
ALTER TABLE occurrences               ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_calendar_events   ENABLE ROW LEVEL SECURITY;

-- Helper: get the profile_type of the calling user
CREATE OR REPLACE FUNCTION auth_profile_type()
RETURNS TEXT AS $$
  SELECT profile_type FROM user_profiles
  WHERE user_email = auth.jwt() ->> 'email'
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── user_profiles ────────────────────────────────────────────
-- Anyone authenticated can read their own profile
CREATE POLICY "own profile readable" ON user_profiles
  FOR SELECT USING (user_email = auth.jwt() ->> 'email');

-- Admins/coordinators can see all profiles
CREATE POLICY "admin read all profiles" ON user_profiles
  FOR SELECT USING (auth_profile_type() IN ('administrador','coordenador','secretario'));

CREATE POLICY "admin manage profiles" ON user_profiles
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador'));

-- ── students ─────────────────────────────────────────────────
-- Staff can read/write all students
CREATE POLICY "staff read students" ON students
  FOR SELECT USING (auth_profile_type() IN ('administrador','coordenador','secretario','professor'));

CREATE POLICY "staff write students" ON students
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','secretario'));

-- Students can read their own record
CREATE POLICY "student reads self" ON students
  FOR SELECT USING (
    email = auth.jwt() ->> 'email'
  );

-- ── teachers ─────────────────────────────────────────────────
CREATE POLICY "staff read teachers" ON teachers
  FOR SELECT USING (auth_profile_type() IN ('administrador','coordenador','secretario','professor'));

CREATE POLICY "admin write teachers" ON teachers
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador'));

-- ── subjects, classes, events, schedules — readable by all authenticated ──
CREATE POLICY "all authenticated read subjects"
  ON subjects FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "admin write subjects" ON subjects
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador'));

CREATE POLICY "all authenticated read classes"
  ON classes FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "admin write classes" ON classes
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','secretario'));

CREATE POLICY "all authenticated read events"
  ON events FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "admin write events" ON events
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','secretario'));

CREATE POLICY "all authenticated read schedules"
  ON schedules FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "admin write schedules" ON schedules
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador'));

-- ── grades — teachers and admins write; students read own ────
CREATE POLICY "staff read grades" ON grades
  FOR SELECT USING (auth_profile_type() IN ('administrador','coordenador','secretario','professor'));

CREATE POLICY "teacher write grades" ON grades
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','professor'));

CREATE POLICY "student read own grades" ON grades
  FOR SELECT USING (
    student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
  );

-- ── attendance ───────────────────────────────────────────────
CREATE POLICY "staff read attendance" ON attendance
  FOR SELECT USING (auth_profile_type() IN ('administrador','coordenador','secretario','professor'));

CREATE POLICY "teacher write attendance" ON attendance
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','professor'));

CREATE POLICY "student read own attendance" ON attendance
  FOR SELECT USING (
    student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
  );

-- ── assignments ──────────────────────────────────────────────
CREATE POLICY "all read published assignments" ON assignments
  FOR SELECT USING (status = 'publicado' OR auth_profile_type() IN ('administrador','coordenador','professor'));

CREATE POLICY "teacher write assignments" ON assignments
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','professor'));

-- ── messages ─────────────────────────────────────────────────
CREATE POLICY "all authenticated read messages" ON messages
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "staff write messages" ON messages
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','secretario','professor'));

-- ── library items — all authenticated read ───────────────────
CREATE POLICY "all read library items" ON library_items
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "admin write library items" ON library_items
  FOR ALL USING (auth_profile_type() IN ('administrador','secretario'));

-- ── library loans ────────────────────────────────────────────
CREATE POLICY "admin read loans" ON library_loans
  FOR SELECT USING (auth_profile_type() IN ('administrador','secretario','coordenador'));

CREATE POLICY "admin write loans" ON library_loans
  FOR ALL USING (auth_profile_type() IN ('administrador','secretario'));

-- ── goals — student reads/writes own; teachers/admins read all ──
CREATE POLICY "student manage own goals" ON goals
  FOR ALL USING (
    student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
  );

CREATE POLICY "teacher read goals" ON goals
  FOR SELECT USING (auth_profile_type() IN ('professor','coordenador','administrador'));

-- ── payments — admin/secretary access ────────────────────────
CREATE POLICY "admin read payments" ON payments
  FOR SELECT USING (auth_profile_type() IN ('administrador','secretario','coordenador'));

CREATE POLICY "admin write payments" ON payments
  FOR ALL USING (auth_profile_type() IN ('administrador','secretario'));

-- ── diary, lesson_plans, occurrences ─────────────────────────
CREATE POLICY "teacher manage diary" ON class_diary
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','professor'));

CREATE POLICY "teacher manage lesson_plans" ON lesson_plans
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','professor'));

CREATE POLICY "staff manage occurrences" ON occurrences
  FOR ALL USING (auth_profile_type() IN ('administrador','coordenador','professor','secretario'));

-- ── teacher calendar ─────────────────────────────────────────
CREATE POLICY "teacher manage own calendar" ON teacher_calendar_events
  FOR ALL USING (
    teacher_id IN (SELECT id FROM teachers WHERE email = auth.jwt() ->> 'email')
    OR auth_profile_type() IN ('administrador','coordenador')
  );

-- ── submissions ──────────────────────────────────────────────
CREATE POLICY "student manage own submissions" ON submissions
  FOR ALL USING (
    student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
  );

CREATE POLICY "teacher read submissions" ON submissions
  FOR SELECT USING (auth_profile_type() IN ('professor','coordenador','administrador'));

CREATE POLICY "teacher grade submissions" ON submissions
  FOR UPDATE USING (auth_profile_type() IN ('professor','coordenador','administrador'));

-- ============================================================
-- SEED: Default admin user profile
-- Replace 'admin@escola.com' with your actual admin e-mail
-- Run AFTER your first sign-up so the auth.users row exists.
-- ============================================================
-- INSERT INTO user_profiles (user_email, full_name, profile_type, status)
-- VALUES ('admin@escola.com', 'Administrador', 'administrador', 'ativo')
-- ON CONFLICT (user_email) DO NOTHING;

-- ============================================================
-- HOMEWORK
-- ============================================================
CREATE TABLE IF NOT EXISTS homework (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title              TEXT NOT NULL,
  description        TEXT,
  subject_id         UUID REFERENCES subjects(id) ON DELETE SET NULL,
  class_id           UUID REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id         TEXT,
  teacher_name       TEXT,
  due_date           DATE NOT NULL,
  estimated_minutes  INTEGER,
  attachment_urls    JSONB DEFAULT '[]',
  status             TEXT NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa','encerrada','cancelada')),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_homework_class ON homework(class_id);
CREATE INDEX idx_homework_due   ON homework(due_date);
CREATE TRIGGER trg_homework_updated_at BEFORE UPDATE ON homework FOR EACH ROW EXECUTE FUNCTION set_updated_at();
ALTER TABLE homework ENABLE ROW LEVEL SECURITY;
CREATE POLICY "all auth read homework" ON homework FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "teacher write homework" ON homework FOR ALL USING (auth_profile_type() IN ('professor','coordenador','administrador'));

-- ============================================================
-- HOMEWORK COMPLETIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS homework_completions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  homework_id    UUID NOT NULL REFERENCES homework(id) ON DELETE CASCADE,
  student_id     UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  student_email  TEXT,
  status         TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','concluido')),
  completed_at   TIMESTAMPTZ,
  notes          TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_hw_completions_hw      ON homework_completions(homework_id);
CREATE INDEX idx_hw_completions_student ON homework_completions(student_id);
CREATE TRIGGER trg_hw_completions_updated_at BEFORE UPDATE ON homework_completions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
ALTER TABLE homework_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "student manage own completions" ON homework_completions FOR ALL USING (
  student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
);
CREATE POLICY "teacher read completions" ON homework_completions FOR SELECT USING (auth_profile_type() IN ('professor','coordenador','administrador'));

-- ============================================================
-- DIRECT MESSAGES (Chat)
-- ============================================================
CREATE TABLE IF NOT EXISTS direct_messages (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id  TEXT NOT NULL,
  sender_email     TEXT NOT NULL,
  sender_name      TEXT,
  recipient_email  TEXT NOT NULL,
  recipient_name   TEXT,
  content          TEXT NOT NULL,
  read             BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_dm_conversation ON direct_messages(conversation_id);
CREATE INDEX idx_dm_recipient    ON direct_messages(recipient_email);
CREATE TRIGGER trg_dm_updated_at BEFORE UPDATE ON direct_messages FOR EACH ROW EXECUTE FUNCTION set_updated_at();
ALTER TABLE direct_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own messages" ON direct_messages FOR ALL USING (
  sender_email = auth.jwt() ->> 'email' OR recipient_email = auth.jwt() ->> 'email'
);
