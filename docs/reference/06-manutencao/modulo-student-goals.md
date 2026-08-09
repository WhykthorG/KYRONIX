# Manutenção: Metas do Aluno

## 1. Visão Geral

Sistema de metas pessoais dos alunos com milestones e tarefas. Alunos definem metas; professores acompanham.

- **Perfis**: Aluno (próprias metas), Professor (metas dos alunos)
- **Rota**: `/student-goals`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as StudentGoals.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET goals + goal_tasks
    Service->>DB: SELECT
    DB-->>Service: Dados
    Service-->>UI: Lista de metas
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `goals` | R/W | supabaseApi | Metas |
| `goal_tasks` | R/W | supabaseApi | Sub-tarefas |

## 4. Exemplos de Código

### Progresso Automático
```sql
-- Calcular progresso baseado em tarefas concluídas
UPDATE goals SET progress_percentage = (
  SELECT (COUNT(CASE WHEN completed_at IS NOT NULL THEN 1 END)::float / COUNT(*)) * 100
  FROM goal_tasks WHERE goal_id = goals.id
) WHERE id = 'xxx';
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Nova Meta | Criar meta |
| Adicionar Tarefa | Criar sub-tarefa |
| Concluir Tarefa | Marcar como feita |

## 6. Erros Comuns e Soluções

### Erro 1: progress_percentage não atualiza
- **Solução**: Atualizar manualmente ou criar trigger

### Erro 2: student_id inválido
- **Solução**: Verificar existência do aluno

### Erro 3: milestones JSON malformado
- **Solução**: Validar JSON antes de salvar

### Erro 4: Meta não aparece para o aluno
- **Solução**: Verificar RLS

### Erro 5: goal_tasks sem estimated_hours
- **Solução**: Campo opcional mas útil

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Metas ativas | 1-5 por aluno | > 10 | 0 | `goals` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar metas abandonadas

## 9. Runbook: Criar Meta

**Tempo estimado**: 3 minutos

1. Abrir **Metas**
2. Clicar em **"+ Nova Meta"**
3. Preencher: título, descrição, métrica alvo
4. Adicionar tarefas
5. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `students`, `subjects`

## 11. LGPD / Privacidade

- **Dados pessoais**: Metas acadêmicas do aluno

## 12. Backup Específico

- **Tabelas**: `goals`, `goal_tasks`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_goals_student ON goals(student_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM goals WHERE student_id = 'xxx';`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `goals` e `goal_tasks`
