# API: Security

## Endpoints

### GET /api/security/me/profile

Retorna o perfil do usuário autenticado.

**Permissão**: Usuário autenticado

**Response** (200):
```json
{
  "profile": {
    "id": "uuid",
    "user_email": "admin@escola.com",
    "full_name": "Administrador",
    "profile_type": "administrador",
    "status": "ativo"
  },
  "tenantId": "uuid-or-null"
}
```

---

### ANY /api/security/supabase/*[...path]

Proxy de segurança para requests ao Supabase.

**Permissão**: Autenticado (exceto caminhos públicos `/auth/v1/`)  
**Rate Limit**: `read` (por padrão)

Este endpoint roteia **todos** os requests do browser ao Supabase através do proxy, que aplica:

1. **Rate Limiting**: Controle por tier (read/write/admin/critical)
2. **IP Blocking**: Bloqueio de IPs com violações repetidas
3. **Audit Logging**: Registro de todas as operações
4. **Tenant Header Injection**: Injeta `x-tenant-id` nos headers
5. **Header Forwarding**: Encaminha `Authorization`, `Content-Type`, etc.

**Caminhos Proxyados**:
- `/auth/v1/*` — Autenticação (público para login/signup)
- `/rest/v1/*` — PostgREST (requer autenticação)
- `/rpc/*` — Stored Procedures (requer autenticação)
- `/storage/v1/*` — Storage (com validação de path)

**Headers de Auditoria Adicionados**:
```
x-audit-actor-email: admin@escola.com
x-audit-actor-type: administrador
x-tenant-id: uuid
```
