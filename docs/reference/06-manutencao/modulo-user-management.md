# Manutenção: Gestão de Usuários

## 1. Visão Geral

CRUD de usuários do sistema com hierarquia admin. Cria, edita, reseta senhas e exclui usuários. Respeita regras: auto-operação bloqueada, hierarchy admin.

- **Perfis**: Coordenador (`USERS_MANAGE`), Administrador
- **Rota**: `/users`
- **Complexidade**: Média-Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as UserManagement.jsx
    participant Hook as useMutation
    participant Service as supabaseApi
    participant API as /api/admin/users
    participant Auth as Supabase Auth
    participant DB as user_profiles

    UI->>Hook: Criar usuário
    Hook->>Service: POST /api/admin/users
    Service->>API: Request
    API->>Auth: CREATE auth user
    API->>DB: INSERT user_profiles
    DB-->>API: Resultado
    API-->>Hook: { user }
    Hook-->>UI: Toast
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `user_profiles` | R/W | API /api/admin/users | Perfis |
| Supabase Auth | R/W | API /api/admin/users | Usuários Auth |

## 4. Exemplos de Código

### Hierarquia Admin (Server-Side)
```javascript
// backend/src/routes/admin/users.js — DELETE
// Auto-operação bloqueada
if (targetEmail === actorEmail) {
  return res.status(403).json({ error: 'Cannot perform operation on own account' });
}

// Hierarquia admin
if (actorProfile === 'coordenador' && targetProfile === 'administrador') {
  return res.status(403).json({ error: 'Cannot manage administrator accounts' });
}
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Usuário | Criar com email + senha |
| Editar | Alterar dados do perfil |
| Resetar Senha | Gerar nova senha |
| Excluir | Remover usuário (com confirmação) |

### Filtros
| Filtro | Opções |
|--------|--------|
| Perfil | Todos, Aluno, Professor, Coordenador, Secretário, Admin |
| Status | Ativo, Inativo, Pendente |

## 6. Erros Comuns e Soluções

### Erro 1: Auto-operação bloqueada
- **Causa técnica**: Usuário tenta excluir/editar a si mesmo
- **Sintoma visível**: Erro "Cannot perform operation on own account"
- **Código de erro**: HTTP 403
- **Impacto**: Operação bloqueada
- **Solução passo-a-passo**:
  1. Pedir para outro admin fazer a operação
  2. OU usar Supabase Dashboard diretamente
- **SQL de diagnóstico**:
  ```sql
  SELECT user_email, profile_type FROM user_profiles WHERE user_email = 'user@escola.com';
  ```
- **Verificação no Dashboard**: User Management → Verificar email do usuário logado
- **Prevenção**: Nunca tentar operar em si mesmo
- **Se não resolver**: Usar Supabase Dashboard

### Erro 2: Hierarquia violada
- **Causa técnica**: Coordenador tenta excluir administrador
- **Sintoma visível**: Erro 403
- **Código de erro**: HTTP 403
- **Impacto**: Operação bloqueada
- **Solução passo-a-passo**:
  1. Verificar perfil do alvo: `SELECT profile_type FROM user_profiles WHERE user_email = 'xxx'`
  2. Apenas administradores podem gerenciar outros administradores
- **SQL de diagnóstico**:
  ```sql
  -- Hierarquia de perfis
  SELECT user_email, profile_type FROM user_profiles WHERE status = 'ativo';
  ```
- **Verificação no Dashboard**: User Management → Verificar perfil do alvo
- **Prevenção**: Respeitar hierarquia
- **Se não resolver**: Pedir para admin fazer a operação

### Erro 3: Email duplicado
- **Causa técnica**: Email já existe em `user_profiles` ou Supabase Auth
- **Sintoma visível**: Erro de unique constraint
- **Código de erro**: PostgreSQL unique_violation
- **Impacto**: Usuário não criado
- **Solução passo-a-passo**:
  1. Verificar: `SELECT user_email FROM user_profiles WHERE user_email = 'xxx@escola.com'`
  2. Se existir, usar outro email OU reativar conta existente
- **SQL de diagnóstico**:
  ```sql
  -- Emails duplicados
  SELECT user_email, COUNT(*) FROM user_profiles GROUP BY user_email HAVING COUNT(*) > 1;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Verificar email antes de criar
- **Se não resolver**: Deletar duplicata ou usar email alternativo

