# Migrações do Banco de Dados

## Visão Geral

O projeto usa migrações SQL manuais no Supabase (não um ORM migration runner). Cada migração é um arquivo `migration_*.sql` em `supabase/`.

## Como Criar uma Nova Migração

```bash
# Criar arquivo de migração
supabase migration new nome_da_migracao

# Editar o arquivo gerado em supabase/migration_*.sql

# Aplicar ao banco
supabase db push
```

**Ou** manualmente:
1. Criar arquivo `supabase/migration_<timestamp>_nome.sql`
2. Escrever o SQL da migração
3. Aplicar via Supabase Dashboard → SQL Editor

## Convencões de Migração

- **Nome**: `migration_<descrição>.sql` (snake_case)
- **Ordem**: Aplicada na ordem alfabética/timestamp
- **Idempotência**: Usar `IF NOT EXISTS` / `IF EXISTS` sempre que possível
- **RLS**: Habilitar RLS em novas tabelas
- **Triggers**: Adicionar `set_updated_at` em tabelas com `updated_at`
- **Auditing**: Adicionar trigger de audit em tabelas sensíveis

## Histórico de Migrações

### Infraestrutura Base
| Migração | Propósito |
|----------|-----------|
| `migration_app_settings` | Tabela `app_settings` (singleton de configurações) |
| `migration_audit_logs` | Tabela `audit_logs` + trigger `create_audit_log_entry` em 24 tabelas |
| `migration_audit_logs_action_fix` | Correção do CHECK constraint de action |

### Segurança e RBAC
| Migração | Propósito |
|----------|-----------|
| `migration_security_baseline` | Políticas RLS iniciais (profile-based) |
| `migration_rbac_permissions` | Funções `auth_permissions_for_profile()` / `auth_has_permission()` |
| `migration_permissions_hardening` | Endurecimento das políticas com helpers de permissão |
| `migration_tenant_scope_enforcement` | Função `tenant_matches_current()` + endurecimento tenant |
| `migration_proxy_tenant_header_bootstrap` | Bootstrap de `current_tenant_id()` a partir de headers |
| `migration_security_request_controls` | Controles de segurança por request (rate limiting) |
| `migration_security_request_scope_key` | Correção do escopo de idempotency keys |

### Chat e Comunicação
| Migração | Propósito |
|----------|-----------|
| `migration_chat_realtime_suite` | Tabelas de chat: conversations, participants, calls, signals, recordings |
| `migration_chat_realtime_publication` | Configuração de Realtime no Supabase |
| `migration_chat_direct_conversation_dedup` | Coluna `direct_key` + índice único |
| `migration_chat_call_hardening` | Índices de performance nas tabelas de call |
| `migration_chat_academic_groups` | Tabela `chat_academic_groups` + sync triggers |

### Enterprise / Multi-Tenancy
| Migração | Propósito |
|----------|-----------|
| `migration_enterprise_data_base` | Colunas `tenant_id` + tabelas `system_events` e `idempotency_keys` |
| `migration_hardening_enterprise` | Índices tenant-scoped + constraints de integridade |

### Notificações
| Migração | Propósito |
|----------|-----------|
| `migration_notifications_base` | Tabela `notifications` + toggles em `app_settings` |

### Funcionalidades Acadêmicas
| Migração | Propósito |
|----------|-----------|
| `migration_guardian_portal_mvp` | Tabela `guardian_student_links` + RPC `list_guardian_portal_students` |
| `migration_enrollment_transaction` | RPCs de matrícula atômica |
| `migration_enrollment_lock` | Trava de matrícula |
| `migration_grades_gradebook` | Melhorias de notas e boletim |
| `migration_assignment_views` | Tabela `assignment_views` |
| `migration_group_work_limits` | Constraints de tamanho de grupo |
| `migration_student_rg` | Campo RG do aluno |
| `migration_student_photo_requests` | Solicitações de foto do aluno |

### Módulos Especializados
| Migração | Propósito |
|----------|-----------|
| `migration_internships` | Rastreamento de estágios |
| `migration_laboratories` | Gestão de laboratórios |
| `migration_library_improvements` | Melhorias da biblioteca |
| `migration_library_item_game_type` | Tipo "jogo" para itens da biblioteca |
| `migration_courses_series` | Séries/sequências de cursos |
| `migration_certificates` | Tabela `certificates` |
| `migration_tcc` | Rastreamento de TCC |
| `migration_signatures` | Assinaturas digitais |
| `migration_schedule_planner_module` | Módulo de planejamento de horários |
| `migration_schedule_planner_enterprise` | Planejador enterprise |

### UI e Preferências
| Migração | Propósito |
|----------|-----------|
| `migration_tooltip_preferences` | Preferências de tooltip por usuário |
| `migration_user_shell_background_preferences` | Fundo do desktop shell |

### Melhorias
| Migração | Propósito |
|----------|-----------|
| `migration_user_management_improvements` | Melhorias na gestão de usuários |
| `migration_absence_alerts` | Alertas de ausência |
| `migration_assessments_improvements` | Melhorias em avaliações |
| `migration_messages_student_policy` | Refinamento de política de mensagens para alunos |
| `migration_search_workspace_rpc` | RPC de busca global no workspace |

## Seed Data

| Arquivo | Propósito |
|---------|-----------|
| `seed_aluno_exemplo.sql` | Aluno teste "Mariana Alves Ferreira" |
| `seed_professor_quimica_andre_miranda.sql` | Professor de química teste |
