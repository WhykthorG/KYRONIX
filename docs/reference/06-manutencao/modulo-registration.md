# Manutenção: Matrícula

## 1. Visão Geral

Matrícula completa de aluno via RPC transacional. Cria student + profile + opcionalmente auth user em uma única operação atômica.

- **Perfis**: Secretário/Coordenador/Administrador (`ENROLLMENTS_MANAGE`)
- **Rota**: `/registration`
- **Complexidade**: Média-Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Registration.jsx
    participant Hook as useMutation
    participant API as /api/admin/enrollments
    participant RPC as admin_create_enrollment_transaction
    participant DB as Supabase

    UI->>Hook: Submeter matrícula
    Hook->>API: POST /api/admin/enrollments
    API->>RPC: Chamar RPC com dados
    RPC->>DB: INSERT students + user_profiles + (auth user)
    DB-->>RPC: Resultado
    RPC-->>API: { student, profile, accessCreated }
    API-->>Hook: Response
    Hook-->>UI: Toast + redirect
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `students` | W | RPC | Registro do aluno |
| `user_profiles` | W | RPC | Perfil do aluno |
| Supabase Auth | W | RPC (opcional) | Usuário de acesso |

## 4. Exemplos de Código

### RPC Transacional
```javascript
// backend/src/routes/admin/enrollments.js
// Chama RPC que faz tudo atomicamente
const { data, error } = await supabaseAdmin.rpc(
  'admin_create_enrollment_transaction',
  {
    student_data: studentPayload,
    access_data: accessPayload,
    requester_id: requesterId
  }
);

if (error) {
  // Rollback automático pelo PostgreSQL
  return res.status(500).json({ error: error.message });
}
```

### Validação de CPF
```javascript
// Validação de CPF no frontend
const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
if (!cpfRegex.test(cpf)) {
  throw new Error('CPF inválido');
}
```

## 5. Interface do Usuário

### Passos do Wizard
1. **Dados Pessoais**: Nome, CPF, nascimento, gênero, email
2. **Endereço**: Rua, bairro, cidade, CEP
3. **Dados do Responsável**: Nome, CPF, parentesco, telefone
4. **Dados Acadêmicos**: Curso, série, turno
5. **Acesso (opcional)**: Email + senha para login

### Ações
| Botão | Descrição |
|-------|-----------|
| Próximo | Avançar para próxima seção |
| Voltar | Retornar à seção anterior |
| Matricular | Finalizar matrícula |
| Cancelar | Abortar (limpa arquivos uploaded) |

## 6. Erros Comuns e Soluções

### Erro 1: CPF já cadastrado
- **Causa técnica**: UNIQUE constraint em `students.cpf`
- **Sintoma visível**: Erro de unique violation
- **Código de erro**: PostgreSQL unique_violation
- **Impacto**: Matrícula não salva
- **Solução passo-a-passo**:
  1. Verificar: `SELECT id, full_name, registration_number FROM students WHERE cpf = '529.982.247-25'`
  2. Se existir, este aluno já está matriculado
  3. Verificar se precisa reativar ou corrigir dados
- **SQL de diagnóstico**:
  ```sql
  -- Alunos com mesmo CPF
  SELECT id, full_name, registration_number, enrollment_status
  FROM students WHERE cpf = '529.982.247-25';
  ```
- **Verificação no Dashboard**: Students → Buscar por CPF
- **Prevenção**: Verificar CPF antes de matricular
- **Se não resolver**: Usar outro CPF ou corrigir cadastro existente

### Erro 2: RPC falha (rollback executado)
- **Causa técnica**: Dados inválidos ou conflito em qualquer etapa
- **Sintoma visível**: Nenhum registro criado (rollback atômico)
- **Código de erro**: PostgreSQL exception
- **Impacto**: Matrícula não realizada
- **Solução passo-a-passo**:
  1. Verificar logs de erro no Supabase
  2. Verificar dados de entrada
  3. Corrigir e tentar novamente
- **SQL de diagnóstico**:
  ```sql
  -- Verificar se algo foi criado (deve estar vazio após rollback)
  SELECT * FROM students WHERE cpf = 'xxx' AND created_at > NOW() - INTERVAL '1 minute';
  ```
- **Verificação no Dashboard**: Logs → Edge Functions → Verificar erro
- **Prevenção**: Validar todos os dados antes de submeter
- **Se não resolver**: Verificar integridade do banco

### Erro 3: Auth user não criado
- **Causa técnica**: `create_access = false` ou erro no Auth
- **Sintoma visível**: Aluno existe mas não consegue login
- **Código de erro**: Não é erro — comportamento esperado
- **Impacto**: Aluno sem acesso ao sistema
- **Solução passo-a-passo**:
  1. Verificar: `SELECT create_access FROM enrollment_request`
  2. Se false, criar acesso depois via User Management
  3. Se true mas falhou, verificar logs
