-- Projeto: Sistema de Gestao Escolar (Whykthor GSV)
BEGIN;

DROP POLICY IF EXISTS "student write class messages" ON messages;
DROP POLICY IF EXISTS "messages_insert_student_class" ON messages;

CREATE POLICY "messages_insert_student_class"
  ON messages
  FOR INSERT
  WITH CHECK (
    auth_profile_type() = 'aluno'
    AND recipient_type = 'turma'
    AND class_id IN (
      SELECT current_class_id
      FROM students
      WHERE email = auth.jwt() ->> 'email'
    )
  );

COMMIT;
