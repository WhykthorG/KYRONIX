# Erros da API — Códigos e Resolução

## Códigos de Erro HTTP

### 400 Bad Request

**Significado**: Dados inválidos

**Causas comuns**:
- Schema Zod validation failed
- Body malformado
- Campos obrigatórios faltando

**Exemplo de resposta**:
```json
{
  "error": "Validation failed",
  "code": "REQUEST_VALIDATION_FAILED",
  "details": [
    { "path": ["subject"], "message": "Required" },
    { "path": ["content"], "message": "String must contain at least 1 character(s)" }
  ]
}
```

**Solução**: Verificar body da requisição contra o schema documentado.

---

### 401 Unauthorized

**Significado**: Autenticação necessária ou token inválido

**Causas comuns**:
- Token JWT expirado
- Header Authorization ausente
- Usuário não existe no Auth

**Solução**:
```bash
# Verificar se o token é válido
# Decodificar JWT em https://jwt.io

# Re-logar para obter novo token
```

---

### 403 Forbidden

**Significado**: Permissão insuficiente ou IP bloqueado

**Causas comuns**:
- Usuário não tem a permissão necessária
- IP está na blocklist
- RLS policy negando acesso

**Códigos de erro internos**:
- `REQUEST_IP_BLOCKED`: IP bloqueado por violações repetidas
- `INSUFFICIENT_PERMISSION`: Usuário não tem a permissão

**Solução**:
```sql
-- Verificar permissões do perfil
SELECT * FROM user_profiles WHERE user_email = 'user@escola.com';

-- Verificar se IP está bloqueado
SELECT * FROM security_events
WHERE event_type = 'ip_blocked'
AND created_at > NOW() - INTERVAL '1 hour';
```

---

### 404 Not Found

**Significado**: Recurso não encontrado

**Causas comuns**:
- ID incorreto
- Recurso foi deletado
- RLS ocultando o recurso

---

### 409 Conflict

**Significado**: Conflito de dados

**Causas comuns**:
- CPF já cadastrado
- Email já em uso
- Reserva de laboratório com horário sobreposto

---

### 429 Too Many Requests

**Significado**: Rate limit excedido

**Headers de resposta**:
```
Retry-After: 300
X-RateLimit-Limit: 40
X-RateLimit-Remaining: 0
```

**Solução**: Aguardar `Retry-After` segundos ou reduzir frequência de requests.

---

### 500 Internal Server Error

**Significado**: Erro interno do servidor

**Causas comuns**:
- Exceção não tratada no handler
- Supabase indisponível
- Erro de conexão com banco

**Verificação**:
```sql
-- Verificar erros recentes
SELECT * FROM observability_logs
WHERE level = 'error'
AND created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;
```