- **SQL de diagnóstico**:
  ```sql
  -- Alunos sem auth user
  SELECT s.id, s.full_name, s.email
  FROM students s
  LEFT JOIN user_profiles up ON up.user_email = s.email
  WHERE up.id IS NULL AND s.enrollment_status = 'ativo';
  ```
- **Verificação no Dashboard**: Auth → Users → Buscar email
- **Prevenção**: Garantir que `create_access = true` quando necessário
- **Se não resolver**: Criar acesso manualmente

### Erro 4: Número de matrícula duplicado
- **Causa técnica**: Sequência `students_ra_seq` corrompida
- **Sintoma visível**: Erro de unique constraint em `registration_number`
- **Código de erro**: PostgreSQL unique_violation
- **Impacto**: Matrícula não salva
- **Solução passo-a-passo**:
  1. Verificar último número: `SELECT MAX(registration_number) FROM students`
  2. Resetar sequência: `SELECT setval('students_ra_seq', (SELECT CAST(SUBSTRING(MAX(registration_number) FROM 5) AS INTEGER) + 1 FROM students))`
  3. Tentar novamente
- **SQL de diagnóstico**:
  ```sql
  -- Últimos números de matrícula
  SELECT registration_number, full_name FROM students ORDER BY created_at DESC LIMIT 5;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Verificar sequência periodicamente
- **Se não resolver**: Resetar sequência manualmente

### Erro 5: Email inválido
- **Causa técnica**: Validação de email falha
- **Sintoma visível**: Erro 400
- **Código de erro**: Zod validation
- **Impacto**: Matrícula não salva
- **Solução passo-a-passo**:
  1. Usar email válido no formato `xxx@escola.com`
  2. Verificar que não há espaços ou caracteres especiais
- **SQL de diagnóstico**: N/A (validação de input)
- **Verificação no Dashboard**: N/A
- **Prevenção**: Usar date picker e validação de email
- **Se não resolver**: Verificar schema em `requestSchemas.js`

### Erro 6: Dados obrigatórios faltando
- **Causa técnica**: Campos NOT NULL não preenchidos
- **Sintoma visível**: Erro de constraint
- **Código de erro**: PostgreSQL not_null_violation
- **Impacto**: Matrícula não salva
- **Solução passo-a-passo**:
  1. Verificar campos obrigatórios: full_name, cpf, birth_date, course, current_grade, shift
  2. Preencher todos antes de submeter
- **SQL de diagnóstico**: N/A (validação de input)
- **Verificação no Dashboard**: Formulário → Verificar campos destacados
- **Prevenção**: Validação no frontend já implementada
- **Se não resolver**: Verificar schema

### Erro 7: Notificação não enviada
- **Causa técnica**: `ENROLLMENT_CREATED` ou `DOCUMENT_PENDING` não configurada
- **Sintoma visível**: Aluno matriculado mas sem notificação
- **Código de erro**: Dispatch falhou
- **Impacto**: Aluno não notificado
- **Solução passo-a-passo**:
  1. Verificar toggles em `app_settings`
  2. Verificar: `SELECT * FROM notifications WHERE event_type = 'enrollment_created' ORDER BY created_at DESC`
- **SQL de diagnóstico**:
  ```sql
  -- Notificações de matrícula
  SELECT n.recipient_email, n.title, n.app_status, n.created_at
  FROM notifications n
  WHERE n.event_type = 'enrollment_created'
  ORDER BY n.created_at DESC LIMIT 10;
  ```
- **Verificação no Dashboard**: Settings → Notificações
- **Prevenção**: Habilitar notificações
- **Se não resolver**: Enviar notificação manualmente

### Erro 8: Attachment path inválido
- **Causa técnica**: Path de documentos não segue padrão `attachments/{student_uuid}/`
- **Sintoma visível**: Upload falha
- **Código de erro**: Storage validation
- **Impacto**: Documentos não salvos
- **Solução passo-a-passo**:
  1. Usar path correto: `attachments/{student_uuid}/filename.pdf`
  2. Verificar RLS policies no storage
- **SQL de diagnóstico**: N/A (storage)
- **Verificação no Dashboard**: Storage → project-wg-files → attachments
- **Prevenção**: Seguir padrão de path
- **Se não resolver**: Criar RLS policy

### Erro 9: Turma cheia
- **Causa técnica**: `current_students >= max_students`
- **Sintoma visível**: Erro de capacidade
- **Código de erro**: Validação de negócio
- **Impacto**: Aluno não matriculado na turma
- **Solução passo-a-passo**:
  1. Verificar: `SELECT name, current_students, max_students FROM classes WHERE id = 'xxx'`
  2. Aumentar capacidade OU escolher outra turma
- **SQL de diagnóstico**:
  ```sql
  -- Turmas com vagas
  SELECT name, max_students - current_students as vagas
  FROM classes
  WHERE status = 'ativa'
  AND current_students < max_students;
  ```
- **Verificação no Dashboard**: Classes → Verificar vagas
- **Prevenção**: Verificar vagas antes de matricular
- **Se não resolver**: Aumentar max_students

### Erro 10: Matrícula duplicada
- **Causa técnica**: Mesmo aluno matriculado duas vezes
- **Sintoma visível**: Registros duplicados
- **Código de erro**: Dados inconsistentes
- **Impacto**: Dados corrompidos
- **Solução passo-a-passo**:
  1. Encontrar duplicatas: `SELECT cpf, COUNT(*) FROM students GROUP BY cpf HAVING COUNT(*) > 1`
  2. Manter registro mais recente
  3. Deletar ou inativar duplicata
- **SQL de diagnóstico**:
  ```sql
  -- Duplicatas
  SELECT cpf, COUNT(*) as total
  FROM students
  GROUP BY cpf
  HAVING COUNT(*) > 1;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Validar CPF antes de criar
