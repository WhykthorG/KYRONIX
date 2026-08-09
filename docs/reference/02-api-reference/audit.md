# API: Audit

## Endpoints

### POST /api/audit/events

Registra eventos de auditoria do lado do cliente.

**Permissão**: Usuário autenticado  
**Rate Limit**: `write`

**Body**:
```json
{
  "eventType": "user_login",
  "metadata": {
    "method": "email_password",
    "browser": "Chrome"
  }
}
```

**Eventos Permitidos (Client-Side)**:
- `user_login` — Login do usuário
- `user_logout` — Logout do usuário
- `file_upload` — Upload de arquivo
- `enrollment_created` — Matrícula criada

**Eventos Bloqueados (Server-Side Only)**:
- `backend_api_error` — Erro de API (apenas server-side)
- `backend_call_state` — Estado de chamada (apenas server-side)

Tentativas de gravar eventos server-side retornam HTTP 403.

**Metadados Sensíveis**: Chaves como `password`, `token`, `key` são redactadas automaticamente para `[redacted]`.

**Response** (200):
```json
{
  "success": true,
  "eventType": "user_login",
  "entityTable": "audit_logs",
  "recordId": "uuid"
}
```
