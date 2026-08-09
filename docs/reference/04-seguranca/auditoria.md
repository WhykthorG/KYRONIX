# Sistema de Auditoria

## Visão Geral

O sistema de auditoria registra automaticamente todas as operações CRUD em 25+ tabelas através de triggers de banco de dados. As entradas são gravadas na tabela `audit_logs`.

## Fluxo de Auditoria

```mermaid
sequenceDiagram
    participant App as Aplicação
    participant Trigger as AFTER Trigger
    participant Func as audit_changed_fields()
    participant Audit as audit_logs

    App->>Tabela: INSERT/UPDATE/DELETE
    Tabela->>Trigger: Fires AFTER trigger
    Trigger->>Func: Comparar snapshots (old vs new)
    Func-->>Trigger: Array de campos alterados
    Trigger->>Trigger: Extrair actor (email, type, IP)
    Trigger->>Audit: INSERT com dados completos
```

## Campos Gravados em `audit_logs`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | ID único do log |
| `tenant_id` | UUID | Tenant |
| `entity_table` | TEXT | Nome da tabela afetada |
| `record_id` | UUID | ID do registro |
| `action` | TEXT | `create`, `update` ou `delete` |
| `actor_id` | UUID | ID do usuário |
| `actor_email` | TEXT | Email do usuário |
| `actor_type` | TEXT | Tipo de perfil |
| `actor_ip` | TEXT | IP de origem |
| `changed_fields` | TEXT[] | Campos alterados (apenas UPDATE) |
| `previous_record` | JSONB | Snapshot antes da operação |
| `new_record` | JSONB | Snapshot após a operação |
| `metadata` | JSONB | Dados adicionais |
| `created_at` | TIMESTAMPTZ | Data/hora da operação |

## Resolução do Ator

O trigger tenta extrair o ator de múltiplas fontes:

```sql
-- 1. Headers customizados (via proxy)
actor_email := audit_request_header('x-audit-actor-email');
actor_type := audit_request_header('x-audit-actor-type');

-- 2. JWT claims (fallback)
IF actor_email IS NULL THEN
  actor_email := auth.jwt() ->> 'email';
END IF;

-- 3. IP de origem
actor_ip := audit_request_header('x-forwarded-for');
```

## Função `audit_changed_fields()`

Compara dois snapshots JSONB e retorna array com nomes das colunas que mudaram:

```sql
-- Exemplo: UPDATE students SET full_name = 'Novo Nome' WHERE id = '...'
-- changed_fields: ['full_name']
-- previous_record: { "full_name": "Nome Antigo", ... }
-- new_record: { "full_name": "Novo Nome", ... }
```

A função exclui `updated_at` da comparação (sempre muda).

## Tabelas Auditadas (25+)

| Tabela | Ações Auditadas |
|--------|-----------------|
| `user_profiles` | create, update, delete |
| `students` | create, update, delete |
| `teachers` | create, update, delete |
| `subjects` | create, update, delete |
| `classes` | create, update, delete |
| `attendance` | create, update |
| `grades` | create, update |
| `assignments` | create, update, delete |
| `submissions` | create, update |
| `messages` | create, update |
| `events` | create, update, delete |
| `schedules` | create, update, delete |
| `class_diary` | create, update |
| `lesson_plans` | create, update, delete |
| `library_items` | create, update, delete |
| `library_loans` | create, update |
| `goals` | create, update, delete |
| `goal_tasks` | create, update, delete |
| `occurrences` | create, update |
| `app_settings` | update |
| `teacher_calendar_events` | create, update, delete |
| `homework` | create, update, delete |
| `homework_completions` | create, update |
| `direct_messages` | create, update |

## Consultando Logs

```sql
-- Últimas 10 operações em uma tabela
SELECT * FROM audit_logs
WHERE entity_table = 'students'
ORDER BY created_at DESC
LIMIT 10;

-- Operações de um usuário específico
SELECT * FROM audit_logs
WHERE actor_email = 'admin@escola.com'
ORDER BY created_at DESC;

-- Mudanças em um registro específico
SELECT * FROM audit_logs
WHERE entity_table = 'grades'
  AND record_id = 'uuid-da-nota'
ORDER BY created_at DESC;

-- Operações de create (inserções)
SELECT * FROM audit_logs
WHERE action = 'create'
  AND entity_table = 'students'
ORDER BY created_at DESC;
```

## Auditoria Client-Side

O endpoint `POST /api/audit/events` permite que o frontend registre eventos de auditoria:

```json
{
  "eventType": "user_login",
  "metadata": { "method": "email_password" }
}
```

Eventos permitidos: `user_login`, `user_logout`, `file_upload`, `enrollment_created`.

Eventos server-side (`backend_api_error`, `backend_call_state`) são rejeitados com 403.

## Retenção

Logs de auditoria são mantidos indefinidamente (sem TTL automático). Para conformidade, considere implementar:
- Arquivamento mensal de logs antigos
- Exportação periódica para storage frio
- Política de retenção de 5-7 anos
