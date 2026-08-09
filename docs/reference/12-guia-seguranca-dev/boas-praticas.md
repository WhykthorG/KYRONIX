# Boas Práticas de Segurança

## Regras de Ouro

1. **Nunca confiar no frontend** — Valide tudo server-side
2. **Nunca expor secrets** — Service role key apenas server-side
3. **Sempre usar RLS** — Nunca desabilite em produção
4. **Sempre auditar** — Todas as operações críticas devem ser logadas
5. **Princípio do menor privilégio** — Apenas o necessário

## Autenticação e Autorização

### ✅ Fazer

```javascript
// Validar permissão server-side
if (!hasPermission(profileType, 'GRADES_WRITE')) {
  return res.status(403).json({ error: 'Insufficient permission' });
}

// Usar RLS no banco
CREATE POLICY grades_write ON grades FOR INSERT
USING (auth_has_permission('GRADES_WRITE'));
```

### ❌ Não Fazer

```javascript
// NUNCA confiar apenas no frontend
if (user.role === 'admin') { // Não basta!
  // ...
}

// NUNCA desabilitar RLS
ALTER TABLE students DISABLE ROW LEVEL SECURITY; // NUNCA!
```

## Input Validation

### ✅ Fazer

```javascript
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(200),
  age: z.number().int().min(0).max(150)
});

const result = schema.safeParse(req.body);
if (!result.success) {
  return res.status(400).json({ error: result.error });
}
```

### ❌ Não Fazer

```javascript
// NUNCA usar input sem validação
const { email, name } = req.body; // Perigoso!
```

## SQL Injection

### ✅ Fazer

```javascript
// Usar PostgREST (parameterized queries automaticamente)
const { data } = await supabase.from('students').select('*').eq('cpf', cpf);
```

### ❌ Não Fazer

```javascript
// NUNCA concatenar SQL
const query = `SELECT * FROM students WHERE cpf = '${cpf}'`; // INJETÁVEL!
```

## XSS

### ✅ Fazer

```javascript
// React já escapa JSX automaticamente
return <div>{userInput}</div>; // Seguro

// Para HTML dinâmico, usar DOMPurify
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(dirtyHtml);
```

### ❌ Não Fazer

```javascript
// NUNCA usar dangerouslySetInnerHTML sem sanitização
<div dangerouslySetInnerHTML={{ __html: userInput }}>; // Perigoso!
```

## Uploads

### ✅ Fazer

```javascript
// Validar MIME type
const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
if (!allowedTypes.includes(file.mimetype)) {
  return res.status(400).json({ error: 'File type not allowed' });
}

// Validar filename
if (filename.includes('..') || filename.includes('/')) {
  return res.status(400).json({ error: 'Invalid filename' });
}
```

## Senhas

### ✅ Fazer

```javascript
// Mínimo 8 caracteres
// Usar Supabase Auth (bcrypt hash automático)
// Nunca armazenar senhas em plaintext
```

### ❌ Não Fazer

```javascript
// NUNCA armazenar senhas em plaintext
// NUNCA logar senhas
console.log(password); // NUNCA!
```

## Dependências

```bash
# Verificar vulnerabilidades regularmente
npm audit

# Manter dependências atualizadas
npm update

# Usar npm audit fix para patches automáticos
npm audit fix
```

## Checklist de Segurança

- [ ] RLS habilitado em todas as tabelas
- [ ] Service role key não exposta ao frontend
- [ ] Input validado com Zod em todas as rotas
- [ ] Rate limiting habilitado em todas as rotas
- [ ] Auditoria habilitada em tabelas sensíveis
- [ ] Uploads com validação de MIME
- [ ] `npm audit` sem vulnerabilidades críticas
- [ ] `.env.local` em `.gitignore`
