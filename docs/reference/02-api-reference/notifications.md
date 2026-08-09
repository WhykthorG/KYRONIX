# API: Notifications

## Endpoints

### GET /api/notifications

Lista notificações do usuário.

**Permissão**: Usuário autenticado

**Query Parameters**:
| Param | Tipo | Default | Descrição |
|-------|------|---------|-----------|
| `limit` | number | 30 | 1-100, máximo de notificações |
| `dismissed` | string | — | `'true'` ou `'false'` para filtrar |

**Response** (200):
```json
{
  "notifications": [
    {
      "id": "uuid",
      "recipient_email": "aluno@escola.com",
      "event_type": "message_posted",
      "title": "Novo comunicado",
      "body": "Reunião de pais dia 30/07",
      "app_status": "entregue",
      "action_app": "/messages",
      "action_label": "Ver comunicado",
      "metadata": { "message_id": "uuid" },
      "created_at": "2026-07-25T10:00:00Z"
    }
  ]
}
```

**Status App**: `entregue` (não lida), `lida`, `dispensada`

---

### PATCH /api/notifications

Marca todas as notificações como lidas.

**Permissão**: Usuário autenticado

**Body**:
```json
{
  "action": "mark_all_read"
}
```

**Response** (200):
```json
{
  "success": true,
  "updatedCount": 15
}
```

---

### PATCH /api/notifications/:notificationId

Marca ou dispensa uma notificação específica.

**Permissão**: Usuário autenticado (deve ser o destinatário)

**Body**:
```json
{
  "action": "mark_read"
}
```

**Ações**: `mark_read` ou `dismiss`
