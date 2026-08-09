# API: Chat — Media

## Endpoints

### POST /api/chat/media-url

Gera URLs assinadas para upload ou download de mídia do chat.

**Permissão**: Usuário autenticado  
**Rate Limit**: `write`

**Body (Upload)**:
```json
{
  "action": "upload",
  "bucket": "project-wg-files",
  "conversationId": "uuid",
  "fileName": "audio-2026-07-25.webm",
  "contentType": "audio/webm"
}
```

**Response (Upload)**:
```json
{
  "bucket": "project-wg-files",
  "path": "chat-voice/direct/professor@escola.com/audio-2026-07-25.webm",
  "token": "eyJhbGciOi..."
}
```

**Body (Download)**:
```json
{
  "action": "download",
  "bucket": "project-wg-files",
  "path": "chat-voice/direct/professor@escola.com/audio-2026-07-25.webm"
}
```

**Response (Download)**:
```json
{
  "bucket": "project-wg-files",
  "path": "chat-voice/direct/professor@escola.com/audio-2026-07-25.webm",
  "signedUrl": "https://gesdwvfrudlxrgycvdxv.supabase.co/storage/v1/...",
  "expiresAt": "2026-07-25T11:30:00Z"
}
```

**Validações**:
- Verifica que o usuário é participante da conversa
- URLs assinadas expiram em 1 hora
- Validação de MIME types (rejeita executáveis e arquivos perigosos)
