# OWASP Top 10 — Checklist

## A01: Broken Access Control

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| RLS habilitado em todas as tabelas | ✅ | `supabase/schema.sql` |
| RBAC verificado server-side | ✅ | `shared/src/contracts/access.js` |
| Auto-operação bloqueada | ✅ | `admin/users.js` |
| Hierarquia admin respeitada | ✅ | `admin/profiles.js` |
| Tenant isolation | ✅ | `tenant_matches_current()` |

## A02: Cryptographic Failures

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| HTTPS forçado | ⚠️ | `nginx.conf` (HSTS não configurado) |
| Senhas com bcrypt | ✅ | Supabase Auth |
| Secrets não em código | ✅ | `.env.local` em `.gitignore` |

## A03: Injection

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| SQL injection prevenida | ✅ | PostgREST (parameterized) |
| Input validation com Zod | ✅ | `requestSchemas.js` |
| XSS prevenido | ✅ | React escaping + DOMPurify |

## A04: Insecure Design

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| Defense in depth | ✅ | 4 camadas de segurança |
| Least privilege | ✅ | 72 permissões granulares |
| Multi-tenancy | ✅ | tenant_id em todas as tabelas |

## A05: Security Misconfiguration

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| Security headers | ✅ | `nginx.conf` |
| CORS configurado | ✅ | Supabase + proxy |
| Error messages sanitizadas | ✅ | Handlers |

## A06: Vulnerable Components

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| `npm audit` sem críticos | ⚠️ | Rodar `npm audit` |
| Dependências atualizadas | ⚠️ | `npm update` periódico |

## A07: Auth Failures

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| Rate limiting em auth | ✅ | `requestSecurity.js` |
| Senhas fortes | ⚠️ | Política de senhas |
| Session management | ✅ | Supabase session |

## A08: Data Integrity Failures

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| Audit trail completo | ✅ | `audit_logs` + triggers |
| Idempotency keys | ✅ | `idempotency_keys` |
| Transações atômicas | ✅ | RPCs de matrícula |

## A09: Logging Failures

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| Auditoria em 25+ tabelas | ✅ | Triggers |
| Observabilidade frontend/backend | ✅ | `observability_logs` |
| Security events | ✅ | `security_events` |

## A10: SSRF

| Verificação | Status | Onde Verificar |
|-------------|--------|----------------|
| URLs validadas | ✅ | Storage path validation |
| Proxy protege Supabase | ✅ | `/api/security/supabase/*` |
