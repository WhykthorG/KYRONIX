# Manutenção: Registro Acadêmico

## 1. Visão Geral

Visualização combinada de notas + presença por turma/disciplina/bimestre/data. Permite entrada rápida de dados.

- **Perfis**: Professor+, Coordenador, Administrador
- **Rota**: `/academic-record`
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as AcademicRecord.jsx
    participant Hook as useQuery/useMutation
    participant DB as Supabase

    UI->>Hook: Selecionar turma + disciplina + data
    Hook->>DB: SELECT grades + attendance
    DB-->>Hook: Dados combinados
    Hook-->>UI: Tabela com notas e presença

    UI->>Hook: Salvar em lote
    Hook->>DB: UPSERT grades + attendance
    DB-->>Hook: Resultado
    Hook-->>UI: Toast
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `grades` | R/W | supabaseApi | Notas |
| `attendance` | R/W | supabaseApi | Presença |
| `classes` | R | supabaseApi | Turma |
| `subjects` | R | supabaseApi | Disciplina |
| `students` | R | supabaseApi | Lista de alunos |

## 4. Exemplos de Código

### Virtualização de Tabela
```javascript
// Para listas > 24 alunos, usar virtualização
import { useVirtualizer } from '@tanstack/react-virtual';

const virtualizer = useVirtualizer({
  count: students.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 45,
});
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Salvar Tudo | Salvar notas e presença |
| Presentes Todos | Marcar todos presentes |

## 6. Erros Comuns e Soluções

### Erro 1: Lista de alunos vazia
- **Solução**: `SELECT COUNT(*) FROM students WHERE current_class_id = 'xxx';`

### Erro 2: Salvar apenas notas sem presença
- **Solução**: Verificar que ambos os formulários estão completos

### Erro 3: Virtualização falha com muitos alunos
- **Solução**: Verificar que `@tanstack/react-virtual` está instalado

### Erro 4: Bimestre não selecionado
- **Solução**: Selecionar bimestre antes de carregar dados

### Erro 5: Cor de nota incorreta
- **Solução**: Verificar lógica: vermelho(<5), amarelo(5-7), verde(>7)

### Erro 6: Dados não salvam em lote
- **Solução**: Usar batch update ou sequencial

### Erro 7: Subject não encontrado
- **Solução**: `SELECT DISTINCT subject_id FROM grades WHERE subject_id NOT IN (SELECT id FROM subjects);`

### Erro 8: Data de hoje errada
- **Solução**: Verificar `timezone` em `app_settings`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Tempo de salvamento | < 2s | > 5s | > 10s | observability_logs |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar integridade grades + attendance

## 9. Runbook: Registrar Nota e Presença

**Tempo estimado**: 5 minutos

1. Abrir **Registro Acadêmico**
2. Selecionar Turma + Disciplina + Data
3. Preencher notas na coluna "Nota"
4. Marcar presença (presente/ausente/atrasado)
5. Clicar em **"Salvar Tudo"**

## 10. Dependências

- **Depende de**: `students`, `classes`, `subjects`, `grades`, `attendance`

## 11. LGPD / Privacidade

- **Dados pessoais**: Notas e presença de alunos

## 12. Backup Específico

- **Tabelas**: `grades`, `attendance`

## 13. Performance e Otimização

- **Cache**: TanStack Query

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM grades WHERE class_id = 'xxx';`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Restrição**: Tabela complexa, recomenda-se desktop

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `grades` e `attendance`
