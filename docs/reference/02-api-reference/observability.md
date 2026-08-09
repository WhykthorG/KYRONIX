# API: Observability

## Endpoints

### POST /api/observability/events

Registra eventos de observabilidade do frontend.

**Permissão**: Usuário autenticado  
**Rate Limit**: `write`

**Body**:
```json
{
  "eventType": "frontend_render_error",
  "message": "Cannot read property 'map' of undefined",
  "route": "/students",
  "traceId": "abc123",
  "metadata": {
    "component": "StudentList",
    "errorStack": "..."
  }
}
```

**Eventos Permitidos (Client-Side)**:
| Evento | Descrição |
|--------|-----------|
| `frontend_render_error` | Erro de renderização React |
| `frontend_runtime_error` | Erro runtime geral |
| `frontend_navigation` | Evento de navegação |
| `frontend_call_failure` | Falha em chamada WebRTC |
| `frontend_call_stuck` | Chamada travada |

**Eventos Bloqueados (Server-Side Only)**:
- `backend_api_error` — Retornam HTTP 403 se enviados do client
- `backend_call_state` — Retornam HTTP 403 se enviados do client

**Proteções**:
- Chaves sensíveis em `metadata` são redactadas (`password`, `token`, `key`, etc.)
- Eventos server-side são rejeitados com 403

**Response** (200):
```json
{
  "success": true,
  "eventType": "frontend_render_error",
  "traceId": "abc123",
  "route": "/students"
}
```
