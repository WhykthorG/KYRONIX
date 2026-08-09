# Procedimentos de Failover

## Visão Geral

Failover é a alternância para um sistema de backup quando o primário falha.

## Cenários de Failover

### Supabase Cloud Indisponível

**Impacto**: Sistema completamente inacessível (sem banco)

**Ações**:
1. Verificar status em status.supabase.com
2. Se indisponibilidade confirmada: comunicar aos usuários
3. Considerar usar cached data no frontend (localStorage)
4. Monitorar até restauração

### Plataforma de Deploy Indisponível

**Impacto**: Frontend inacessível

**Ações**:
1. Verificar status da plataforma
2. Se Vercel/Netlify: considerar deploy temporário em Docker
3. Se Docker: verificar container e logs

```bash
# Verificar status do container
docker compose ps

# Verificar logs
docker compose logs --tail 100

# Reiniciar
docker compose restart
```

### DNS Indisponível

**Impacto**: Domínio não resolve

**Ações**:
1. Verificar configuração DNS
2. Verificar propagation (dnschecker.org)
3. Considerar IP direto temporariamente

## Plano de Comunicação

### Template de Comunicação

```
[Incidente] Sistema KYRONIX temporariamente indisponível

Data: YYYY-MM-DD HH:MM
Status: Em investigação / Em correção / Resolvido
Impacto: [descrição]
ETA para resolução: [estimativa]

Acompanhe atualizações em: [canal]
```

### Canais de Comunicação

| Canal | Uso |
|-------|-----|
| Email | Comunicação formal |
| WhatsApp/Telegram | Urgente |
| Status page | Acompanhamento público |

## Pós-Incidente

1. Documentar causa raiz
2. Atualizar este plano se necessário
3. Implementar prevenções
4. Realizar retrospective
