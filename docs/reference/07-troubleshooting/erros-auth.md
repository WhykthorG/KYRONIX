# Erros de Autenticação

## Login falha com credenciais corretas

### Email não confirmado

**Verificação**:
```sql
-- No Supabase Dashboard → Auth → Users
-- Verificar se email_confirmed_at não é NULL
```

**Solução**: Confirmar email manualmente no Dashboard ou desabilitar confirmação em Auth → Settings.

---

### Usuário não existe no Auth

**Causa**: Usuário existe em `user_profiles` mas não no Supabase Auth

**Solução**:
```bash
# Resetar usuários de teste
npm run reset:test:auth

# Ou criar manualmente no Dashboard → Auth → Users
```

---

### Senha incorreta

**Verificação**:
```bash
# Resetar senha via API
curl -X PUT https://seudominio.com/api/admin/users/user-id \
  -H "Authorization: Bearer admin-token" \
  -H "Content-Type: application/json" \
  -d '{"password": "nova-senha"}'
```

---

## Token expirado

**Sintoma**: Requests retornam 401 após período de inatividade

**Causa**: Supabase session expirou (default: 1 hora)

**Solução**: O Supabase client renova tokens automaticamente via refresh token. Se não renovar:
```javascript
// Verificar sessão
const { data: { session } } = await supabase.auth.getSession();
console.log(session?.expires_at);
```

---

## RLS bloqueia após login

**Sintoma**: Login funciona mas dados não carregam

**Causas**:
1. Usuário não tem perfil em `user_profiles`
2. `profile_type` não corresponde à RLS policy
3. `tenant_id` não está sendo injetado

**Solução**:
```sql
-- Verificar se o perfil existe
SELECT * FROM user_profiles
WHERE user_email = 'user@escola.com';

-- Verificar se o perfil tem status correto
SELECT status FROM user_profiles
WHERE user_email = 'user@escola.com';
-- Deve ser 'ativo'
```

---

## OAuth (Google) não funciona

**Verificação**:
1. Verificar que OAuth está habilitado no Supabase Dashboard → Auth → Providers
2. Verificar Redirect URLs configurados corretamente
3. Verificar Client ID e Secret

---

## Primeiro acesso não funciona

**Causa**: `is_first_login` está `true` mas fluxo de primeiro acesso não foi completado

**Solução**:
```sql
-- Resetar primeiro login
UPDATE user_profiles
SET is_first_login = true
WHERE user_email = 'user@escola.com';
```
