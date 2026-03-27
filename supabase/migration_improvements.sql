-- ============================================================
-- MIGRATION: Performance, Security & Architecture Improvements
-- Run this in the Supabase SQL Editor AFTER the original schema.sql
-- ============================================================

-- ── 1. COMPOSITE INDEXES FOR PERFORMANCE ────────────────────

-- Attendance queries by class + date (Dashboard presence panel)
CREATE INDEX IF NOT EXISTS idx_attendance_class_date
  ON attendance(class_id, date);

-- Grades by student + subject + bimester (Report cards)
CREATE INDEX IF NOT EXISTS idx_grades_student_subject_bimester
  ON grades(student_id, subject_id, bimester);

-- Homework by class + due date
CREATE INDEX IF NOT EXISTS idx_homework_class_due
  ON homework(class_id, due_date);


-- ── 2. RPC: DASHBOARD SUMMARY (Replaces multiple client queries) ──

CREATE OR REPLACE FUNCTION dashboard_summary()
RETURNS JSON AS $$
  SELECT json_build_object(
    'total_students',    (SELECT COUNT(*) FROM students WHERE enrollment_status = 'ativo'),
    'total_teachers',    (SELECT COUNT(*) FROM teachers WHERE status = 'ativo'),
    'total_classes',     (SELECT COUNT(*) FROM classes WHERE status = 'ativa'),
    'total_subjects',    (SELECT COUNT(*) FROM subjects WHERE is_active = true),
    'attendance_today',  (
      SELECT json_build_object(
        'present', COUNT(*) FILTER (WHERE status = 'presente'),
        'absent',  COUNT(*) FILTER (WHERE status = 'ausente'),
        'late',    COUNT(*) FILTER (WHERE status = 'atrasado'),
        'justified', COUNT(*) FILTER (WHERE status = 'justificado')
      ) FROM attendance WHERE date = CURRENT_DATE
    ),
    'active_library_loans', (SELECT COUNT(*) FROM library_loans WHERE status = 'emprestado'),
    'upcoming_events', (
      SELECT COUNT(*) FROM events
      WHERE start_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'
        AND status = 'confirmado'
    )
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;


-- ── 3. MATERIALIZED VIEW: STUDENT REPORT CARD ──────────────

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_student_report_card AS
SELECT
  s.id AS student_id,
  s.full_name,
  s.current_class_id,
  sub.id AS subject_id,
  sub.name AS subject_name,
  g.bimester,
  g.year,
  ROUND(AVG(g.score), 2) AS avg_score,
  COUNT(DISTINCT g.id) AS total_evaluations,
  COUNT(DISTINCT a.id) FILTER (WHERE a.status = 'presente') AS total_present,
  COUNT(DISTINCT a.id) FILTER (WHERE a.status = 'ausente')  AS total_absent,
  COUNT(DISTINCT a.id) FILTER (WHERE a.status = 'justificado') AS total_justified
FROM students s
LEFT JOIN grades g ON g.student_id = s.id
LEFT JOIN subjects sub ON sub.id = g.subject_id
LEFT JOIN attendance a
  ON a.student_id = s.id AND a.subject_id = sub.id
WHERE s.enrollment_status = 'ativo'
GROUP BY s.id, s.full_name, s.current_class_id, sub.id, sub.name, g.bimester, g.year;

CREATE INDEX IF NOT EXISTS idx_mv_report_student
  ON mv_student_report_card(student_id);

CREATE INDEX IF NOT EXISTS idx_mv_report_class
  ON mv_student_report_card(current_class_id);

-- Refresh function (can be called via pg_cron or manually)
CREATE OR REPLACE FUNCTION refresh_report_card()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_student_report_card;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ── 4. SECURITY: is_first_login COLUMN ─────────────────────
-- Replaces the insecure `notes LIKE '%[primeiro_acesso]%'` pattern

ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS is_first_login BOOLEAN DEFAULT TRUE;


-- ── 5. RPC: Student report card lookup (single query) ──────

CREATE OR REPLACE FUNCTION get_student_report_card(p_student_id UUID)
RETURNS JSON AS $$
  SELECT json_agg(
    json_build_object(
      'subject_name', subject_name,
      'bimester', bimester,
      'year', year,
      'avg_score', avg_score,
      'total_evaluations', total_evaluations,
      'total_present', total_present,
      'total_absent', total_absent,
      'total_justified', total_justified
    )
    ORDER BY subject_name, bimester
  )
  FROM mv_student_report_card
  WHERE student_id = p_student_id;
$$ LANGUAGE sql SECURITY DEFINER STABLE;


-- ── 6. GOAL TASKS: Student read own goal_tasks ─────────────
-- Missing from original schema — students could not see their own goal tasks

DROP POLICY IF EXISTS "student manage own goal_tasks" ON goal_tasks;
CREATE POLICY "student manage own goal_tasks" ON goal_tasks
  FOR ALL USING (
    student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
  );

DROP POLICY IF EXISTS "teacher read goal_tasks" ON goal_tasks;
CREATE POLICY "teacher read goal_tasks" ON goal_tasks
  FOR SELECT USING (auth_profile_type() IN ('professor','coordenador','administrador'));
