# Monitoramento

## Visão Geral

O sistema usa 3 camadas de monitoramento: Observabilidade (frontend/backend), Audit Logs, e Supabase Dashboard.

## Observabilidade

### Eventos Frontend

| Evento | Descrição | Severidade |
|--------|-----------|------------|
| `frontend_render_error` | Erro de renderização React | error |
| `frontend_runtime_error` | Erro runtime geral | error |
| `frontend_navigation` | Navegação entre páginas | info |
| `frontend_call_failure` | Falha em chamada WebRTC | warning |
| `frontend_call_stuck` | Chamada travada | warning |

### Eventos Backend

| Evento | Descrição | Severidade |
|--------|-----------|------------|
| `backend_api_error` | Erro em endpoint API | error |
| `backend_call_state` | Mudança de estado de chamada | info |

### Query de Monitoramento

```sql
-- Erros do frontend nas últimas 24h
SELECT event_type, route, COUNT(*) as count, MAX(created_at) as last_occurrence
FROM observability_logs
WHERE channel = 'frontend'
AND level IN ('error', 'critical')
AND created_at > NOW() - INTERVAL '24 hours'
GROUP BY event_type, route
ORDER BY count DESC;
```

## Supabase Dashboard

### Métricas Importantes

| Métrica | Onde Encontrar | Ação se Crítico |
|---------|----------------|-----------------|
| CPU Usage | Database → Metrics | Otimizar queries lentas |
| Memory | Database → Metrics | Verificar conexões |
| Disk Usage | Database → Disk Usage | Arquivar logs antigos |
| Active Connections | Database → Connection pooling | Otimizar pool |
| Query Performance | Database → Query Performance | Adicionar índices |

## Alertas

### Configurar Alertas no Supabase

1. Acessar Settings → Notifications
2. Configurar alertas para:
   - Disk usage > 80%
   - CPU > 80% por > 5 minutos
   - Connection count > 80% do limite

### Alertas Customizados (Futuro)

Considerar implementar:
- Webhook para Slack/Discord quando `observability_logs` tiver erros críticos
- Email quando `security_events` tiver muitos bloqueios
- Dashboard de métricas com Recharts
