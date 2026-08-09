# Manutenção: TCC do Aluno

## 1. Visão Geral

Visualização do projeto TCC do aluno: orientador, membros, entregas.

- **Perfis**: Aluno (próprio TCC)
- **Rota**: `/student-tcc`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as StudentTCC.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET tcc_projects WHERE id IN (SELECT project_id FROM tcc_members WHERE student_id = auth.uid())
    Service->>DB: SELECT JOIN advisors + members + deliveries
    DB-->>Service: Dados
    Service-->>UI: Ficha do TCC
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `tcc_projects` | R | supabaseApi | Projeto |
| `tcc_members` | R | supabaseApi | Membros |
| `tcc_deliveries` | R | supabaseApi | Entregas |

## 4. Exemplos de Código

### TCC do Aluno
```sql
SELECT tp.title, tp.status, tp.phase, t.full_name as advisor
FROM tcc_members tm
JOIN tcc_projects tp ON tp.id = tm.project_id
LEFT JOIN teachers t ON t.id = tp.advisor_id
WHERE tm.student_id = 'xxx';
```

## 5. Interface do Usuário

### Dados Exibidos
| Campo | Descrição |
|-------|-----------|
| Título | Nome do projeto |
| Orientador | Professor orientador |
| Membros | Alunos participantes |
| Fase | Fase atual |
| Entregas | Marcos e status |

## 6. Erros Comuns e Soluções

### Erro 1: Aluno não é membro
- **Causa**: tcc_members não contém o aluno
- **Solução**: `SELECT * FROM tcc_members WHERE student_id = 'xxx';`

### Erro 2: Entregas não aparecem
- **Causa**: tcc_id incorreto
- **Solução**: `SELECT * FROM tcc_deliveries WHERE tcc_id = 'yyy';`

### Erro 3: Orientador não exibido
- **Causa**: advisor_id NULL
- **Solução**: Atribuir orientador

### Erro 4: Fase errada
- **Causa**: phase não atualizada
- **Solução**: Verificar contrato

### Erro 5: Defesa não disponível
- **Causa**: Entregas pendentes
- **Solução**: Entregar todas

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| TCCs ativos | Variável | 0 | 0 | tcc_projects |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar TCCs próximo ao prazo

## 9. Runbook: Ver TCC

**Tempo estimado**: 1 minuto

1. Login como aluno
2. Abrir **Meu TCC**
3. Visualizar dados e entregas

## 10. Dependências

- **Depende de**: `tcc_projects`, `tcc_members`, `tcc_deliveries`

## 11. LGPD / Privacidade

- **Dados pessoais**: Dados acadêmicos do TCC

## 12. Backup Específico

- **N/A**: Read-only

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_tcc_members_student ON tcc_members(student_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum (read-only)
