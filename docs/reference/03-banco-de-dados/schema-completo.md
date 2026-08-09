# Schema Completo — 39 Tabelas

Referência completa de todas as tabelas do banco de dados, organizadas por domínio.

---

## 1. Autenticação e Perfis

### `user_profiles`

Tabela central de registro de usuários.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK, DEFAULT gen_random_uuid() | ID do perfil |
| `tenant_id` | UUID | FK → auth.users | Tenant (multi-tenancy) |
| `user_email` | TEXT | UNIQUE | Email do usuário |
| `full_name` | TEXT | NOT NULL | Nome completo |
| `profile_type` | TEXT | CHECK (aluno/professor/coordenador/secretario/administrador/responsavel) | Tipo de perfil |
| `status` | TEXT | DEFAULT 'ativo' | ativo/inativo/pendente |
| `is_first_login` | BOOLEAN | DEFAULT true | Primeiro acesso |
| `approved_by` | UUID | | Quem aprovou |
| `approved_at` | TIMESTAMPTZ | | Data de aprovação |
| `phone` | TEXT | | Telefone |
| `address` | JSONB | | Endereço |
| `avatar_url` | TEXT | | URL do avatar |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `user_workspace_state`

Persiste estado do workspace (posições de ícones, etc.).

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `user_id` | UUID | FK → auth.users, UNIQUE | Usuário |
| `workspace_state` | JSONB | | Estado serializado |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

---

## 2. Alunos e Acadêmico

### `students`

Registros de alunos com dados pessoais e acadêmicos.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `registration_number` | TEXT | UNIQUE, auto-generated (RA{YEAR}{NNNNN}) | Matrícula |
| `full_name` | TEXT | NOT NULL | Nome completo |
| `birth_date` | DATE | | Data de nascimento |
| `cpf` | TEXT | UNIQUE | CPF |
| `gender` | TEXT | | Gênero |
| `nationality` | TEXT | | Nacionalidade |
| `place_of_birth` | TEXT | | Local de nascimento |
| `marital_status` | TEXT | | Estado civil |
| `photo_url` | TEXT | | URL da foto |
| `email` | TEXT | | Email |
| `phone` | TEXT | | Telefone |
| `mobile_phone` | TEXT | | Celular |
| `address` | JSONB | | Endereço completo |
| `course` | TEXT | | Curso |
| `entry_period` | TEXT | | Período de ingresso |
| `entry_method` | TEXT | | Forma de ingresso |
| `guardian_name` | TEXT | | Nome do responsável |
| `guardian_cpf` | TEXT | | CPF do responsável |
| `guardian_relationship` | TEXT | | Parentesco |
| `guardian_phone` | TEXT | | Telefone do responsável |
| `guardian_mobile` | TEXT | | Celular do responsável |
| `attachments` | JSONB | | Documentos anexos |
| `enrollment_status` | TEXT | DEFAULT 'pendente' | ativo/inativo/transferido/formado/evadido/pendente |
| `current_class_id` | UUID | FK → classes | Turma atual |
| `current_grade` | TEXT | | Série atual |
| `shift` | TEXT | | Turno |
| `blood_type` | TEXT | | Tipo sanguíneo |
| `allergies` | TEXT | | Alergias |
| `medications` | TEXT | | Medicamentos |
| `special_needs` | TEXT | | Necessidades especiais |
| `emergency_contact` | TEXT | | Contato de emergência |
| `emergency_phone` | TEXT | | Telefone de emergência |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `teachers`

Registros de professores.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `employee_id` | TEXT | UNIQUE | Matrícula funcional |
| `full_name` | TEXT | NOT NULL | Nome completo |
| `cpf` | TEXT | UNIQUE | CPF |
| `rg` | TEXT | | RG |
| `birth_date` | DATE | | Data de nascimento |
| `gender` | TEXT | | Gênero |
| `education_level` | TEXT | | Escolaridade |
| `certifications` | JSONB | | Certificações |
| `specializations` | JSONB | | Especializações |
| `subject_ids` | UUID[] | | Disciplinas que leciona |
| `contract_type` | TEXT | | Tipo de contrato |
| `workload_hours` | NUMERIC | | Carga horária |
| `salary` | NUMERIC | | Salário |
| `bank_info` | JSONB | | Dados bancários |
| `status` | TEXT | DEFAULT 'ativo' | ativo/inativo/licenca/demitido |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `subjects`

