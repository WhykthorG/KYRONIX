# Erros de WebRTC/Chamadas

## Chamada não conecta

### Variáveis TURN não configuradas

**Verificação**:
```bash
cat .env.local | grep TURN
```

**Solução**: Configurar credenciais TURN em `.env.local`:
```bash
VITE_TURN_URLS=turns.metered.ca:80,turns.metered.ca:443
VITE_TURN_USERNAME=xxx
VITE_TURN_CREDENTIAL=xxx
```

---

### ICE candidates não chegam

**Causa**: Firewall bloqueando UDP

**Verificação**:
- Testar em rede sem firewall restritivo
- Verificar se TURN server está acessível

**Solução**: Usar TURN server como fallback (TCP).

---

### "Ring timeout" após 45 segundos

**Causa**: Destinatário não respondeu a tempo

**Comportamento**: Chamadas com status `ringing` expiram automaticamente após 45 segundos.

---

## Áudio/Vídeo não funciona

### Permissão de câmera/microfone negada

**Causa**: Browser bloqueou acesso

**Solução**:
1. Clicar no ícone de bloqueio na barra de endereços
2. Permitir câmera/microfone para o site
3. Recarregar a página

---

### Eco ou feedback

**Causa**: Dois dispositivos com áudio aberto na mesma sala

**Solução**: Usar fones de ouvido.

---

## Gravação não funciona

### Bucket de storage inacessível

**Verificação**:
```sql
-- Verificar se o bucket existe e é privado
SELECT * FROM storage.buckets WHERE id = 'project-wg-files';
```

### MIME type não suportado

**Tipos suportados para gravação**:
- `audio/webm`
- `video/webm`
- `video/mp4`

---

## Debugging

### Verificar estado da chamada

```sql
-- Chamadas ativas
SELECT * FROM chat_call_sessions
WHERE status IN ('ringing', 'active')
AND created_at > NOW() - INTERVAL '1 hour';

-- Sinais WebRTC
SELECT * FROM chat_call_signals
WHERE call_session_id = 'uuid-da-chamada'
ORDER BY created_at;
```

### Logs de Observabilidade

```sql
-- Erros de chamada
SELECT * FROM observability_logs
WHERE event_type IN ('frontend_call_failure', 'frontend_call_stuck')
AND created_at > NOW() - INTERVAL '24 hours';
```
