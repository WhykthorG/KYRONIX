# Banco de Dados e Seguranca

> **Ultima verificacao**: 2026-07-17
> **Schema principal**: `supabase/schema.sql` (39 tabelas)
> **Tabelas adicionadas por migracoes**: 26 tabelas adicionais

## Resumo do Schema

| Metrica | Valor |
|---|---|
| Tabelas no schema.sql | 39 |
| Tabelas em migracoes | 26+ |
| Total de tabelas | 65+ |
| RPCs | 10+ funcoes |
| Triggers | 40+ triggers |
| Indices | 50+ indices |

## Tabelas Principais por Dominio

### Identidade e Configuracao

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `user_profiles` | Implementada | Perfis de usuario com RBAC | `supabase/schema.sql:116` |
| `app_settings` | Implementada | Configuracoes do sistema | `supabase/schema.sql:145` |
| `audit_logs` | Implementada | Registro de auditoria | `supabase/schema.sql:173` |
| `observability_logs` | Implementada | Logs de observabilidade | `supabase/schema.sql:191` |
| `idempotency_keys` | Implementada | Chaves de idempotencia | `supabase/schema.sql:886` |
| `user_workspace_state` | Implementada | Estado do workspace do usuario | `supabase/schema.sql:1714` |

### Academico

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `students` | Implementada | Cadastro de alunos | `supabase/schema.sql:216` |
| `teachers` | Implementada | Cadastro de professores | `supabase/schema.sql:285` |
| `subjects` | Implementada | Disciplinas | `supabase/schema.sql:320` |
| `classes` | Implementada | Turmas | `supabase/schema.sql:345` |
| `courses` | Implementada | Cursos | `migration_courses_series.sql` |
| `series` | Implementada | Series/Series | `migration_courses_series.sql` |
| `class_series` | Implementada | Vinculo turma-serie | `migration_courses_series.sql` |
| `guardian_student_links` | Implementada | Vinculo responsavel-aluno | `supabase/schema.sql:382` |

### Avaliacao e Notas

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `grades` | Implementada | Notas | `supabase/schema.sql:419` |
| `attendance` | Implementada | Frequencia | `supabase/schema.sql:397` |
| `assignments` | Implementada | Atividades | `supabase/schema.sql:447` |
| `submissions` | Implementada | Entregas | `supabase/schema.sql:500` |
| `assignment_views` | Implementada | Visualizacoes de atividades | `supabase/schema.sql:528` |
| `second_chances` | Implementada | Segundas chances | `migration_assessments_improvements.sql` |
| `class_councils` | Implementada | Conselhos de classe | `migration_assessments_improvements.sql` |
| `council_decisions` | Implementada | Decisoes do conselho | `migration_assessments_improvements.sql` |

### Diario e Planos

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `class_diary` | Implementada | Diario de classe | `supabase/schema.sql:626` |
| `lesson_plans` | Implementada | Planos de aula | `supabase/schema.sql:657` |
| `homework` | Implementada | Tarefas | `supabase/schema.sql:940` |
| `homework_completions` | Implementada | Entregas de tarefas | `supabase/schema.sql:962` |

### Comunicacao

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `messages` | Implementada | Mensagens do sistema | `supabase/schema.sql:546` |
| `direct_messages` | Implementada | Mensagens diretas | `supabase/schema.sql:980` |
| `chat_conversations` | Implementada | Conversas do chat | `supabase/schema.sql:1005` |
| `chat_conversation_participants` | Implementada | Participantes das conversas | `supabase/schema.sql:1021` |
| `chat_academic_groups` | Implementada | Grupos academicos no chat | `supabase/schema.sql:1031` |
| `notifications` | Implementada | Notificacoes | `supabase/schema.sql:828` |

### Chat e Chamadas

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `chat_call_sessions` | Implementada | Sessoes de chamada | `supabase/schema.sql:1666` |
| `chat_call_signals` | Implementada | Sinais WebRTC | `supabase/schema.sql:1678` |
| `chat_call_participants` | Implementada | Participantes das chamadas | `supabase/schema.sql:1690` |
| `chat_call_recordings` | Implementada | Gravacoes de chamadas | `supabase/schema.sql:1701` |

### Calendario e Eventos

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `events` | Implementada | Eventos do calendario escolar | `supabase/schema.sql:577` |
| `teacher_calendar_events` | Implementada | Eventos do calendario do professor | `supabase/schema.sql:909` |
| `schedules` | Implementada | Horarios das turmas | `supabase/schema.sql:604` |

### Biblioteca

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `library_items` | Implementada | Itens da biblioteca | `supabase/schema.sql:687` |
| `library_loans` | Implementada | Emprestimos | `supabase/schema.sql:717` |
| `library_reservations` | Implementada | Reservas | `migration_library_improvements.sql` |
| `library_fines` | Implementada | Multas | `migration_library_improvements.sql` |

