# Manutenção: Estágio do Aluno

## 1. Visão Geral

Visualização do estágio do aluno: empresa, horas, status.

- **Perfis**: Aluno (próprio estágio)
- **Rota**: `/student-internship`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as StudentInternship.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET internships WHERE student_id = auth.uid()
    Service->>DB: SELECT JOIN companies
    DB-->>Service: Dados
    Service-->>UI: Ficha do estágio
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `internships` | R | supabaseApi | Estágio do aluno |

## 4. Exemplos de Código

### Estágio com Empresa
```sql
SELECT i.*, ic.name as company_name
FROM internships i
JOIN internship_companies ic ON ic.id = i.company_id
WHERE i.student_id = 'xxx';
```

## 5. Interface do Usuário

### Dados Exibidos
| Campo | Descrição |
|-------|-----------|
| Empresa | Nome da empresa |
| Orientador | Professor orientador |
| Horas | Completedas / requeridas |
| Status | Pendente/aprovado/concluído |

## 6. Erros Comuns e Soluções

### Erro 1: Estágio não encontrado
- **Causa**: Aluno sem estágio vinculado
- **Solução**: Criar via módulo Internships

### Erro 2: Empresa não exibida
- **Causa**: company_id NULL
- **Solução**: Vincular empresa

### Erro 3: Horas não atualizam
- **Causa**: Diário não preenchido
- **Solução**: Criar entradas no diário

### Erro 4: Status errado
- **Causa**: Transição não registrada
- **Solução**: Verificar status

### Erro 5: Progresso não calcula
- **Causa**: hours_completed NULL
- **Solução**: Somar horas do diário

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Alunos em estágio | Variável | 0 | 0 | internships |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar estágios próximo ao prazo

## 9. Runbook: Ver Estágio

**Tempo estimado**: 1 minuto

1. Login como aluno
2. Abrir **Meu Estágio**
3. Visualizar dados

## 10. Dependências

- **Depende de**: `internships`, `internship_companies`

## 11. LGPD / Privacidade

- **Dados pessoais**: Dados de estágio

## 12. Backup Específico

- **N/A**: Read-only

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_internships_student ON internships(student_id);`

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
