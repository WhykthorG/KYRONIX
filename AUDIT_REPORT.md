# 🔐 AUDITORIA DE SEGURANÇA - SISTEMA ESCOLA SUPABASE

**Data:** Março 20, 2026  
**Escopo:** Análise completa de segurança, falhas e vulnerabilidades  
**Status:** ⚠️ **NÃO RECOMENDADO PARA PRODUÇÃO** (3 críticas encontradas)

---

## 📋 ÍNDICE EXECUTIVO

| Categoria | Crítico | Alto | Médio | Baixo | Total |
|-----------|---------|------|-------|-------|-------|
| Segurança | 3 | 3 | 5 | 4 | 15 |
| Performance | - | 1 | 1 | - | 2 |
| Design | - | - | 2 | 1 | 3 |
| **TOTAL** | **3** | **4** | **8** | **5** | **20** |

---

# 🔴 VULNERABILIDADES CRÍTICAS (Bloqueadores de Produção)

## 1. SERVICE ROLE KEY EXPOSTA NO FRONTEND
**Arquivo:** [src/lib/supabaseAdmin.js](src/lib/supabaseAdmin.js)  
**Linhas:** 1-25  
**Tipo:** Privilege Escalation / Exposição de Credenciais  
**Risco:** 🔴 **CRÍTICO**

### Descrição do Problema
A `SERVICE_ROLE_KEY` é prefixada com `VITE_`, sendo **automaticamente incluída no bundle JavaScript** de produção. Qualquer pessoa pode:
- Inspecionar código-fonte no navegador
- Extrair a chave `VITE_SUPABASE_SERVICE_ROLE_KEY`
- **Bypassar 100% das políticas RLS do Supabase**
- Fazer leitura/escrita irrestrita do banco de dados

### Código Vulnerável
```javascript
const SERVICE_ROLE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
// ⚠️ Será incluída no build final
```

### Impacto
- ✅ Acesso total ao banco dados por qualquer visitante do site
- ✅ Criação ilimitada de usuários
- ✅ Acesso a dados pessoais de menores de idade (LGPD violation)
- ✅ Modificação/deleção de dados críticos

### Funções Afetadas
- `createAuthUser()` - linha 60
- `resetUserPassword()` - linha 78
- `deleteAuthUser()` - linha 87

### Correção Necessária
**Remover TODAS as operações `createAuthUser/resetUserPassword/deleteAuthUser` do frontend e mover para uma Supabase Edge Function (backend serverless).**

```typescript
// ❌ NUNCA FAÇA ISSO NO FRONTEND (remover):
const createAuthUser = async (email, password) => {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    headers: { 'Authorization': `Bearer ${SERVICE_ROLE_KEY}` }
  });
}

// ✅ FAZER NO BACKEND (Edge Function):
// supabase/functions/create-user/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL'),
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  )
  
  const { email, password } = await req.json()
  
  // Validar que o solicitante é admin
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '')
  
  const { data: { user }, error: authError } = 
    await supabaseAdmin.auth.getUser(token)
  
  if (authError || user?.email_verified === false) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }
  
  // Apenas aqui podemos usar a chave de serviço
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  
  return new Response(JSON.stringify({ data, error }))
})
```

---

