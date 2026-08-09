# Manutenção: Professores

## 1. Visão Geral

CRUD de professores com qualificações, disciplinas vinculadas e dados contratuais.

- **Perfis**: Professor+ (`TEACHERS_READ`), Coordenador+ (`TEACHERS_WRITE`)
- **Rota**: `/teachers`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Teachers.jsx
    participant Hook as useQuery
    participant Service as supabaseApi('teachers')
    participant DB as Supabase

    UI->>Hook: Buscar professores
    Hook->>Service: GET teachers
    Service->>DB: SELECT teachers
    DB-->>Service: Lista
    Service-->>Hook: Dados
    Hook-->>UI: Tabela renderizada
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `teachers` | R/W | supabaseApi | Dados dos professores |
| `user_profiles` | R | supabaseApi | Vínculo com perfil |

## 4. Exemplos de Código

### Vinculação Professor- Disciplina
```sql
-- Disciplinas do professor
SELECT t.full_name, t.subject_ids, s.name as subject_name
FROM teachers t
JOIN subjects s ON s.id = ANY(t.subject_ids)
WHERE t.status = 'ativo';
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Professor | Criar com auth user |
| Editar | Alterar dados |
| Disciplinas | Vincular disciplinas |

## 6. Erros Comuns e Soluções

### Erro 1: Professor não vinculado a user_profiles
- **Causa técnica**: Criado via Auth mas sem profile
- **Sintoma visível**: Professor não aparece no sistema
- **Solução**:
  ```sql
  SELECT * FROM user_profiles WHERE profile_type = 'professor' AND teacher_id IS NULL;
  -- Criar vínculo: UPDATE user_profiles SET teacher_id = 'uuid-teacher' WHERE user_email = 'xxx';
  ```

### Erro 2: Disciplinas não aparecem
- **Causa técnica**: `subject_ids` vazio ou com UUIDs inválidos
- **Solução**: `SELECT teacher_id, subject_ids FROM teachers WHERE teacher_id = 'xxx';`

### Erro 3: employee_id duplicado
- **Causa técnica**: UNIQUE constraint
- **Solução**: `SELECT employee_id, COUNT(*) FROM teachers GROUP BY employee_id HAVING COUNT(*) > 1;`

### Erro 4: Professor inativo aparece em listas
- **Causa técnica**: Filtro de status não aplicado
- **Solução**: `WHERE status = 'ativo'`

### Erro 5: Salary exposto no frontend
- **Causa técnica**: Campo `salary` retornado em queries sem filtro
- **Solução**: Usar select explícito excluindo campos sensíveis

### Erro 6: Certificações JSON malformado
- **Causa técnica**: JSON inválido em `certifications`
- **Solução**: Validar JSON antes de salvar

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Professores ativos | Variável | Queda > 10% | Queda > 20% | `teachers` |
| Sem disciplina | 0 | > 3 | > 5 | `teachers` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar professores sem disciplina
- [ ] Verificar vínculos com user_profiles

## 9. Runbook: Criar Professor

**Pré-requisitos**: Permissão `TEACHERS_WRITE`
**Tempo estimado**: 5 minutos

1. Abrir **Professores**
2. Clicar em **"+ Novo Professor"**
3. Preencher dados: nome, CPF, employee_id
4. Selecionar disciplinas
5. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `user_profiles`, `subjects`
- **Dependem deste**: `Classes`, `Attendance`, `Grades`, `SchedulePlanner`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nome, CPF, salário, dados bancários
- **Base legal**: Execução de contrato de trabalho
- **Retenção**: Manter durante contrato + 5 anos
- **Exclusão**: Dados sensíveis podem ser anonimizados

## 12. Backup Específico

- **Tabela**: `teachers`
- **Comando**: `pg_dump -t teachers > backup_teachers_$(date +%Y%m%d).sql`
- **Frequência**: Mensal

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_teachers_status ON teachers(status);`
- **Cache**: TanStack Query

## 14. Testes

- **Testes**: `tests/access.integration.test.js`
- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM teachers INTO OUTFILE 'teachers_export.csv';`
- **Importar**: `COPY teachers FROM 'teachers_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Nenhuma integração externa**

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Visualização e edição

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE, DELETE em `teachers`
- **Query de auditoria**:
  ```sql
  SELECT al.action, al.actor_email, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'teachers'
  ORDER BY al.created_at DESC LIMIT 20;
  ```
