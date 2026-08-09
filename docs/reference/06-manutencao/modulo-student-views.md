# Manutenção: Views do Aluno

## 1. Visão Geral

Visualizações read-only do aluno: notas pessoais, presença, agenda e tarefas.

- **Perfis**: Aluno (próprios dados)
- **Rota**: Variável por view
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as StudentGradesView
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET grades WHERE student_id = auth.uid()
    Service->>DB: SELECT (RLS self-access)
    DB-->>Service: Notas do aluno
    Service-->>UI: Tabela
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `grades` | R | supabaseApi | Notas do aluno |
| `attendance` | R | supabaseApi | Presença do aluno |
| `assignments` | R | supabaseApi | Tarefas |
| `schedules` | R | supabaseApi | Horário |

## 4. Exemplos de Código

### RLS Self-Access
```sql
-- Aluno vê apenas suas próprias notas
CREATE POLICY student_grades_read ON grades FOR SELECT
USING (
  auth_profile_type() != 'aluno'
  OR student_email = auth.jwt() ->> 'email'
);
```

## 5. Interface do Usuário

### Views Disponíveis
| View | Conteúdo |
|------|----------|
| Notas | Notas por bimestre |
| Presença | Histórico de presença |
| Agenda | Horário semanal |
| Tarefas | Assignments pendentes |

## 6. Erros Comuns e Soluções

### Erro 1: Aluno vê zero em tudo
- **Causa**: Notas com status `rascunho`
- **Solução**: Professor precisa publicar

### Erro 2: Presença não aparece
- **Causa**: Aluno não vinculado a turma
- **Solução**: `SELECT current_class_id FROM students WHERE id = 'xxx';`

### Erro 3: Horário vazio
- **Causa**: Sem schedule_entries
- **Solução**: Verificar horário publicado

### Erro 4: Dados de outro aluno
- **Causa**: RLS incorreto
- **Solução**: Verificar filtro por auth.uid()

### Erro 5: Nota incorreta exibida
- **Causa**: Bimestre não selecionado
- **Solução**: Selecionar bimestre correto

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Alunos visualizando | Variável | 0 | 0 | observability_logs |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar RLS self-access funcional

## 9. Runbook: Ver Notas do Aluno

**Tempo estimado**: 1 minuto

1. Login como aluno
2. Abrir **Notas** ou **Boletim**
3. Selecionar bimestre
4. Visualizar notas

## 10. Dependências

- **Depende de**: `grades`, `attendance`, `assignments`, `schedules`

## 11. LGPD / Privacidade

- **Dados pessoais**: Notas e presença (dados sensíveis)

## 12. Backup Específico

- **N/A**: Portal read-only

## 13. Performance e Otimização

- **Cache**: TanStack Query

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

- **Eventos logados**: Nenhum (read-only)