Disciplinas acadêmicas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `code` | TEXT | UNIQUE | Código da disciplina |
| `name` | TEXT | NOT NULL | Nome |
| `description` | TEXT | | Descrição |
| `area` | TEXT | | Área (ex: Ciências Humanas) |
| `grade_level` | TEXT | | Nível/ano |
| `weekly_hours` | NUMERIC | | Horas semanais |
| `total_hours` | NUMERIC | | Horas totais |
| `syllabus` | TEXT | | Conteúdo programático |
| `objectives` | TEXT | | Objetivos |
| `competencies` | TEXT | | Competências |
| `bibliography` | TEXT | | Bibliografia |
| `is_mandatory` | BOOLEAN | DEFAULT true | Obrigatória |
| `is_active` | BOOLEAN | DEFAULT true | Ativa |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `classes`

Turmas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `name` | TEXT | NOT NULL | Nome da turma |
| `year` | INTEGER | | Ano letivo |
| `grade_level` | TEXT | | Série |
| `shift` | TEXT | | Turno |
| `classroom` | TEXT | | Sala |
| `max_students` | INTEGER | | Máximo de alunos |
| `current_students` | INTEGER | DEFAULT 0 | Alunos atuais |
| `coordinator_id` | UUID | FK → teachers | Coordenador |
| `teacher_ids` | UUID[] | | Professores |
| `subject_ids` | UUID[] | | Disciplinas |
| `status` | TEXT | DEFAULT 'planejada' | ativa/encerrada/planejada |
| `start_date` | DATE | | Data início |
| `end_date` | DATE | | Data fim |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `guardian_student_links`

Vínculo responsável-aluno.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `guardian_profile_id` | UUID | FK → user_profiles | Responsável |
| `student_id` | UUID | FK → students | Aluno |
| `created_at` | TIMESTAMPTZ | | Criação |

**Constraints**: UNIQUE(guardian_profile_id, student_id)

---

## 3. Notas e Avaliações

### `grades`

Notas dos alunos.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `student_id` | UUID | FK → students | Aluno |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `class_id` | UUID | FK → classes | Turma |
| `teacher_id` | UUID | FK → teachers | Professor |
| `assignment_id` | UUID | FK → assignments | Tarefa |
| `grade_slot` | TEXT | | atividade_1..4/recuperacao |
| `bimester` | INTEGER | CHECK (1-4) | Bimestre |
| `max_score` | NUMERIC | | Nota máxima |
| `score` | NUMERIC | | Nota obtida |
| `weight` | NUMERIC | | Peso |
| `feedback` | TEXT | | Feedback do professor |
| `status` | TEXT | DEFAULT 'rascunho' | rascunho/publicado/revisado |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

**Índice Único Parcial**: `(student_id, subject_id, class_id, bimester, year, grade_slot)`

### `assignments`

Tarefas e atividades.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `title` | TEXT | NOT NULL | Título |
| `description` | TEXT | | Descrição |
| `instructions` | TEXT | | Instruções |
| `class_id` | UUID | FK → classes | Turma |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `teacher_id` | UUID | FK → teachers | Professor |
| `type` | TEXT | | Tipo |
| `bimester` | INTEGER | | Bimestre |
| `max_score` | NUMERIC | | Nota máxima |
| `weight` | NUMERIC | | Peso |
| `due_date` | TIMESTAMPTZ | | Data de entrega |
| `allow_late_submission` | BOOLEAN | DEFAULT false | Permitir entrega atrasada |
| `late_penalty_percent` | NUMERIC | | Multa por atraso |
| `attachment_urls` | JSONB | | Anexos |
| `allowed_formats` | TEXT[] | | Formatos permitidos |
| `is_group_work` | BOOLEAN | DEFAULT false | Trabalho em grupo |
| `min_group_size` | INTEGER | | Tamanho mínimo do grupo |
| `max_group_size` | INTEGER | | Tamanho máximo do grupo |
| `plagiarism_check` | BOOLEAN | DEFAULT false | Verificação de plágio |
| `status` | TEXT | DEFAULT 'rascunho' | rascunho/publicado/encerrado/arquivado |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `submissions`

