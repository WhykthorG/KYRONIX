# Manutenção: Agenda do Aluno

## 1. Visão Geral

Horário semanal do aluno baseado na turma.

- **Perfis**: Aluno (própria agenda)
- **Rota**: `/student-schedule`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as StudentSchedule.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET schedule_entries WHERE class_id = turma-do-aluno
    Service->>DB: SELECT JOIN subjects + teachers
    DB-->>Service: Horário
    Service-->>UI: Grade semanal
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `schedule_entries` | R | supabaseApi | Entradas do horário |

## 4. Exemplos de Código

### Horário do Aluno
```sql
SELECT se.day_of_week, se.lesson_index, s.name as subject, t.full_name as teacher
FROM schedule_entries se
JOIN subjects s ON s.id = se.subject_id
JOIN teachers t ON t.id = se.teacher_id
WHERE se.class_id = 'turma-do-aluno'
ORDER BY se.day_of_week, se.lesson_index;
```

## 5. Interface do Usuário

### Layout
- Grade semanal (Seg-Sex, 1-6 aulas)
- Cores por disciplina
- Nome do professor

## 6. Erros Comuns e Soluções

### Erro 1: Agenda vazia
- **Causa**: Sem schedule_entries publicados
- **Solução**: Verificar publicação via Schedule Planner

### Erro 2: Disciplina errada
- **Causa**: subject_id incorreto
- **Solução**: Verificar entries

### Erro 3: Horário duplicado
- **Causa**: Duas entradas para mesmo slot
- **Solução**: `SELECT * FROM schedule_entries WHERE class_id = 'xxx' AND day_of_week = 1 AND lesson_index = 2;`

### Erro 4: Professor errado
- **Causa**: teacher_id incorreto
- **Solução**: Verificar vinculação

### Erro 5: Dia da semana incorreto
- **Causa**: day_of_week 0-6 (dom-dom)
- **Solução**: Verificar mapeamento

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Alunos com horário | Variável | 0 | 0 | schedule_entries |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar horários publicados

## 9. Runbook: Ver Horário

**Tempo estimado**: 1 minuto

1. Login como aluno
2. Abrir **Minha Agenda**
3. Visualizar grade semanal

## 10. Dependências

- **Depende de**: `schedule_entries`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum (dados acadêmicos)

## 12. Backup Específico

- **N/A**: Read-only

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_schedule_entries_class ON schedule_entries(class_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum (read-only)
