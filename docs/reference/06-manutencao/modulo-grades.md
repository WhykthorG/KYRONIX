# Manutenção: Notas / Boletim

## 1. Visão Geral

Sistema completo de notas com 4 bimestres, 4 slots de atividade + recuperação por bimestre. Inclui cálculos automáticos, vinculação com tarefas, e visualização do aluno.

- **Perfis**: Professor (`GRADES_WRITE`), Coordenador, Administrador; Aluno (visualização `GRADES_READ`)
- **Rota**: `/grades`
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Grades.jsx
    participant Hook as useQuery/useMutation
    participant Service as supabaseApi('grades')
    participant DB as Supabase

    UI->>Hook: Selecionar turma + disciplina + bimester
    Hook->>Service: GET grades?class_id=X&subject_id=Y&bimester=Z
    Service->>DB: SELECT grades (RLS filtra)
    DB-->>Service: Lista de notas
    Service-->>UI: Tabela renderizada

    UI->>Hook: Salvar notas em lote
    Hook->>Service: UPSERT grades[]
    Service->>DB: INSERT/UPDATE grades
    DB-->>Service: Resultado
    Service-->>UI: Toast sucesso
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `grades` | R/W | supabaseApi | Notas dos alunos |
| `assignments` | R | supabaseApi | Tarefas vinculadas |
| `classes` | R | supabaseApi | Seleção de turma |
| `subjects` | R | supabaseApi | Seleção de disciplina |
| `students` | R | supabaseApi | Lista de alunos |

## 4. Exemplos de Código

### Hook Principal
```javascript
// frontend/src/pages/Grades.jsx — Lógica de salvar notas
const handleSaveGrades = async () => {
  const operations = selectedGrades.map(async (grade) => {
    if (grade.score === null || grade.score === undefined) {
      // EXCLUSÃO SILENCIOSA: deleta nota ao limpar input
      if (grade.existingGradeId) {
        return GradeApi.delete(grade.existingGradeId);
      }
      return null;
    }
    return GradeApi.upsert({
      student_id: grade.studentId,
      subject_id: selectedSubject.id,
      class_id: selectedClass.id,
      bimester: selectedBimester,
      grade_slot: grade.slot,
      score: grade.score,
      max_score: grade.maxScore || 10,
      weight: grade.weight || 1,
      teacher_id: teacherRecord?.id || null, // PODE SER NULL
      status: 'rascunho'
    });
  });
  // ATENÇÃO: Promise.all pode falhar parcialmente
  await Promise.all(operations.filter(Boolean));
};
```

### Service
```javascript
// frontend/src/services/supabaseApi.js — Factory de CRUD
export const GradeApi = createEntityApi('grades');
// Gera: list, get, create, update, delete, filter, upsert
```

### Exclusão Silenciosa (Cenário Não Documentado)
```javascript
// Quando o usuário limpa o campo de nota:
if (grade.score === null && grade.existingGradeId) {
  await GradeApi.delete(grade.existingGradeId);
  // SEM CONFIRMAÇÃO — dados podem ser perdidos
}
```

## 5. Interface do Usuário

### Navegação
1. Desktop → **Notas**
2. Selecionar **Turma** (dropdown)
3. Selecionar **Disciplina** (dropdown filtrado por turma)
4. Selecionar **Bimestre** (1-4)
5. Tabela de alunos aparece com colunas por slot

### Ações Disponíveis
| Botão | Local | Descrição |
|-------|-------|-----------|
| Salvar | Topo da tabela | Salva todas as notas editadas |
| Publicar | Dropdown de ações | Marca notas como publicadas |
| Vincular Tarefa | Ícone na coluna | Liga slot a assignment existente |
| Limpar Input | No campo de nota | **DELETA a nota existente sem confirmação** |

### Cores de Nota
| Cor | Faixa | Significado |
|-----|-------|-------------|
| Vermelho | < 5 | Insuficiente |
| Amarelo | 5 - 7 | Regular/Bom |
| Verde | > 7 |Ótimo |

