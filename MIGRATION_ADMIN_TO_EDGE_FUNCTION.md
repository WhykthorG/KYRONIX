# 🚨 MIGRAÇÃO: Mover Funções Admin para Edge Function

**Status:** CRÍTICO - Bloqueia produção  
**Prioridade:** Imediata  
**Tempo estimado:** 2-3 horas

---

## 📋 PROBLEMA

A `VITE_SUPABASE_SERVICE_ROLE_KEY` em `src/lib/supabaseAdmin.js` é incluída no bundle JavaScript de produção, permitindo bypass de todas as políticas de segurança.

**Funções afetadas:**
- `createAuthUser()` - cria usuário no Supabase Auth
- `resetUserPassword()` - redefine senha
- `deleteAuthUser()` - deleta usuário

---

## ✅ SOLUÇÃO

Mover essas operações para uma **Supabase Edge Function** (serverless no Supabase).

### Fluxo Atual (INSEGURO)
```
Frontend (React) → [SERVICE_ROLE_KEY exposta] → Supabase Auth
```

### Fluxo Futuro (SEGURO)
```
Frontend (React) → POST /create-user → Edge Function [SERVICE_ROLE_KEY segura] → Supabase Auth
```

---

## 🔧 PASSO 1: Criar Edge Function

### 1.1 Ativar edge functions no Supabase

```bash
# No Supabase CLI (se instalado)
supabase functions new create-auth-user
```

Ou criar manualmente via Supabase Dashboard → Edge Functions.

### 1.2 Criar arquivo `supabase/functions/create-auth-user/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Tipos
interface CreateUserRequest {
  email: string;
  password: string;
}

interface CreateUserResponse {
  id: string;
  email: string;
  error?: string;
}

serve(async (req: Request): Promise<Response> => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    })
  }

  // Apenas POST
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    // 1. Extrair token JWT do header
    const authHeader = req.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '')

    if (!token) {
      return new Response(JSON.stringify({ error: 'Token não fornecido' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // 2. Criar cliente admin com SERVICE_ROLE_KEY (segura no servidor)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
      {
        auth: { persistSession: false }
      }
    )

    // 3. Validar que o usuário solicitante é admin
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Usuário não autenticado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // 4. Validar que é admin (verifica role no database)
    // ⚠️ Adapte conforme seu schema
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('profile_type')
      .eq('user_email', user.email)
      .single()

    if (profileError || profile?.profile_type !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Acesso negado. Apenas administradores podem criar usuários.' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    // 5. Parsear request body
    const { email, password }: CreateUserRequest = await req.json()

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email e senha são obrigatórios' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    // 6. Validar força da senha (mesmo padrão do frontend)
    const passwordErrors = []
    if (password.length < 8) passwordErrors.push('Mínimo 8 caracteres')
    if (!/[A-Z]/.test(password)) passwordErrors.push('Pelo menos 1 maiúscula')
    if (!/[a-z]/.test(password)) passwordErrors.push('Pelo menos 1 minúscula')
    if (!/\d/.test(password)) passwordErrors.push('Pelo menos 1 número')

    if (passwordErrors.length > 0) {
      return new Response(
        JSON.stringify({ error: `Senha fraca: ${passwordErrors.join(', ')}` }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    // 7. Criar usuário (AQUI está a chave de serviço segura no servidor)
    const { data, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (createError) {
      // Traduzir erros commonsdel Supabase
      let userMessage = 'Erro ao criar usuário'
      if (createError.message?.includes('already registered')) {
        userMessage = 'Este e-mail já está cadastrado no sistema'
      }

      return new Response(
        JSON.stringify({ error: userMessage }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    // 8. Sucesso
    const response: CreateUserResponse = {
      id: data.user?.id || '',
      email: data.user?.email || email,
    }

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })

  } catch (error) {
    console.error('Erro na function:', error)
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
})
```

---

## 🔧 PASSO 2: Criar Edge Functions para outras operações

### 2.1 `reset-password.ts` (redefinir senha)

```typescript
// supabase/functions/reset-password/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response('ok')
  if (req.method !== 'PUT') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })

  try {
    const authHeader = req.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '')
    if (!token) return new Response(JSON.stringify({ error: 'Não autenticado' }), { status: 401 })

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    )

    const { data: { user } } = await supabaseAdmin.auth.getUser(token)
    if (!user) return new Response(JSON.stringify({ error: 'Não autenticado' }), { status: 401 })

    // Validar admin
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('profile_type')
      .eq('user_email', user.email)
      .single()

    if (profile?.profile_type !== 'admin') {
      return new Response(JSON.stringify({ error: 'Acesso negado' }), { status: 403 })
    }

    const { userId, newPassword } = await req.json()

    if (!userId || !newPassword) {
      return new Response(
        JSON.stringify({ error: 'userId e newPassword são obrigatórios' }),
        { status: 400 }
      )
    }

    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: newPassword,
    })

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400 })
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 })

  } catch (error) {
    console.error(error)
    return new Response(JSON.stringify({ error: 'Erro interno' }), { status: 500 })
  }
})
```

### 2.2 `delete-user.ts` (deletar usuário)

```typescript
// Similar ao reset-password, usando auth.admin.deleteUser(userId)
```

---

## 🔧 PASSO 3: Atualizar Frontend

### 3.1 Criar novo cliente para chamar Edge Functions

```typescript
// src/api/adminApi.js

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

