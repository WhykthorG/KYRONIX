# Referência Técnica — KYRONIX S.E.N.O

Documentação técnica completa para manutenção, correções e atualizações do sistema de gestão escolar KYRONIX S.E.N.O.

## Navegação

### Visão Geral
- [Sobre o Projeto](00-visao-geral/sobre-o-projeto.md) — Visão geral, stack tecnológico, features, status atual
- [Arquitetura](00-visao-geral/arquitetura.md) — Arquitetura do sistema com diagramas Mermaid
- [Decisões Arquiteturais](00-visao-geral/decisoes-arquiteturais.md) — ADRs e justificativas de design

### Onboarding
- [Guia do Desenvolvedor](01-onboarding/guia-do-desenvolvedor.md) — Setup local, estrutura do projeto, convenções
- [Ambiente de Desenvolvimento](01-onboarding/ambiente-de-desenvolvimento.md) — Node, npm, Supabase CLI, variáveis de ambiente
- [Primeiros Passos](01-onboarding/primeiros-passos.md) — Tutorial passo-a-passo para novo desenvolvedor

### API Reference
- [Visão Geral da API](02-api-reference/visao-geral-api.md) — Autenticação, padrões, rate limiting, erros
- **Admin**
  - [Users](02-api-reference/admin/users.md) — CRUD de usuários
  - [Profiles](02-api-reference/admin/profiles.md) — Perfis administrativos
  - [Enrollments](02-api-reference/admin/enrollments.md) — Matrículas
  - [Courses](02-api-reference/admin/courses.md) — Cursos e séries
  - [Certificates](02-api-reference/admin/certificates.md) — Certificados
  - [Internships](02-api-reference/admin/internships.md) — Estágios
  - [Laboratories](02-api-reference/admin/laboratories.md) — Laboratórios
  - [TCC Projects](02-api-reference/admin/tcc-projects.md) — Projetos TCC
  - [System Export](02-api-reference/admin/system-export.md) — Exportação do sistema
- **Schedule Planner**
  - [Visão Geral](02-api-reference/schedule-planner/index.md)
  - [Settings](02-api-reference/schedule-planner/settings.md)
  - [Structures](02-api-reference/schedule-planner/structures.md)
  - [Generate](02-api-reference/schedule-planner/generate.md)
  - [Publish](02-api-reference/schedule-planner/publish.md)
- **Chat**
  - [Conversations](02-api-reference/chat/conversations.md)
  - [Calls](02-api-reference/chat/calls.md)
  - [Media](02-api-reference/chat/media.md)
- [Attendance](02-api-reference/attendance.md) — Chamada por aula
- [Audit](02-api-reference/audit.md) — Eventos de auditoria
- [Messages](02-api-reference/messages.md) — Comunicados
- [Notifications](02-api-reference/notifications.md) — Notificações
- [Observability](02-api-reference/observability.md) — Observabilidade frontend
- [Guardian](02-api-reference/guardian.md) — Portal do responsável
- [Internships](02-api-reference/internships.md) — Diário de estágio
- [Laboratories](02-api-reference/laboratories.md) — Reservas de laboratório
- [Security](02-api-reference/security.md) — Proxy Supabase e perfil
- [TCC](02-api-reference/tcc.md) — Entregas TCC

### Banco de Dados
- [Visão Geral](03-banco-de-dados/visao-geral.md) — Configuração, padrões, convenções
- [Schema Completo](03-banco-de-dados/schema-completo.md) — Todas as 39 tabelas
- [Diagrama ER](03-banco-de-dados/diagrama-er.html) — Diagrama interativo (HTML)
- [RLS Policies](03-banco-de-dados/rls-policies.md) — Políticas Row Level Security
- [Triggers](03-banco-de-dados/triggers.md) — Triggers e funções auxiliares
- [Migrações](03-banco-de-dados/migracoes.md) — Guia e histórico de migrações
- [RPCs](03-banco-de-dados/rpcs.md) — Stored procedures / RPCs
- [Storage](03-banco-de-dados/storage.md) — Bucket e políticas de armazenamento