Entregas de alunos.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `assignment_id` | UUID | FK → assignments | Tarefa |
| `student_id` | UUID | FK → students | Aluno |
| `group_members` | UUID[] | | Membros do grupo |
| `content` | TEXT | | Conteúdo texto |
| `file_urls` | JSONB | | Arquivos entregues |
| `score` | NUMERIC | | Nota |
| `feedback` | TEXT | | Feedback |
| `graded_at` | TIMESTAMPTZ | | Data da correção |
| `graded_by` | UUID | | Quem corrigiu |
| `plagiarism_score` | NUMERIC | | Score de plágio |
| `revision_count` | INTEGER | DEFAULT 0 | Revisões |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `assignment_views`

Rastreio de visualização de tarefas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `assignment_id` | UUID | FK → assignments | Tarefa |
| `student_id` | UUID | FK → students | Aluno |
| `first_viewed_at` | TIMESTAMPTZ | | Primeira visualização |
| `last_viewed_at` | TIMESTAMPTZ | | Última visualização |
| `view_count` | INTEGER | DEFAULT 1 | Contagem |

**Constraints**: UNIQUE(assignment_id, student_id)

---

## 4. Presença

### `attendance`

Registros de presença por aula.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `student_id` | UUID | FK → students | Aluno |
| `class_id` | UUID | FK → classes | Turma |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `teacher_id` | UUID | FK → teachers | Professor |
| `date` | DATE | NOT NULL | Data |
| `status` | TEXT | CHECK (presente/ausente/justificado/atrasado) | Status |
| `lesson_number` | INTEGER | | Número da aula (1-12) |
| `justification` | TEXT | | Justificativa |
| `justification_document_url` | TEXT | | Documento comprobatório |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

---

## 5. Comunicação

### `messages`

Comunicados institucionais.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `sender_id` | UUID | | Remetente |
| `sender_name` | TEXT | | Nome do remetente |
| `sender_type` | TEXT | | Tipo do remetente |
| `recipient_type` | TEXT | CHECK (todos/turma/aluno/professor/coordenador) | Destinatários |
| `recipient_ids` | UUID[] | | IDs dos destinatários |
| `class_id` | UUID | FK → classes | Turma |
| `subject` | TEXT | NOT NULL | Assunto |
| `content` | TEXT | NOT NULL, CHECK NOT BLANK | Conteúdo |
| `priority` | TEXT | DEFAULT 'normal' | baixa/normal/alta/urgente |
| `category` | TEXT | | Categoria |
| `channels` | TEXT[] | DEFAULT '{app}' | app/email |
| `scheduled_at` | TIMESTAMPTZ | | Agendamento |
| `status` | TEXT | DEFAULT 'rascunho' | rascunho/agendado/enviado/falhou |
| `read_count` | INTEGER | DEFAULT 0 | Visualizações |
| `read_by` | UUID[] | | Quem leu |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `direct_messages`

Mensagens diretas (1:1 e grupo).

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `conversation_id` | TEXT | NOT NULL | ID da conversa |
| `sender_email` | TEXT | NOT NULL | Remetente |
| `recipient_email` | TEXT | NOT NULL | Destinatário |
| `message_type` | TEXT | DEFAULT 'text' | text/voice/system/call_event |
| `content` | TEXT | | Conteúdo |
| `attachments` | JSONB | | Anexos |
| `reply_to_message_id` | UUID | | Resposta a |
| `edited_at` | TIMESTAMPTZ | | Edição |
| `deleted_at` | TIMESTAMPTZ | | Exclusão soft |
| `read` | BOOLEAN | DEFAULT false | Lida |
| `created_at` | TIMESTAMPTZ | | Criação |