### Metas e Objetivos

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `goals` | Implementada | Metas do aluno | `supabase/schema.sql:740` |
| `goal_tasks` | Implementada | Tarefas das metas | `supabase/schema.sql:773` |

### Ocorrencias

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `occurrences` | Implementada | Ocorrencias disciplinares | `supabase/schema.sql:797` |

### Certificados

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `certificates` | Implementada | Certificados emitidos | `migration_certificates.sql` |

### Estagio Supervisionado

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `internships` | Implementada | Estagios | `migration_internships.sql` |
| `internship_companies` | Implementada | Empresas conveniadas | `migration_internships.sql` |
| `internship_supervisors` | Implementada | Supervisores | `migration_internships.sql` |
| `internship_diary` | Implementada | Diario de estagio | `migration_internships.sql` |
| `internship_evaluations` | Implementada | Avaliacoes de estagio | `migration_internships.sql` |

### Laboratorios

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `laboratories` | Implementada | Laboratorios | `migration_laboratories.sql` |
| `lab_reservations` | Implementada | Reservas de laboratorio | `migration_laboratories.sql` |
| `lab_equipment` | Implementada | Equipamentos | `migration_laboratories.sql` |
| `lab_material_loans` | Implementada | Emprestimos de material | `migration_laboratories.sql` |
| `lab_usage_logs` | Implementada | Registros de uso | `migration_laboratories.sql` |

### TCC (Trabalho de Conclusao de Curso)

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `tcc_projects` | Implementada | Projetos de TCC | `migration_tcc.sql` |
| `tcc_members` | Implementada | Membros do TCC | `migration_tcc.sql` |
| `tcc_deliveries` | Implementada | Entregas do TCC | `migration_tcc.sql` |
| `tcc_bancas` | Implementada | Bancas avaliadoras | `migration_tcc.sql` |
| `tcc_orientations` | Implementada | Orientacoes | `migration_tcc.sql` |

### Documentos e Assinaturas

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `document_signatures` | Implementada | Assinaturas de documentos | `migration_signatures.sql` |
| `student_photo_requests` | Implementada | Solicitacoes de foto | `migration_student_photo_requests.sql` |

### Sistema e Eventos

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `system_events` | Implementada | Eventos do sistema | `supabase/schema.sql:862` |

### Seguranca e Proxy

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `security_request_windows` | Implementada | Janelas de requisicao | `migration_security_request_controls.sql` |
| `security_ip_blocks` | Implementada | Bloqueio de IP | `migration_security_request_controls.sql` |
| `security_events` | Implementada | Eventos de seguranca | `migration_security_request_controls.sql` |

### Schedule Planner (Planejador de Horarios)

| Tabela | Status | Descricao | Arquivo de Referencia |
|---|---|---|---|
| `school_schedule_settings` | Implementada | Configuracoes de horarios | `migration_schedule_planner_module.sql` |
| `school_shifts` | Implementada | Turnos | `migration_schedule_planner_module.sql` |
| `school_environments` | Implementada | Ambientes/Salas | `migration_schedule_planner_module.sql` |
| `curriculum_matrix` | Implementada | Grade curricular | `migration_schedule_planner_module.sql` |
| `teacher_availability_forms` | Implementada | Formularios de disponibilidade | `migration_schedule_planner_module.sql` |
| `teacher_availability_slots` | Implementada | Slots de disponibilidade | `migration_schedule_planner_module.sql` |
| `teacher_preferences` | Implementada | Preferencias do professor | `migration_schedule_planner_module.sql` |
| `schedule_generations` | Implementada | Execucoes do gerador | `migration_schedule_planner_module.sql` |
| `schedule_entries` | Implementada | Entradas do horario | `migration_schedule_planner_module.sql` |
| `schedule_conflicts` | Implementada | Conflitos detectados | `migration_schedule_planner_module.sql` |
| `schedule_suggestions` | Implementada | Sugestoes de melhoria | `migration_schedule_planner_module.sql` |
| `optimization_settings` | Implementada | Configuracoes de otimizacao | `migration_schedule_planner_module.sql` |
| `schedule_versions` | Implementada | Versoes do horario | `migration_schedule_planner_enterprise.sql` |
| `schedule_change_log` | Implementada | Log de alteracoes | `migration_schedule_planner_enterprise.sql` |
| `schedule_manual_edits` | Implementada | Edicoes manuais | `migration_schedule_planner_enterprise.sql` |
| `schedule_publications` | Implementada | Publicacoes | `migration_schedule_planner_enterprise.sql` |
| `schedule_rule_sets` | Implementada | Conjuntos de regras | `migration_schedule_planner_enterprise.sql` |
| `schedule_rule_weights` | Implementada | Pesos das regras | `migration_schedule_planner_enterprise.sql` |
| `schedule_run_metrics` | Implementada | Metricas de execucao | `migration_schedule_planner_enterprise.sql` |
| `schedule_slot_locks` | Implementada | Travas de slot | `migration_schedule_planner_enterprise.sql` |
| `schedule_generation_runs` | Implementada | Execucoes do gerador | `migration_schedule_planner_enterprise.sql` |

