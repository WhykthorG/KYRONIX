      # Whykthor GSV / KYRONIX S.E.N.O — Migração MySQL 8.0+

Este diretório contém a estrutura de banco de dados migrad    a de PostgreSQL/Supabase para **MySQL 8.0+** com suporte a Multi-tenancy, RLS via Views, Stored Procedures, Normalização de JSONB e Triggers de Validação.

---

## 📁 Estrutura de Migrações (Flyway / CLI)

As migrações estão consolidadas no diretório `migrations/` em ordem cronológica de aplicação:

| Arquivo | Descrição |
|---------|-----------|
| `V001__schema_core.sql` | Tabela `app_context`, Perfis (`user_profiles`), Endereços normalizados (`user_addresses`), Configurações (`app_settings`), Auditoria (`audit_logs`, `audit_changed_fields`) e Logs de Observabilidade. |
| `V002__schema_academic.sql` | Cursos (`courses`), Séries (`series`), Turmas (`classes`), Disciplinas (`subjects`), Professores (`teachers`), Alunos (`students`), Responsáveis (`student_guardians`), Ofertas de Disciplinas (`class_offerings`) e Matrículas (`enrollments`, `class_enrollments`). |
| `V003__schema_assessment.sql` | Avaliações (`assessments`), Anexos de Avaliação (`assessment_attachments`), Notas (`grades`), Diário Bimestral (`gradebook`), Faltas (`absences`) e Alertas de Infrequência (`absence_alerts`). |
| `V004__schema_communication.sql` | Conversas de Chat (`chat_conversations`), Participantes (`chat_participants`), Mensagens (`chat_messages`), Mídias de Chat (`chat_media`), Grupos Acadêmicos (`chat_academic_groups`), Chamadas de Voz/Vídeo (`chat_calls`), Participantes de Chamadas (`chat_call_participants`) e Notificações (`notifications`). |
| `V005__schema_administration.sql` | Transações de Secretaria (`enrollment_transactions`), Bloqueios Concorrentes (`enrollment_locks`), Solicitações do Portal dos Responsáveis (`guardian_requests`), RBAC (`permissions`, `roles`, `role_permissions`, `user_permissions`), Solicitações de Segurança (`security_requests`, `security_request_windows`, `proxy_tenant_headers`) e Stored Procedures (`enroll_student`, `lock_enrollment`). |
| `V006__schema_extras.sql` | Módulos Extras: Biblioteca (`library_items`, `library_loans`, `library_reservations`, `library_fines`), Laboratórios (`laboratories`, `lab_schedules`, `lab_equipment`), Estágios (`internship_companies`, `internship_supervisors`, `internships`), TCC (`tcc_projects`, `tcc_keywords`, `tcc_members`, `tcc_deliveries`, `tcc_attachments`, `tcc_defenses`), Certificados (`certificates`) e Assinaturas Digitais (`signatures`, `signature_requests`). |
| `V007__schema_security.sql` | Storage de Arquivos (`storage_secure_files`), Validação de Fotos de Estudantes (`student_photo_requests`), Documentos RG (`student_rg`) e Índices FULLTEXT com Parser **NGRAM** para busca em múltiplos campos. |
| `V008__views_and_triggers.sql` | Views RLS com `SQL SECURITY DEFINER` e `WITH CHECK OPTION` para todas as entidades expostas (`v_user_profiles`, `v_classes`, `v_students`, `v_assessments`, `v_chat_messages`, `v_tcc_projects`, etc.), Triggers de Validação `CHECK` e Triggers de Auditoria Automática. |
| `V009__seed_data.sql` | Dados de exemplo: Configurações Iniciais, Administradores do Sistema, Professor de Química (André Miranda), Aluna Exemplo (Mariana Alves Ferreira), Curso, Disciplina e Matrícula de teste. |

---

## 🚀 Como Executar o Deploy

### Requisitos Prévios
- **MySQL Server 8.0.16** ou superior (suporte nativo a `CHECK` constraints ativas, `DEFAULT (UUID())` e `NGRAM` parser).
- Parâmetro recomendado no `my.cnf` / `my.ini`:
  ```ini
  [mysqld]
  innodb_ft_min_token_size = 2
  ft_min_word_len = 2
  ```

### Execução via Linha de Comando (MySQL CLI)

```bash
# 1. Criar o banco de dados
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS senoschool DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Executar as migrações em ordem
mysql -u root -p senoschool < mysql/migrations/V001__schema_core.sql
mysql -u root -p senoschool < mysql/migrations/V002__schema_academic.sql
mysql -u root -p senoschool < mysql/migrations/V003__schema_assessment.sql
mysql -u root -p senoschool < mysql/migrations/V004__schema_communication.sql
mysql -u root -p senoschool < mysql/migrations/V005__schema_administration.sql
mysql -u root -p senoschool < mysql/migrations/V006__schema_extras.sql
mysql -u root -p senoschool < mysql/migrations/V007__schema_security.sql
mysql -u root -p senoschool < mysql/migrations/V008__views_and_triggers.sql
mysql -u root -p senoschool < mysql/migrations/V009__seed_data.sql
```

---

## 🔐 Simulação de RLS (Row Level Security) e Contexto de Aplicação

Como o MySQL não possui a função de RLS nativa do PostgreSQL, a segurança por tenant/usuário é gerenciada através da tabela `app_context` em conjunto com as Views RLS (`v_*`).

### Fluxo de Trabalho na Aplicação Backend (App-Side Context)

A cada requisição HTTP / Transação de banco, a aplicação estabelece o contexto do usuário antes de realizar consultas:

```sql
-- Definir Tenant e Usuário Ativo na Conexão/Transação
UPDATE app_context 
SET 
  tenant_id = '00000000-0000-0000-0000-000000000001',
  user_id = '550e8400-e29b-41d4-a716-446655449901',
  profile_type = 'aluno'
WHERE id = 1;

-- Consultar via View RLS (retorna apenas dados do tenant configurado)
SELECT * FROM v_user_profiles;
SELECT * FROM v_classes;
SELECT * FROM v_tcc_projects;
```

---

## 🔄 Resumo dos Mapeamentos Aplicados

- **UUIDs**: `CHAR(36) DEFAULT (UUID())` para PKs expostas. `BIGINT UNSIGNED AUTO_INCREMENT` para IDs/tabelas associativas internas.
- **Campos JSONB e Arrays**: Decompostos em tabelas filhas (ex: `user_addresses`, `audit_changed_fields`, `assessment_attachments`, `tcc_keywords`, `tcc_attachments`, `chat_media`).
- **Data/Hora**: `TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP(6)` em UTC.
- **Busca**: Parser `NGRAM` em índices `FULLTEXT` (`MATCH(col) AGAINST('termo' IN BOOLEAN MODE)` ou `LIKE '%termo%'`).