## 6. Erros Comuns e Soluções

### Erro 1: "Minimum activities not met"
- **Causa técnica**: Aluno com menos de 2 atividades no bimestre não pode ser aprovado
- **Sintoma visível**: Erro ao tentar fechar bimestre
- **Código de erro**: Validação de negócio (não HTTP)
- **Impacto**: Impossível fechar bimestre para turma
- **Solução passo-a-passo**:
  1. Verificar quantas notas o aluno tem
  2. Adicionar notas faltantes
  3. Fechar bimestre novamente
- **SQL de diagnóstico**:
  ```sql
  SELECT student_id, COUNT(*) as nota_count
  FROM grades
  WHERE class_id = 'xxx' AND subject_id = 'yyy' AND bimester = 1
  GROUP BY student_id
  HAVING COUNT(*) < 2;
  ```
- **Verificação no Dashboard**: Grades → Filtrar por turma/disciplina/bimester → Contar notas por aluno
- **Prevenção**: Preencher pelo menos 2 slots antes de fechar bimestre
- **Se não resolver**: Verificar se todos os alunos têm pelo menos 2 notas válidas

### Erro 2: Professor não vinculado à disciplina
- **Causa técnica**: Professor não está na lista `teacher_ids` da turma nem em `subject_ids` do professor
- **Sintoma visível**: Dropdown de disciplinas vazio
- **Código de erro**: Query retorna 0 registros
- **Impacto**: Professor não consegue ver/editar notas
- **Solução passo-a-passo**:
  1. Verificar vinculação: `SELECT teacher_ids, subject_ids FROM classes WHERE id = 'xxx'`
  2. Vincular professor à turma: `UPDATE classes SET teacher_ids = array_append(teacher_ids, 'uuid-prof') WHERE id = 'xxx'`
  3. OU vincular disciplina ao professor: `UPDATE teachers SET subject_ids = array_append(subject_ids, 'uuid-subject') WHERE id = 'xxx'`
- **SQL de diagnóstico**:
  ```sql
  -- Professores sem vínculo
  SELECT t.full_name, t.subject_ids
  FROM teachers t
  WHERE t.status = 'ativo'
  AND (t.subject_ids IS NULL OR array_length(t.subject_ids, 1) = 0);
  ```
- **Verificação no Dashboard**: Teachers → Editar professor → Verificar disciplinas vinculadas
- **Prevenção**: Ao criar professor, sempre vincular disciplinas
- **Se não resolver**: Criar registro na tabela `teachers` se não existir

### Erro 3: Notas não aparecem para o aluno
- **Causa técnica**: Status da nota é `rascunho` (não publicado)
- **Sintoma visível**: Aluno vê zeros ou nada no boletim
- **Código de erro**: RLS filtra por `status = 'publicado'` para aluno
- **Impacto**: Aluno não vê suas notas
- **Solução passo-a-passo**:
  1. Verificar status: `SELECT status FROM grades WHERE student_id = 'xxx' AND bimester = 1`
  2. Publicar: `UPDATE grades SET status = 'publicado' WHERE class_id = 'xxx' AND bimester = 1 AND subject_id = 'yyy'`
  3. Verificar que aluno consegue ver
- **SQL de diagnóstico**:
  ```sql
  -- Notas não publicadas
  SELECT student_id, bimester, COUNT(*)
  FROM grades WHERE status = 'rascunho'
  GROUP BY student_id, bimester;
  ```
- **Verificação no Dashboard**: Grades → Verificar coluna "Status" → Deve ser "publicado"
- **Prevenção**: Publicar notas após preenchimento
- **Se não resolver**: Verificar RLS policies na tabela `grades`

