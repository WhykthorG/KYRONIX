# Manutenção: Disciplinas

## 1. Visão Geral

CRUD de disciplinas com conteúdo programático, objetivos e vínculos com turmas/professores.

- **Perfis**: Coordenador+ (`SUBJECTS_WRITE`)
- **Rota**: `/subjects`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Subjects.jsx
    participant Service as supabaseApi('subjects')
    participant DB as Supabase

    UI->>Service: GET subjects
    Service->>DB: SELECT subjects
    DB-->>Service: Lista
    Service-->>UI: Tabela
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `subjects` | R/W | supabaseApi | Disciplinas |

## 4. Exemplos de Código

### Disciplinas sem Professor
```sql
SELECT id, name FROM subjects
WHERE id NOT IN (SELECT unnest(subject_ids) FROM teachers WHERE status = 'ativo');
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Nova Disciplina | Criar disciplina |
| Editar | Alterar dados |

## 6. Erros Comuns e Soluções

### Erro 1: Código duplicado
- **Solução**: `SELECT code, COUNT(*) FROM subjects GROUP BY code HAVING COUNT(*) > 1;`

### Erro 2: Disciplina sem professor vinculado
- **Solução**: Verificar `subject_ids` dos professores

### Erro 3: Horas negativas
- **Solução**: `UPDATE subjects SET weekly_hours = ABS(weekly_hours) WHERE weekly_hours < 0;`

### Erro 4: Disciplina inativa aparece
- **Solução**: `WHERE is_active = true`

### Erro 5: grade_level inválido
- **Solução**: Usar valores padronizados

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Sem professor | 0 | > 2 | > 5 | SQL query |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar disciplinas sem professor

## 9. Runbook: Criar Disciplina

**Tempo estimado**: 3 minutos

1. Abrir **Disciplinas**
2. Clicar em **"+ Nova Disciplina"**
3. Preencher: código, nome, área, horas semanais
4. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: Nenhuma
- **Dependem deste**: `Teachers`, `Classes`, `Grades`, `Attendance`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum

## 12. Backup Específico

- **Tabela**: `subjects`
- **Comando**: `pg_dump -t subjects > backup_subjects_$(date +%Y%m%d).sql`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_subjects_code ON subjects(code);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM subjects INTO OUTFILE 'subjects_export.csv';`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE, DELETE em `subjects`
