# Análise dos Arquivos SQL do Supabase — KYRONIX S.E.N.O

**Data da análise:** 03/08/2026  
**Diretório analisado:** `C:\Users/Home/Desktop/TCC/supabase\`  
**Total de arquivos SQL:** 59

---

## Arquitetura Geral

| Métrica | Valor |
|---|---|
| Arquivo base (`schema.sql`) | 3.551 linhas / 39 tabelas |
| Arquivos de migração | 25 arquivos (`migration_*.sql`) |
| Arquivos combinados/duplicados | 3 (`completo.sql`, `UPDATE.sql`, `a_junção`) |
| Arquivos de seed/acesso | 7 (`seed_*`, `acesso_*`, `create_student_access.sql`) |
| Arquivo de normalização | 1 (`normalized_schema_5nf.sql`) |
| Arquivo de teste/reset | 1 (`reset_test_environment.sql`) |

**Domínios de negócio:** Identidade/Usuários, Acadêmico (alunos/professores/turmas/disciplinas), Avaliações/Notas, Diário/Planos, Comunicação (mensagens/chat/chamadas), Calendário/Eventos, Biblioteca, Metas, Ocorrências, Certificados, Estágio, Laboratórios, TCC, Documentos/Assinaturas, Segurança/Proxy, Schedule Planner, Sistema/Infra.

**Padrões recorrentes em cada migração:** definição de CHECK constraints → triggers `updated_at` → índices → RLS enable → políticas (staff/student/guardian) → RPCs com `SECURITY DEFINER` → `REVOKE/GRANT` para `authenticated`.

---

## Bugs Críticos

### 1. Erro de sintaxe SQL — `migration_tcc.sql:96`

```sql
CREATE INDEX IF IF NOT EXISTS idx_tcc_projects_phase ON tcc_projects(phase);
--           ^^^ erro: duplo "IF"
```

Esta linha causará **falha de compilação** da migração. A sintaxe correta é `CREATE INDEX IF NOT EXISTS`.

### 2. Extensão `uuid-ossp` ausente — `schema.sql` e 5 migrations

O `schema.sql` (linha 14) cria apenas a extensão `pg_trgm`, mas usa `uuid_generate_v4()` (função da extensão `uuid-ossp`) nas tabelas `audit_logs` (linha 174), `notifications` (linha 829), `system_events` (linha 863) e `idempotency_keys` (linha 887). As migrations `migration_audit_logs.sql`, `migration_security_request_controls.sql`, `migration_guardian_portal_mvp.sql`, `migration_notifications_base.sql` e `migration_enterprise_data_base.sql` também usam `uuid_generate_v4()` sem criar a extensão.

**Consequência:** `function uuid_generate_v4() does not exist` — tabelas críticas (audit, notifications, system events) não podem ser criadas.

### 3. Tabela `class_enrollments` não definida no schema base

`migration_assessments_improvements.sql:216` referencia `class_enrollments` na função `get_eligible_students_for_second_chance()`, mas essa tabela **existe apenas em `normalized_schema_5nf.sql:242`** — não está em `schema.sql` ou em nenhuma migration. A função falhará com `relation "class_enrollments" does not exist` se aplicada em ambiente baseado em `schema.sql`.

### 4. Permissões ausentes na matriz RBAC — impacto em 6 domínios

As seguintes permissões são usadas em políticas RLS mas **não estão definidas** na função `auth_permissions_for_profile()` em nenhum arquivo (`schema.sql:1964` ou `migration_rbac_permissions.sql:16`):

| Permissão | Usada em | Consequência |
|---|---|---|
| `tcc.write` | `migration_tcc.sql:138-246` (10 políticas) | Bloqueio total de CRUD em todas as tabelas de TCC |
| `internships.write` | `migration_internships.sql` (8 políticas) | Bloqueio total de CRUD em estágios |
| `internship_companies.write` | `migration_internships.sql:151-170` | Bloqueio total de escrita em supervisors |
| `laboratories.write` | `migration_laboratories.sql` (6 políticas) | Bloqueio total de CRUD em laboratórios |
| `courses.write` | `migration_courses_series.sql:109-128` | Bloqueio total de escrita em cursos/séries |
| `schedules.*` (5 permissões) | Schedule planner migrations | Bloqueio total do planejador de horários |

**Consequência:** Todos os usuários (alunos, professores, coordenadores, secretários, administradores) terão acesso **negado** a TCC, estágios, laboratórios, cursos e schedule planner via RLS, a menos que usem `service_role`.

### 5. Inconsistência de permissão — `migration_internships.sql:151`

As políticas de **escrita** para `internship_supervisors` usam `auth_has_permission('internship_companies.write')` (erro de copy-paste), enquanto as demais tabelas de estágio usam `auth_has_permission('internships.write')`. Isso significa que apenas quem tem permissão de **empresas** de estágio consegue gerenciar **supervisores**.

---

## Problemas de Consistência / Manutenção

### 6. Definições duplicadas de funções core

Funções como `auth_profile_type()`, `auth_permissions_for_profile()`, `tenant_matches_current()`, `audit_changed_fields()` e `create_audit_log_entry()` são definidas tanto em `schema.sql` quanto em migrations individuais (`migration_security_baseline.sql`, `migration_rbac_permissions.sql`, `migration_audit_logs.sql`, `migration_tenant_scope_enforcement.sql`). O uso de `CREATE OR REPLACE` evita erros em runtime, mas cria risco de **drift** — se uma versão for atualizada e outra não, o comportamento dependerá da ordem de aplicação.

### 7. Inconsistência de schema no `audit_logs`

| Campo | `schema.sql` (linha 174) | `migration_audit_logs.sql` (linha 4) |
|---|---|---|
| `tenant_id` | Incluído (UUID) | **Ausente** |
| `audit_changed_fields()` | Versão com `updated_at` exclusion (linha 75) | Versão idêntica (linha 33) |
| `create_audit_log_entry()` | Inclui `tenant_id` no INSERT (linha 2078) | Não inclui `tenant_id` (linha 97) |

### 8. Inconsistência de status no `user_profiles`

Documentado em `docs/banco-de-dados.md:342`: o `CHECK` no schema permite `ativo`, `inativo`, `pendente`, mas o frontend (`UserManagement.jsx`) usa `suspenso`. Persistir este status causará violação de constraint.

### 9. Arquivos combinados duplicados

Três arquivos (`completo.sql` 138KB, `UPDATE.sql` 91KB, `a_junção` 133KB) contêm versões unificadas do schema com conteúdo sobreposto, mas sem clareza sobre ordem de aplicação ou qual é a fonte de verdade. Isso cria ambiguidade na pipeline de migração.

### 10. Corrupção de encoding em comentários

Migrações com cabeçalhos de comentário corrompidos (mojibake): `migration_security_baseline.sql`, `migration_security_request_controls.sql`, `migration_guardian_portal_mvp.sql`, `migration_chat_realtime_suite.sql`, `migration_schedule_planner_module.sql`, `migration_search_workspace_rpc.sql`. O código SQL está íntegro — apenas os comentários estão ilegíveis.

---

## Resumo das Recomendações — IMPLEMENTADAS

| # | Prioridade | Ação | Arquivos Modificados | Status |
|---|---|---|---|---|
| 1 | **Crítica** | Corrigido `IF IF` → `IF` | `migration_tcc.sql:96` | ✅ Concluída |
| 2 | **Crítica** | Adicionado `CREATE EXTENSION "uuid-ossp"` | `schema.sql:14`, `completo.sql:17`, `UPDATE.sql:16`, `a_junção:17` | ✅ Concluída |
| 3 | **Crítica** | Adicionada tabela `class_enrollments` + trigger + índices + RLS + políticas | `schema.sql`, audit trigger list | ✅ Concluída |
| 4 | **Crítica** | Adicionadas 11 permissões faltando à matriz `auth_permissions_for_profile()` | `schema.sql:2000-2010`, `migration_rbac_permissions.sql:32-175` | ✅ Concluída |
| 5 | **Alta** | Corrigida permissão `internship_companies.write` → `internships.write` em supervisors | `migration_internships.sql:164-171` | ✅ Concluída |
| 6 | **Média** | Adicionados comentários de fonte canônica em definições duplicadas | 5 arquivos de migration | ✅ Concluída |
| 7 | **Média** | Adicionado `suspenso` aos CHECK constraints de `user_profiles.status` e `students.enrollment_status` | `schema.sql:123`, `schema.sql:243`, `migration_enrollment_lock.sql:14` | ✅ Concluída |
| 8 | **Baixa** | Adicionado aviso de dump em arquivos combinados + `README.md` criado | `completo.sql`, `UPDATE.sql`, `a_junção`, `README.md` | ✅ Concluída |
| 9 | **Baixa** | Corrigida encoding (mojibake) em 55 arquivos | Todos os arquivos `*.sql` | ✅ Concluída |

### Permissões adicionadas à matriz RBAC

| Permissão | Roles adicionadas |
|---|---|
| `schedules.respond` | professor, secretario, coordenador, administrador |
| `courses.write` | secretario, coordenador, administrador |
| `internships.write` | secretario, coordenador, administrador |
| `laboratories.write` | secretario, coordenador, administrador |
| `tcc.write` | coordenador, administrador |
| `internship_companies.write` | coordenador, administrador |
| `schedules.manage` | coordenador, administrador |
| `schedules.audit` | coordenador, administrador |
| `schedules.publish` | coordenador, administrador |
| `schedules.view` | coordenador, administrador |

### Novo arquivo criado

- **`README.md`** — Documenta a estrutura de arquivos, ordem de aplicação e dependências.