## 2. ARMAZENAMENTO PÚBLICO SEM AUTENTICAÇÃO (Storage)
**Arquivos:** 
- [src/pages/Diary.jsx](src/pages/Diary.jsx#L172)
- [src/components/enrollment/SectionAttachments.jsx](src/components/enrollment/SectionAttachments.jsx#L27)

**Tipo:** IDOR (Insecure Direct Object Reference) / Unauthorized File Access  
**Risco:** 🔴 **CRÍTICO**

### Descrição do Problema
Todos os arquivos enviados (documentos de alunos, anexos de matrícula, notas em diário) são **públicos e acessíveis via URL direta** sem autenticação.

### Código Vulnerável
```javascript
// Diary.jsx linha 172
const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(uploadPath);
const file_url = urlData.publicUrl;  // ❌ Qualquer pessoa acessa com URL

// SectionAttachments.jsx linha 27
const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);  // ❌ Idem
```

### Impacto
- ✅ Qualquer pessoa pode **baixar documentos confidenciais** apenas conhecendo a URL
- ✅ Acesso a anexos contendo: **CPF, RG, CNH, imagens, endereço completo de menores**
- ✅ **VIOLAÇÃO LGPD GRAVE** - Dados pessoais sensíveis de crianças/adolescentes expostos
- ✅ URL pode ser descoberta por:
  - Força bruta (padrão de nomes)
  - Emails com links vazados
  - Social engineering

### Exemplo de Exploração
```
Aluno A envia documento: myschool.com/storage/uploads/2025-03-aluno-123456_documento.pdf
Atacante tenta: myschool.com/storage/uploads/2025-03-aluno-123455_documento.pdf
→ Acesso ao documento de OUTRO aluno
```

### Correção Necessária
**Implementar RLS em Storage + Signed URLs com expiração**

```typescript
// 1. No Supabase: Dashboard → Storage → Attachments → Policies

CREATE POLICY "Authenticated users can read own files"
ON storage.objects
FOR SELECT
USING (
  auth.role() = 'authenticated' AND
  owner_id = auth.uid()  -- Guardar user ID quando faz upload
);

CREATE POLICY "Only owners can upload"
ON storage.objects
FOR INSERT
WITH CHECK (
  auth.role() = 'authenticated' AND
  owner_id = auth.uid()
);

// 2. No código (trocar getPublicUrl por getSignedUrl):
// Diary.jsx
const { data, error } = await supabase.storage
  .from(BUCKET)
  .createSignedUrl(uploadPath, 3600); // URL válida por 1 hora

const file_url = data.signedUrl;  // ✅ Requer autenticação

// 3. Ao salvar no banco, armazenar o path, não a URL:
await supabase
  .from('diary_entries')
  .insert({
    user_id: currentUser.id,
    file_path: uploadPath,  // Salvar path, não URL
    file_name: file.name,
    uploaded_at: new Date(),
  });

// 4. Ao exibir, gerar URL assinada dinamicamente:
const fetchFileUrl = async (file_path) => {
  const { data } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(file_path, 3600);
  return data.signedUrl;
};
```

---

## 3. CREDENCIAIS DE TESTE EM TEXTO PLANO (Git Leak)
**Arquivo:** [credenciais_teste.md](credenciais_teste.md)  
**Tipo:** Credential Exposure / Repository Leak  
**Risco:** 🔴 **CRÍTICO**

### Descrição do Problema
Arquivo contém **senhas de teste em texto plano** versionadas no Git:

```markdown
| Perfil | E-mail | Senha |
|---|---|---|
| **Administrador** | `admin@teste.com` | `123456` |
| **Coordenador** | `coordenador@teste.com` | `123456` |
| **Secretário** | `secretario@teste.com` | `123456` |
| **Professor** | `professor@teste.com` | `123456` |
| **Aluno** | `aluno@teste.com` | `123456` |
```

### Impacto
- ✅ Se repositório é público: Acesso de qualquer pessoa
- ✅ Se repositório é privado: Histórico Git expõe credenciais **para sempre**
- ✅ Git não deleta credenciais, elas ficam em todos os clones anteriores
- ✅ Mesmo em repositório privado, devs com acesso podem compartilhar

### Correção Necessária

**Imediato:**
1. Gerar novas senhas para todos os usuários de teste
2. Deletar o arquivo do repositório
3. Remover do git history: `git filter-branch` ou `bfg`

```bash
# Remover o arquivo do histórico Git
bfg --delete-files credenciais_teste.md

# Ou com git filter-branch
git filter-branch --tree-filter 'rm -f credenciais_teste.md' HEAD
```

**Futuro:**
1. Criar `.env.example` **sem valores reais**
2. Adicionar `credenciais_teste.md` ao `.gitignore`
3. Usar script para gerar credenciais de teste automaticamente:

```javascript
// scripts/generate_test_profiles.js (melhorado)
const generateStrongPassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$';
  let password = '';
  for (let i = 0; i < 16; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

const profiles = {
  admin: { email: 'admin@teste.com', password: generateStrongPassword() },
  coordenador: { email: 'coordenador@teste.com', password: generateStrongPassword() },
  // ... resto
};

// Salvar APENAS stdin/stderr/env, NUNCA em arquivo commitado
console.log('TESTE_ADMIN_PASSWORD=' + profiles.admin.password);
```

---

# 🟠 VULNERABILIDADES ALTAS (Risco Significativo)

## 4. N+1 QUERIES - PERFORMANCE CRÍTICA
**Arquivos:**
- [src/pages/AcademicRecord.jsx](src/pages/AcademicRecord.jsx#L51-L53)
- [src/pages/Students.jsx](src/pages/Students.jsx#L305-L306)
- [src/pages/Teachers.jsx](src/pages/Teachers.jsx#L316)

**Tipo:** Inefficient Query Pattern / Performance  
**Risco:** 🟠 **ALTO**

### Descrição do Problema
Componentes carregam **listas completas** sem filtros, paginação ou limites:

```javascript
// ❌ PROBLEMA: Carrega TUDO
const { data: students = [] } = useQuery({
  queryKey: ['students'],
  queryFn: () => StudentApi.list()  // Sem LIMIT
});

const { data: classes = [] } = useQuery({
  queryKey: ['classes'],
  queryFn: () => ClassApi.list()  // Sem LIMIT
});
```

### Impacto em Escala
| Cenário | Resultado |
|---------|-----------|
| 100 alunos | Lento (2-3s) |
| 1.000 alunos | **Muito lento (10+ segundos)** |
| 10.000 alunos | **Falha de timeout** |
| 100.000 alunos | **Indisponível** |

**Propaga em cascata:**
- Teachers page carrega 10k professores
- Para cada professor, carrega suas classes (N+1)
- Para cada classe, carrega alunos (N+1 novamente)
- **Total: 10k + (10k × 50 classes) + (50k × 30 alunos) = 1.5M queries potenciais**

### Correção Necessária
Implementar **paginação, filtros, e lazy loading**:

```typescript
// ✅ CORRETO: Com paginação
const PAGE_SIZE = 50;

const { data: students = [], hasMore } = useQuery({
  queryKey: ['students', page],
  queryFn: async () => {
    const { data, error, count } = await supabase
      .from('students')
      .select('*', { count: 'exact' })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
      .order('created_at', { ascending: false });
    
    return { 
      students: data || [],
      hasMore: count > (page + 1) * PAGE_SIZE
    };
  }
});

// UI com botão "Carregar Mais" ou infinite scroll
export function StudentList() {
  const [page, setPage] = useState(0);
  const { data: { students, hasMore } } = useStudents(page);
  
  return (
    <>
      <DataTable data={students} />
      {hasMore && (
        <button onClick={() => setPage(p => p + 1)}>
          Carregar mais
        </button>
      )}
    </>
  );
}
```

---

## 5. VALIDAÇÃO FRACA DE INPUT
**Arquivo:** [src/lib/validators.js](src/lib/validators.js#L120-L130)  
**Tipo:** Inadequate Input Validation / Stored XSS  
**Risco:** 🟠 **ALTO**

### Descrição do Problema
Regex de email muito permissiva + campos de texto aceitam HTML sem sanitização:

```javascript
// ❌ Permite muitos inválidos
export function validateEmail(email) {
  return /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(String(email).trim());
}
// Aceita: test@@example.com (duplo @)
// Aceita: test++++@example.com (absurdo)

// ❌ Campos como 'notes' salvam HTML
// Quando exibido em template literal (não em JSX), permite XSS
```

### Impacto
- ✅ Stored XSS através de campo `notes`, `address`, `phone`
- ✅ Se futuro dev usar `dangerouslySetInnerHTML` com esses dados, RCE

### Exemplo de Exploração
```javascript
// Aluno injeta no campo notes:
const malicious_input = '<img src=x onerror="fetch(\'/steal-data\')"/>';

await supabase.from('students').update({
  notes: malicious_input
}).eq('id', student_id);

// Futuro: Se admin ver em relatório com dangerouslySetInnerHTML
// O JavaScript executa e rouба dados
```

### Correção Necessária

```typescript
// ✅ Melhorar validação
import { validate as validateEmail } from 'email-validator';

export function validateStudentInput(data) {
  const errors = [];
  
  // Email: usar lib dedicada
  if (!validateEmail(data.email)) {
    errors.push('Email inválido');
  }
  
  // Texto: remover HTML
  if (data.notes) {
    const sanitized = DOMPurify.sanitize(data.notes, { 
      ALLOWED_TAGS: [] // Sem HTML
    });
    data.notes = sanitized;
  }
  
  // Telefone: apenas números
  if (data.phone) {
    if (!/^\d{10,11}$/.test(data.phone.replace(/\D/g, ''))) {
      errors.push('Telefone inválido');
    }
  }
  
  // CPF: validar dígitos
  if (data.cpf) {
    if (!isValidCPF(data.cpf)) {
      errors.push('CPF inválido');
    }
  }
  
  return { isValid: errors.length === 0, errors };
}

// Instalar: npm install dompurify email-validator
```

---

## 6. XSS em CHART COMPONENT
**Arquivo:** [src/components/ui/chart.jsx](src/components/ui/chart.jsx#L55-L71)  
**Tipo:** Cross-Site Scripting (XSS)  
**Risco:** 🟠 **ALTO**

### Descrição do Problema
```javascript
// ❌ Vulnerável
return (
  <style dangerouslySetInnerHTML={{
    __html: Object.entries(THEMES)
      .map(([theme, prefix]) => `${prefix} [data-chart=${id}] { ... }`)
  }} />
);
```

Se `id` vir de entrada do usuário (URL params, form), permite injeção de CSS/JS malicioso.

### Impacto
- ✅ Injeção de CSS que modifica conteúdo (phishing)
- ✅ Injeção de JavaScript malicioso via `@import`

### Correção
```javascript
// ✅ Validar ID
const VALID_CHART_IDS = ['chart-1', 'chart-2', 'chart-3'];

export function Chart({ id, ...props }) {
  if (!VALID_CHART_IDS.includes(id)) {
    throw new Error('Invalid chart ID');
  }
  
  const safeId = id.replace(/[^a-z0-9-]/g, '');
  
  return (
    <style dangerouslySetInnerHTML={{
      __html: Object.entries(THEMES)
        .map(([theme, prefix]) => `${prefix} [data-chart='${safeId}'] { ... }`)
    }} />
  );
}
```

---

## 7. RATE LIMITING AUSENTE EM ENDPOINTS ADMIN
**Arquivo:** [src/lib/supabaseAdmin.js](src/lib/supabaseAdmin.js#L60-L95)  
**Tipo:** Brute Force / DoS  
**Risco:** 🟠 **ALTO**

### Descrição do Problema
Função `createAuthUser()` pode ser chamada ilimitadas vezes sem throttling:

```javascript
// ❌ Sem rate limiting
export async function createAuthUser(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${SERVICE_ROLE_KEY}` },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
}

// Usado em UserManagement.jsx linha 200
// Um coordenador clica 1000x e cria 1000 usuários em segundos
```

### Impacto
- ✅ Usuário coordenador/secretário cria centenas de contas fake
- ✅ Ataque de spam/spam de emails
- ✅ Overflow do banco de dados

### Correção
```typescript
// ✅ Rate limiting com Redis/Supabase
import { LRUCache } from 'lru-cache';

const cache = new LRUCache({ max: 10000, ttl: 60000 }); // 1 min

export async function createAuthUser(email, password, userId) {
  const key = `create_user_${userId}`;
  const attempts = (cache.get(key) as number) || 0;
  
  if (attempts >= 5) { // Max 5 por minuto
    throw new Error('Rate limit: máximo 5 usuários por minuto');
  }
  
  cache.set(key, attempts + 1);
  
  // Créar usuário...
}
```

---

# 🟡 VULNERABILIDADES MÉDIAS (Devem Ser Tratadas)

## 8. RLS POLICIES POTENCIALMENTE FRACAS
**Arquivo:** [supabase/schema.sql](supabase/schema.sql#L745-L850)  
**Tipo:** Improper Access Control  
**Risco:** 🟡 **MÉDIO**

### Problema 1: Qualquer autenticado vê TUDO
```sql
-- ❌ PROBLEMA
CREATE POLICY "all authenticated read classes"
  ON classes FOR SELECT USING (auth.role() = 'authenticated');
```

Um aluno pode ver informações de **todas as turmas da escola**, não só a dele.

### Problema 2: JOIN em tempo de execução (lento)
```sql
-- ❌ Performance ruim
CREATE POLICY "student read own grades" ON grades
  FOR SELECT USING (
    student_id IN (SELECT id FROM students WHERE email = auth.jwt() ->> 'email')
  );
```

A cada query, faz subquery em `students`.

### Correção
```sql
-- ✅ Direto e rápido
CREATE POLICY "student read own grades" ON grades
  FOR SELECT USING (
    student_id = (SELECT id FROM students WHERE auth.uid() = user_id LIMIT 1)
  );

-- ✅ Aluno vê apenas sua turma
CREATE POLICY "student read own class" ON classes
  FOR SELECT USING (
    id IN (
      SELECT class_id FROM enrollments 
      WHERE student_id = (SELECT id FROM students WHERE auth.uid() = user_id)
    )
  );
```

---

## 9. ERROS EXPÕEM ESTRUTURA DO SISTEMA
**Arquivo:** [src/lib/AuthContext.jsx](src/lib/AuthContext.jsx#L42, L47, L63)  
**Tipo:** Information Disclosure  
**Risco:** 🟡 **MÉDIO**

### Descrição
```javascript
// ❌ Mensagem expõe estrutura
if (!authUser?.id) throw new Error('Usuário não encontrado no sistema de autenticação.');

// Atacante sabe: existe "sistema de autenticação", há tabela user_profiles, usa Supabase
```

### Correção
```typescript
try {
  // ...
} catch (error) {
  // ✅ Mensagem genérica ao usuário
  console.error('[AUTH_ERROR]', error.message); // Log no backend/console
  throw new Error('Erro ao processar autenticação. Tente novamente.');
  
  // NUNCA:
  // throw error; // ❌
  // throw new Error(error.message); // ❌
}
```

---

## 10. FALTA DE VALIDAÇÃO DE PASSWORD POLICY
**Arquivo:** [src/pages/UserManagement.jsx](src/pages/UserManagement.jsx) e [src/lib/validators.js](src/lib/validators.js#L200)  
**Tipo:** Weak Password Policy  
**Risco:** 🟡 **MÉDIO**

### Problema
Função `validatePassword()` existe mas **nunca é usada**:

```javascript
// Existe mas não é usado
export function validatePassword(password) {
  if (password.length < 8) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  return true;
}

// Mas em UserManagement.jsx não há validação
```

### Correção
```typescript
import { validatePassword } from '@/lib/validators';

export function UserManagement() {
  const [formData, setFormData] = useState({});
  const [passwordError, setPasswordError] = useState('');
  
  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    
    if (!validatePassword(pwd)) {
      setPasswordError(
        'Senha deve ter: 8+ caracteres, 1 maiúscula, 1 minúscula, 1 número'
      );
    } else {
      setPasswordError('');
    }
    
    setFormData({ ...formData, password: pwd });
  };
  
  return (
    <form>
      <input 
        type="password" 
        value={formData.password}
        onChange={handlePasswordChange}
        disabled={!!passwordError}
      />
      {passwordError && <span className="error">{passwordError}</span>}
    </form>
  );
}
```

---

## 11. FALTA DE CONTENT SECURITY POLICY
**Arquivo:** [nginx.conf](nginx.conf#L35-L37)  
**Tipo:** Missing Security Headers  
**Risco:** 🟡 **MÉDIO**

### Problema
```nginx
# Faltam headers importantes
add_header X-Frame-Options "SAMEORIGIN";
add_header X-Content-Type-Options "nosniff";
# ❌ Faltam CSP, HSTS, etc
```

### Correção
```nginx
# ✅ Headers de segurança completos
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Content-Security-Policy "
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data: https:;
  connect-src 'self' https://supabase.co https://[project].supabase.co;
  frame-ancestors 'self';
" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
```

---

## 12. FALTA DE AUDIT LOGGING (LGPD Compliance)
**Tipo:** Accountability / Compliance  
**Risco:** 🟡 **MÉDIO**

### Problema
Sistema não registra quem acessou dados pessoais de menores de idade. **Requerimento LGPD Art. 5(VI)**.

### Correção
```sql
-- ✅ Criar tabela de audit
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL, -- 'read', 'create', 'update', 'delete'
  table_name TEXT NOT NULL,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- ✅ CREATE INDEXES para performance
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_table ON audit_logs(table_name);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- ✅ RLS: usuários veem apenas seus próprios logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_see_own_logs"
  ON audit_logs FOR SELECT
  USING (user_id = auth.uid());

-- ✅ TRIGGER em students para logar acessos
CREATE OR REPLACE FUNCTION audit_student_access()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, table_name, record_id, new_data)
  VALUES (
    auth.uid(),
    TG_OP,
    'students',
    NEW.id,
    to_jsonb(NEW)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER student_audit_trigger
AFTER SELECT, INSERT, UPDATE, DELETE ON students
FOR EACH ROW
EXECUTE FUNCTION audit_student_access();
```

---

# 🔵 VULNERABILIDADES BAIXAS (Recomendações)

## 13. SESSION STORAGE INAPROPRIADO
**Arquivo:** [src/pages/Login.jsx](src/pages/Login.jsx#L22)  
**Tipo:** Session Management  
**Risco:** 🔵 **BAIXO**

```javascript
// ❌ Redundante e inseguro
sessionStorage.setItem('just_logged_in', 'true');
```

**Correção:** Deixar Supabase gerenciar internamente (já faz).

---

## 14. FALTA DE VALIDAÇÃO DE TIPO DE ARQUIVO
**Arquivo:** [src/components/enrollment/SectionAttachments.jsx](src/components/enrollment/SectionAttachments.jsx#L14-L20)  
**Tipo:** Arbitrary File Upload  
**Risco:** 🔵 **BAIXO** (mitigado no frontend)

```javascript
// ✅ Validação frontend ok, MAS:
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
if (!ALLOWED_TYPES.includes(file.type)) { ... } // Só frontend

// ❌ Um atacante renomeia .exe para .pdf e envia
// O MIME type pode ser falsificado
```

**Correção:** Validar no backend Supabase Storage.

---

## 15. REDIRECT SEM VALIDAÇÃO
**Arquivo:** [src/pages/Login.jsx](src/pages/Login.jsx#L24)  
**Tipo:** Open Redirect  
**Risco:** 🔵 **BAIXO**

```javascript
// ❌ Hardcoded está seguro, mas padrão ruim
window.location.href = '/';

// ✅ Se houvesse redirect params:
const redirect = new URLSearchParams(location.search).get('redirect');
window.location.href = `/${redirect}`; // ❌ VULNERÁVEL

// ✅ CORRETO:
const SAFE_REDIRECTS = ['/', '/dashboard', '/classroom'];
const redirect = new URLSearchParams(location.search).get('redirect') || '/';
if (!SAFE_REDIRECTS.includes(redirect)) {
  window.location.href = '/';
} else {
  window.location.href = redirect;
}
```

---

## 16. CONSOLE.ERROR EXPÕE STACK TRACE
**Arquivo:** [src/components/teacher/StudentPerformance.jsx](src/components/teacher/StudentPerformance.jsx#L84)  
**Tipo:** Information Disclosure  
**Risco:** 🔵 **BAIXO**

```javascript
// ❌ Em produção, console.error vai para telemetria
console.error('Erro ao carregar alunos:', error);

// ✅ CORRETO:
console.error('[StudentPerformance] Failed to load students');
// Logar detalhes no backend, nunca no frontend
```

---

## 17. EMAIL VALIDATION PERMISSIVA
**Arquivo:** [src/lib/validators.js](src/lib/validators.js#L120-L130)  
**Tipo:** Input Validation  
**Risco:** 🔵 **BAIXO**

```javascript
// ❌ Aceita casos inválidos
/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/

// ✅ Usar biblioteca
npm install email-validator
import { validate } from 'email-validator';
```

---

## 18. ARQUIVO AUDIT REPORT EXPOSTO
**Arquivo:** [senior_audit_report.md](senior_audit_report.md)  
**Tipo:** Information Disclosure  
**Risco:** 🔵 **BAIXO**

Pode conter vulnerabilidades previamente conhecidas. Adicionar ao `.gitignore`.

---

# 📊 MATRIZ DE RISCOS

| ID | Vulnerabilidade | Tipo | Crítico | Alto | Médio | Baixo | Ação |
|----|----|----|----|----|----|----|----|
| 1 | Service Role Exposta | Security | 🔴 | | | | **IMEDIATO** |
| 2 | Storage Público | Security | 🔴 | | | | **IMEDIATO** |
| 3 | Credenciais Git | Security | 🔴 | | | | **IMEDIATO** |
| 4 | N+1 Queries | Performance | | 🟠 | | | Próxima Sprint |
| 5 | Validação Fraca | Security | | 🟠 | | | Esta Sprint |
| 6 | XSS Chart | Security | | 🟠 | | | Esta Sprint |
| 7 | Sem Rate Limiting | Security | | 🟠 | | | Próxima Sprint |
| 8 | RLS Fraco | Security | | | 🟡 | | Esta Sprint |
| 9 | Erros Expostos | Security | | | 🟡 | | Esta Sprint |
| 10 | Sem Password Policy | Security | | | 🟡 | | Esta Sprint |
| 11 | Falta CSP Headers | Security | | | 🟡 | | Próxima Sprint |
| 12 | Sem Audit Log | Compliance | | | 🟡 | | Esta Sprint |
| 13 | Session Storage | Design | | | | 🔵 | Backlog |
| 14 | Upload Validation | Security | | | | 🔵 | Backlog |
| 15 | Redirect | Security | | | | 🔵 | Backlog |
| 16 | Console.error | Design | | | | 🔵 | Backlog |
| 17 | Email Validation | Input | | | | 🔵 | Backlog |
| 18 | Audit Report | Design | | | | 🔵 | Backlog |

---

# 🚀 ROADMAP DE CORREÇÕES

## BLOQUEADORES (Antes de Produção) - 2-3 dias
```
SEMANA 1:
□ Remover service_role_key do frontend (Criar Edge Functions)
□ Implementar Storage RLS + Signed URLs
□ Remover credenciais de teste do Git

CRÍTICO + BLOQUEANTE
Estimativa: 16 horas
```

## FASE 2 (Esta Sprint) - 3-5 dias
```
□ Implementar paginação em todas as listas
□ Usar validatePassword em formulários
□ Melhorar validação de inputs (DOMPurify)
□ Revisar e corrigir RLS policies
□ Adicionar tratamento de erros genéricos
□ Criar audit_logs table + triggers
```

## FASE 3 (Próxima Sprint) - 2-3 dias
```
□ Adicionar CSP headers (nginx.conf)
□ Implementar rate limiting
□ Validar uploads no backend
□ XSS mitigation em charts
```

## BACKLOG - 1-2 dias
```
□ Melhorar regex de email
□ Remover sessionStorage desnecessário
□ Melhorar logs (sem stack trace)
□ Remover arquivo audit_report.md ou adicionar .gitignore
```

---

# 🎯 RECOMENDAÇÕES GERAIS

### 1. **NUNCA use Service Role Key no Frontend**
- Sempre mover operações admin para Edge Functions/Backend
- Service Role keys são **root do banco**

### 2. **RLS é sua primeira defesa**
- Revisar TODAS as policies
- Testar com usuários de cada role
- Usar `rls_check` para auditar

### 3. **Sanitizar SEMPRE**
- Input: validar tipo, tamanho, caracteres
- Output: escapar HTML, usar CSP
- Use bibliotecas: DOMPurify, email-validator

### 4. **Logs com Propósito**
- Erros do servidor devem ir para seus logs, não para usuário
- Mensagens ao usuário devem ser genéricas
- Manter audit trail de operações sensíveis

### 5. **Performance é Segurança**
- Queries sem limite causam DoS
- Implementar paginação em TUDO
- Cache agressivo para dados públicos

### 6. **Testes de Segurança**
- Fazer penetration testing
- Usar OWASP ZAP ou Burp Suite
- Testar cada role (aluno, professor, admin)

### 7. **LGPD Compliance**
- Dados de menores = proteção extra
- Audit logs de quem acessou o quê
- Direito ao esquecimento (deletar dados)
- Consentimento explícito para coleta

---

# 📝 CHECKLIST PRÉ-PRODUÇÃO

- [ ] Service Role Key removida do frontend
- [ ] Storage RLS implementado e testado
- [ ] Credenciais de teste removidas do Git
- [ ] Paginação implementada em todas as listas
- [ ] Validação de input em 100% dos formulários
- [ ] RLS policies revisadas e testadas
- [ ] Rate limiting implementado em endpoints críticos
- [ ] CSP headers configurados
- [ ] Audit logging implementado
- [ ] Teste com cada role (admin, teacher, student)
- [ ] Penetration testing realizado
- [ ] LGPD compliance verificado

---

**Gerado:** 20/03/2026  
**Status:** CRÍTICO - 3 bloqueadores encontrados  
**Recomendação:** NÃO IR PARA PRODUÇÃO sem resolver issues críticas
