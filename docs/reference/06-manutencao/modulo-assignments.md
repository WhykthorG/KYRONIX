# Manutenção: Tarefas (Assignments)

## 1. Visão Geral

Ciclo de vida completo de tarefas: criação, publicação, entrega, correção. Suporta trabalho em grupo, upload de arquivos, rastreamento de visualização, e auto-close de tarefas atrasadas.

- **Perfis**: Professor (`ASSIGNMENTS_WRITE`), Aluno (visualização + entrega)
- **Rota**: `/assignments`
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Assignments.jsx
    participant Hook as useQuery/useMutation
    participant Service as supabaseApi
    participant Storage as Supabase Storage
    participant DB as Supabase

    Note over UI,DB: Professor cria tarefa
    UI->>Hook: Criar assignment
    Hook->>Service: INSERT assignments
    Service->>DB: INSERT
    DB-->>OK

    Note over UI,DB: Aluno visualiza
    UI->>Hook: Registrar visualização
    Hook->>Service: UPSERT assignment_views
    Service->>DB: INSERT/UPDATE
    DB-->>OK

    Note over UI,DB: Aluno entrega
    UI->>Storage: Upload arquivo
    Storage-->>UI: URL assinada
    UI->>Hook: Criar submission
    Hook->>Service: INSERT submissions
    Service->>DB: INSERT
    DB-->>OK

    Note over UI,DB: Professor corrige
    UI->>Hook: Atualizar nota
    Hook->>Service: UPDATE submissions
    Service->>DB: UPDATE
    DB-->>OK
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `assignments` | R/W | supabaseApi | Tarefas |
| `submissions` | R/W | supabaseApi | Entregas |
| `assignment_views` | R/W | supabaseApi | Rastreamento de visualização |
| `classes` | R | supabaseApi | Turma |
| `subjects` | R | supabaseApi | Disciplina |

## 4. Exemplos de Código

### Degradação Graciosa do assignment_views (NÃO DOCUMENTADO)
```javascript
// frontend/src/pages/Assignments.jsx — Quando tabela não existe
const [assignmentViewsUnavailable, setAssignmentViewsUnavailable] = useState(false);

useEffect(() => {
  if (error?.code === '42P01' || error?.code === 'PGRST205') {
    setAssignmentViewsUnavailable(true);
    // Sistema continua funcionando, apenas sem rastreamento
  }
}, [error]);
```

### Auto-Close no Mount (NÃO DOCUMENTADO)
```javascript
// Chamado toda vez que `assignments` muda
useEffect(() => {
  if (assignments) {
    const overdue = assignments.filter(a =>
      a.status === 'publicado' && new Date(a.due_date) < new Date()
    );
    if (overdue.length > 0) {
      autoCloseMutation.mutate(overdue.map(a => a.id));
      // Pode fechar MÚLTIPLAS tarefas de uma vez
    }
  }
}, [assignments]);
```

### Limpeza de Arquivos Transient no Cancel (NÃO DOCUMENTADO)
```javascript
// Quando formulário de submission é cancelado:
const handleCancel = async () => {
  const currentFiles = getSubmissionFiles();
  const removedFiles = diffRemovedStorageFileReferences(
    initialFiles, currentFiles
  );
  // Deleta apenas arquivos NOVOS (transient)
  // Arquivos PERSISTIDOS não são deletados
  await Promise.all(removedFiles.map(f => deleteFile(f.path)));
};
```

## 5. Interface do Usuário

### Professor — Ações
| Botão | Local | Descrição |
|-------|-------|-----------|
| Nova Tarefa | Topo | Criar assignment |
| Publicar | Dropdown | Tornar visível para alunos |
| Encerrar | Dropdown | Fechar prazo |
| Corrigir | Na submission | Abrir para nota |
| Auto-close | Automático | Fecha tarefas atrasadas |

### Aluno — Ações
| Botão | Local | Descrição |
|-------|-------|-----------|
| Entregar | Na tarefa | Upload arquivo + texto |
| Ver Tarefa | Na lista | Visualizar detalhes |
| Baixar Anexo | Na tarefa | Download de arquivo |

## 6. Erros Comuns e Soluções

