# Manutenção: Calendário Escolar

## 1. Visão Geral

Calendário de eventos da escola com exportação ICS.

- **Perfis**: Staff (escrita), Aluno (leitura)
- **Rota**: `/school-calendar`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as SchoolCalendar.jsx
    participant Service as supabaseApi('events')
    participant DB as Supabase

    UI->>Service: GET events
    Service->>DB: SELECT
    DB-->>Service: Lista
    Service-->>UI: Calendário
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `events` | R/W | supabaseApi | Eventos |

## 4. Exemplos de Código

### Exportação ICS
```javascript
// Gerar arquivo iCalendar
const generateICS = (events) => {
  let ics = 'BEGIN:VCALENDAR\nVERSION:2.0\n';
  events.forEach(event => {
    ics += `BEGIN:VEVENT\nDTSTART:${formatDate(event.start_date)}\n`;
    ics += `SUMMARY:${event.title}\nEND:VEVENT\n`;
  });
  ics += 'END:VCALENDAR';
  return ics;
};
```

## 5. Interface do Usuário

### Funcionalidades
- Visualização em calendário mensal/semanal
- Criação de eventos (staff)
- Exportação ICS

## 6. Erros Comuns e Soluções

### Erro 1: ICS não exporta
- **Solução**: Verificar formato de data ISO 8601

### Erro 2: Evento recorrente não aparece
- **Solução**: Criar manualmente

### Erro 3: Cor não aparece
- **Solução**: Verificar mapeamento

### Erro 4: Evento de dia inteiro com hora
- **Solução**: Definir sem componente de hora

### Erro 5: Filtro por audiência não funciona
- **Solução**: Verificar lógica

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Eventos/mês | 5-20 | 0 | 0 | `events` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar eventos para o mês seguinte

## 9. Runbook: Criar Evento

**Tempo estimado**: 2 minutos

1. Abrir **Calendário Escolar**
2. Clicar em **"+ Novo Evento"**
3. Preencher: título, data, tipo, audiência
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

- **Exportar**: `SELECT * FROM events;`

## 16. Integrações Externas

- **ICS**: Exportação iCalendar

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `events`
