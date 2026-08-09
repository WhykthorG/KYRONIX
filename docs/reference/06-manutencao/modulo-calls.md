# Manutenção: Chamadas (WebRTC)

## 1. Visão Geral

Sistema de chamadas de voz e vídeo via WebRTC com sinalização, gravação, e histórico. Usa Supabase Realtime para sincronização.

- **Perfis**: Todos autenticados com `DIRECT_CHAT_USE` e `CALLS_USE`
- **Rota**: `/calls`
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant A as Aluno A
    participant API as /api/chat/calls/*
    participant DB as Supabase
    participant Realtime as Supabase Realtime
    participant B as Professor B

    A->>API: POST /calls/start
    API->>DB: INSERT chat_call_sessions (ringing)
    API-->>A: { call }
    
    DB->>Realtime: Evento de nova chamada
    Realtime-->>B: Notificação push
    
    B->>API: POST /calls/:id/join
    API->>DB: UPDATE status = active
    API-->>B: { call }
    
    Note over A,B: WebRTC Signaling via /calls/:id/signals
    
    A->>API: POST /calls/:id/end
    API->>DB: UPDATE status = ended
    API-->>A: { call }
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `chat_call_sessions` | R/W | API /calls/* | Sessões de chamada |
| `chat_call_signals` | W | API /calls/:id/signals | Sinalização WebRTC |
| `chat_call_participants` | R/W | API /calls/* | Participantes |
| `chat_call_recordings` | R/W | API /calls/:id/recordings | Gravações |
| `direct_messages` | R | supabaseApi | Chat de texto |
| `chat_conversations` | R | supabaseApi | Conversas |

## 4. Exemplos de Código

### Reutilização de Chamada Ativa
```javascript
// POST /calls/start — Se já existe chamada ativa, reutiliza
const existingCall = await db.chat_call_sessions
  .select('*')
  .eq('conversation_id', conversationId)
  .eq('status', 'active')
  .single();

if (existingCall) {
  return { call: existingCall, reused: true };
}
```

### Expiração de Ringing
```javascript
// Chamadas com status 'ringing' expiram após 45 segundos
const STALE_RINGING_MS = 45 * 1000;
const expiredCalls = await db.chat_call_sessions
  .update({ status: 'missed' })
  .eq('status', 'ringing')
  .lt('created_at', new Date(Date.now() - STALE_RINGING_MS));
```

## 5. Interface do Usuário

### Chamada Recebida
| Elemento | Descrição |
|----------|-----------|
| Modal de chamada | Notificação de chamada recebida |
| Botão "Atender" | Junta à chamada |
| Botão "Recusar" | Rejeita chamada |

### Chamada Ativa
| Elemento | Descrição |
|----------|-----------|
| Timer | Duração da chamada |
| Botão mute | Silenciar microfone |
| Botão camera | Ligar/desligar câmera |
| Botão encerrar | Finalizar chamada |

### Histórico
| Campo | Descrição |
|-------|-----------|
| Data/hora | Quando a chamada ocorreu |
| Tipo | Áudio ou vídeo |
| Duração | Tempo total |
| Status | Encerrada/perdida/recusada |

## 6. Erros Comuns e Soluções

### Erro 1: WebRTC não conecta
- **Causa técnica**: Variáveis TURN não configuradas
- **Sintoma visível**: Chamada fica em "ringing" para sempre
- **Código de erro**: ICE connection failed
- **Impacto**: Chamada não funciona
- **Solução passo-a-passo**:
  1. Verificar: `cat .env.local | grep TURN`
  2. Configurar credenciais TURN em `.env.local`
  3. Reiniciar dev server
- **SQL de diagnóstico**: N/A (configuração de ambiente)
- **Verificação no Dashboard**: Settings → Environment Variables
- **Prevenção**: Configurar TURN antes de usar chamadas
- **Se não resolver**: Verificar firewall/proxy

### Erro 2: Ringing timeout (45s)
- **Causa técnica**: Destinatário não respondeu a tempo
- **Sintoma visível**: Status muda para `missed`
- **Código de erro**: Timeout automático
- **Impacto**: Chamada perdida
- **Solução passo-a-passo**:
  1. Verificar se destinatário está online
  2. Verificar Realtime subscription
  3. Tentar novamente
- **SQL de diagnóstico**:
  ```sql
  -- Chamadas perdidas recentes
  SELECT id, initiator_email, recipient_email, created_at
  FROM chat_call_sessions
  WHERE status = 'missed'
  AND created_at > NOW() - INTERVAL '24 hours';
  ```
- **Verificação no Dashboard**: Calls → Histórico
- **Prevenção**: Notificar destinatário antes de ligar
- **Se não resolver**: Verificar conectividade

### Erro 3: Gravação não funciona
- **Causa técnica**: Storage bucket inacessível ou MIME type errado
- **Sintoma visível**: Erro ao salvar gravação
- **Código de erro**: Storage upload failed
- **Impacto**: Gravação perdida
- **Solução passo-a-passo**:
  1. Verificar bucket: `SELECT * FROM storage.buckets WHERE id = 'project-wg-files'`
  2. Usar formato suportado: audio/webm, video/webm, video/mp4
  3. Verificar RLS policies
- **SQL de diagnóstico**:
  ```sql
  -- Gravações recentes
  SELECT id, call_session_id, bucket, file_path, duration_seconds, created_at
  FROM chat_call_recordings
  ORDER BY created_at DESC LIMIT 10;
  ```
- **Verificação no Dashboard**: Storage → project-wg-files → chat-recordings
- **Prevenção**: Verificar storage antes de gravar
- **Se não resolver**: Criar RLS policy para chat-recordings

### Erro 4: Sinais WebRTC não chegam
- **Causa técnica**: Supabase Realtime não configurado ou subscription perdida
- **Sintoma visível**: Chamada conecta mas áudio/vídeo não funciona
- **Código de erro**: Signaling timeout
- **Impacto**: Chamada sem áudio/vídeo
- **Solução passo-a-passo**:
  1. Verificar publicação Realtime
  2. Reconectar subscription
  3. Verificar ICE candidates
- **SQL de diagnóstico**:
  ```sql
  -- Sinais recentes
  SELECT id, call_session_id, signal_type, created_at
  FROM chat_call_signals
  WHERE call_session_id = 'xxx'
  ORDER BY created_at;
  ```
- **Verificação no Dashboard**: Database → Replication → Verificar publicações
- **Prevenção**: Garantir Realtime habilitado
- **Se não resolver**: Recriar publicação

### Erro 5: Participante não pode join
- **Causa técnica**: Usuário não é participante da conversa
- **Sintoma visível**: Erro 403
- **Código de erro**: Permission denied
- **Impacto**: Participante não entra na chamada
- **Solução passo-a-passo**:
  1. Verificar: `SELECT * FROM chat_conversation_participants WHERE conversation_id = 'xxx' AND participant_email = 'email'`
  2. Adicionar participante se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Participantes da conversa
  SELECT participant_email, role
  FROM chat_conversation_participants
  WHERE conversation_id = 'xxx';
  ```
- **Verificação no Dashboard**: Chat → Conversations → Participants
- **Prevenção**: Garantir que participantes estejam na conversa
- **Se não resolver**: Adicionar participante via API

### Erro 6: Chamada duplicada
- **Causa técnica**: Dois clicks rápidos em "Iniciar"
- **Sintoma visível**: Duas chamadas ringing
- **Código de erro**: Race condition
- **Impacto**: Confusão para destinatário
- **Solução passo-a-passo**:
  1. Verificar se há chamada ativa
  2. Se houver, reutilizar (`reused: true`)
  3. Fechar chamada duplicada
- **SQL de diagnóstico**:
  ```sql
  -- Chamadas ativas para mesma conversa
  SELECT id, status, created_at
  FROM chat_call_sessions
  WHERE conversation_id = 'xxx' AND status IN ('ringing', 'active');
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Debounce no botão de iniciar
- **Se não resolver**: Fechar chamada duplicada manualmente

### Erro 7: Áudio com eco
- **Causa técnica**: Dois dispositivos no mesmo local com microfone e alto-falante
- **Sintoma visível**: Feedback de áudio
- **Código de erro**: Audio feedback
- **Impacto**: Qualidade péssima
- **Solução passo-a-passo**:
  1. Usar fones de ouvido
  2. Reduzir volume do alto-falante
  3. Usar cancelamento de eco (se disponível)
- **SQL de diagnóstico**: N/A
- **Verificação no Dashboard**: N/A
- **Prevenção**: Orientar usuários sobre uso de fones
- **Se não resolver**: Configurar echo cancellation no WebRTC

### Erro 8: Status não atualiza na UI
- **Causa técnica**: Realtime subscription perdida
- **Sintoma visível**: UI mostra status antigo
- **Código de erro**: Subscription stale
- **Impacto**: UI inconsistente
- **Solução passo-a-passo**:
  1. Reconectar subscription
  2. Refresh da página
  3. Verificar logs de Realtime
- **SQL de diagnóstico**:
  ```sql
  -- Status atual da chamada
  SELECT id, status, updated_at
  FROM chat_call_sessions
  WHERE id = 'xxx';
  ```
- **Verificação no Dashboard**: Supabase Dashboard → Realtime
- **Prevenção**: Garantir subscription ativa
- **Se não resolver**: Reconectar manualmente

### Erro 9: Duração da chamada incorreta
- **Causa técnica**: Diferença entre `started_at` e `ended_at` calculada incorretamente
- **Sintoma visível**: Duração = 0 ou negativa
- **Código de erro**: Cálculo de duração
- **Impacto**: Dados incorretos
- **Solução passo-a-passo**:
  1. Verificar timestamps
  2. Recalcular: `ended_at - started_at`
  3. Atualizar se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Chamadas com duração inválida
  SELECT id, started_at, ended_at,
         EXTRACT(EPOCH FROM (ended_at - started_at)) as duration_seconds
  FROM chat_call_sessions
  WHERE ended_at IS NOT NULL
  AND EXTRACT(EPOCH FROM (ended_at - started_at)) <= 0;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Garantir que `ended_at` > `started_at`
- **Se não resolver**: Corrigir timestamps manualmente

### Erro 10: Recording expirado
- **Causa técnica**: `expires_at` já passou (30 dias após criação)
- **Sintoma visível**: Download retorna erro
- **Código de erro**: File not found
- **Impacto**: Gravação inacessível
- **Solução passo-a-passo**:
  1. Verificar: `SELECT expires_at FROM chat_call_recordings WHERE id = 'xxx'`
  2. Se expirado, arquivo foi deletado automaticamente
  3. Não há como recuperar
- **SQL de diagnóstico**:
  ```sql
  -- Gravações expiradas
  SELECT id, file_path, expires_at
  FROM chat_call_recordings
  WHERE expires_at < NOW();
  ```
- **Verificação no Dashboard**: Storage → Verificar se arquivo existe
- **Prevenção**: Baixar gravações antes de 30 dias
- **Se não resolver**: Aumentar TTL se necessário

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Chamadas por dia | 5-20 | > 30 | > 50 | `chat_call_sessions` |
| Taxa de conexão | > 90% | 70-90% | < 70% | `chat_call_sessions` |
| Gravações falhas | 0 | > 2 | > 5 | `chat_call_recordings` |

## 8. Checklist de Manutenção

### Diária
- [ ] Verificar chamadas com status `failed`
- [ ] Verificar gravações expiradas

### Semanal
- [ ] Revisar taxa de conexão
- [ ] Verificar variáveis TURN

### Mensal
- [ ] Limpar chamadas antigas (> 90 dias)
- [ ] Verificar storage usage

## 9. Runbook: Iniciar Chamada de Voz

**Pré-requisitos**: Usuários autenticados, variáveis TURN configuradas
**Tempo estimado**: 2 minutos

1. Abrir **Chamadas**
2. Selecionar conversa ou criar nova
3. Clicar em **"Ligar"** (ícone de telefone)
4. Selecionar tipo: **Áudio** ou **Vídeo**
5. Aguardar destinatário atender
6. Conversar
7. Clicar em **"Encerrar"** para finalizar

## 10. Dependências

- **Depende de**: `chat_conversations`, `chat_conversation_participants`, `direct_messages`, Supabase Realtime, WebRTC
- **Dependem deste**: `Calls` (histórico)

## 11. LGPD / Privacidade

- **Dados pessoais**: Gravações de áudio/vídeo (dados sensíveis — biometria)
- **Base legal**: Consentimento do participante
- **Retenção**: Gravações expiram após 30 dias
- **Exclusão**: Automática após 30 dias
- **Direitos**: Participante pode solicitar exclusão antecipada

## 12. Backup Específico

- **Tabelas**: `chat_call_sessions`, `chat_call_recordings`
- **Storage**: `chat-recordings/`
- **Comando**: `pg_dump -t chat_call_sessions -t chat_call_recordings > backup_calls_$(date +%Y%m%d).sql`
- **Frequência**: Mensal

## 13. Performance e Otimização

- **Query lenta**: Listar chamadas com joins
- **Índice**: `CREATE INDEX idx_calls_session ON chat_call_sessions(conversation_id, status);`
- **Cache**: Realtime (não usa TanStack Query)
- **Paginação**: Histórico com lazy loading

## 14. Testes

- **Testes**: `tests/chat-calls.integration.test.js`
- **Rodar**: `node --test tests/chat-calls.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM chat_call_sessions WHERE created_at > '2026-01-01' INTO OUTFILE 'calls_export.csv';`
- **Importar**: `COPY chat_call_sessions FROM 'calls_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **TURN/Metered.ca**: Serviço de TURN server
- **Supabase Realtime**: Sinalização
- **WebRTC**: Protocolo de comunicação

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Chamadas de voz e vídeo completas
- **Restrição**: Pode ter problemas com permissões de câmera/microfone

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional (atalhos de teclado)
- **Screen reader**: Labels nos botões
- **Contraste**: Verificado

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `chat_call_sessions`
- **Query de auditoria**:
  ```sql
  SELECT al.action, al.actor_email, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'chat_call_sessions'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
