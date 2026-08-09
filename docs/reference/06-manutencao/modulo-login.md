# Manutenção: Login / Autenticação

## 1. Visão Geral

Autenticação via Supabase Auth (email/password + OAuth Google).

- **Perfis**: Público (login), todos (sessão)
- **Rota**: `/login`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant U as Usuário
    participant UI as Login.jsx
    participant Auth as Supabase Auth
    participant DB as user_profiles

    U->>UI: Email + Senha
    UI->>Auth: signInWithPassword()
    Auth-->>UI: JWT + Session
    UI->>DB: SELECT WHERE user_email = email
    DB-->>UI: { profile_type, status }
    UI->>UI: AuthContext.Provider
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| Supabase Auth | R/W | Auth API | Autenticação |
| `user_profiles` | R | supabaseApi | Perfil do usuário |

## 4. Exemplos de Código

### Login Flow
```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: email,
  password: password
});

if (error) throw error;

// Buscar profile
const { data: profile } = await supabase
  .from('user_profiles')
  .select('*')
  .eq('user_email', email)
  .single();
```

### First Access Flow
```javascript
// shared/src/contracts/auth.js
export const FIRST_ACCESS_STEPS = ['PROMPT', 'FORM', 'DONE'];

export const completeFirstAccess = async (password) => {
  // 1. Validar força da senha
  // 2. Atualizar senha via Supabase
  // 3. Limpar flag is_first_login
};
```

## 5. Interface do Usuário

### Funcionalidades
| Funcionalidade | Descrição |
|----------------|-----------|
| Login | Email + senha |
| Esqueci senha | Reset via email |
| OAuth | Google (se habilitado) |
| Primeiro acesso | Troca de senha |

## 6. Erros Comuns e Soluções

### Erro 1: "Invalid login credentials"
- **Causa**: Email ou senha incorretos
- **Solução**:
  1. Verificar: `SELECT * FROM auth.users WHERE email = 'xxx';`
  2. Resetar senha

### Erro 2: Usuário não existe no Auth
- **Causa**: Criado em user_profiles mas não em Auth
- **Solução**: Criar via POST /api/admin/users

### Erro 3: Email não confirmado
- **Causa**: email_confirmed_at NULL
- **Solução**: Confirmar manualmente ou desabilitar confirmação

### Erro 4: Sessão expira
- **Causa**: Refresh token expirado
- **Solução**: Re-login automático

### Erro 5: OAuth Google não funciona
- **Causa**: Provider não habilitado
- **Solução**: Verificar Auth → Providers

### Erro 6: Primeiro acesso não funciona
- **Causa**: is_first_login TRUE mas fluxo não completado
- **Solução**: Verificar auth.js contract

### Erro 7: Perfil não encontrado após login
- **Causa**: user_profiles sem registro
- **Solução**: `INSERT INTO user_profiles (user_email, full_name, profile_type, status) VALUES ('xxx', 'Nome', 'aluno', 'ativo');`

### Erro 8: Senha fraca rejeitada
- **Causa**: < 8 caracteres
- **Solução**: Usar 8+ caracteres

### Erro 9: Rate limit no login
- **Causa**: Muitas tentativas
- **Solução**: Aguardar ou bypass em dev

### Erro 10: Login funciona mas redireciona para login
- **Causa**: Session não persiste
- **Solução**: Verificar persistSession: true

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Logins/sucesso | > 95% | < 90% | < 80% | auth logs |
| Tentativas falhas | < 10/dia | > 50 | > 100 | security_events |

## 8. Checklist de Manutenção

### Diária
- [ ] Verificar tentativas de login falhas

### Semanal
- [ ] Verificar usuários sem auth user

## 9. Runbook: Resetar Senha

**Tempo estimado**: 2 minutos

1. Acessar Supabase Dashboard → Auth → Users
2. Buscar usuário por email
3. Clicar em "Reset Password"
4. Enviar link para o usuário

## 10. Dependências

- **Depende de**: Supabase Auth, `user_profiles`

## 11. LGPD / Privacidade

- **Dados pessoais**: Email, hash de senha
- **Base legal**: Autenticação necessária
- **Retenção**: Manter durante vínculo

## 12. Backup Específico

- **Tabela**: `user_profiles` (Auth é gerenciado pelo Supabase)

## 13. Performance e Otimização

- **Cache**: Sessão via Supabase client

## 14. Testes

- **Rodar**: `node --test tests/auth.integration.test.js`

## 15. Migração de Dados

- **N/A**: Supabase Auth gerencia

## 16. Integrações Externas

- **Supabase Auth**: Autenticação
- **Google OAuth**: Se habilitado

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Login attempts em `audit_logs`
- **Query**:
  ```sql
  SELECT * FROM audit_logs WHERE entity_table = 'auth' ORDER BY created_at DESC;
  ```
