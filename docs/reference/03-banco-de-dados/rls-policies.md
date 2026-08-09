# Políticas Row Level Security (RLS)

## Visão Geral

Todas as 39 tabelas possuem RLS habilitado. As políticas seguem 4 padrões principais:

## Padrões de Política

### 1. Profile-Based (Tipo de Perfil)

Acessa baseado no `profile_type` do JWT:

```sql
-- Exemplo: Professores leem notas, alunos leem apenas as próprias
CREATE POLICY grades_read ON grades FOR SELECT
USING (
  auth_profile_type() IN ('professor', 'coordenador', 'secretario', 'administrador')
  OR (auth_profile_type() = 'aluno' AND student_email = auth.jwt() ->> 'email')
);
```

### 2. Permission-Based (Permissão Granular)

Acessa baseado na matriz de 72 permissões:

```sql
-- Exemplo: Apenas quem tem USERS_MANAGE pode escrever
CREATE POLICY user_profiles_write ON user_profiles FOR INSERT
USING (
  auth_has_permission('USERS_MANAGE')
);
```

### 3. Tenant-Scoped (Multi-Tenancy)

Isolamento entre tenants:

```sql
-- Exemplo: Acessa apenas dados do próprio tenant
CREATE POLICY students_tenant ON students FOR ALL
USING (
  tenant_matches_current(tenant_id)
);
```

### 4. Self-Access (Acesso Próprio)

Alunos acessam apenas seus próprios dados:

```sql
-- Exemplo: Aluno vê apenas suas notas
CREATE POLICY students_self ON students FOR SELECT
USING (
  auth_profile_type() != 'aluno'
  OR user_email = auth.jwt() ->> 'email'
);
```

## Funções Auxiliares de Auth

| Função | Retorno | Descrição |
|--------|---------|-----------|
| `auth_profile_type()` | TEXT | Tipo de perfil do usuário logado |
| `auth_has_permission(perm)` | BOOLEAN | Verifica se o usuário tem a permissão |
| `auth.jwt()` | JSONB | Claims do JWT atual |
| `auth_linked_student_ids()` | UUID[] | IDs dos alunos vinculados (responsável) |

## Políticas por Tabela (Resumo)

### Tabelas com Acesso Total (Staff)
- `students`: staff lê/escreve; aluno lê próprio
- `teachers`: staff lê/escreve
- `subjects`: staff lê/escreve
- `classes`: staff lê/escreve

### Tabelas com Acesso Acadêmico
- `grades`: professor lê/escreve suas disciplinas; aluno lê próprias
- `attendance`: professor escreve; aluno lê própria
- `assignments`: professor lê/escreve; aluno lê publicados
- `submissions`: professor corrige; aluno entrega/lê próprias

### Tabelas com Acesso Administrativo
- `audit_logs`: coordenador+ lê
- `app_settings`: secretário+ escreve
- `user_profiles`: coordenador+ gerencia
- `system_events`: backend only

### Tabelas com Acesso Comunitário
- `messages`: autor envia; destinatários leem
- `notifications`: destinatário lê
- `events`: staff lê/escreve; alunos leem confirmados
- `library_items`: todos leem; staff escreve
- `library_loans`: staff gerencia; aluno lê próprios

### Tabelas de Chat
- `direct_messages`: participantes da conversa
- `chat_conversations`: participantes
- `chat_call_sessions`: participantes da chamada
- `chat_call_signals`: participantes da chamada

### Storage Policies
- `storage.objects`: políticas por prefixo de path
  - Staff: gerencia `attachments/`, `diary/`, enrollment files
  - Alunos: leem/gravam em `submissions/{uid}/`
  - Chat: leem/gravam em `chat-voice/` e `chat-recordings/`