/**
 * Calls Edge Function endpoint with JWT authentication
 */
async function callAdminFunction(
  functionName: string,
  data: any,
  jwtToken: string
) {
  const response = await fetch(
    `${SUPABASE_URL}/functions/v1/${functionName}`,
    {
      method: data.method || 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwtToken}`,
      },
      body: JSON.stringify(data),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'Erro ao chamar função admin');
  }

  return result;
}

/**
 * Cria novo usuário (chamando Edge Function)
 */
export async function createAuthUser(email: string, password: string, jwtToken: string) {
  return callAdminFunction('create-auth-user', { email, password }, jwtToken);
}

/**
 * Redefine senha (chamando Edge Function)
 */
export async function resetUserPassword(
  userId: string,
  newPassword: string,
  jwtToken: string
) {
  return callAdminFunction(
    'reset-password',
    { userId, newPassword, method: 'PUT' },
    jwtToken
  );
}

/**
 * Deleta usuário (chamando Edge Function)
 */
export async function deleteAuthUser(userId: string, jwtToken: string) {
  return callAdminFunction(
    'delete-user',
    { userId, method: 'DELETE' },
    jwtToken
  );
}
```

### 3.2 Atualizar componente que usa (ex: UserManagement.jsx)

```typescript
// src/pages/UserManagement.jsx

import { createAuthUser } from '@/api/adminApi';
import { useAuth } from '@/lib/AuthContext';

export function UserManagement() {
  const { session } = useAuth(); // JWT token
  
  const handleCreateUser = async (email, password) => {
    // ✅ NOVO: Chamar Edge Function, não função local
    const result = await createAuthUser(
      email,
      password,
      session?.access_token // Passar JWT do usuário autenticado
    );
    
    console.log('Usuário criado:', result);
  };

  // ... resto do componente
}
```

---

## 🧹 PASSO 4: Remover código antigo

Quando as Edge Functions estiverem funcionando:

1. **Deletar** `src/lib/supabaseAdmin.js`
2. **Remover** `VITE_SUPABASE_SERVICE_ROLE_KEY` do `.env.local`
3. **Remover** referências em imports de componentes

```bash
# Buscar e remover
grep -r "supabaseAdmin" src/
```

---

## ✅ CHECKLIST

- [ ] Edge Function `create-auth-user` criada e testada
- [ ] Edge Function `reset-password` criada e testada
- [ ] Edge Function `delete-user` criada e testada
- [ ] Novo `src/api/adminApi.js` implementado
- [ ] UserManagement.jsx atualizado para usar Edge Functions
- [ ] Outros componentes que usam `supabaseAdmin` atualizados
- [ ] `src/lib/supabaseAdmin.js` deletado
- [ ] `VITE_SUPABASE_SERVICE_ROLE_KEY` removido do .env.local
- [ ] Testado em staging
- [ ] Deploy em produção

---

## 🧪 TESTE

```bash
# Teste a Edge Function localmente
supabase functions serve

# Curl para testar
curl -X POST http://localhost:54321/functions/v1/create-auth-user \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <jwt-token>' \
  -d '{"email":"teste@example.com","password":"SenhaForte123@"}'
```

---

## 📚 REFERÊNCIAS

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-createuser)

---

**Autor:** GitHub Copilot  
**Data:** 20/03/2026
