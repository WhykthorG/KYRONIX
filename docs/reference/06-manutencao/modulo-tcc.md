# Manutenção: TCC

## 1. Visão Geral

Gestão de projetos de TCC com membros, orientador, entregas e defesa.

- **Perfis**: Professor+ (`TCC_WRITE`)
- **Rota**: `/tcc-projects`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as TCCProjects.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET tcc_projects + members + deliveries
    Service->>DB: SELECT JOIN
    DB-->>Service: Dados
    Service-->>UI: Lista de projetos
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `tcc_projects` | R/W | supabaseApi | Projetos |
| `tcc_members` | W | supabaseApi | Membros |
| `tcc_deliveries` | R/W | supabaseApi | Entregas |

## 4. Exemplos de Código

### Fases do TCC
```javascript
// shared/src/contracts/tcc.js
export const TCC_PHASES = [
  'selecao_tema',
  'proposta',
  'revisao',
  'desenvolvimento',
  'final',
  'defesa',
  'avaliacao'
];
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Projeto | Criar TCC |
| Adicionar Membro | Vincular aluno |
| Nova Entrega | Criar marco |
| Defender | Marcar defesa |

## 6. Erros Comuns e Soluções

### Erro 1: Membros duplicados
- **Solução**:
  ```sql
  SELECT student_id, COUNT(*) FROM tcc_members WHERE project_id = 'xxx' GROUP BY student_id HAVING COUNT(*) > 1;
  ```

### Erro 2: Defesa sem todas as entregas
- **Solução**: Verificar `canDefenseTcc()`

### Erro 3: Orientador não vinculado
- **Solução**: `UPDATE tcc_projects SET advisor_id = 'uuid-prof' WHERE id = 'xxx';`

### Erro 4: Fase inválida
- **Solução**: Verificar transições permitidas

### Erro 5: Entrega com due_date no passado
- **Solução**: Criar com data futura

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Projetos ativos | Variável | 0 | 0 | `tcc_projects` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar projetos próximo ao prazo

## 9. Runbook: Criar Projeto TCC

**Tempo estimado**: 5 minutos

1. Abrir **Projetos TCC**
2. Clicar em **"+ Novo Projeto"**
3. Preencher: título, orientador, co-orientador
4. Adicionar membros (alunos)
5. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `students`, `teachers`

## 11. LGPD / Privacidade

- **Dados pessoais**: Dados acadêmicos do aluno

## 12. Backup Específico

- **Tabelas**: `tcc_projects`, `tcc_members`, `tcc_deliveries`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_tcc_projects_advisor ON tcc_projects(advisor_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM tcc_projects;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `tcc_projects`, `tcc_members`
