# API: Messages

## Endpoints

### POST /api/messages

Cria e despacha um comunicado/instituição.

**Permissão**: `MESSAGES_WRITE` ou `MESSAGES_WRITE_OWN_CLASS`  
**Rate Limit**: `write`

**Body**:
```json
{
  "subject": "Reunião de pais",
  "content": "Prezados pais, informamos que haverá reunião no dia 30/07...",
  "recipient_type": "turma",
  "recipient_ids": ["uuid-turma-1", "uuid-turma-2"],
  "class_id": "uuid",
  "priority": "alta",
  "category": "evento",
  "channels": ["app", "email"]
}
```

**Campos**:
| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `subject` | string | Sim | 1-180 caracteres |
| `content` | string | Sim | 1-12000 caracteres |
| `recipient_type` | enum | Sim | `todos`, `turma`, `aluno`, `professor`, `coordenador` |
| `recipient_ids` | uuid[] | Condicional* | IDs dos destinatários |
| `class_id` | uuid | Não | UUID da turma |
| `priority` | enum | Não | `baixa`, `normal`, `alta`, `urgente` (default: `normal`) |
| `category` | string | Não | Categoria do comunicado |
| `channels` | enum[] | Não | `app`, `email` (default: `['app']`) |

*Obrigatório quando `recipient_type` não é `todos`

**Restrições para Alunos**:
- Alunos com `MESSAGES_WRITE_OWN_CLASS` são automaticamente escopados à sua turma
- Não podem enviar para destinatários fora da sua turma

**Comportamento**:
1. Cria registro na tabela `messages`
2. Despacha notificação `MESSAGE_POSTED` via sistema de eventos
3. Se a despacho de notificação falhar, faz rollback da mensagem

**Response** (201):
```json
{
  "message": {
    "id": "uuid",
    "subject": "Reunião de pais",
    "status": "enviado",
    "read_count": 0
  },
  "notificationDispatch": {
    "status": "dispatched"
  }
}
```