### Erro 4: Cálculo de média incorreto
- **Causa técnica**: Pesos diferentes ou slots não preenchidos afetam cálculo
- **Sintoma visível**: Média bimestral não bate com as notas individuais
- **Código de erro**: Lógica de cálculo em `shared/src/contracts/grades.js`
- **Impacto**: Boletim com dados errados
- **Solução passo-a-passo**:
  1. Verificar pesos: `SELECT grade_slot, score, weight, max_score FROM grades WHERE student_id = 'xxx' AND bimester = 1`
  2. Verificar fórmula: `(sum(score * weight) / sum(max_score * weight)) * 10`
  3. Ajustar pesos se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Notas com pesos inconsistentes
  SELECT grade_slot, score, weight, max_score,
         (score::float / NULLIF(max_score, 0)) * 10 as media
  FROM grades
  WHERE student_id = 'xxx' AND bimester = 1;
  ```
- **Verificação no Dashboard**: Grades → Verificar coluna "Peso" em cada slot
- **Prevenção**: Definir pesos iguais para todas as atividades
- **Se não resolver**: Verificar `shared/src/contracts/grades.js` para lógica de cálculo

### Erro 5: Assignment vinculado não existe
- **Causa técnica**: Tarefa foi deletada mas referência em `grades.assignment_id` permanece
- **Sintoma visível**: Erro de foreign key ou dados inconsistentes
- **Código de erro**: Referência órfã
- **Impacto**: Nota pode ter dados incompletos
- **Solução passo-a-passo**:
  1. Encontrar notas órfãs
  2. Limpar referência: `UPDATE grades SET assignment_id = NULL WHERE id = 'xxx'`
  3. Verificar integridade
- **SQL de diagnóstico**:
  ```sql
  SELECT g.id, g.assignment_id
  FROM grades g
  LEFT JOIN assignments a ON a.id = g.assignment_id
  WHERE g.assignment_id IS NOT NULL AND a.id IS NULL;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query acima
- **Prevenção**: Nunca deletar assignment que tenha grades vinculadas
- **Se não resolver**: Criar trigger para prevenir deleção

### Erro 6: View do aluno mostra nota errada
- **Causa técnica**: Bimestre ou slot incorreto na query do StudentGradesView
- **Sintoma visível**: Aluno vê nota de bimestre errado
- **Código de erro**: Query filtra por bimester incorreto
- **Impacto**: Aluno vê dados desatualizados
- **Solução passo-a-passo**:
  1. Verificar filtro no componente
  2. Limpar cache: `queryClient.invalidateQueries(['student-grades'])`
  3. Recarregar página
- **SQL de diagnóstico**:
  ```sql
  -- Notas de todos os bimestres do aluno
  SELECT bimester, grade_slot, score, status
  FROM grades WHERE student_id = 'xxx'
  ORDER BY bimester, grade_slot;
  ```
- **Verificação no Dashboard**: Supabase → Grades → Filtrar por student_id
- **Prevenção**: Invalidar cache após mudanças
- **Se não resolver**: Verificar query no componente StudentGradesView

### Erro 7: Grade slot duplicado
- **Causa técnica**: Unique constraint `UNIQUE(student_id, subject_id, class_id, bimester, grade_slot)` violada
- **Sintoma visível**: Erro 409 ou erro de constraint ao salvar
- **Código de erro**: PostgreSQL unique_violation
- **Impacto**: Nota não salva
- **Solução passo-a-passo**:
  1. Encontrar duplicatas
  2. Deletar registro duplicado mais antigo
  3. Tentar salvar novamente
- **SQL de diagnóstico**:
  ```sql
  SELECT student_id, subject_id, class_id, bimester, grade_slot, COUNT(*)
  FROM grades
  GROUP BY student_id, subject_id, class_id, bimester, grade_slot
  HAVING COUNT(*) > 1;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query → Identificar IDs duplicados
- **Prevenção**: Usar upsert em vez de insert
- **Se não resolver**: Remover constraint temporariamente, limpar dados, re-adicionar

### Erro 8: Nota com score > max_score
- **Causa técnica**: Input manual incorreto (ex: nota 15 em prova de 10)
- **Sintoma visível**: Dados inconsistentes no boletim
- **Código de erro**: Validação de negócio não implementada no frontend
- **Impacto**: Médias calculadas incorretamente
- **Solução passo-a-passo**:
  1. Encontrar notas com score > max_score
  2. Corrigir manualmente
  3. Adicionar validação no frontend
- **SQL de diagnóstico**:
  ```sql
  SELECT id, score, max_score, (score - max_score) as excesso
  FROM grades WHERE score > max_score;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query acima
