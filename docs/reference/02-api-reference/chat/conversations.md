# API: Chat — Conversations

## Endpoints

### GET /api/chat/conversations

Lista conversas do usuário com participantes e últimas mensagens.

**Permissão**: Usuário autenticado  
**Rate Limit**: `read`

**Response** (200):
```json
{
  "conversations": [
    {
      "id": "uuid",
      "type": "direct",
      "title": null,
      "created_by_email": "professor@escola.com",
      "participants": [
        { "participant_email": "professor@escola.com", "role": "owner" },
        { "participant_email": "aluno@escola.com", "role": "member" }
      ],
      "lastMessage": {
        "message_type": "text",
        "content": "Olá!",
        "sender_email": "professor@escola.com",
        "created_at": "2026-07-25T10:30:00Z"
      }
    }
  ]
}
```

Limite: até 100 conversas.

---

### POST /api/chat/conversations

Cria uma nova conversa.

**Permissão**: Usuário autenticado  
**Rate Limit**: `write`

**Body (Direct)**:
```json
{
  "type": "direct",
  "participantEmails": ["outro@escola.com"]
}
```

**Body (Group)**:
```json
{
  "type": "group",
  "title": "Grupo de Estudo - Matemática",
  "participantEmails": ["aluno1@escola.com", "aluno2@escola.com"]
}
```

**Regras**:
- **Direct**: Exatamente 1 participante adicional (2 total). Usa `buildDirectConversationId` para deduplicação (emails ordenados alfabeticamente, joined por `__`). Retorna conversa existente se já houver uma conversa direta.
- **Group**: 1 a 50 participantes adicionais.

**Response** (201):
```json
{
  "conversation": {
    "id": "uuid",
    "type": "direct",
    "direct_key": "aluno@escola.com__professor@escola.com"
  }
}
```
