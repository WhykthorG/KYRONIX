# Manutenção: Ocorrências

## 1. Visão Geral

Registro e acompanhamento de ocorrências disciplinares dos alunos com severidade e notificação ao responsável.

- **Perfis**: Professor+ (`OCCURRENCES_WRITE`)
- **Rota**: `/occurrences`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Occurrences.jsx
    participant Service as supabaseApi('occurrences')
    participant DB as Supabase

    UI->>Service: GET/POST occurrences
    Service->>DB: SELECT/INSERT
    DB-->>Service: Resultado
    Service-->>UI: Dados
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `occurrences` | R/W | supabaseApi | Ocorrências |
| `students` | R | supabaseApi | Aluno |

## 4. Exemplos de Código

### Notificação ao Responsável
```sql
-- Verificar se responsável será notificado
SELECT o.guardian_notified, s.guardian_name, s.guardian_phone
FROM occurrences o
JOIN students s ON s.id = o.student_id
WHERE o.id = 'xxx';
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Nova Ocorrência | Registrar incidente |
| Ver Detalhes | Ficha da ocorrência |

## 6. Erros Comuns e Soluções

### Erro 1: Aluno não encontrado
- **Solução**: Verificar se student_id existe

### Erro 2: Notificação ao responsável não enviada
- **Solução**: Verificar `guardian_student_links`

### Erro 3: Severidade inválida
- **Solução**: Usar: leve, moderada, grave, critica

### Erro 4: follow_up_date no passado
- **Solução**: Criar para data futura

### Erro 5: Filtro por severidade não funciona
- **Solução**: `WHERE severity = 'grave'`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Ocorrências por semana | 0-5 | > 10 | > 20 | `occurrences` |
| Graves/críticas | 0 | > 2 | > 5 | `occurrences` |

## 8. Checklist de Manutenção

### Semanal
- [ ] Revisar ocorrências pendentes de follow-up

## 9. Runbook: Registrar Ocorrência

**Tempo estimado**: 3 minutos

1. Abrir **Ocorrências**
2. Clicar em **"+ Nova Ocorrência"**
3. Selecionar aluno
4. Preencher: tipo, severidade, descrição
5. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `students`, `guardian_student_links`

## 11. LGPD / Privacidade

- **Dados pessoais**: Comportamento do aluno (sensível)

## 12. Backup Específico

- **Tabela**: `occurrences`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_occurrences_student ON occurrences(student_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM occurrences WHERE student_id = 'xxx';`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `occurrences`
