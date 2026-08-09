# Manutenção: Alunos

## 1. Visão Geral

CRUD de alunos com busca, filtros, detalhes e exportação. Dados pessoais, acadêmicos, médicos e do responsável.

- **Perfis**: Professor+ (`STUDENTS_READ`), Secretário+ (`STUDENTS_WRITE`), Aluno (próprios dados `STUDENTS_READ_SELF`)
- **Rota**: `/students`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Students.jsx
    participant Hook as useQuery
    participant Service as supabaseApi('students')
    participant DB as Supabase

    UI->>Hook: Buscar alunos
    Hook->>Service: GET students (com filtros)
    Service->>DB: SELECT students (RLS filtra por tenant)
    DB-->>Service: Lista
    Service-->>Hook: Dados
    Hook-->>UI: Tabela renderizada
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `students` | R/W | supabaseApi | Dados dos alunos |
| `classes` | R | supabaseApi | Turma atual |
| `guardian_student_links` | R | supabaseApi | Vínculo responsável |

## 4. Exemplos de Código

### Busca com pg_trgm
```javascript
// Busca fuzzy por nome usando trigramas
const { data } = await supabase
  .from('students')
  .select('*')
  .ilike('full_name', `%${searchTerm}%`)
  .eq('enrollment_status', 'ativo');
```

### Número de Matrícula Auto-gerado
```sql
-- Trigger: generate_registration_number()
-- Formato: RA{YEAR}{NNNNN}
-- Exemplo: RA202600001
```

## 5. Interface do Usuário

### Navegação
1. Desktop → **Alunos**
2. Barra de busca por nome, CPF ou matrícula
3. Filtros: turma, status, turno

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Aluno | Abrir wizard de matrícula |
| Ver Detalhes | Ficha completa do aluno |
| Editar | Alterar dados |
| Exportar | Baixar XLSX/CSV |
| Foto | Upload de foto |

## 6. Erros Comuns e Soluções

### Erro 1: Busca por nome não retorna resultados
- **Causa técnica**: Índice `pg_trgm` não criado
- **Sintoma visível**: Busca sempre retorna vazio
- **Código de erro**: Query sem índice
- **Impacto**: Busca ineficiente
- **Solução passo-a-passo**:
  1. Criar índice: `CREATE INDEX IF NOT EXISTS idx_students_name_trgm ON students USING gin (full_name gin_trgm_ops);`
  2. Verificar que busca funciona
- **SQL de diagnóstico**:
  ```sql
  -- Verificar se índice existe
  SELECT indexname FROM pg_indexes WHERE tablename = 'students' AND indexname LIKE '%trgm%';
  ```
- **Verificação no Dashboard**: Database → Indexes
- **Prevenção**: Criar índice na migração inicial
- **Se não resolver**: Recriar índice

### Erro 2: Aluno não aparece na lista
- **Causa técnica**: RLS filtra por tenant ou status = inativo
- **Sintoma visível**: Lista vazia ou incompleta
- **Código de erro**: RLS policy
- **Impacto**: Aluno inacessível
- **Solução passo-a-passo**:
  1. Verificar: `SELECT * FROM students WHERE enrollment_status = 'ativo' LIMIT 10`
  2. Verificar RLS: `SELECT * FROM pg_policies WHERE tablename = 'students'`
  3. Verificar tenant_id
- **SQL de diagnóstico**:
  ```sql
  -- Todos os alunos ativos
  SELECT id, full_name, enrollment_status, current_class_id
  FROM students WHERE enrollment_status = 'ativo'
  ORDER BY created_at DESC LIMIT 20;
  ```
- **Verificação no Dashboard**: Students → Filtrar status
- **Prevenção**: Garantir que RLS permite acesso
- **Se não resolver**: Verificar política RLS

### Erro 3: Foto não carrega
- **Causa técnica**: Storage bucket privado ou path inválido
- **Sintoma visível**: Ícone de foto quebrado
- **Código de erro**: 403 ou 404 do Storage
- **Impacto**: Foto não exibida
- **Solução passo-a-passo**:
  1. Verificar `photo_url` do aluno
  2. Verificar RLS policies em `storage.objects`
  3. Testar URL assinada
- **SQL de diagnóstico**:
  ```sql
  -- Alunos com foto
  SELECT id, full_name, photo_url FROM students WHERE photo_url IS NOT NULL LIMIT 10;
  ```
- **Verificação no Dashboard**: Storage → project-wg-files → Verificar path
- **Prevenção**: Usar path correto para uploads
- **Se não resolver**: Criar RLS policy para fotos

### Erro 4: Exportação CSV vazio
- **Causa técnica**: Filtro retorna 0 resultados
- **Sintoma visível**: Arquivo CSV vazio
- **Código de erro**: Query retorna 0 rows
- **Impacto**: Exportação inútil
- **Solução passo-a-passo**:
  1. Remover filtros
  2. Verificar que há alunos ativos
  3. Tentar exportar novamente