- **Prevenção**: Adicionar validação `max={max_score}` no input de nota
- **Se não resolver**: Adicionar CHECK constraint: `ALTER TABLE grades ADD CONSTRAINT check_score CHECK (score <= max_score);`

### Erro 9: Boletim desatualizado (view materializada)
- **Causa técnica**: `refresh_report_card()` não foi executado após mudanças
- **Sintoma visível**: Relatório com dados antigos
- **Código de erro**: View materializada `mv_student_report_card` não atualizada
- **Impacto**: Relatórios e boletins com dados incorretos
- **Solução passo-a-passo**:
  1. Rodar refresh: `SELECT refresh_report_card()`
  2. Verificar dados atualizados
  3. Agendar refresh periódico
- **SQL de diagnóstico**:
  ```sql
  -- Verificar última atualização
  SELECT relname, relfrozenxid::text::bigint, last_vacuum, last_autovacuum
  FROM pg_stat_user_tables
  WHERE relname = 'mv_student_report_card';
  ```
- **Verificação no Dashboard**: Database → Reports → Verificar dados
- **Prevenção**: Rodar `refresh_report_card()` após cada publicação de notas
- **Se não resolver**: Refazer view: `DROP MATERIALIZED VIEW IF EXISTS mv_student_report_card; CREATE MATERIALIZED VIEW ...`

### Erro 10: Falha parcial no bulk save (CENÁRIO NÃO DOCUMENTADO)
- **Causa técnica**: `Promise.all(operations)` — se uma operação falha, as anteriores já foram commitadas sem rollback
- **Sintoma visível**: Toast mostra "sucesso" mas algumas notas não foram salvas
- **Código de erro**: Mixed success (não é erro HTTP)
- **Impacto**: ALTO — dados parcialmente inconsistentes
- **Solução passo-a-passo**:
  1. Verificar quais notas foram salvas: `SELECT student_id, grade_slot, score FROM grades WHERE class_id = 'xxx' AND bimester = 1`
  2. Identificar faltantes comparando com lista de alunos
  3. Re-salvar notas faltantes individualmente
  4. Reportar para dev: considerar transação ou retry individual
- **SQL de diagnóstico**:
  ```sql
  -- Alunos sem nota no bimestre
  SELECT s.id, s.full_name
  FROM students s
  WHERE s.current_class_id = 'xxx'
  AND NOT EXISTS (
    SELECT 1 FROM grades g
    WHERE g.student_id = s.id AND g.bimester = 1 AND g.subject_id = 'yyy'
  );
  ```
- **Verificação no Dashboard**: Grades → Filtrar turma + disciplina + bimester → Verificar ausências
- **Prevenção**: Usar transação server-side ou retry individual com tratamento de erro
- **Se não resolver**: Implementar transaction wrapper na API de grades

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Notas por bimester | 4-5 por aluno | < 2 por aluno | 0 por aluno | `grades` |
| Tempo de publicação | < 7 dias após bimester | > 14 dias | > 30 dias | `grades.created_at` |
| Média da turma | 5.0 - 8.0 | < 4.0 | < 2.0 | SQL aggregation |
| Notas não publicadas | 0 | > 10 | > 50 | `WHERE status = 'rascunho'` |

## 8. Checklist de Manutenção

### Diária
- [ ] Verificar erros em `observability_logs` para grades

### Semanal
- [ ] Verificar notas não publicadas há > 7 dias
- [ ] Verificar notas com `score > max_score`
- [ ] Verificar assignment_id órfãos

### Mensal
- [ ] Rodar `SELECT refresh_report_card()`
- [ ] Verificar integridade de dados (duplicatas, NULLs)
- [ ] Revisar médias por turma (identificar turmas com média < 4)