### `chat_conversations`

Metadados de conversas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `type` | TEXT | CHECK (direct/group) | Tipo |
| `direct_key` | TEXT | | Chave de deduplicação (direct) |
| `title` | TEXT | | Título (group) |
| `created_by_email` | TEXT | | Criador |
| `created_at` | TIMESTAMPTZ | | Criação |

### `chat_conversation_participants`

Participantes das conversas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `conversation_id` | UUID | FK → chat_conversations | Conversa |
| `participant_email` | TEXT | | Email do participante |
| `role` | TEXT | DEFAULT 'member' | owner/member |
| `joined_at` | TIMESTAMPTZ | | Entrada |

### `chat_academic_groups`

Grupos acadêmicos auto-sincronizados.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `conversation_id` | UUID | FK → chat_conversations | Conversa |
| `class_id` | UUID | FK → classes | Turma |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `teacher_id` | UUID | FK → teachers | Professor |
| `created_at` | TIMESTAMPTZ | | Criação |

---

## 6. WebRTC / Chamadas

### `chat_call_sessions`

Sessões de chamada.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `conversation_id` | UUID | FK → chat_conversations | Conversa |
| `initiator_email` | TEXT | | Iniciador |
| `recipient_email` | TEXT | | Destinatário |
| `call_type` | TEXT | CHECK (audio/video) | Tipo |
| `status` | TEXT | DEFAULT 'ringing' | ringing/active/ended/missed/declined/failed |
| `started_at` | TIMESTAMPTZ | | Início |
| `ended_at` | TIMESTAMPTZ | | Fim |
| `duration_seconds` | INTEGER | | Duração |

### `chat_call_signals`

Sinalização WebRTC.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `call_session_id` | UUID | FK → chat_call_sessions | Sessão |
| `signal_type` | TEXT | CHECK (offer/answer/ice_candidate/hangup) | Tipo |
| `sender_email` | TEXT | | Remetente |
| `recipient_email` | TEXT | | Destinatário |
| `payload` | JSONB | | Dados do sinal |
| `created_at` | TIMESTAMPTZ | | Criação |

### `chat_call_participants`

Participantes de chamadas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `call_session_id` | UUID | FK → chat_call_sessions | Sessão |
| `participant_email` | TEXT | | Email |
| `status` | TEXT | DEFAULT 'invited' | invited/joined/left/declined |
| `joined_at` | TIMESTAMPTZ | | Entrada |
| `left_at` | TIMESTAMPTZ | | Saída |

### `chat_call_recordings`

Gravações de chamadas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `call_session_id` | UUID | FK → chat_call_sessions | Sessão |
| `bucket` | TEXT | | Bucket do storage |
| `file_path` | TEXT | | Caminho do arquivo |
| `duration_seconds` | INTEGER | | Duração |
| `expires_at` | TIMESTAMPTZ | | Expiração (30 dias) |
| `created_at` | TIMESTAMPTZ | | Criação |

---

## 7. Calendário e Horários

### `events`

Calendário escolar.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `title` | TEXT | NOT NULL | Título |
| `description` | TEXT | | Descrição |
| `type` | TEXT | | Tipo do evento |
| `start_date` | TIMESTAMPTZ | | Início |
| `end_date` | TIMESTAMPTZ | | Fim |
| `all_day` | BOOLEAN | DEFAULT false | Dia inteiro |
| `location` | TEXT | | Local |
| `is_online` | BOOLEAN | DEFAULT false | Online |
| `meeting_url` | TEXT | | URL da reunião |
| `target_audience` | TEXT | | Público-alvo |
| `class_ids` | UUID[] | | Turmas |
| `color` | TEXT | | Cor |
| `is_mandatory` | BOOLEAN | DEFAULT false | Obrigatório |
| `status` | TEXT | DEFAULT 'planejado' | planejado/confirmado/cancelado/concluido |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `schedules`

