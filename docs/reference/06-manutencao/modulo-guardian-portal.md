# Manutenção: Portal do Responsável

## 1. Visão Geral

Portal read-only para responsáveis: notas, presença, comunicados, documentos e relatório mensal PDF.

- **Perfis**: `responsavel`
- **Rota**: `/guardian-portal`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as GuardianPortal.jsx
    participant RPC as list_guardian_portal_students
    participant Service as guardianPortalClient
    participant DB as Supabase

    UI->>RPC: Buscar alunos vinculados
    RPC->>DB: SELECT guardian_student_links + students
    DB-->>RPC: Lista
    RPC-->>UI: Alunos

    UI->>Service: GET monthly-report?studentId=X&month=Y
    Service->>DB: SELECT grades + attendance
    DB-->>Service: Dados
    Service-->>UI: Relatório
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `guardian_student_links` | R | RPC | Vínculo responsável-aluno |
| `students` | R | RPC | Dados dos alunos |
| `grades` | R | RPC | Notas |
| `attendance` | R | RPC | Presença |

## 4. Exemplos de Código

### RPC de Busca
```sql
-- list_guardian_portal_students()
-- Retorna alunos vinculados ao responsável autenticado
SELECT s.id, s.full_name, s.registration_number, c.name as class_name
FROM guardian_student_links gsl
JOIN students s ON s.id = gsl.student_id
LEFT JOIN classes c ON c.id = s.current_class_id
WHERE gsl.guardian_profile_id = auth.uid();
```

### Relatório Mensal
```sql
-- Dados para relatório mensal
SELECT
  s.full_name,
  g.bimester, g.grade_slot, g.score,
  a.date, a.status
FROM students s
LEFT JOIN grades g ON g.student_id = s.id AND g.bimester = 2
LEFT JOIN attendance a ON a.student_id = s.id AND a.date BETWEEN '2026-07-01' AND '2026-07-31'
WHERE s.id = 'uuid-do-aluno';
```

## 5. Interface do Usuário

### Funcionalidades
| Funcionalidade | Descrição |
|----------------|-----------|
| Lista de Alunos | Alunos vinculados |
| Notas | Notas por bimestre |
| Presença | Histórico de presença |
| Comunicados | Mensagens da escola |
| Documentos | Downloads de documentos |
| Relatório PDF | Gerar relatório mensal |

## 6. Erros Comuns e Soluções

### Erro 1: Nenhum aluno vinculado
- **Causa técnica**: `guardian_student_links` vazio
- **Solução**:
  ```sql
  SELECT * FROM guardian_student_links WHERE guardian_profile_id = 'uuid-do-responsavel';
  -- Se vazio: INSERT INTO guardian_student_links (guardian_profile_id, student_id) VALUES ('uuid', 'uuid');
  ```

### Erro 2: Relatório mensal vazio
- **Causa técnica**: Dados não encontrados para o mês
- **Solução**: Verificar grades e attendance para o período

### Erro 3: Documento download falha
- **Causa técnica**: Storage bucket inacessível ou path inválido
- **Solução**: Verificar path e RLS

### Erro 4: PDF não gera
- **Causa técnica**: Dados insuficientes
- **Solução**: Verificar que há notas, presença e dados

### Erro 5: Responsável não é `responsavel`
- **Causa técnica**: `profile_type` errado
- **Solução**: `UPDATE user_profiles SET profile_type = 'responsavel' WHERE user_email = 'xxx';`

### Erro 6: Aluno não encontrado na query
- **Causa técnica**: RPC não retorna dados
- **Solução**: Verificar RPC e `guardian_student_links`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Responsáveis ativos | Variável | 0 | 0 | `user_profiles` |
| Vínculos criados | Variável | 0 | 0 | `guardian_student_links` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar vínculos órfãos
- [ ] Testar geração de PDF

## 9. Runbook: Vincular Aluno ao Responsável

**Tempo estimado**: 2 minutos

1. Acessar SQL Editor no Supabase
2. Executar:
  ```sql
  INSERT INTO guardian_student_links (guardian_profile_id, student_id)
  VALUES ('uuid-responsavel', 'uuid-aluno');
  ```
3. Verificar que responsável consegue ver o aluno

## 10. Dependências

- **Depende de**: `guardian_student_links`, `students`, `grades`, `attendance`, `messages`

## 11. LGPD / Privacidade

- **Dados pessoais**: Notas e presença do aluno (dados sensíveis)
- **Base legal**: Responsabilidade legal do responsável
- **Retenção**: Manter durante vinculo + 2 anos
- **Direitos**: Responsável pode solicitar relatórios

## 12. Backup Específico

- **Tabelas**: `guardian_student_links`
- **Comando**: `pg_dump -t guardian_student_links > backup_guardian_$(date +%Y%m%d).sql`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_guardian_links_profile ON guardian_student_links(guardian_profile_id);`
- **Cache**: TanStack Query

## 14. Testes

- **Rodar**: `node --test tests/guardian-portal.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM guardian_student_links;`

## 16. Integrações Externas

- **Storage**: Downloads de documentos (URLs assinadas)

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Completa (portal read-only)

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum (portal read-only)
