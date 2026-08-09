# Triggers e Funções

## Funções de Trigger

### `set_updated_at()`

Atualiza automaticamente a coluna `updated_at` para `NOW()` em qualquer UPDATE.

**Aplicada em**: 35+ tabelas (todas as tabelas com coluna `updated_at`)

```sql
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

### `generate_registration_number()`

Gera automaticamente o número de matrícula no formato `RA{YEAR}{NNNNN}`.

**Aplicada em**: `students`

```sql
-- Sequência: students_ra_seq
-- Formato: RA202600001, RA202600002, ...
```

---

### `create_audit_log_entry()`

Cria registro completo de auditoria após INSERT, UPDATE ou DELETE.

**Aplicada em**: 25+ tabelas

**Tabelas auditadas**:
- `user_profiles`, `students`, `teachers`, `subjects`, `classes`
- `attendance`, `grades`, `assignments`, `submissions`
- `messages`, `events`, `schedules`
- `class_diary`, `lesson_plans`
- `library_items`, `library_loans`
- `goals`, `goal_tasks`, `occurrences`
- `app_settings`, `teacher_calendar_events`
- `homework`, `homework_completions`, `direct_messages`

**Dados gravados em `audit_logs`**:
- `entity_table`: Nome da tabela
- `record_id`: ID do registro afetado
- `action`: `create`, `update` ou `delete`
- `actor_id`, `actor_email`, `actor_type`: Quem executou
- `actor_ip`: IP de origem (via `audit_request_header`)
- `changed_fields`: Array com nomes das colunas alteradas
- `previous_record`: Snapshot JSONB antes da operação
- `new_record`: Snapshot JSONB após a operação

**Resolução do Ator**:
```sql
-- Tenta extrair de headers customizados
actor_email := audit_request_header('x-audit-actor-email');
actor_type := audit_request_header('x-audit-actor-type');
-- Fallback para JWT claims
IF actor_email IS NULL THEN
  actor_email := auth.jwt() ->> 'email';
END IF;
```

---

### `enforce_direct_message_read_only_update()`

Impede que não-participantes modifiquem mensagens diretas.

**Aplicada em**: `direct_messages`

```sql
-- Apenas o destinatário pode marcar como lida
-- Apenas o remetente pode editar
-- Delete é soft delete (seta deleted_at)
```

---

### Sync Triggers para `chat_academic_groups`

Mantêm automaticamente os participantes de conversas acadêmicas sincronizados.

**Aplicadas em**: `schedules`, `students`, `classes`, `subjects`, `teachers`, `user_profiles`

**Comportamento**:
- Quando uma turma/disciplina/professor é criado ou atualizado, sincroniza participantes
- Quando um aluno é adicionado/removido de uma turma, atualiza participantes
- Quando o perfil de um professor muda, atualiza participantes

---

## Resumo de Triggers por Tabela

| Tabela | Triggers |
|--------|----------|
| `students` | `set_updated_at`, `generate_registration_number`, `create_audit_log_entry`, sync_academic_groups |
| `teachers` | `set_updated_at`, `create_audit_log_entry`, sync_academic_groups |
| `classes` | `set_updated_at`, `create_audit_log_entry`, sync_academic_groups |
| `subjects` | `set_updated_at`, `create_audit_log_entry`, sync_academic_groups |
| `schedules` | `set_updated_at`, `create_audit_log_entry`, sync_academic_groups |
| `user_profiles` | `set_updated_at`, `create_audit_log_entry`, sync_academic_groups |
| `grades` | `set_updated_at`, `create_audit_log_entry` |
| `attendance` | `set_updated_at`, `create_audit_log_entry` |
| `assignments` | `set_updated_at`, `create_audit_log_entry` |
| `submissions` | `set_updated_at`, `create_audit_log_entry` |
| `messages` | `set_updated_at`, `create_audit_log_entry` |
| `direct_messages` | `set_updated_at`, `create_audit_log_entry`, `enforce_direct_message_read_only_update` |
| `events` | `set_updated_at`, `create_audit_log_entry` |
| `app_settings` | `set_updated_at`, `create_audit_log_entry` |
| `library_items` | `set_updated_at`, `create_audit_log_entry` |
| `library_loans` | `set_updated_at`, `create_audit_log_entry` |
| `goals` | `set_updated_at`, `create_audit_log_entry` |
| `goal_tasks` | `set_updated_at`, `create_audit_log_entry` |
| `occurrences` | `set_updated_at`, `create_audit_log_entry` |
| `homework` | `set_updated_at`, `create_audit_log_entry` |
| `homework_completions` | `set_updated_at`, `create_audit_log_entry` |
| `teacher_calendar_events` | `set_updated_at`, `create_audit_log_entry` |
| `class_diary` | `set_updated_at`, `create_audit_log_entry` |
| `lesson_plans` | `set_updated_at`, `create_audit_log_entry` |
