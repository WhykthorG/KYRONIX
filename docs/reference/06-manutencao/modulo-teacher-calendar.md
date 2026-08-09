# Manutenção: Calendário do Professor

## 1. Visão Geral

Calendário pessoal do professor com visibilidade configurável.

- **Perfis**: Professor
- **Rota**: `/teacher-calendar`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as TeacherCalendar.jsx
    participant Hook as useTeacherCalendarData
    participant DB as Supabase

    UI->>Hook: Carregar eventos
    Hook->>DB: SELECT teacher_calendar_events + schedules
    DB-->>Hook: Dados
    Hook-->>UI: Calendário
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `teacher_calendar_events` | R/W | supabaseApi | Eventos pessoais |

## 4. Exemplos de Código

### Visibilidade
```sql
-- Eventos visíveis para equipe
SELECT * FROM teacher_calendar_events
WHERE teacher_id = 'xxx'
AND visibility IN ('equipe', 'todos');
```

## 5. Interface do Usuário

### Funcionalidades
- Criar eventos pessoais
- Configurar visibilidade (privado/equipe/todos)
- Definir lembretes

## 6. Erros Comuns e Soluções

### Erro 1: Evento não aparece para equipe
- **Solução**: Alterar visibility para 'equipe' ou 'todos'

### Erro 2: Lembrete não funciona
- **Solução**: Definir `reminder_minutes_before`

### Erro 3: Evento externo não sincroniza
- **Solução**: Criar manualmente

### Erro 4: Recorrência não repete
- **Solução**: Criar manualmente

### Erro 5: professor_id inválido
- **Solução**: Verificar vínculo

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Eventos/professor | 1-10 | > 20 | 0 | `teacher_calendar_events` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar eventos sem lembrete

## 9. Runbook: Criar Evento Pessoal

**Tempo estimado**: 2 minutos

1. Abrir **Calendário**
2. Clicar em **"+ Novo Evento"**
3. Preencher: título, data, visibilidade
4. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `teachers`

## 11. LGPD / Privacidade

- **Dados pessoais**: Agenda do professor

## 12. Backup Específico

- **Tabela**: `teacher_calendar_events`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_teacher_calendar_teacher ON teacher_calendar_events(teacher_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM teacher_calendar_events WHERE teacher_id = 'xxx';`

## 16. Integrações Externas

- **Nenhuma** (external_calendar_id não implementado)

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `teacher_calendar_events`
