# Manutenção: Turmas

## 1. Visão Geral

CRUD de turmas com atribuição de alunos, professores e coordenador.

- **Perfis**: Coordenador+ (`CLASSES_WRITE`)
- **Rota**: `/classes`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Classes.jsx
    participant Hook as useQuery
    participant Service as supabaseApi('classes')
    participant DB as Supabase

    UI->>Hook: Buscar turmas
    Hook->>Service: GET classes
    Service->>DB: SELECT classes + JOIN students
    DB-->>Service: Lista com contagem
    Service-->>Hook: Dados
    Hook-->>UI: Tabela renderizada
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `classes` | R/W | supabaseApi | Turmas |
| `students` | R/W | supabaseApi | Alunos da turma |
| `teachers` | R | supabaseApi | Coordenador/professores |

## 4. Exemplos de Código

### Contagem de Alunos
```sql
-- Turmas com contagem de alunos
SELECT c.name, c.max_students, COUNT(s.id) as current_students
FROM classes c
LEFT JOIN students s ON s.current_class_id = c.id AND s.enrollment_status = 'ativo'
GROUP BY c.id;
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Nova Turma | Criar turma |
| Editar | Alterar dados |
| Adicionar Aluno | Vincular aluno |
| Definir Coordenador | Atribuir coordenador |

## 6. Erros Comuns e Soluções

### Erro 1: Capacidade excedida
- **Causa técnica**: `current_students > max_students`
- **Solução**: `SELECT name, current_students, max_students FROM classes WHERE id = 'xxx';`

### Erro 2: Coordenador obrigatório
- **Causa técnica**: `coordinator_id` NULL em turma ativa
- **Solução**: `UPDATE classes SET coordinator_id = 'uuid-prof' WHERE id = 'xxx';`

### Erro 3: Deletar turma com alunos
- **Causa técnica**: Foreign key constraint
- **Solução**: Transferir alunos antes de excluir

### Erro 4: teacher_ids com UUIDs inválidos
- **Causa técnica**: Professor excluído mas referência mantida
- **Solução**: `SELECT unnest(teacher_ids) FROM classes WHERE NOT EXISTS (SELECT 1 FROM teachers WHERE id = unnest(classes.teacher_ids));`

### Erro 5: status inconsistente
- **Causa técnica**: Turma "encerrada" com alunos "ativo"
- **Solução**: Verificar consistência

### Erro 6: Ano letivo errado
- **Causa técnica**: `year` não atualizado
- **Solução**: `UPDATE classes SET year = 2026 WHERE status = 'ativa';`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Turmas ativas | Variável | Queda > 10% | Queda > 20% | `classes` |
| Sem coordenador | 0 | > 1 | > 3 | `classes` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar turmas sem coordenador
- [ ] Verificar consistência status/alunos

## 9. Runbook: Criar Turma

**Pré-requisitos**: Permissão `CLASSES_WRITE`
**Tempo estimado**: 5 minutos

1. Abrir **Turmas**
2. Clicar em **"+ Nova Turma"**
3. Preencher: nome, ano, série, turno, sala
4. Definir máximo de alunos
5. Atribuir coordenador
6. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `teachers`, `students`
- **Dependem deste**: `Grades`, `Attendance`, `Assignments`, `SchedulePlanner`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum dado pessoal direto (apenas contagem)
- **Base legal**: Gestão acadêmica

## 12. Backup Específico

- **Tabela**: `classes`
- **Comando**: `pg_dump -t classes > backup_classes_$(date +%Y%m%d).sql`
- **Frequência**: Mensal

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_classes_status ON classes(status);`
- **Cache**: TanStack Query

## 14. Testes

- **Testes**: `tests/access.integration.test.js`
- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM classes INTO OUTFILE 'classes_export.csv';`
- **Importar**: `COPY classes FROM 'classes_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Nenhuma integração externa**

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Visualização e edição

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE, DELETE em `classes`
- **Query de auditoria**:
  ```sql
  SELECT al.action, al.actor_email, al.created_at
  FROM audit_logs al WHERE al.entity_table = 'classes'
  ORDER BY al.created_at DESC LIMIT 20;
  ```