Horário das turmas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `class_id` | UUID | FK → classes | Turma |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `teacher_id` | UUID | FK → teachers | Professor |
| `day_of_week` | INTEGER | CHECK (0-6) | Dia da semana |
| `start_time` | TIME | | Hora início |
| `end_time` | TIME | | Hora fim |
| `room` | TEXT | | Sala |
| `is_active` | BOOLEAN | DEFAULT true | Ativo |
| `semester` | TEXT | | Semestre |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `teacher_calendar_events`

Eventos pessoais do professor.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `teacher_id` | UUID | FK → teachers | Professor |
| `title` | TEXT | NOT NULL | Título |
| `description` | TEXT | | Descrição |
| `start_date` | TIMESTAMPTZ | | Início |
| `end_date` | TIMESTAMPTZ | | Fim |
| `visibility` | TEXT | DEFAULT 'privado' | privado/equipe/todos |
| `recurrence` | TEXT | | Recorrência |
| `external_calendar_id` | TEXT | | ID externo |
| `reminder_minutes_before` | INTEGER | | Lembrete |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

---

## 8. Registros Acadêmicos

### `class_diary`

Diário de aula do professor.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `class_id` | UUID | FK → classes | Turma |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `teacher_id` | UUID | FK → teachers | Professor |
| `date` | DATE | NOT NULL | Data |
| `content` | TEXT | | Conteúdo ministrado |
| `objectives` | TEXT | | Objetivos |
| `methodology` | TEXT | | Metodologia |
| `homework` | TEXT | | Tarefa para casa |
| `observations` | TEXT | | Observações |
| `attendance_registered` | BOOLEAN | DEFAULT false | Presença registrada |
| `total_students` | INTEGER | | Total de alunos |
| `present_count` | INTEGER | | Presentes |
| `absent_count` | INTEGER | | Ausentes |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `lesson_plans`

Planos de aula reutilizáveis.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `title` | TEXT | NOT NULL | Título |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `teacher_id` | UUID | FK → teachers | Professor |
| `duration_minutes` | INTEGER | | Duração |
| `content` | TEXT | | Conteúdo |
| `objectives` | TEXT | | Objetivos |
| `methodology` | TEXT | | Metodologia |
| `resources` | TEXT | | Recursos |
| `assessment` | TEXT | | Avaliação |
| `times_used` | INTEGER | DEFAULT 0 | Vezes utilizado |
| `tags` | TEXT[] | | Tags |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

---

## 9. Biblioteca

### `library_items`

Catálogo da biblioteca.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `title` | TEXT | NOT NULL | Título |
| `type` | TEXT | CHECK (livro/periodico/dvd/ebook/outro) | Tipo |
| `isbn` | TEXT | | ISBN |
| `author` | TEXT | | Autor |
| `publisher` | TEXT | | Editora |
| `total_copies` | INTEGER | DEFAULT 1 | Total de cópias |
| `available_copies` | INTEGER | DEFAULT 1 | Cópias disponíveis |
| `is_digital` | BOOLEAN | DEFAULT false | Digital |
| `tags` | TEXT[] | | Tags |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `library_loans`

Empréstimos da biblioteca.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `item_id` | UUID | FK → library_items | Item |
| `borrower_id` | UUID | | ID do mutuário |
| `borrower_type` | TEXT | | Tipo (aluno/professor) |
| `loan_date` | DATE | | Data do empréstimo |
| `due_date` | DATE | | Data de devolução |
| `return_date` | DATE | | Data da devolução |
| `status` | TEXT | DEFAULT 'emprestado' | emprestado/devolvido/atrasado/perdido |
| `fine_amount` | NUMERIC | DEFAULT 0 | Multa |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

---

## 10. Gestão de Alunos

### `goals`