- **Se não resolver**: Deletar duplicata manualmente

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Matrículas por semana | 5-20 | > 30 | > 50 | `students` |
| Matrículas sem acesso | 0 | > 5 | > 10 | SQL query |
| CPFs duplicados | 0 | > 0 | > 0 | SQL query |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar matrículas sem auth user
- [ ] Verificar CPFs duplicados

### Mensal
- [ ] Verificar sequência `students_ra_seq`
- [ ] Auditar matrículas em `audit_logs`

## 9. Runbook: Matricular Aluno Completo

**Pré-requisitos**: Permissão `ENROLLMENTS_MANAGE`, turma com vagas
**Tempo estimado**: 10 minutos

1. Abrir **Cadastro** ou **Matrículas**
2. Clicar em **"+ Novo Aluno"**
3. Preencher **Dados Pessoais**: nome, CPF, nascimento, gênero
4. Preencher **Endereço**: rua, bairro, cidade, CEP
5. Preencher **Dados do Responsável**: nome, CPF, parentesco, telefone
6. Selecionar **Curso**, **Série** e **Turno**
7. Opcionalmente, criar **Acesso**: email + senha
8. Clicar em **"Matricular"**
9. Verificar toast: "Aluno matriculado com sucesso"
10. Verificar que `registration_number` foi gerado (RA*)

## 10. Dependências

- **Depende de**: `students`, `user_profiles`, Supabase Auth, `app_settings`, `shared/src/contracts/enrollment.js`
- **Dependem deste**: `Students`, `Grades`, `Attendance`, `Assignments`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nome, CPF, nascimento, endereço, dados do responsável
- **Base legal**: Execução de contrato (matrícula escolar)
- **Retenção**: Manter durante permanência + 10 anos
- **Exclusão**: Dados podem ser anonimizados após período
- **Direitos**: Responsável pode solicitar acesso, retificação, exclusão

## 12. Backup Específico

- **Tabelas**: `students`, `user_profiles`
- **Comando**: `pg_dump -t students -t user_profiles > backup_enrollment_$(date +%Y%m%d).sql`
- **Frequência**: Diária durante período de matrícula

## 13. Performance e Otimização

- **Query lenta**: RPC de matrícula (transação complexa)
- **Índice**: `CREATE INDEX idx_students_cpf ON students(cpf);`
- **Cache**: N/A (operação de escrita)
- **Paginação**: N/A

## 14. Testes

- **Testes**: `tests/enrollment.integration.test.js`
- **Rodar**: `node --test tests/enrollment.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM students INTO OUTFILE 'students_export.csv';`
- **Importar**: `COPY students FROM 'students_import.csv' WITH CSV HEADER;`
- **Cuidados**: Verificar unicidade de CPF e registration_number

## 16. Integrações Externas

- **Supabase Auth**: Criação de usuário
- **Email**: Notificação de boas-vindas (opcional)

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Matrícula simplificada
- **Restrição**: Wizard completo recomendado em desktop

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional
- **Screen reader**: Labels nos campos
- **Contraste**: Verificado

## 19. Logs e Auditoria

- **Eventos logados**: INSERT em `students`, `user_profiles`
- **Query de auditoria**:
  ```sql
  SELECT al.entity_table, al.action, al.actor_email, al.created_at
  FROM audit_logs al
  WHERE al.entity_table IN ('students', 'user_profiles')
  AND al.action = 'create'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
