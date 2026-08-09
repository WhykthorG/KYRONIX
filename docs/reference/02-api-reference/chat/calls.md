# API: Chat — Calls (WebRTC)

## Endpoints

### POST /api/chat/calls/start

Inicia uma chamada de voz ou vídeo.

**Permissão**: Usuário autenticado  
**Rate Limit**: `write`

**Body**:
```json
{
  "conversationId": "uuid",
  "callType": "video"
}
```

**Comportamento**:
1. Expira chamadas "ringing" stale (>45 segundos)
2. Valida que o usuário é participante da conversa
3. Verifica conflitos com chamadas ativas
4. Cria `chat_call_sessions` + `chat_call_participants`
5. Se já houver chamada ativa reutilizável, retorna `reused: true`

**Response** (201):
```json
{
  "call": {
    "id": "uuid",
    "conversation_id": "uuid",
    "initiator_email": "professor@escola.com",
    "call_type": "video",
    "status": "ringing"
  },
  "reused": false
}
```

---

### POST /api/chat/calls/:callId/join

Junta um participante a uma chamada ativa.

**Permissão**: Usuário autenticado (deve ser participante)

**Comportamento**:
1. Verifica conflitos com outras chamadas ativas do usuário
2. Atualiza status do participante para `joined`
3. Marca chamada como `active` se for o segundo participante

---

### POST /api/chat/calls/:callId/end

Finaliza uma chamada.

**Permissão**: Usuário autenticado (deve ser participante)

**Body**:
```json
{
  "status": "ended"
}
```

**Status disponíveis**: `ended`, `missed`, `declined`, `failed`

---

### GET /api/chat/calls/:callId/recordings

Lista gravações de uma chamada.

**Permissão**: Usuário autenticado (deve ser participante)

---

### POST /api/chat/calls/:callId/recordings

Registra uma gravação e finaliza a chamada.

**Permissão**: Usuário autenticado (deve ser participante)

**Body**:
```json
{
  "bucket": "project-wg-files",
  "path": "chat-recordings/recordings/uuid/file.webm",
  "durationSeconds": 120
}
```

**Comportamento**:
- Cria registro em `chat_call_recordings`
- Finaliza a chamada automaticamente
- Gravações expiram em 30 dias

---

### POST /api/chat/calls/:callId/signals

Envia sinalização WebRTC.

**Permissão**: Usuário autenticado (deve ser participante)

**Body**:
```json
{
  "signalType": "offer",
  "recipientEmail": "aluno@escola.com",
  "payload": { "sdp": "...", "type": "offer" }
}
```

**Tipos de Sinalização**:
- `offer`: SDP offer
- `answer`: SDP answer
- `ice_candidate`: ICE candidate
- `hangup`: Encerrar