### Erro 1: assignment_views table missing (42P01)
- **Causa técnica**: Tabela `assignment_views` não foi criada (migração não aplicada)
- **Sintoma visível**: Erro SQL 42P01, módulo funciona mas não rastreia visualizações
- **Código de erro**: PostgreSQL undefined_table
- **Impacto**: Rastreamento de visualização desabilitado
- **Solução passo-a-passo**:
  1. Aplicar migração: `supabase db push`
  2. OU criar manualmente (SQL abaixo)
  3. Verificar que tabela existe
- **SQL de diagnóstico**:
  ```sql
  CREATE TABLE IF NOT EXISTS assignment_views (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id),
    first_viewed_at TIMESTAMPTZ DEFAULT NOW(),
    last_viewed_at TIMESTAMPTZ,
    view_count INTEGER DEFAULT 1,
    UNIQUE(assignment_id, student_id)
  );
  ALTER TABLE assignment_views ENABLE ROW LEVEL SECURITY;
  ```
- **Verificação no Dashboard**: Table Editor → Verificar `assignment_views`
- **Prevenção**: Rodar todas as migrações antes de usar
- **Se não resolver**: Criar tabela manualmente

### Erro 2: Entrega atrasada rejeitada
- **Causa técnica**: `allow_late_submission = false` e prazo expirado
- **Sintoma visível**: Erro ao tentar entregar
- **Código de erro**: Validação de negócio
- **Impacto**: Aluno não consegue entregar
- **Solução passo-a-passo**:
  1. Verificar config: `SELECT allow_late_submission, due_date FROM assignments WHERE id = 'xxx'`
  2. Professor altera para `allow_late_submission = true`
  3. Aluno tenta novamente
- **SQL de diagnóstico**:
  ```sql
  SELECT id, title, due_date, allow_late_submission, status
  FROM assignments WHERE id = 'xxx';
  ```
- **Verificação no Dashboard**: Assignments → Editar → Verificar toggle "Permitir entrega atrasada"
- **Prevenção**: Configurar `allow_late_submission` adequadamente
- **Se não resolver**: Criar nova tarefa com prazo estendido

### Erro 3: Upload de arquivo falha
- **Causa técnica**: Arquivo > 10MB ou formato não permitido (PDF, DOC, DOCX)
- **Sintoma visível**: Erro de upload
- **Código de erro**: Storage validation
- **Impacto**: Aluno não consegue entregar
- **Solução passo-a-passo**:
  1. Verificar tamanho: < 10MB
  2. Verificar formato: PDF, DOC, DOCX
  3. Comprimir arquivo se necessário
- **SQL de diagnóstico**: N/A (erro de storage)
- **Verificação no Dashboard**: Storage → Verificar se arquivo foi uploaded
- **Prevenção**: Informar limites ao aluno
- **Se não resolver**: Aumentar limite no Supabase Dashboard

### Erro 4: Trabalho em grupo com tamanho inválido
- **Causa técnica**: Número de membros fora de `min_group_size` / `max_group_size`
- **Sintoma visível**: Erro de validação
- **Código de erro**: Zod validation
- **Impacto**: Submissão não salva
- **Solução passo-a-passo**:
  1. Verificar limites: `SELECT min_group_size, max_group_size FROM assignments WHERE id = 'xxx'`
  2. Ajustar grupo ou limites
- **SQL de diagnóstico**:
  ```sql
  SELECT id, title, min_group_size, max_group_size, is_group_work
  FROM assignments WHERE id = 'xxx';
  ```
- **Verificação no Dashboard**: Assignments → Editar → Verificar limites de grupo
- **Prevenção**: Definir limites claros antes de publicar
- **Se não resolver**: Editar assignment para ajustar limites

### Erro 5: Nota não aparece para o aluno
- **Causa técnica**: Submission não foi corrigida ou grade não foi criada
- **Sintoma visível**: Aluno vê "Aguardando correção"
- **Código de erro**: Dados incompletos
- **Impacto**: Aluno não vê nota
- **Solução passo-a-passo**:
  1. Verificar: `SELECT score, graded_at FROM submissions WHERE id = 'xxx'`
  2. Se NULL, professor precisa corrigir
  3. Se notas estão em `grades`, verificar vinculação
