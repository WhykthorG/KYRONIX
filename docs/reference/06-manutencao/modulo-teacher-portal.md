# Manutenção: Portal do Professor

## 1. Visão Geral

Hub do professor com visão geral de turmas, tarefas pendentes e calendário.

- **Perfis**: Professor
- **Rota**: `/teacher-portal`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as TeacherPortal.jsx
    participant Hook as useQuery
    participant DB as Supabase

    UI->>Hook: Carregar dados do professor
    Hook->>DB: SELECT classes + assignments + schedules
    DB-->>Hook: Dados
    Hook-->>UI: Dashboard
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `classes` | R | supabaseApi | Turmas do professor |
| `assignments` | R | supabaseApi | Tarefas |
| `schedules` | R | supabaseApi | Horário |

## 4. Exemplos de Código

### Turmas do Professor
```sql
SELECT c.name, c.year, c.grade_level
FROM classes c
WHERE 'uuid-prof' = ANY(c.teacher_ids);
```

## 5. Interface do Usuário

### Seções
| Seção | Conteúdo |
|-------|----------|
| Minhas Turmas | Lista de turmas |
| Tarefas Pendentes | Assignments para corrigir |
| Próximas Aulas | Horário da semana |

## 6. Erros Comuns e Soluções

### Erro 1: Nenhuma turma aparece
- **Causa técnica**: Professor não vinculado
- **Solução**: `UPDATE classes SET teacher_ids = array_append(teacher_ids, 'uuid-prof') WHERE id = 'xxx';`

### Erro 2: Tarefas pendentes não atualizam
- **Causa técnica**: Cache desatualizado
- **Solução**: Invalidar query

### Erro 3: Calendário vazio
- **Causa técnica**: Sem eventos ou horários
- **Solução**: Verificar schedules e teacher_calendar_events

### Erro 4: teacher_id NULL
- **Causa técnica**: Perfil sem vínculo
- **Solução**: `UPDATE user_profiles SET teacher_id = 'uuid' WHERE user_email = 'xxx';`

### Erro 5: Dados não carregam
- **Causa técnica**: Erro de rede ou RLS
- **Solução**: Verificar logs

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Professores com portal | Variável | 0 | 0 | user_profiles |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar professores sem turma vinculada

## 9. Runbook: Acessar Portal

**Tempo estimado**: 1 minuto

1. Login como professor
2. Portal carrega automaticamente
3. Verificar turmas e tarefas

## 10. Dependências

- **Depende de**: `classes`, `assignments`, `schedules`, `teachers`

## 11. LGPD / Privacidade

- **Dados pessoais**: Agenda e turmas do professor

## 12. Backup Específico

- **N/A**: Portal read-only

## 13. Performance e Otimização

- **Cache**: TanStack Query com keys por seção

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **N/A**: Portal read-only

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum (portal read-only)
