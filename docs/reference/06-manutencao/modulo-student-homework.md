# Manutenção: Tarefas do Aluno

## 1. Visão Geral

Visualização das tarefas atribuídas ao aluno e status de entrega.

- **Perfis**: Aluno
- **Rota**: `/student-homework`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as StudentHomework.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET assignments WHERE class_id = turma-do-aluno
    Service->>DB: SELECT
    DB-->>Service: Lista
    Service-->>UI: Tarefas
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `assignments` | R | supabaseApi | Tarefas publicadas |
| `submissions` | R/W | supabaseApi | Entregas do aluno |

## 4. Exemplos de Código

### Tarefas Pendentes
```sql
SELECT a.title, a.due_date, a.status
FROM assignments a
WHERE a.class_id = 'turma-do-aluno'
AND a.status = 'publicado'
AND a.id NOT IN (SELECT assignment_id FROM submissions WHERE student_id = 'xxx');
```

## 5. Interface do Usuário

### Funcionalidades
| Funcionalidade | Descrição |
|----------------|-----------|
| Lista de tarefas | Tarefas publicadas |
| Status | Entregue/pendente/atrasado |
| Entregar | Upload de arquivo |

## 6. Erros Comuns e Soluções

### Erro 1: Tarefa não aparece
- **Causa**: `status != 'publicado'` ou turma errada
- **Solução**: Verificar filtro

### Erro 2: Upload falha
- **Causa**: Arquivo > 10MB ou formato não permitido
- **Solução**: Usar PDF/DOC/DOCX < 10MB

### Erro 3: Entrega após prazo
- **Causa**: `allow_late_submission = false`
- **Solução**: Verificar config da tarefa

### Erro 4: Nota não aparece
- **Causa**: Submission não corrigida
- **Solução**: Verificar score

### Erro 5: Grupo incorreto
- **Causa**: Membros errados
- **Solução**: Verificar group_members

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Entregas pendentes | 0-5 | > 10 | > 20 | submissions |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar entregas pendentes

## 9. Runbook: Entregar Tarefa

**Tempo estimado**: 3 minutos

1. Abrir **Tarefas**
2. Selecionar tarefa pendente
3. Clicar em **"Entregar"**
4. Upload de arquivo
5. Clicar em **"Confirmar"**

## 10. Dependências

- **Depende de**: `assignments`, `submissions`

## 11. LGPD / Privacidade

- **Dados pessoais**: Entregas do aluno

## 12. Backup Específico

- **N/A**: Portal read-only + uploads

## 13. Performance e Otimização

- **Cache**: TanStack Query

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Storage**: Upload de entregas

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT em `submissions`