### Trimestral
- [ ] Auditar TODAS as notas publicadas
- [ ] Verificar consistência entre grades e submissions

## 9. Runbook: Publicar Notas do Bimestre

**Pré-requisitos**: Notas preenchidas em todos os slots necessários
**Tempo estimado**: 15 minutos

1. Abrir módulo **Notas**
2. Selecionar **Turma** → **Disciplina** → **Bimestre**
3. Verificar que todos os alunos têm pelo menos 2 notas
4. Verificar que não há `score > max_score`
5. Clicar em **"Publicar"** → Confirmar
6. Verificar que status mudou para `publicado`
7. Rodar `SELECT refresh_report_card()`
8. Verificar que aluno consegue ver no boletim

## 10. Dependências

- **Depende de**: `students`, `classes`, `subjects`, `teachers`, `assignments`, `shared/src/contracts/grades.js`
- **Dependem deste**: `AcademicRecord`, `Reports`, `GuardianPortal`, `StudentViews`, `Dashboard`

## 11. LGPD / Privacidade

- **Dados pessoais manipulados**: Notas de alunos (dados sensíveis — nota é dado pessoal do aluno)
- **Base legal**: Obrigação legal de registro escolar (Lei de Diretrizes e Bases da Educação)
- **Retenção**: Notas devem ser mantidas por no mínimo 5 anos após conclusão
- **Exclusão**: Notas não devem ser excluídas — usar status `inativo` se necessário
- **Direitos do titular**: Aluno pode solicitar cópia de suas notas

## 12. Backup Específico

- **Tabelas a backupar**: `grades`, `assignments` (referências)
- **Comando**: `pg_dump -t grades -t assignments > backup_grades_$(date +%Y%m%d).sql`
- **Restauração**: `psql < backup_grades_YYYYMMDD.sql`
- **Frequência**: Antes de cada publicação de bimestre

## 13. Performance e Otimização

- **Query lenta conhecida**: Listar todas as notas de uma turma com joins
- **Índice recomendado**: `CREATE INDEX idx_grades_class_subject_bimester ON grades(class_id, subject_id, bimester);`
- **Cache**: TanStack Query com key `['grades', classId, subjectId, bimester]`
- **Paginação**: Usar virtualização para listas > 30 alunos

## 14. Testes

- **Testes existentes**: `tests/grades.integration.test.js`
- **Rodar**: `node --test tests/grades.integration.test.js`
- **Criar novo teste**: Adicionar em `tests/` seguindo padrão `node:test` + `node:assert/strict`

## 15. Migração de Dados

- **Exportar grades**: `SELECT * FROM grades WHERE bimester = X AND class_id = 'Y' INTO OUTFILE 'grades_export.csv';`
- **Importar**: `COPY grades FROM 'grades_import.csv' WITH CSV HEADER;`
- **Cuidados**: Verificar IDs de students/class/subjects no destino

## 16. Integrações Externas

- **Nenhuma integração externa direta** — dados ficam no Supabase
- **Exportação XLSX**: Via módulo Reports
- **PDF boletim**: Via PDF generator no Reports

## 17. Comportamento Mobile

- **Disponível**: Sim, via Mobile Shell
- **Funcionalidade**: Visualização de notas do aluno (somente leitura)
- **Restrição**: Entrada de notas recomendada apenas em desktop (tabela complexa)

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional (tabs nos campos de nota)
- **Screen reader**: Labels nos inputs de nota
- **Contraste**: Cores de nota (vermelho/amarelo/verde) verificadas

## 19. Logs e Auditoria

- **Eventos logados em `audit_logs`**: INSERT, UPDATE, DELETE em `grades`
- **Query de auditoria**:
  ```sql
  SELECT al.action, al.actor_email, al.changed_fields, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'grades'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida (manter conforme política escolar)
- **Dados logados**: Antes/depois de cada alteração, ator, IP, timestamp
