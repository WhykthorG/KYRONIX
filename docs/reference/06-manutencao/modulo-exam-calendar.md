# Manutenção: Calendário de Provas

## 1. Visão Geral

Visualização de calendário focada em provas e avaliações.

- **Perfis**: Todos (alunos somente leitura)
- **Rota**: `/exam-calendar`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as ExamCalendar.jsx
    participant Service as supabaseApi('events')
    participant DB as Supabase

    UI->>Service: GET events WHERE type IN ('prova','avaliacao')
    Service->>DB: SELECT
    DB-->>Service: Lista
    Service-->>UI: Calendário
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `events` | R | supabaseApi | Eventos do calendário |

## 4. Exemplos de Código

### Filtro por Tipo de Evento
```sql
SELECT * FROM events
WHERE type IN ('prova', 'avaliacao')
AND start_date > NOW()
ORDER BY start_date;
```

## 5. Interface do Usuário

### Funcionalidades
- Visualização em calendário
- Filtro por turma/disciplina
- Cores por tipo de prova

## 6. Erros Comuns e Soluções

### Erro 1: Eventos não aparecem
- **Solução**: Verificar filtro por tipo

### Erro 2: Aluno tenta criar evento
- **Solução**: Apenas staff pode criar

### Erro 3: Cor do evento errada
- **Solução**: Verificar mapeamento de cores

### Erro 4: Evento recorrente não repete
- **Solução**: Criar eventos manualmente

### Erro 5: Timezone incorreta
- **Solução**: Verificar timezone em app_settings

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Provas agendadas | Variável | 0 por mês | 0 por trimestre | `events` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar provas agendadas para o mês

## 9. Runbook: Criar Prova no Calendário

**Tempo estimado**: 2 minutos

1. Abrir **Calendário de Provas**
2. Clicar em **"+ Nova Prova"**
3. Preencher: título, data, turma, disciplina
4. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `events`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum

## 12. Backup Específico

- **Tabela**: `events`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_events_type_date ON events(type, start_date);`

## 14. Testes

- **Rodar**: `node --test tests/calendar.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM events WHERE type IN ('prova','avaliacao');`

## 16. Integrações Externas

- **ICS Export**: Geração de arquivo iCalendar

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `events`
