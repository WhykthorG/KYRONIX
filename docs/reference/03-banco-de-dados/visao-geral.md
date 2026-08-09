# Banco de Dados — Visão Geral

## Stack

- **Engine**: PostgreSQL via Supabase Cloud
- **Schema**: `supabase/schema.sql` (3951 linhas, ~39 tabelas)
- **Migrações**: 53 arquivos `migration_*.sql`
- **Extensões**: `pg_trgm` (busca fuzzy com trigramas)

## Convenções

### Nomenclatura
- **Tabelas**: snake_case plural (`students`, `user_profiles`, `audit_logs`)
- **Colunas**: snake_case (`full_name`, `created_at`, `tenant_id`)
- **Funções**: snake_case (`current_tenant_id`, `audit_changed_fields`)
- **Índices**: `idx_<tabela>_<colunas>` ou `<tabela>_<colunas>_key` para únicos

### Tipos de Dados
- **IDs**: `UUID` com `gen_random_uuid()` como default
- **Timestamps**: `TIMESTAMPTZ` (timezone-aware)
- **Textos longos**: `TEXT` (não `VARCHAR`)
- **Dados flexíveis**: `JSONB` para endereços, attachments, metadata
- **Arrays**: `UUID[]` para listas de IDs (ex: `teacher_ids`, `subject_ids`)
- **Booleans**: `BOOLEAN` com default `false`

### Padrões Recorrentes

| Padrão | Implementação |
|--------|---------------|
| Multi-tenancy | Coluna `tenant_id` UUID em todas as tabelas sensíveis |
| Auditing | Trigger AFTER INSERT/UPDATE/DELETE → `audit_logs` |
| Auto-update | Trigger `set_updated_at()` em 35+ tabelas |
| Soft delete | Coluna `deleted_at` (apenas em `direct_messages`) |
| Status | Colunas `status` com CHECK constraints (ex: `ativo/inativo/pendente`) |

## Estrutura de Schema

```sql
-- Funções auxiliares (sem dependências de tabela)
CREATE FUNCTION set_updated_at()           -- Trigger de timestamp
CREATE FUNCTION current_tenant_id()        -- Extrai tenant do JWT/header
CREATE FUNCTION tenant_matches_current()   -- Verifica tenant
CREATE FUNCTION audit_request_header()     -- Lê headers customizados
CREATE FUNCTION audit_changed_fields()     -- Compara snapshots
CREATE FUNCTION normalize_chat_participant_email()  -- Normaliza email

-- Tabelas (39)
-- ... ver schema-completo.md

-- Triggers
-- set_updated_at() em 35+ tabelas
-- generate_registration_number() em students
-- create_audit_log_entry() em 25+ tabelas
-- enforce_direct_message_read_only_update() em direct_messages
-- Sync triggers para chat_academic_groups em 6 tabelas

-- RLS Policies
-- Habilitado em todas as 39 tabelas
-- Padrões: profile-based, permission-based, tenant-scoped, self-access
```

## RPCs (Stored Procedures)

| RPC | Propósito |
|-----|-----------|
| `search_workspace(query, limit, max)` | Busca global cross-entity com RBAC |
| `dashboard_summary()` | Contagens agregadas do dashboard |
| `list_guardian_portal_students()` | Alunos vinculados ao responsável |
| `admin_create_enrollment_transaction(...)` | Matrícula atômica (aluno + perfil + auth) |
| `admin_cleanup_enrollment_transaction(...)` | Rollback de matrícula |
| `refresh_report_card()` | Atualiza view materializada |
| `get_student_report_card(student_id)` | Retorna boletim do aluno |

## Materialized View

- `mv_student_report_card`: View materializada com notas e presença pré-computadas por aluno/disciplina/bimestre/ano. Atualizada via RPC `refresh_report_card()`.

## Storage

- **Bucket**: `project-wg-files` (privado, `public=false`)
- **Paths permitidos**:
  - `attachments/` — Documentos de alunos
  - `submissions/{uid}/` — Entregas de tarefas
  - `diary/` — Diário de classe
  - `chat-voice/direct/{email}/` — Áudio do chat
  - `chat-recordings/recordings/{sessionId}/` — Gravações de chamadas
- **Validação**: Funções `storage_extract_known_path` e `storage_file_array_is_valid`
- **RLS**: Políticas por perfil em `storage.objects`
