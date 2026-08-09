# Manutenção: Estágios

## 1. Visão Geral

Ciclo completo de estágios: vinculação aluno-empresa, acompanhamento, aprovação e conclusão.

- **Perfis**: Professor+ (`INTERNSHIPS_WRITE`)
- **Rota**: `/internships`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Internships.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET internships + companies
    Service->>DB: SELECT JOIN
    DB-->>Service: Dados
    Service-->>UI: Lista com progresso
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `internships` | R/W | supabaseApi | Estágios |
| `internship_companies` | R | supabaseApi | Empresas |
| `user_profiles` | R | supabaseApi | Professores orientadores |

## 4. Exemplos de Código

### Regras de Transição
```javascript
// shared/src/contracts/internship.js
export const canApproveInternship = (profileType) =>
  ['coordenador', 'administrador'].includes(profileType);

export const canCompleteInternship = (profileType) =>
  ['professor', 'coordenador', 'administrador'].includes(profileType);
```

### Progresso
```sql
-- Calcular progresso baseado em horas
SELECT i.*, (i.hours_completed / i.required_hours * 100) as progress_pct
FROM internships i WHERE i.status = 'aprovado';
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Estágio | Criar registro |
| Aprovar | Mudar para aprovado |
| Concluir | Marcar como concluído |
| Diário | Acessar diário de estágio |

## 6. Erros Comuns e Soluções

### Erro 1: Aprovação restrita
- **Causa técnica**: Apenas coordenador/admin pode aprovar
- **Solução**: Verificar `canApproveInternship()`

### Erro 2: Conclusão sem horas mínimas
- **Causa técnica**: `hours_completed < required_hours`
- **Solução**: Verificar progresso

### Erro 3: Diário não preenchido
- **Causa técnica**: Sem entradas no diário
- **Solução**: Criar entradas

### Erro 4: Empresa não vinculada
- **Causa técnica**: `company_id` NULL
- **Solução**: Verificar `internship_companies`

### Erro 5: Status inválido para transição
- **Causa técnica**: Tentar pular etapas
- **Solução**: Verificar contrato

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Estágios ativos | Variável | 0 | 0 | `internships` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar estágios próximo ao prazo
- [ ] Revisar estágios pendentes de aprovação

## 9. Runbook: Aprovar Estágio

**Tempo estimado**: 2 minutos

1. Abrir **Estágios**
2. Selecionar estágio pendente
3. Clicar em **"Aprovar"**
4. Confirmar

## 10. Dependências

- **Depende de**: `students`, `internship_companies`, `user_profiles`

## 11. LGPD / Privacidade

- **Dados pessoais**: Dados do aluno em estágio

## 12. Backup Específico

- **Tabelas**: `internships`, `internship_companies`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_internships_student ON internships(student_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM internships;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `internships`