- **SQL de diagnóstico**:
  ```sql
  -- Submissions sem nota
  SELECT s.id, s.score, s.graded_at
  FROM submissions s
  WHERE s.assignment_id = 'xxx' AND s.score IS NULL;
  ```
- **Verificação no Dashboard**: Assignments → Submissions → Verificar coluna "Nota"
- **Prevenção**: Corrigir submissions após prazo
- **Se não resolver**: Criar grade manualmente em `grades`

### Erro 6: Auto-close não funciona
- **Causa técnica**: `due_date` não configurado ou status errado
- **Sintoma visível**: Tarefa fica "publicado" para sempre
- **Código de erro**: Lógica de auto-close não executada
- **Impacto**: Tarefas não são fechadas automaticamente
- **Solução passo-a-passo**:
  1. Verificar: `SELECT due_date, status FROM assignments WHERE status = 'publicado' AND due_date < NOW()`
  2. Atualizar manualmente: `UPDATE assignments SET status = 'encerrado' WHERE id = 'xxx'`
  3. Verificar que auto-close está habilitado no componente
- **SQL de diagnóstico**:
  ```sql
  -- Tarefas que deveriam estar encerradas
  SELECT id, title, due_date, status
  FROM assignments
  WHERE due_date < NOW() AND status = 'publicado';
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Definir `due_date` sempre que criar tarefa
- **Se não resolver**: Rodar batch update manual

### Erro 7: Aluno vê tarefa de outra turma
- **Causa técnica**: Filtro de turma incorreto na query
- **Sintoma visível**: Dados errados
- **Código de erro**: Query sem filtro adequado
- **Impacto**: Aluno vê tarefas que não são da sua turma
- **Solução passo-a-passo**:
  1. Verificar filtro: `WHERE class_id = 'turma-do-aluno'`
  2. Limpar cache: `queryClient.invalidateQueries(['assignments'])`
- **SQL de diagnóstico**:
  ```sql
  -- Tarefas visíveis para aluno
  SELECT a.id, a.title, a.class_id
  FROM assignments a
  WHERE a.status = 'publicado'
  AND a.class_id = 'turma-do-aluno';
  ```
- **Verificação no Dashboard**: Assignments → Filtrar por turma
- **Prevenção**: Usar RLS corretamente
- **Se não resolver**: Verificar RLS policies em `assignments`

### Erro 8: Plagiarism detection falha
- **Causa técnica**: `plagiarism_check = true` mas serviço não configurado
- **Sintoma visível**: Score de plágio sempre 0
- **Código de erro**: Serviço não implementado
- **Impacto**: Feature inoperante
- **Solução passo-a-passo**:
  1. Verificar: `SELECT plagiarism_check FROM assignments WHERE id = 'xxx'`
  2. Se true mas não funciona, desabilitar: `UPDATE assignments SET plagiarism_check = false WHERE id = 'xxx'`
- **SQL de diagnóstico**:
  ```sql
  SELECT id, title, plagiarism_check FROM assignments WHERE plagiarism_check = true;
  ```
- **Verificação no Dashboard**: Assignments → Verificar toggle "Verificar plágio"
- **Prevenção**: Não habilitar feature não implementada
- **Se não resolver**: Implementar serviço de plágio ou remover feature

### Erro 9: Grupo com membros duplicados
- **Causa técnica**: Mesmo aluno adicionado duas vezes em `group_members`
- **Sintoma visível**: Dados inconsistentes
- **Código de erro**: Dados corrompidos
- **Impacto**: Nota pode ser aplicada duas vezes
- **Solução passo-a-passo**:
  1. Encontrar duplicatas
  2. Remover membro duplicado
  3. Verificar integridade
- **SQL de diagnóstico**:
  ```sql
  -- Submissions com membros duplicados
  SELECT id, student_id, group_members
  FROM submissions
  WHERE group_members IS NOT NULL
  AND array_length(group_members, 1) != array_length(DISTINCT unnest(group_members), 1);
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Validar duplicatas no frontend
- **Se não resolver**: Limpar dados manualmente