Metas dos alunos.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `student_id` | UUID | FK → students | Aluno |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `title` | TEXT | NOT NULL | Título |
| `description` | TEXT | | Descrição |
| `target_metric` | TEXT | | Métrica alvo |
| `current_value` | NUMERIC | DEFAULT 0 | Valor atual |
| `target_value` | NUMERIC | DEFAULT 100 | Valor alvo |
| `progress_percentage` | NUMERIC | DEFAULT 0 | Progresso |
| `milestones` | JSONB | | Marcos |
| `status` | TEXT | DEFAULT 'ativa' | ativa/concluida/cancelada |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `goal_tasks`

Sub-tarefas das metas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `goal_id` | UUID | FK → goals | Meta |
| `student_id` | UUID | FK → students | Aluno |
| `title` | TEXT | NOT NULL | Título |
| `estimated_hours` | NUMERIC | | Horas estimadas |
| `actual_hours` | NUMERIC | | Horas reais |
| `completed_at` | TIMESTAMPTZ | | Conclusão |
| `created_at` | TIMESTAMPTZ | | Criação |

### `occurrences`

Ocorrências disciplinares.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `student_id` | UUID | FK → students | Aluno |
| `type` | TEXT | | Tipo |
| `severity` | TEXT | CHECK (leve/moderada/grave/critica) | Gravidade |
| `description` | TEXT | NOT NULL | Descrição |
| `action_taken` | TEXT | | Ação tomada |
| `guardian_notified` | BOOLEAN | DEFAULT false | Responsável notificado |
| `follow_up_date` | DATE | | Data de acompanhamento |
| `follow_up_notes` | TEXT | | Notas de acompanhamento |
| `reported_by` | UUID | | Quem reportou |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `homework`

Tarefas atribuídas pelo professor.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `subject_id` | UUID | FK → subjects | Disciplina |
| `class_id` | UUID | FK → classes | Turma |
| `title` | TEXT | NOT NULL | Título |
| `description` | TEXT | | Descrição |
| `due_date` | TIMESTAMPTZ | | Data de entrega |
| `estimated_minutes` | INTEGER | | Tempo estimado |
| `status` | TEXT | DEFAULT 'pendente' | pendente/concluido |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `homework_completions`

Conclusão de tarefas.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `homework_id` | UUID | FK → homework | Tarefa |
| `student_id` | UUID | FK → students | Aluno |
| `status` | TEXT | DEFAULT 'pendente' | pendente/concluido |
| `completed_at` | TIMESTAMPTZ | | Conclusão |
| `created_at` | TIMESTAMPTZ | | Criação |

---

## 11. Comunicação e Notificações

### `notifications`

Notificações multi-canal.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `recipient_email` | TEXT | | Destinatário |
| `recipient_name` | TEXT | | Nome do destinatário |
| `recipient_profile_type` | TEXT | | Perfil do destinatário |
| `event_type` | TEXT | | Tipo do evento |
| `title` | TEXT | NOT NULL | Título |
| `body` | TEXT | | Corpo |
| `channels` | TEXT[] | | Canais (app/email) |
| `app_status` | TEXT | DEFAULT 'entregue' | entregue/lida/dispensada |
| `email_status` | TEXT | | pendente/enviado/falhou/dispensado |
| `action_app` | TEXT | | Ação no app |
| `action_label` | TEXT | | Label da ação |
| `metadata` | JSONB | | Dados adicionais |
| `read_at` | TIMESTAMPTZ | | Leitura |
| `dismissed_at` | TIMESTAMPTZ | | Dispensa |
| `created_at` | TIMESTAMPTZ | | Criação |

---

## 12. Enterprise / Multi-Tenant

### `app_settings`

