# Manutenção: Avaliações / Segunda Chance

## 1. Visão Geral

Gerencia exames de segunda chance e reuniões de conselho de classe.

- **Perfis**: Coordenador+, Administrador
- **Rota**: `/assessments-improvements`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as AssessmentsImprovements.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET second_chances + class_councils
    Service->>DB: SELECT
    DB-->>Service: Dados
    Service-->>UI: Lista
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `second_chances` | R/W | supabaseApi | Segundas chances |
| `class_councils` | R/W | supabaseApi | Conselhos |
| `classes` | R | supabaseApi | Turma |

## 4. Exemplos de Código

### Status de Segunda Chance
```sql
-- Segundas chances pendentes
SELECT sc.*, s.full_name as student_name
FROM second_chances sc
JOIN students s ON s.id = sc.student_id
WHERE sc.status = 'pendente';
```

## 5. Interface do Usuário

### Abas
| Aba | Conteúdo |
|-----|----------|
| Segundas Chances | Lista de exames de recuperação |
| Conselhos | Reuniões de conselho |

## 6. Erros Comuns e Soluções

### Erro 1: Segunda chance sem nota anterior
- **Solução**: Verificar `grades` antes de criar

### Erro 2: Conselho sem pauta
- **Solução**: Preencher `agenda` field

### Erro 3: Status inválido
- **Solução**: Verificar contrato em `shared/src/contracts/assessment.js`

### Erro 4: Estudante não encontrado
- **Solução**: Verificar existência

### Erro 5: Data do conselho no passado
- **Solução**: Criar para data futura

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Segundas chances pendentes | 0-5 | > 10 | > 20 | `second_chances` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Revisar segundas chances pendentes

## 9. Runbook: Criar Segunda Chance

**Tempo estimado**: 3 minutos

1. Abrir **Avaliações**
2. Clicar em **"+ Nova Segunda Chance"**
3. Selecionar aluno e disciplina
4. Definir data e nota mínima
5. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `students`, `grades`, `classes`

## 11. LGPD / Privacidade

- **Dados pessoais**: Notas do aluno

## 12. Backup Específico

- **Tabelas**: `second_chances`, `class_councils`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_second_chances_student ON second_chances(student_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM second_chances;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `second_chances` e `class_councils`
