# Guia de Manutenção — Visão Geral

## Visão Geral

Guia completo de manutenção do KYRONIX S.E.N.O. Cada seção cobre um módulo do sistema com fluxo de dados, erros comuns, soluções, métricas e runbooks.

## Módulos por Prioridade

### Prioridade 1 — Módulos Complexos

| Módulo | Arquivo | Tabelas | Erros Doc. | Complexidade |
|--------|---------|---------|------------|--------------|
| Planejador de Horários | [modulo-schedule-planner.md](modulo-schedule-planner.md) | 13+ | 10 | Muito Alta |
| Notas/Boletim | [modulo-grades.md](modulo-grades.md) | 5 | 10 | Alta |
| Chamada por Aula | [modulo-attendance.md](modulo-attendance.md) | 6 | 10 | Alta |
| Tarefas | [modulo-assignments.md](modulo-assignments.md) | 5 | 8 | Alta |
| Comunicados | [modulo-messages.md](modulo-messages.md) | 3 | 8 | Alta |
| Chamadas WebRTC | [modulo-calls.md](modulo-calls.md) | 7 | 8 | Alta |
| Gestão de Usuários | [modulo-user-management.md](modulo-user-management.md) | 2 | 8 | Média-Alta |
| Matrícula | [modulo-registration.md](modulo-registration.md) | 3 | 8 | Média-Alta |

### Prioridade 2 — Módulos Acadêmicos

| Módulo | Arquivo | Tabelas | Erros Doc. |
|--------|---------|---------|------------|
| Alunos | [modulo-students.md](modulo-students.md) | 1 | 6 |
| Professores | [modulo-teachers.md](modulo-teachers.md) | 1 | 6 |
| Turmas | [modulo-classes.md](modulo-classes.md) | 1 | 6 |
| Disciplinas | [modulo-subjects.md](modulo-subjects.md) | 1 | 5 |
| Registro Acadêmico | [modulo-academic-record.md](modulo-academic-record.md) | 5 | 8 |
| Diário de Classe | [modulo-diary.md](modulo-diary.md) | 3 | 6 |
| Ocorrências | [modulo-occurrences.md](modulo-occurrences.md) | 2 | 5 |
| Metas do Aluno | [modulo-student-goals.md](modulo-student-goals.md) | 2 | 5 |
| Calendário de Provas | [modulo-exam-calendar.md](modulo-exam-calendar.md) | 1 | 5 |
| Avaliações | [modulo-assessments.md](modulo-assessments.md) | 3 | 5 |

### Prioridade 3 — Módulos Administrativos

| Módulo | Arquivo | Tabelas | Erros Doc. |
|--------|---------|---------|------------|
| Biblioteca | [modulo-library.md](modulo-library.md) | 2 | 6 |
| Laboratórios | [modulo-laboratories.md](modulo-laboratories.md) | 3 | 6 |
| Estágios | [modulo-internships.md](modulo-internships.md) | 3 | 6 |
| TCC | [modulo-tcc.md](modulo-tcc.md) | 3 | 6 |
| Certificados | [modulo-certificates.md](modulo-certificates.md) | 1 | 5 |
| Cursos/Séries | [modulo-courses.md](modulo-courses.md) | 2 | 5 |
| Configurações | [modulo-settings.md](modulo-settings.md) | 1 | 6 |
| Relatórios | [modulo-reports.md](modulo-reports.md) | 6 | 6 |
| Calendário Escolar | [modulo-school-calendar.md](modulo-school-calendar.md) | 1 | 5 |
| Calendário Professor | [modulo-teacher-calendar.md](modulo-teacher-calendar.md) | 1 | 5 |

### Prioridade 4 — Portais e Views

| Módulo | Arquivo | Tabelas | Erros Doc. |
|--------|---------|---------|------------|
| Portal do Responsável | [modulo-guardian-portal.md](modulo-guardian-portal.md) | 4 | 6 |
| Portal do Professor | [modulo-teacher-portal.md](modulo-teacher-portal.md) | 5 | 5 |
| Views do Aluno | [modulo-student-views.md](modulo-student-views.md) | 4 | 5 |
| Tarefas do Aluno | [modulo-student-homework.md](modulo-student-homework.md) | 2 | 5 |
| Agenda do Aluno | [modulo-student-schedule.md](modulo-student-schedule.md) | 1 | 4 |
| Estágio do Aluno | [modulo-student-internship.md](modulo-student-internship.md) | 1 | 4 |
| TCC do Aluno | [modulo-student-tcc.md](modulo-student-tcc.md) | 1 | 4 |

### Prioridade 5 — Infraestrutura

| Módulo | Arquivo | Tabelas | Erros Doc. |
|--------|---------|---------|------------|
| Dashboard | [modulo-dashboard.md](modulo-dashboard.md) | 5 | 5 |
| Login/Auth | [modulo-login.md](modulo-login.md) | 2 | 8 |
| Desktop Shell | [modulo-desktop.md](modulo-desktop.md) | 1 | 6 |
| Mobile Shell | [modulo-mobile.md](modulo-mobile.md) | 0 | 3 |
| i18n | [modulo-internationalization.md](modulo-internationalization.md) | 0 | 4 |
| Storage/Uploads | [modulo-storage.md](modulo-storage.md) | 1 | 6 |
| Notificações | [modulo-notifications.md](modulo-notifications.md) | 1 | 5 |
| Reset de Senha | [modulo-reset-password.md](modulo-reset-password.md) | 0 | 5 |

## Rotinas de Manutenção

### Diária
| Tarefa | Onde Verificar | Comando SQL |
|--------|----------------|-------------|
| Erros de API | observability_logs | `SELECT COUNT(*) FROM observability_logs WHERE level IN ('error','critical') AND created_at > NOW() - INTERVAL '1 day'` |
| IP bloqueados | security_events | `SELECT * FROM security_events WHERE event_type = 'ip_blocked' AND created_at > NOW() - INTERVAL '1 day'` |
| Status do deploy | Plataforma | Dashboard da plataforma |

### Semanal
| Tarefa | Onde Verificar | Comando SQL |
|--------|----------------|-------------|
| npm audit | Terminal | `npm audit` |
| Uso de storage | Supabase Dashboard | Storage → Usage |
| Operações suspeitas | audit_logs | Queries de auditoria |
| Backups | Supabase Dashboard | Database → Backups |

### Mensal
| Tarefa | Onde Verificar | Comando SQL |
|--------|----------------|-------------|
| Atualizar dependências | Terminal | `npm update` |
| Performance do DB | Supabase Dashboard | Database → Query Performance |
| Atualizar boletim | SQL Editor | `SELECT refresh_report_card()` |
| Testar restore | Staging | Restaurar backup |

### Trimestral
| Tarefa | Onde Verificar | Comando SQL |
|--------|----------------|-------------|
| Auditoria completa | Terminal | `node scripts/security-check.mjs` |
| Atualizar docs | docs/reference/ | Revisar conteúdo |
| Testar RLS | SQL Editor | Testar com cada perfil |
| Avaliar Node.js | nodejs.org | Verificar releases LTS |

## Métricas Globais

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Erros de API (5xx) | 0/hora | >5/hora | >20/hora | observability_logs |
| Rate limiting | 0/hora | >10/hora | >50/hora | security_events |
| Tempo de resposta DB | <200ms | >500ms | >2000ms | Supabase Dashboard |
| Espaço em disco | <50% | >70% | >90% | Supabase Dashboard |
| Conexões simultâneas | <50 | >80 | >95% | Supabase Dashboard |
