# Supabase SQL Scripts — KYRONIX S.E.N.O

> **Fonte de verdade:** `schema.sql` é o script base canônico.  
> As migrações `migration_*.sql` são aplicadas incrementalmente após `schema.sql`.  
> Os arquivos combinados (`completo.sql`, `UPDATE.sql`, `a_junção`) são **arquivos de backup/dump** e **não** devem ser usados em pipelines de migração.

## Estrutura de Arquivos

### Script Base Canônico
| Arquivo | Linhas | Descrição |
|---|---|---|
| `schema.sql` | ~3.500 | Schema base unificado — aplicar primeiro. Cria tabelas core, funções, RLS, políticas e auditoria. |

### Migrações Incrementais (aplicar após `schema.sql`, em ordem numérica)
| Arquivo | Linhas | Domínio |
|---|---|---|
| `migration_tcc.sql` | ~247 | TCC / Projeto Integrador |
| `migration_internships.sql` | ~275 | Estágio Supervisionado |
| `migration_laboratories.sql` | ~217 | Laboratórios |
| `migration_courses_series.sql` | ~131 | Cursos e Séries |
| `migration_library_improvements.sql` | ~192 | Melhorias na Biblioteca (reservas, multas) |
| `migration_assessments_improvements.sql` | ~207 | Segunda chamada, conselhos de classe |
| `migration_enrollment_transaction.sql` | ~211 | Matrícula transacional (RPC) |
| `migration_enrollment_lock.sql` | ~107 | Trancamento de matrícula |
| `migration_chat_realtime_suite.sql` | ~335 | Chat em tempo real (conversas, chamadas, mídia) |
| `migration_chat_academic_groups.sql` | ~580 | Grupos acadêmicos no chat |
| `migration_security_baseline.sql` | ~269 | Funções de segurança, triggers de auditoria, validação de tenant |
| `migration_rbac_permissions.sql` | ~335 | Sistema de permissões granulares (RBAC) |
| `migration_security_request_controls.sql` | ~286 | Controle de requisições, bloqueio de IP |
| `migration_permissions_hardening.sql` | ~121 | Aperfeiçoamento de políticas de mensagens |
| `migration_guardian_portal_mvp.sql` | ~102 | Portal do responsável |
| `migration_tenant_scope_enforcement.sql` | ~85 | Aplicação de escopo de tenant |
| `migration_schedule_planner_module.sql` | ~462 | Planejador de horários (módulo base) |
| `migration_schedule_planner_enterprise.sql` | ~330 | Planejador de horários (recursos enterprise) |
| `migration_search_workspace_rpc.sql` | ~406 | Busca global no workspace |
| `migration_storage_secure_files.sql` | ~170 | Funções de segurança para storage |
| `migration_signatures.sql` | ~53 | Assinatura eletrônica |
| `migration_student_photo_requests.sql` | ~205 | Solicitações de foto de aluno |
| `migration_user_management_improvements.sql` | ~42 | Melhorias no gerenciamento de usuários |
| `migration_audit_logs.sql` | ~161 | Tabela de auditoria e triggers |
| `migration_audit_logs_action_fix.sql` | ~121 | Correção de action check em audit_logs |
| `migration_fix_audit_logs_action_check.sql` | ~228 | Correção de action check em audit_logs |
| `migration_fix_security_request_scope_key.sql` | ~112 | Correção de scope key em security_request_windows |
| `migration_certificates.sql` | ~63 | Certificados |
| `migration_grades_gradebook.sql` | ~36 | Grade book |
| `migration_absence_alerts.sql` | ~74 | Alertas de ausência |
| `migration_notifications_base.sql` | ~60 | Sistema de notificações |
| `migration_messages_student_policy.sql` | ~17 | Política de mensagens para alunos |
| `migration_app_settings.sql` | ~32 | Configurações do sistema |
| `migration_assignment_views.sql` | ~29 | Visualizações de atividades |
| `migration_student_rg.sql` | ~21 | RG do aluno |
| `migration_user_shell_background_preferences.sql` | ~47 | Preferências de background do shell |
| `migration_tooltip_preferences.sql` | ~14 | Preferências de tooltip |
| `migration_proxy_tenant_header_bootstrap.sql` | ~45 | Bootstrap de header de tenant |
| `migration_storage_secure_files.sql` | ~170 | Funções de segurança para arquivos no storage |
| `migration_chat_call_hardening.sql` | ~11 | Índices para chamadas de chat |
| `migration_group_work_limits.sql` | ~5 | Limites de trabalho em grupo |

### Arquivos Combinados (BACKUP — não usar em migração)
| Arquivo | Linhas | Descrição |
|---|---|---|
| `completo.sql` | ~2.200 | Dump completo — duplica conteúdo de `schema.sql` + migrations. |
| `UPDATE.sql` | ~2.300 | Outro dump atualizado — duplica conteúdo de `schema.sql`. |
| `a_junção` | ~133KB | Arquivo combinado sem extensão `.sql` — dump alternativo. |

> **Aviso:** Estes arquivos existem como referência histórica. **Não aplicar junto com `schema.sql`** — causará conflitos de objeto duplicado.

### Arquivo de Normalização Alternativo
| Arquivo | Linhas | Descrição |
|---|---|---|
| `normalized_schema_5nf.sql` | ~960 | Versão normalizada (5NF) do schema — inclui `class_enrollments` e `class_offerings`. Referência apenas. |

### Arquivos de Seed e Acesso
| Arquivo | Linhas | Descrição |
|---|---|---|
| `reset_test_environment.sql` | ~727 | Script para reset de ambiente de teste |
| `seed_aluno_exemplo.sql` | ~188 | Dados de exemplo: aluno |
| `seed_professor_quimica_andre_miranda.sql` | ~414 | Dados de exemplo: professor + dados |
| `create_student_access.sql` | ~175 | Função para criar acesso de aluno |
| `acesso_admin_chiristian_guilherme.sql` | ~194 | Acesso admin: Christian |
| `acesso_mariana_alves_ferreira.sql` | ~162 | Acesso admin: Mariana |
| `acesso_rogerinho_carneirinho_lealzinho.sql` | ~167 | Acesso admin: Rogerinho |
| `manual_user_shell_background_preferences.sql` | ~47 | Preferências manuais de shell |

## Ordem de Aplicação Recomendada

1. `schema.sql` (base)
2. Migrations em ordem numérica (conforme lista acima)

## Dependências Conhecidas

- `uuid-ossp` extension é necessária (criada em `schema.sql` após correção).
- Funções core (`auth_profile_type()`, `auth_has_permission()`, `current_tenant_id()`, etc.) são definidas em `schema.sql`. Migrations que redefinem estas funções usam `CREATE OR REPLACE` para compatibilidade standalone.
-