### Segurança
- [Visão Geral](04-seguranca/visao-geral.md) — Arquitetura de segurança em camadas
- [RBAC](04-seguranca/rbac.md) — Matriz completa de 72 permissões
- [Rate Limiting](04-seguranca/rate-limiting.md) — Limites por tier e configuração
- [Supabase Proxy](04-seguranca/supabase-proxy.md) — Proxy de segurança detalhado
- [Headers HTTP](04-seguranca/headers-http.md) — Headers de segurança (nginx)
- [Uploads](04-seguranca/uploads.md) — Validação MIME e uploads seguros
- [Auditoria](04-seguranca/auditoria.md) — Sistema de auditoria
- [Incidentes](04-seguranca/incidentes.md) — Response a incidentes de segurança

### Deploy e Infraestrutura
- [Visão Geral](05-deploy-infra/visao-geral.md) — Opções de deploy (Vercel, Docker, Netlify)
- [Docker](05-deploy-infra/docker.md) — Dockerfile, docker-compose, nginx
- [Vercel](05-deploy-infra/vercel.md) — Configuração Vercel
- [Netlify](05-deploy-infra/netlify.md) — Netlify functions e configuração
- [Variáveis de Ambiente](05-deploy-infra/variaveis-ambiente.md) — Referência completa de env vars

### Manutenção
- [Guia de Manutenção](06-manutencao/guia-manutencao.md) — Rotinas diárias/semanais/mensais + índice de módulos
- [Backups](06-manutencao/backups.md) — Estratégia de backup e restauração
- [Monitoramento](06-manutencao/monitoramento.md) — Observability, logs, alertas
- [Atualização de Dependências](06-manutencao/atualizacao-dependencias.md) — Atualizar packages com segurança
- [Atualização do Banco](06-manutencao/atualizacao-database.md) — Criar e aplicar migrações
- [Processo de Deploy](06-manutencao/atualizacao-deploy.md) — Deploy com CalVer
- [Versionamento](06-manutencao/versionamento.md) — CalVer, changelog, release process
- **Módulos Complexos**: [Schedule Planner](06-manutencao/modulo-schedule-planner.md) | [Grades](06-manutencao/modulo-grades.md) | [Attendance](06-manutencao/modulo-attendance.md) | [Assignments](06-manutencao/modulo-assignments.md) | [Messages](06-manutencao/modulo-messages.md) | [Calls](06-manutencao/modulo-calls.md) | [User Management](06-manutencao/modulo-user-management.md) | [Registration](06-manutencao/modulo-registration.md)
- **Módulos Acadêmicos**: [Students](06-manutencao/modulo-students.md) | [Teachers](06-manutencao/modulo-teachers.md) | [Classes](06-manutencao/modulo-classes.md) | [Subjects](06-manutencao/modulo-subjects.md) | [Academic Record](06-manutencao/modulo-academic-record.md) | [Diary](06-manutencao/modulo-diary.md) | [Occurrences](06-manutencao/modulo-occurrences.md) | [Student Goals](06-manutencao/modulo-student-goals.md) | [Exam Calendar](06-manutencao/modulo-exam-calendar.md) | [Assessments](06-manutencao/modulo-assessments.md)
- **Módulos Administrativos**: [Library](06-manutencao/modulo-library.md) | [Laboratories](06-manutencao/modulo-laboratories.md) | [Internships](06-manutencao/modulo-internships.md) | [TCC](06-manutencao/modulo-tcc.md) | [Certificates](06-manutencao/modulo-certificates.md) | [Courses](06-manutencao/modulo-courses.md) | [Settings](06-manutencao/modulo-settings.md) | [Reports](06-manutencao/modulo-reports.md) | [School Calendar](06-manutencao/modulo-school-calendar.md) | [Teacher Calendar](06-manutencao/modulo-teacher-calendar.md)
- **Portais e Views**: [Guardian Portal](06-manutencao/modulo-guardian-portal.md) | [Teacher Portal](06-manutencao/modulo-teacher-portal.md) | [Student Views](06-manutencao/modulo-student-views.md) | [Student Homework](06-manutencao/modulo-student-homework.md) | [Student Schedule](06-manutencao/modulo-student-schedule.md) | [Student Internship](06-manutencao/modulo-student-internship.md) | [Student TCC](06-manutencao/modulo-student-tcc.md)
- **Infraestrutura**: [Dashboard](06-manutencao/modulo-dashboard.md) | [Login/Auth](06-manutencao/modulo-login.md) | [Desktop Shell](06-manutencao/modulo-desktop.md) | [Mobile Shell](06-manutencao/modulo-mobile.md) | [i18n](06-manutencao/modulo-internationalization.md) | [Storage](06-manutencao/modulo-storage.md) | [Notifications](06-manutencao/modulo-notifications.md) | [Reset Password](06-manutencao/modulo-reset-password.md)