## Relacoes de Negocio Mais Importantes

### Relacoes Core

```
user_profiles (1) ---> (*) students
user_profiles (1) ---> (*) teachers
students (*) ---> (1) classes [current_class_id]
teachers (*) ---> (1) classes [coordinator_id]
classes (*) ---> (*) subjects [teacher_ids, subject_ids]
```

### Relacoes Academicas

```
students (1) ---> (*) grades
subjects (1) ---> (*) grades
classes (1) ---> (*) grades
teachers (1) ---> (*) grades [teacher_id]

students (1) ---> (*) attendance
classes (1) ---> (*) attendance
subjects (1) ---> (*) attendance
teachers (1) ---> (*) attendance [teacher_id]

classes (1) ---> (*) assignments
subjects (1) ---> (*) assignments
teachers (1) ---> (*) assignments

assignments (1) ---> (*) submissions
students (1) ---> (*) submissions
```

### Relacoes de Comunicacao

```
users (*) ---> (*) direct_messages [conversation_id]
users (*) ---> (*) messages [sender_id, recipient_ids]
```

### Relacoes de Biblioteca

```
library_items (1) ---> (*) library_loans
students (1) ---> (*) library_loans [borrower_id]
teachers (1) ---> (*) library_loans [borrower_id]
```

### Relacoes de Estagio

```
internships (*) ---> (1) students
internships (*) ---> (1) internship_companies
internships (*) ---> (1) internship_supervisors
internships (1) ---> (*) internship_diary
internships (1) ---> (*) internship_evaluations
```

### Relacoes de TCC

```
tcc_projects (*) ---> (1) students
tcc_projects (1) ---> (*) tcc_members
tcc_projects (1) ---> (*) tcc_deliveries
tcc_projects (1) ---> (*) tcc_bancas
tcc_projects (1) ---> (*) tcc_orientations
```

### Relacoes de Laboratorio

```
laboratories (1) ---> (*) lab_reservations
laboratories (1) ---> (*) lab_equipment
laboratories (1) ---> (*) lab_material_loans
laboratories (1) ---> (*) lab_usage_logs
```

## RLS (Row Level Security)

O schema ativa `ROW LEVEL SECURITY` em praticamente todas as tabelas de negocio.

### Funcao Central

```sql
auth_profile_type() -- Resolve o perfil do usuario atual via auth.jwt() ->> 'email'
current_tenant_id() -- Resolve o tenant atual via JWT claims ou headers
```

### Regras Gerais

| Perfil | Leitura | Escrita |
|---|---|---|
| administrador | Ampla | Ampla |
| coordenador | Ampla | Ampla |
| secretario | Ampla | Pedagogica |
| professor | Equipe pedagogica | Propria |
| aluno | Propria | Nenhuma |
| responsavel | Filhos | Nenhuma |

### Tabelas com RLS

Todas as tabelas de negocio possuem RLS ativo:
- `students`, `teachers`, `classes`, `subjects`
- `grades`, `attendance`, `assignments`, `submissions`
- `messages`, `direct_messages`, `notifications`
- `library_items`, `library_loans`
- `goals`, `goal_tasks`
- `occurrences`, `certificates`
- Todas as tabelas de estagio, TCC, laboratorio

## Migracoes Complementares

### migration_improvements.sql

- Indices compostos para performance
- RPC `dashboard_summary()`
- Materialized view `mv_student_report_card`
- Funcao `refresh_report_card()`
- Campo `user_profiles.is_first_login`
- RPC `get_student_report_card(UUID)`
- Policy para `goal_tasks`

### migration_permissions_hardening.sql

- Leitura por audiencia em `messages`
- Insert/update/delete com escopo correto
- Controle fino de `direct_messages`

### migration_security_baseline.sql

- Funcoes de seguranca
- Triggers de auditoria
- Validacao de tenant

### migration_rbac_permissions.sql

- Sistema de permissoes granulares (67 permissoes)
- Perfis: aluno, responsavel, professor, secretario, coordenador, administrador

## Inconsistencias Conhecidas

### Status dePerfil

O frontend usa status `suspenso` em `UserManagement.jsx`, enquanto o CHECK de `user_profiles.status` no schema lista `ativo`, `inativo` e `pendente`. Se `suspenso` for persistido no banco, vale alinhar schema e frontend.

### Tabelas Planejadas vs Implementadas

Algumas tabelas mencionadas em documentacao anterior podem nao existir no schema atual:
- `payments` - removida (referencias residuais removidas)
- `teacher_calendar_events` - implementada como `teacher_calendar_events`

## Seeds e Apoio

- `supabase/sample_data.sql` - Dados de exemplo
- `scripts/create_test_profiles.js` - Criacao de perfis de teste
- `scripts/create-requested-profiles.mjs` - Criacao de perfis solicitados
