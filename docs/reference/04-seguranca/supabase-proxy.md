# Supabase Proxy

## Visão Geral

O proxy de segurança roteia requests do browser ao Supabase através de `/api/security/supabase/*`. Isso permite aplicar rate limiting, auditoria e controle de acesso antes de os dados chegarem ao banco.

**Arquivo**: `backend/src/routes/security/supabase/[...path].js`

## Por que um Proxy?

Sem o proxy, o browser acessa Supabase diretamente com a anon key, sem rate limiting ou auditoria. O proxy adiciona:

1. **Rate Limiting** por tier (read/write/admin/critical)
2. **IP Blocking** para IPs com violações repetidas
3. **Audit Logging** de todas as operações
4. **Tenant Header Injection** (x-tenant-id)
5. **Request Deduplication** via idempotency keys

## Fluxo

```mermaid
sequenceDiagram
    participant Browser as Browser
    participant Proxy as Security Proxy
    participant Supabase as Supabase API

    Browser->>Proxy: GET /api/security/supabase/rest/v1/students
    Note over Proxy: 1. Rate limit check
    Note over Proxy: 2. IP validation
    Note over Proxy: 3. Add audit headers
    Note over Proxy: 4. Add tenant header
    Proxy->>Supabase: GET /rest/v1/students
    Note over Supabase: RLS filter applies
    Supabase-->>Proxy: Response
    Proxy->>Proxy: Log audit event
    Proxy-->>Browser: Response
```

## Headers Injetados

O proxy adiciona os seguintes headers antes de encaminhar:

```
x-audit-actor-email: admin@escola.com
x-audit-actor-type: administrador
x-tenant-id: <uuid-do-tenant>
```

Estes headers são lidos pelas funções SQL `audit_request_header()` e `current_tenant_id()`.

## Caminhos Proxyados

| Caminho | Autenticação | Descrição |
|---------|-------------|-----------|
| `/auth/v1/*` | Opcional (login público) | Autenticação Supabase |
| `/rest/v1/*` | Obrigatória | PostgREST (queries) |
| `/rpc/*` | Obrigatória | Stored Procedures |
| `/storage/v1/*` | Obrigatória | Storage (com path validation) |

## Headers Encaminhados

O proxy encaminha apenas headers seguros:
- `Authorization` (Bearer token)
- `Content-Type`
- `Range` (para paginação)
- `Accept`

Headers hop-by-hop são filtrados.

## Segurança do Proxy

- Não expõe a service role key ao browser
- Não encaminha headers sensíveis
- Valida que o path é proxyable
- Registra eventos de segurança
- Suporta `bodyParser: false` para streams