Configurações globais do sistema (singleton).

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | TEXT | PK, DEFAULT 'system' | Singleton key |
| `tenant_id` | UUID | | Tenant |
| `school_name` | TEXT | | Nome da escola |
| `school_address` | TEXT | | Endereço |
| `school_phone` | TEXT | | Telefone |
| `school_email` | TEXT | | Email |
| `school_website` | TEXT | | Website |
| `notification_enrollment` | BOOLEAN | DEFAULT true | Notificar matrículas |
| `notification_document` | BOOLEAN | DEFAULT true | Notificar documentos |
| `notification_message` | BOOLEAN | DEFAULT true | Notificar comunicados |
| `notification_access_reset` | BOOLEAN | DEFAULT true | Notificar reset de acesso |
| `notification_grade` | BOOLEAN | DEFAULT true | Notificar notas |
| `notification_attendance` | BOOLEAN | DEFAULT true | Notificar presença |
| `notification_payment` | BOOLEAN | DEFAULT true | Notificar pagamentos |
| `allow_student_photo_upload` | BOOLEAN | DEFAULT false | Upload de foto |
| `require_guardian_approval` | BOOLEAN | DEFAULT false | Aprovação do responsável |
| `primary_color` | TEXT | DEFAULT '#3b82f6' | Cor primária |
| `language` | TEXT | DEFAULT 'pt-BR' | Idioma |
| `timezone` | TEXT | DEFAULT 'America/Sao_Paulo' | Fuso horário |
| `created_at` | TIMESTAMPTZ | | Criação |
| `updated_at` | TIMESTAMPTZ | | Atualização |

### `audit_logs`

Log de auditoria completo.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `entity_table` | TEXT | NOT NULL | Tabela afetada |
| `record_id` | UUID | NOT NULL | ID do registro |
| `action` | TEXT | CHECK (create/update/delete) | Ação |
| `actor_id` | UUID | | ID do ator |
| `actor_email` | TEXT | | Email do ator |
| `actor_type` | TEXT | | Tipo do ator |
| `actor_ip` | TEXT | | IP do ator |
| `changed_fields` | TEXT[] | | Campos alterados |
| `previous_record` | JSONB | | Snapshot anterior |
| `new_record` | JSONB | | Snapshot novo |
| `metadata` | JSONB | | Metadados |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Data da operação |

### `observability_logs`

Logs de observabilidade frontend/backend.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `channel` | TEXT | CHECK (frontend/backend) | Canal |
| `event_type` | TEXT | | Tipo do evento |
| `level` | TEXT | DEFAULT 'info' | info/warning/error/critical |
| `trace_id` | TEXT | | ID de rastreamento |
| `operation` | TEXT | | Operação |
| `source` | TEXT | | Origem |
| `route` | TEXT | | Rota |
| `message` | TEXT | | Mensagem |
| `actor_id` | UUID | | Ator |
| `actor_email` | TEXT | | Email do ator |
| `context` | JSONB | | Contexto |
| `created_at` | TIMESTAMPTZ | | Criação |

### `system_events`

Event sourcing / fila de jobs.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `tenant_id` | UUID | | Tenant |
| `event_type` | TEXT | | Tipo do evento |
| `aggregate_type` | TEXT | | Tipo do agregado |
| `aggregate_id` | UUID | | ID do agregado |
| `payload` | JSONB | | Dados |
| `status` | TEXT | DEFAULT 'pending' | pending/processing/processed/failed/discarded |
| `idempotency_key` | TEXT | UNIQUE | Chave de idempotência |
| `created_at` | TIMESTAMPTZ | | Criação |
| `processed_at` | TIMESTAMPTZ | | Processamento |

### `idempotency_keys`

Chaves de idempotência para deduplicação de requests.

| Coluna | Tipo | Constraints | Descrição |
|--------|------|-------------|-----------|
| `id` | UUID | PK | ID |
| `scope` | TEXT | | Escopo |
| `idempotency_key` | TEXT | | Chave |
| `request_hash` | TEXT | | Hash do request |
| `status` | TEXT | | Status |
| `response_code` | INTEGER | | Código de resposta |
| `response_body` | JSONB | | Corpo da resposta |
| `locked_until` | TIMESTAMPTZ | | Trava temporal |
| `created_at` | TIMESTAMPTZ | | Criação |

**Constraints**: UNIQUE(tenant_id, scope, idempotency_key)
