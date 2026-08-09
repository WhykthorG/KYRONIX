# Segurança — Visão Geral

## Arquitetura de Segurança em Camadas

O KYRONIX S.E.N.O implementa segurança em 4 camadas (defense in depth):

```mermaid
graph TB
    subgraph L1["Camada 1: Frontend"]
        A1[RBAC UI Filtering]
        A2[canAccessPage / hasPermission]
        A3[Módulos ocultos por perfil]
    end

    subgraph L2["Camada 2: API Serverless"]
        B1[JWT Authentication]
        B2[Permission Checks]
        B3[enforceRequestSecurity]
        B4[Zod Schema Validation]
    end

    subgraph L3["Camada 3: Supabase Proxy"]
        C1[Rate Limiting — 4 tiers]
        C2[IP Blocking]
        C3[Audit Event Logging]
        C4[Tenant Header Injection]
    end

    subgraph L4["Camada 4: Database"]
        D1[RLS Policies — 39 tabelas]
        D2[Profile-based Access]
        D3[Permission-based Access]
        D4[Tenant Isolation]
    end

    L1 --> L2 --> L3 --> L4
```

## Princípios de Segurança

1. **Nunca confiar no frontend**: O frontend filtra UI, mas o banco enforcece acesso
2. **Princípio do menor privilégio**: Cada perfil tem apenas as permissões necessárias
3. **Defense in depth**: Múltiplas camadas de proteção
4. **Auditoria total**: Todas as operações críticas são logadas
5. **Multi-tenancy**: Isolamento total entre tenants no nível do banco
6. **Secrets never no frontend**: Service role key apenas server-side

## Componentes de Segurança

| Componente | Localização | Propósito |
|------------|-------------|-----------|
| RBAC | `shared/src/contracts/access.js` | 72 permissões, 6 perfis |
| Rate Limiting | `backend/src/middlewares/requestSecurity.js` | 4 tiers de limite |
| Input Validation | `backend/src/middlewares/requestSchemas.js` | Validação Zod |
| Supabase Proxy | `backend/src/routes/security/supabase/[...path].js` | Proxy seguro |
| RLS Policies | `supabase/schema.sql` | Políticas no banco |
| Audit Triggers | `supabase/schema.sql` | Triggers de auditoria |
| Security Headers | `infra/nginx.conf` | Headers HTTP |
| MIME Validation | Backend storage handlers | Validação de uploads |
| IP Blocking | `requestSecurity.js` | Bloqueio de IPs |

## Fluxo de Autenticação Completo

```mermaid
sequenceDiagram
    participant U as Usuário
    participant FE as Frontend
    participant Proxy as Supabase Proxy
    participant API as API Serverless
    participant DB as PostgreSQL

    U->>FE: Login (email/senha)
    FE->>DB: POST /auth/v1/token?grant_type=password
    DB-->>FE: access_token + refresh_token
    FE->>FE: Salva session (Supabase client)
    
    Note over FE: Requests normais
    FE->>Proxy: GET /api/security/supabase/rest/v1/students
    Proxy->>Proxy: Rate limit check
    Proxy->>DB: GET /rest/v1/students (anon key + headers)
    DB->>DB: RLS policy check
    DB-->>FE: Dados filtrados por RLS

    Note over FE: Operações admin
    FE->>API: POST /api/admin/enrollments
    API->>API: JWT validation
    API->>API: Permission check (ENROLLMENTS_MANAGE)
    API->>API: enforceRequestSecurity
    API->>DB: RPC admin_create_enrollment_transaction (service role)
    DB-->>API: Resultado
    API-->>FE: Resposta
```

## Resumo de Proteções

| Ameaça | Proteção |
|--------|----------|
| Acesso não autorizado | RLS + RBAC + JWT |
| Força bruta | Rate limiting (4 tiers) |
| XSS | DOMPurify + React escaping |
| SQL Injection | PostgREST (parameterized) + RLS |
| CSRF | Same-origin policy + Supabase JWT |
| Data leakage between tenants | tenant_id + tenant_matches_current() |
| Missing audit trail | Database triggers em 25+ tabelas |
| Malicious file uploads | MIME validation + path restrictions |
| Replay attacks | Idempotency keys |
| Information disclosure | Error sanitization + redacted metadata |
