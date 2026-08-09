# Rate Limiting

## Visão Geral

O rate limiting é aplicado pelo middleware `enforceRequestSecurity` em `backend/src/middlewares/requestSecurity.js`. Todas as rotas API passam por este middleware.

## Tiers de Rate Limiting

| Tier | Limite | Janela | Duração do Bloqueio | Uso |
|------|--------|--------|---------------------|-----|
| `read` | 120 req | 5 min (300s) | 5 min (300s) | GETs, listagens |
| `write` | 40 req | 5 min (300s) | 15 min (900s) | POSTs, PUTs, DELETEs |
| `admin` | 15 req | 5 min (300s) | 30 min (1800s) | Operações admin críticas |
| `critical` | 8 req | 5 min (300s) | 60 min (3600s) | System export, geração de horários |

## Fluxo

```mermaid
flowchart TD
    A[Request] --> B[Extrair IP]
    B --> C[Hash SHA-256 do IP]
    C --> D[chamar RPC register_security_request]
    D --> E{allowed?}
    E -->|Sim| F[Prosseguir handler]
    E -->|Não e reason=rate_limited| G[HTTP 429 Too Many Requests]
    E -->|Não e reason=ip_blocked| H[HTTP 403 Request IP Blocked]
    
    F --> I[Handler executa]
    I --> J[Response OK]
    
    G --> K[ Retry-After header]
    H --> L[Block duration info]
```

## Extração de IP

O IP é extraído (em ordem de prioridade):
1. `x-vercel-forwarded-for`
2. `x-forwarded-for`
3. `x-real-ip`
4. `cf-connecting-ip` (Cloudflare)
5. `true-client-ip`
6. `socket.remoteAddress`

## Hashing de IP

O IP é hasheado com SHA-256 usando um salt (`SECURITY_IP_HASH_SALT`) para não expor IPs em logs:

```javascript
const hash = crypto.createHash('sha256')
  .update(ip + SALT)
  .digest('hex');
```

## Bypass em Desenvolvimento

Em ambientes não-produção ou para requests de localhost, as falhas de segurança são bypassadas com um warning:

```javascript
if (!isProduction || isLocalhost) {
  console.warn(`[SECURITY] Bypassed: ${reason}`);
  return next(); // Prossegue mesmo com rate limit excedido
}
```

## Response Headers

Quando rate limiting é ativado:

```
HTTP/1.1 429 Too Many Requests
Retry-After: 300
X-RateLimit-Limit: 40
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1721913600
```

Quando IP é bloqueado:

```
HTTP/1.1 403 Forbidden
X-Security-Reason: REQUEST_IP_BLOCKED
X-Security-Block-Until: 2026-07-25T11:00:00Z
```

## Monitoramento

Os eventos de rate limiting e IP blocking são registrados em:
- `security_events` (via RPC `register_security_request`)
- `audit_logs` (via triggers)
- `observability_logs` (via frontend observability)