### Erro 10: Attachment URLs corrompidas
- **Causa técnica**: JSON malformado em `attachment_urls`
- **Sintoma visível**: Downloads falham
- **Código de erro**: JSON parse error
- **Impacto**: Anexos inacessíveis
- **Solução passo-a-passo**:
  1. Encontrar JSON inválido
  2. Corrigir ou definir como NULL
  3. Re-upload se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Anexos com JSON inválido
  SELECT id, title, attachment_urls::text
  FROM assignments
  WHERE attachment_urls::text IN ('null', '""', '{}');
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Validar JSON antes de salvar
- **Se não resolver**: Limpar campo e re-upload

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Entregas por tarefa | > 80% dos alunos | 50-80% | < 50% | `submissions` |
| Tempo médio de correção | < 7 dias | > 14 dias | > 30 dias | `submissions.graded_at` |
| Tarefas atrasadas | < 3 | > 5 | > 10 | `assignments` |

## 8. Checklist de Manutenção

### Diária
- [ ] Verificar auto-close de tarefas atrasadas
- [ ] Verificar `observability_logs` por erros

### Semanal
- [ ] Verificar tarefas sem entrega
- [ ] Verificar submissions sem correção há > 14 dias

### Mensal
- [ ] Auditar `assignment_views` (se disponível)
- [ ] Verificar `attachment_urls` corrompidas
- [ ] Limpar tarefas arquivadas antigas

## 9. Runbook: Criar e Publicar Tarefa

**Pré-requisitos**: Professor vinculado a turma e disciplina
**Tempo estimado**: 10 minutos

1. Abrir **Tarefas**
2. Clicar em **"Nova Tarefa"**
3. Preencher: título, descrição, instruções
4. Selecionar **Turma** e **Disciplina**
5. Definir **Data de Entrega** (`due_date`)
6. Configurar: pontuação, peso, formatos permitidos
7. Opcional: habilitar trabalho em grupo
8. Clicar em **"Salvar"** (status: rascunho)
9. Revisar e clicar em **"Publicar"**
10. Verificar que alunos veem a tarefa

## 10. Dependências

- **Depende de**: `students`, `classes`, `subjects`, `teachers`, `shared/src/contracts/assignments.js`, `shared/src/contracts/submissions.js`
- **Dependem deste**: `Grades` (vinculação via assignment_id), `StudentHomework`, `TeacherHomework`

## 11. LGPD / Privacidade

- **Dados pessoais**: Entregas de alunos (arquivos, texto)
- **Base legal**: Obrigação pedagógica
- **Retenção**: Manter por no mínimo 2 anos após conclusão
- **Exclusão**: Pode ser excluída após período de retenção
- **Direitos do aluno**: Pode solicitar cópia de suas entregas

## 12. Backup Específico

- **Tabelas**: `assignments`, `submissions`, `assignment_views`
- **Storage**: Arquivos em `submissions/{uid}/`
- **Comando**: `pg_dump -t assignments -t submissions -t assignment_views > backup_assignments_$(date +%Y%m%d).sql`
- **Frequência**: Mensal

## 13. Performance e Otimização

- **Query lenta**: Listar tarefas com submissions e views
- **Índice**: `CREATE INDEX idx_assignments_class_status ON assignments(class_id, status);`
- **Cache**: TanStack Query com key `['assignments', classId]`
- **Paginação**: Lazy loading de submissions

## 14. Testes

- **Testes**: `tests/assignments.integration.test.js`
- **Rodar**: `node --test tests/assignments.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM assignments WHERE class_id = 'X' INTO OUTFILE 'assignments_export.csv';`
- **Importar**: `COPY assignments FROM 'assignments_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Storage**: Upload de arquivos para Supabase Storage
- **Plágio**: Serviço não implementado (feature futura)

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Visualização de tarefas + entrega de arquivo
- **Restrição**: Criação de tarefa recomendada apenas em desktop

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional
- **Screen reader**: Labels nos campos
- **Contraste**: Verificado

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE, DELETE em `assignments` e `submissions`
- **Query de auditoria**:
  ```sql
  SELECT al.entity_table, al.action, al.actor_email, al.created_at
  FROM audit_logs al
  WHERE al.entity_table IN ('assignments', 'submissions')
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