- **SQL de diagnóstico**:
  ```sql
  SELECT COUNT(*) FROM students WHERE enrollment_status = 'ativo';
  ```
- **Verificação no Dashboard**: Students → Contar registros
- **Prevenção**: Verificar dados antes de exportar
- **Se não resolver**: Verificar permissões de exportação

### Erro 5: Dados do responsável ausentes
- **Causa técnica**: Campos `guardian_*` não preenchidos
- **Sintoma visível**: Seção de responsável vazia
- **Código de erro**: Dados incompletos
- **Impacto**: Responsável não localizável
- **Solução passo-a-passo**:
  1. Verificar: `SELECT guardian_name, guardian_cpf, guardian_phone FROM students WHERE id = 'xxx'`
  2. Preencher dados faltantes
- **SQL de diagnóstico**:
  ```sql
  -- Alunos sem responsável
  SELECT full_name, guardian_name FROM students
  WHERE guardian_name IS NULL AND enrollment_status = 'ativo';
  ```
- **Verificação no Dashboard**: Students → Editar → Seção Responsável
- **Prevenção**: Exigir dados do responsável na matrícula
- **Se não resolver**: Preencher manualmente

### Erro 6: Aluno com múltiplas turmas históricas
- **Causa técnica**: `current_class_id` não é único (historicamente)
- **Sintoma visível**: Aluno aparece em turmas diferentes
- **Código de erro**: Dados inconsistentes
- **Impacto**: Relatórios incorretos
- **Solução passo-a-passo**:
  1. Verificar: `SELECT student_id, class_id, COUNT(*) FROM student_class_history GROUP BY 1,2 HAVING COUNT(*) > 1`
  2. Manter apenas registro mais recente
- **SQL de diagnóstico**:
  ```sql
  -- Verificar turma atual vs histórico
  SELECT s.id, s.full_name, s.current_class_id
  FROM students s
  WHERE s.current_class_id != (SELECT class_id FROM student_class_history WHERE student_id = s.id ORDER BY created_at DESC LIMIT 1);
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Usar `student_class_history` para rastrear mudanças
- **Se não resolver**: Atualizar `current_class_id`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Alunos ativos | Variável | Queda > 10% | Queda > 30% | `students` |
| Matrículas sem foto | < 20% | > 30% | > 50% | `students` |
| Alunos sem responsável | 0 | > 5 | > 10 | `students` |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar alunos sem responsável
- [ ] Verificar alunos sem turma

### Mensal
- [ ] Verificar integridade de `current_class_id`
- [ ] Atualizar índices pg_trgm se necessário

## 9. Runbook: Editar Dados do Aluno

**Pré-requisitos**: Permissão `STUDENTS_WRITE`
**Tempo estimado**: 5 minutos

1. Abrir **Alunos**
2. Buscar aluno por nome ou CPF
3. Clicar em **"Ver Detalhes"**
4. Clicar em **"Editar"**
5. Alterar campos necessários
6. Clicar em **"Salvar"**
7. Verificar toast: "Dados atualizados"

## 10. Dependências

- **Depende de**: `classes`, `guardian_student_links`
- **Dependem deste**: `Grades`, `Attendance`, `Assignments`, `Occurrences`, `StudentGoals`, `Reports`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nome, CPF, nascimento, endereço, dados médicos, dados do responsável
- **Base legal**: Execução de contrato (matrícula escolar)
- **Retenção**: Manter durante permanência + 10 anos
- **Exclusão**: Dados podem ser anonimizados
- **Direitos**: Responsável pode solicitar acesso, retificação, exclusão

## 12. Backup Específico

- **Tabela**: `students`
- **Comando**: `pg_dump -t students > backup_students_$(date +%Y%m%d).sql`
- **Frequência**: Semanal

## 13. Performance e Otimização

- **Query lenta**: Busca por nome sem índice
- **Índice**: `CREATE INDEX idx_students_name_trgm ON students USING gin (full_name gin_trgm_ops);`
- **Cache**: TanStack Query com key `['students']`
- **Paginação**: Virtualização para listas > 50

## 14. Testes

- **Testes**: `tests/access.integration.test.js` (parte de students)
- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM students INTO OUTFILE 'students_export.csv';`
- **Importar**: `COPY students FROM 'students_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Storage**: Fotos de perfil
- **Exportação**: XLSX/CSV via módulo Reports

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Visualização e edição simplificada
- **Restrição**: Busca pode ser lenta em listas grandes

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional
- **Screen reader**: Labels nos campos
- **Contraste**: Verificado

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE, DELETE em `students`
- **Query de auditoria**:
  ```sql
  SELECT al.entity_table, al.action, al.actor_email, al.changed_fields, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'students'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
