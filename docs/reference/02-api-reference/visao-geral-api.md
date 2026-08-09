# Visão Geral da API

## Arquitetura

O backend é serverless — cada rota é uma função independente. Não há servidor tradicional sempre ligado.

```
Requisição HTTP → Route Resolver → Security Middleware → Validation → Handler → Response
```

### Resolução de Rotas

O sistema resolve rotas por sistema de arquivos (`backend/src/services/apiRouteResolver.js`):

1. Remove prefixo `/.netlify/functions/api/` ou `/api/`
2. Para cada segmento, busca: arquivo `.js` → diretório → `[param].js` (dinâmico) → `[...param].js` (catch-all)
3. Se nenhum arquivo no índice, busca `index.js`

### Bridge de Deploy

| Ambiente | Entry Point | Bridge |
|----------|-------------|--------|
| Vercel | `backend/src/server.js` | N/A (handler direto) |
| Netlify | `infra/netlify/functions/api.js` | `netlifyApiBridge.js` |
| Docker | Nginx → handler | `server.js` |

## Autenticação

### Browser → Supabase (via Proxy)

O frontend envia requests autenticados ao Supabase através do proxy de segurança:

```
GET /api/storage/v1/object/project-wg-files/...
Authorization: Bearer <supabase-access-token>
```

O proxy adiciona headers de auditoria e injeta `x-tenant-id`.

### Browser → API Serverless

Para operações que requerem a service role key:

```
POST /api/admin/enrollments
Authorization: Bearer <supabase-access-token>
Content-Type: application/json

{ "student": {...}, "access": {...} }
```

O handler valida o token JWT, resolve o `tenant_id`, e executa a operação com service role.

### Service Role Key

A `SUPABASE_SERVICE_ROLE_KEY` é usada APENAS server-side. Ela bypassa RLS e é necessária para:
- Criação de usuários no Auth
- Operações de matrícula (transação atômica)
- Exportação do sistema
- Reset de senhas

## Padrões de Resposta

### Sucesso

```json
{
  "data": { ... },
  "traceId": "abc123"
}
```

### Erro

```json
{
  "error": "Mensagem de erro descritiva",
  "code": "ERROR_CODE"
}
```

### Códigos de Erro HTTP

| Código | Significado | Quando Ocorre |
|--------|-------------|---------------|
| 200 | OK | Operação bem-sucedida |
| 201 | Created | Recurso criado com sucesso |
| 400 | Bad Request | Dados inválidos (Zod validation) |
| 401 | Unauthorized | Token ausente ou inválido |
| 403 | Forbidden | Permissão insuficiente ou IP bloqueado |
| 404 | Not Found | Recurso não encontrado |
| 409 | Conflict | Conflito (ex: reserva de laboratório com horário ocupado) |
| 429 | Too Many Requests | Rate limit excedido |
| 500 | Internal Server Error | Erro interno do servidor |

## Rate Limiting

Todas as rotas passam pelo middleware `enforceRequestSecurity` que aplica rate limiting por tier:

| Tier | Limite | Janela | Bloqueio |
|------|--------|--------|----------|
| `read` | 120 req | 5 min | 5 min |
| `write` | 40 req | 5 min | 15 min |
| `admin` | 15 req | 5 min | 30 min |
| `critical` | 8 req | 5 min | 60 min |

Leia mais em [Rate Limiting](../04-seguranca/rate-limiting.md).

## Validação de Input

Rotas que aceitam body usam schemas Zod definidos em `backend/src/middlewares/requestSchemas.js`:

```javascript
// Exemplo de schema
const messageCreateSchema = z.object({
  subject: z.string().min(1).max(180),
  content: z.string().min(1).max(12000),
  recipient_type: z.enum(['todos', 'turma', 'aluno', 'professor', 'coordenador']),
  priority: z.enum(['baixa', 'normal', 'alta', 'urgente']),
  channels: z.array(z.enum(['app', 'email'])).min(1)
});
```

Dados inválidos retornam HTTP 400 com detalhes do erro.

## Headers de Auditoria

Handlers admin adicionam headers de contexto ao response:

```
X-Audit-Actor-Email: admin@escola.com
X-Audit-Actor-Type: administrador
X-Tenant-ID: <uuid>
```

Para operações que disparam jobs assíncronos:
```
X-System-Job-Type: notification.dispatch
X-System-Job-Status: dispatched
```

## Rotas por Domínio

| Domínio | Prefixo | Rotas | Arquivo |
|---------|---------|-------|---------|
| Admin Users | `/api/admin/users` | 3 | `admin/users.js` |
| Admin Users [id] | `/api/admin/users/:id` | 2 | `admin/users/[userId].js` |
| Admin Profiles | `/api/admin/profiles` | 1 | `admin/profiles.js` |
| Admin Enrollments | `/api/admin/enrollments` | 1 | `admin/enrollments.js` |
| Admin Courses | `/api/admin/courses` | 4 | `admin/courses.js` |
| Admin Series | `/api/admin/series` | 4 | `admin/series.js` |
| Admin Certificates | `/api/admin/certificates` | 4 | `admin/certificates.js` |
| Admin Internship Companies | `/api/admin/internship-companies` | 4 | `admin/internship-companies.js` |
| Admin Internships | `/api/admin/internships` | 4 | `admin/internships.js` |
| Admin Laboratories | `/api/admin/laboratories` | 4 | `admin/laboratories.js` |
| Admin TCC Projects | `/api/admin/tcc-projects` | 4 | `admin/tcc-projects.js` |
| Admin System Export | `/api/admin/system-export` | 1 | `admin/system-export.js` |
| Schedule Planner | `/api/admin/schedule-planner/*` | 12 | `admin/schedule-planner/` |
| Attendance | `/api/attendance/lesson` | 1 | `attendance/lesson.js` |
| Audit | `/api/audit/events` | 1 | `audit/events.js` |
| Chat Media | `/api/chat/media-url` | 1 | `chat/media-url.js` |
| Chat Conversations | `/api/chat/conversations` | 2 | `chat/conversations/index.js` |
| Chat Calls | `/api/chat/calls/*` | 5 | `chat/calls/` |
| Guardian | `/api/guardian/*` | 3 | `guardian/` |
| Internships Diary | `/api/internships/diary` | 4 | `internships/diary.js` |
| Labs Reservations | `/api/laboratories/reservations` | 4 | `laboratories/reservations.js` |
| Messages | `/api/messages` | 1 | `messages/index.js` |
| Notifications | `/api/notifications` | 2 | `notifications/` |
| Observability | `/api/observability/events` | 1 | `observability/events.js` |
| Security Profile | `/api/security/me/profile` | 1 | `security/me/profile.js` |
| Security Proxy | `/api/security/supabase/*` | 1 | `security/supabase/[...path].js` |
| TCC Deliveries | `/api/tcc/deliveries` | 4 | `tcc/deliveries.js` |