### Troubleshooting
- [Problemas Comuns](07-troubleshooting/problemas-comuns.md) — Top 10 problemas e soluções
- [Erros da API](07-troubleshooting/erros-api.md) — Códigos HTTP e resolução
- [Erros do Supabase](07-troubleshooting/erros-supabase.md) — Erros comuns PostgreSQL
- [Erros de Build](07-troubleshooting/erros-build.md) — Problemas de build (Vite, npm)
- [Erros de Auth](07-troubleshooting/erros-auth.md) — Autenticação e sessão
- [Erros de WebRTC](07-troubleshooting/erros-webrtc.md) — Chamadas, TURN, STUN

### Runbook de Operações
- [Índice](08-runbook-operacoes/runbook-geral.md) — Visão geral dos runbooks
- [Criar Usuário](08-runbook-operacoes/criar-usuario.md)
- [Matricular Aluno](08-runbook-operacoes/matricular-aluno.md)
- [Gerar Horários](08-runbook-operacoes/gerar-horarios.md)
- [Gerar Relatórios](08-runbook-operacoes/gerar-relatorios.md)
- [Gerenciar Biblioteca](08-runbook-operacoes/gerenciar-biblioteca.md)
- [Gerenciar Estágios](08-runbook-operacoes/gerenciar-estagios.md)
- [Gerenciar TCC](08-runbook-operacoes/gerenciar-tcc.md)
- [Configurar Notificações](08-runbook-operacoes/configurar-notificacoes.md)

### Disaster Recovery
- [Plano DR](09-disaster-recovery/plano-dr.md) — Plano de recuperação de desastres
- [Restaurar Backup](09-disaster-recovery/restaurar-backup.md) — Restauração de banco de dados
- [Failover](09-disaster-recovery/failover.md) — Procedimentos de failover
- [Escalação](09-disaster-recovery/escalação.md) — Contatos e escalação

### Testing
- [Estratégia de Testes](10-testing/visao-geral-testes.md) — Visão geral da estratégia
- [Testes de Integração](10-testing/testes-integracao.md) — Node.js test runner
- [Testes E2E](10-testing/testes-e2e.md) — Cypress E2E
- [Executar Testes](10-testing/executar-testes.md) — Comandos e pré-requisitos
- [Criar Testes](10-testing/criar-testes.md) — Padrões e convenções

### Módulos Detalhados
- [Dashboard](11-modulos-detalhados/dashboard.md)
- [Alunos](11-modulos-detalhados/alunos.md)
- [Professores](11-modulos-detalhados/professores.md)
- [Internacionalização](11-modulos-detalhados/internacionalizacao.md) — Sistema i18n

### Guia de Segurança para Devs
- [Boas Práticas](12-guia-seguranca-dev/boas-praticas.md) — Secure coding guidelines
- [OWASP Checklist](12-guia-seguranca-dev/owasp-checklist.md) — Checklist OWASP Top 10
- [Auditoria de Dependências](12-guia-seguranca-dev/dependency-audit.md) — npm audit

### Scripts
- [reset-test-auth](scripts/reset-test-auth.md) — Reset de usuários de teste
- [security-check](scripts/security-check.md) — Verificação de segurança
- [create-requested-profiles](scripts/create-requested-profiles.md) — Perfis de teste adicionais

---

> **Nota**: Esta documentação complementa os arquivos existentes em `docs/` (manuais, documentação executiva, TCC). Consulte também o [README principal](../README.md) para uma visão geral do projeto.
