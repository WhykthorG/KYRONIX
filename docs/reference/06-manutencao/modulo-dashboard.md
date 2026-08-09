# Manutenção: Dashboard

## 1. Visão Geral

Página principal com métricas, gráficos e atalhos.

- **Perfis**: Secretário+ (`DASHBOARD_VIEW`)
- **Rota**: `/dashboard`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Dashboard.jsx
    participant Hook as useQuery
    participant DB as Supabase

    UI->>Hook: Carregar métricas
    Hook->>DB: SELECT COUNT students, teachers, classes
    DB-->>Hook: Contagens
    Hook-->>UI: KPIs + gráficos
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `students` | R | supabaseApi | Contagem |
| `teachers` | R | supabaseApi | Contagem |
| `classes` | R | supabaseApi | Contagem |
| `grades` | R | supabaseApi | Métricas |
| `events` | R | supabaseApi | Próximos eventos |

## 4. Exemplos de Código

### Métricas do Dashboard
```sql
SELECT
  (SELECT COUNT(*) FROM students WHERE enrollment_status = 'ativo') as total_students,
  (SELECT COUNT(*) FROM teachers WHERE status = 'ativo') as total_teachers,
  (SELECT COUNT(*) FROM classes WHERE status = 'ativa') as total_classes;
```

### RPC Dashboard Summary
```sql
-- Se disponível
SELECT * FROM dashboard_summary();
```

## 5. Interface do Usuário

### Seções
| Seção | Conteúdo |
|-------|----------|
| KPIs | Cards com contagens |
| Gráficos | Matrículas/mês, alunos/turno |
| Atalhos | Links para módulos |
| Atividade | Últimas operações |

## 6. Erros Comuns e Soluções

### Erro 1: Métricas zeradas
- **Causa**: RPC `dashboard_summary()` não existe
- **Solução**:
  ```sql
  SELECT proname FROM pg_proc WHERE proname = 'dashboard_summary';
  ```

### Erro 2: Gráfico não renderiza
- **Causa**: Dados vazios ou formato errado
- **Solução**: Verificar formato Recharts

### Erro 3: Carregamento lento
- **Causa**: Muitas queries simultâneas
- **Solução**: Paralelização e cache

### Erro 4: Eventos não aparecem
- **Causa**: events vazios
- **Solução**: `SELECT * FROM events WHERE start_date > NOW() AND status = 'confirmado';`

### Erro 5: Erro 403
- **Causa**: Usuário sem DASHBOARD_VIEW
- **Solução**: Verificar perfil

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Tempo de carregamento | < 2s | > 5s | > 10s | observability_logs |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar métricas refletem dados reais

## 9. Runbook: Verificar Métricas

**Tempo estimado**: 2 minutos

1. Abrir **Dashboard**
2. Verificar KPIs: total alunos, professores, turmas
3. Verificar gráficos: matrículas/mês
4. Se zerados, verificar queries

## 10. Dependências

- **Depende de**: `students`, `teachers`, `classes`, `grades`, `events`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum (apenas contagens)

## 12. Backup Específico

- **N/A**: Read-only

## 13. Performance e Otimização

- **Cache**: TanStack Query com stale time longo
- **Otimização**: Usar RPC `dashboard_summary()` se disponível

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: KPIs simplificados

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum (read-only)
