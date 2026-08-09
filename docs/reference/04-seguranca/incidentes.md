# Response a Incidentes de Segurança

## Visão Geral

Este guia descreve como identificar, conter e resolver incidentes de segurança no KYRONIX S.E.N.O.

## Classificação de Incidentes

| Severidade | Descrição | Exemplos | Tempo de Resposta |
|------------|-----------|----------|-------------------|
| **Crítica** | Acesso não autorizado a dados sensíveis | Vazamento de dados, account takeover | Imediato |
| **Alta** | Violação de política de segurança | Rate limit bypass, SQL injection | < 1 hora |
| **Média** | Atividade suspeita | Múltiplas falhas de login, IP bloqueado | < 4 horas |
| **Baixa** | Tentativa de abuso | Scanning de endpoints, uploads bloqueados | < 24 horas |

## Identificação

### Fontes de Sinal

1. **`security_events`** no Supabase — eventos de rate limiting e IP blocking
2. **`audit_logs`** — operações incomuns (bulk deletes, access pattern changes)
3. **`observability_logs`** — erros de frontend que podem indicar exploração
4. **Supabase Dashboard** — métricas de conexões e queries lentas
5. **Logs do Nginx** — padrões de request anômalos

### Indicadores de Comprometimento

| Indicador | O que procurar | Onde |
|-----------|---------------|------|
| Account takeover | Logins de IPs incomuns | `audit_logs`, Supabase Auth |
| Data exfiltração | Queries SELECT em massa | `audit_logs`, Supabase logs |
| Privilege escalation | Operações com perfil errado | `audit_logs` |
| DoS | Rate limiting triggered frequentemente | `security_events` |
| Malicious uploads | MIME type bypass attempts | Storage logs |

## Procedimento de Response

### Passo 1: Identificar

```sql
-- Verificar IPs bloqueados recentemente
SELECT * FROM security_events
WHERE event_type = 'ip_blocked'
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;

-- Verificar operações suspeitas
SELECT entity_table, action, actor_email, COUNT(*)
FROM audit_logs
WHERE created_at > NOW() - INTERVAL '1 hour'
GROUP BY entity_table, action, actor_email
HAVING COUNT(*) > 50
ORDER BY COUNT(*) DESC;
```

### Passo 2: Conter

1. **Se account comprometido**: Usar Supabase Dashboard para resetar senha
2. **Se IP abusivo**: Bloquear IP no Supabase ou no Nginx
3. **Se endpoint explotado**: Desabilitar feature via `app_settings`
4. **Se dados vazados**: Revogar tokens de API

### Passo 3: Eradicar

1. Identificar vetor de ataque (como o atacante entrou)
2. Verificar se código foi modificado (git log)
3. Verificar se dependências estão comprometidas (`npm audit`)
4. Verificar se `.env.local` foi exposto

### Passo 4: Recuperar

1. Restaurar dados de backup se necessário
2. Resetar credenciais de todos os usuários afetados
3. Forçar re-login de todos os usuários
4. Verificar integridade dos dados (`audit_logs`)

### Passo 5: Aprender

1. Documentar o incidente
2. Atualizar este guia se necessário
3. Adicionar proteções adicionais se aplicável

## Contatos de Escalação

| Nível | Contato | Quando |
|-------|---------|--------|
| Nível 1 | Desenvolvedor responsável | Primeira resposta |
| Nível 2 | Administrador do Supabase | Incidentes de banco |
| Nível 3 | Administrador de infra | Incidentes de infraestrutura |

## Ferramentas de Investigação

```sql
-- Últimas 24h de atividade de um usuário
SELECT * FROM audit_logs
WHERE actor_email = 'suspeito@email.com'
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at;

-- Operações DELETE recentes (possível exfiltração)
SELECT * FROM audit_logs
WHERE action = 'delete'
AND created_at > NOW() - INTERVAL '7 days'
ORDER BY created_at DESC;

-- IPs com mais requests bloqueados
SELECT actor_ip, COUNT(*) as blocks
FROM security_events
WHERE event_type = 'ip_blocked'
AND created_at > NOW() - INTERVAL '7 days'
GROUP BY actor_ip
ORDER BY blocks DESC;
```

## Prevenção

1. Manter `npm audit` sem vulnerabilidades críticas
2. Revisar dependências regularmente
3. Monitorar `security_events` diariamente
4. Rodar `scripts/security-check.mjs` antes de cada deploy
5. Manter `.env.local` fora do versionamento
6. Usar secrets management em produção