### Erro 4: Usuário criado mas sem perfil
- **Causa técnica**: Auth user criado mas `user_profiles` INSERT falhou
- **Sintoma visível**: Usuário aparece no Auth mas não no sistema
- **Código de erro**: Transaction rollback parcial
- **Impacto**: Usuário inacessível
- **Solução passo-a-passo**:
  1. Verificar: `SELECT * FROM auth.users WHERE email = 'xxx'`
  2. Verificar profile: `SELECT * FROM user_profiles WHERE user_email = 'xxx'`
  3. Criar profile manualmente se faltar
- **SQL de diagnóstico**:
  ```sql
  -- Auth users sem profile
  SELECT au.email FROM auth.users au
  LEFT JOIN user_profiles up ON up.user_email = au.email
  WHERE up.id IS NULL;
  ```
- **Verificação no Dashboard**: Auth → Users → Verificar se email existe
- **Prevenção**: Usar transação server-side (já implementado)
- **Se não resolver**: Criar profile manualmente

### Erro 5: Reset de senha não envia notificação
- **Causa técnica**: Notificação `ACCESS_RESET` não configurada em `app_settings`
- **Sintoma visível**: Senha resetada mas usuário não notificado
- **Código de erro**: Dispatch falhou
- **Impacto**: Usuário não sabe da nova senha
- **Solução passo-a-passo**:
  1. Verificar toggle: `SELECT notification_access_reset FROM app_settings WHERE id = 'system'`
  2. Verificar notificação: `SELECT * FROM notifications WHERE event_type = 'access_reset'`
  3. Habilitar se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Notificações de reset
  SELECT n.recipient_email, n.title, n.app_status, n.created_at
  FROM notifications n
  WHERE n.event_type = 'access_reset'
  ORDER BY n.created_at DESC LIMIT 10;
  ```
- **Verificação no Dashboard**: Settings → Notificações → Verificar toggle
- **Prevenção**: Habilitar notificação de reset
- **Se não resolver**: Enviar senha manualmente

### Erro 6: Perfil não aparece na lista
- **Causa técnica**: Filtro por tenant ou status
- **Sintoma visível**: Lista vazia
- **Código de erro**: Query retorna 0 registros
- **Impacto**: Admin não vê usuários
- **Solução passo-a-passo**:
  1. Verificar: `SELECT * FROM user_profiles WHERE status = 'ativo' ORDER BY created_at DESC`
  2. Remover filtros se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Todos os profiles
  SELECT user_email, full_name, profile_type, status
  FROM user_profiles
  ORDER BY created_at DESC;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Verificar filtros aplicados
- **Se não resolver**: Verificar RLS policies

### Erro 7: Não pode criar professor
- **Causa técnica**: Usuário não tem `USERS_MANAGE`
- **Sintoma visível**: Botão desabilitado ou erro 403
- **Código de erro**: Permission denied
- **Impacto**: Criação bloqueada
- **Solução passo-a-passo**:
  1. Verificar perfil: `SELECT profile_type FROM user_profiles WHERE user_email = 'user@escola.com'`
  2. Apenas coordenador+ pode criar usuários
- **SQL de diagnóstico**:
  ```sql
  SELECT user_email, profile_type FROM user_profiles WHERE user_email = 'user@escola.com';
  ```
- **Verificação no Dashboard**: User Management → Verificar permissões
- **Prevenção**: Garantir que usuário tenha perfil correto
- **Se não resolver**: Contactar admin para elevação de perfil

### Erro 8: Senha fraca rejeitada
- **Causa técnica**: Senha < 8 caracteres
- **Sintoma visível**: Erro 400
- **Código de erro**: Zod validation
- **Impacto**: Senha não salva
- **Solução passo-a-passo**:
  1. Usar senha com mínimo 8 caracteres
  2. Recomendar: maiúscula + minúscula + número + símbolo
- **SQL de diagnóstico**: N/A (validação de input)
- **Verificação no Dashboard**: N/A
- **Prevenção**: Informar requisitos de senha
- **Se não resolver**: Verificar schema em `requestSchemas.js`

### Erro 9: Usuário inativo mas ainda loga
- **Causa técnica**: Status `inativo` em `user_profiles` mas Auth não bloqueado
- **Sintoma visível**: Usuário com status inativo consegue login
- **Código de erro**: Lógica de verificação ausente
- **Impacto**: Segurança comprometida
- **Solução passo-a-passo**:
  1. Verificar: `SELECT status FROM user_profiles WHERE user_email = 'xxx'`
  2. Se inativo, desabilitar Auth user
  3. Verificar que login é bloqueado
- **SQL de diagnóstico**:
  ```sql
  -- Usuários inativos com Auth ativo
  SELECT up.user_email, up.status
  FROM user_profiles up
  JOIN auth.users au ON au.email = up.user_email
  WHERE up.status = 'inativo';
  ```
- **Verificação no Dashboard**: Auth → Users → Verificar status
- **Prevenção**: Ao inativar, desabilitar Auth user
- **Se não resolver**: Desabilitar manualmente no Auth

### Erro 10: Batch create falha
- **Causa técnica**: Muitos usuários criados simultaneamente (rate limit)
- **Sintoma visível**: Alguns criados, outros não
- **Código de erro**: Rate limit ou timeout
- **Impacto**: Criação parcial
- **Solução passo-a-passo**:
  1. Criar um por vez
  2. Verificar cada criação
  3. Reintentar falhas individualmente
- **SQL de diagnóstico**:
  ```sql
  -- Últimos usuários criados
  SELECT user_email, created_at FROM user_profiles ORDER BY created_at DESC LIMIT 10;
  ```
- **Verificação no Dashboard**: User Management → Lista
- **Prevenção**: Criar um por vez
- **Se não resolver**: Aumentar rate limit temporariamente

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Usuários ativos | Variável | Queda > 10% | Queda > 30% | `user_profiles` |
| Criações por dia | 0-5 | > 10 | > 20 | `audit_logs` |
| Exclusões por dia | 0-2 | > 5 | > 10 | `audit_logs` |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar usuários inativos com Auth ativo
- [ ] Verificar hierarquia de perfis

### Mensal
- [ ] Auditar criações/exclusões em `audit_logs`
- [ ] Verificar integridade Auth ↔ Profiles

## 9. Runbook: Criar Novo Professor

**Pré-requisitos**: Permissão `USERS_MANAGE`
**Tempo estimado**: 5 minutos

1. Abrir **Usuários**
2. Clicar em **"+ Novo Usuário"**
3. Preencher **Email** (único)
4. Preencher **Senha** (mínimo 8 caracteres)
5. Preencher **Nome Completo**
6. Selecionar **Perfil**: Professor
7. Preencher dados adicionais (opcional): telefone, data nascimento
8. Clicar em **"Salvar"**
9. Verificar toast: "Usuário criado com sucesso"
10. Verificar que email aparece na lista

## 10. Dependências

- **Depende de**: Supabase Auth, `user_profiles`, `app_settings`
- **Dependem deste**: Todos os módulos (autenticação)

## 11. LGPD / Privacidade

- **Dados pessoais**: Email, nome, telefone, data nascimento
- **Base legal**: Execução de contrato (prestação de serviço educacional)
- **Retenção**: Manter durante vínculo + 5 anos
- **Exclusão**: Pode ser solicitada (direito ao esquecimento)
- **Direitos**: Usuário pode solicitar acesso, retificação, exclusão

## 12. Backup Específico

- **Tabelas**: `user_profiles`
- **Comando**: `pg_dump -t user_profiles > backup_users_$(date +%Y%m%d).sql`
- **Frequência**: Mensal

## 13. Performance e Otimização

- **Query lenta**: Listar todos os usuários com joins
- **Índice**: `CREATE INDEX idx_profiles_email ON user_profiles(user_email);`
- **Cache**: TanStack Query com key `['users']`
- **Paginação**: Lazy loading

## 14. Testes

- **Testes**: `tests/access.integration.test.js`
- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM user_profiles INTO OUTFILE 'users_export.csv';`
- **Importar**: `COPY user_profiles FROM 'users_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Supabase Auth**: Autenticação
- **Email**: Notificações (opcional)

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Gestão básica de usuários
- **Restrição**: Criação completa recomendada em desktop

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional
- **Screen reader**: Labels nos campos
- **Contraste**: Verificado

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE, DELETE em `user_profiles` e Auth
- **Query de auditoria**:
  ```sql
  SELECT al.entity_table, al.action, al.actor_email, al.changed_fields, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'user_profiles'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
