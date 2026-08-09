# Manutenção: Laboratórios

## 1. Visão Geral

Gestão de laboratórios, reservas e equipamentos.

- **Perfis**: Professor+ (`LABORATORIES_WRITE`)
- **Rota**: `/laboratories`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Laboratories.jsx
    participant Service as supabaseApi
    participant API as /api/laboratories/reservations
    participant DB as Supabase

    UI->>Service: GET laboratories + reservations
    Service->>DB: SELECT
    DB-->>Service: Dados
    Service-->>UI: Lista

    UI->>API: POST reservation
    API->>DB: INSERT + conflict check
    DB-->>API: Resultado
    API-->>UI: Toast
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `laboratories` | R/W | supabaseApi | Laboratórios |
| `lab_reservations` | R/W | API | Reservas |
| `lab_equipment` | R/W | supabaseApi | Equipamentos |

## 4. Exemplos de Código

### Detecção de Conflito de Reserva
```sql
-- Verificar sobreposição de horário
SELECT * FROM lab_reservations
WHERE lab_id = 'xxx' AND date = '2026-07-28'
AND ((start_time, end_time) OVERLAPS ('08:00'::time, '10:00'::time));
```

## 5. Interface do Usuário

### Abas
| Aba | Conteúdo |
|-----|----------|
| Laboratórios | Lista de labs |
| Reservas | Reservas ativas e agendadas |
| Equipamentos | Inventário de equipamentos |

## 6. Erros Comuns e Soluções

### Erro 1: Conflito de reserva (409)
- **Causa técnica**: Horário sobreposto
- **Solução**: Verificar conflitos antes de criar

### Erro 2: Laboratório inativo
- **Causa técnica**: `status = 'inativo'` ou `'manutencao'`
- **Solução**: Verificar status

### Erro 3: Equipamento danificado não registrado
- **Causa técnica**: `status` não atualizado
- **Solução**: `UPDATE lab_equipment SET status = 'manutencao' WHERE id = 'xxx';`

### Erro 4: Reserva sem professor
- **Causa técnica**: `teacher_id` NULL
- **Solução**: Atribuir professor

### Erro 5: Capacidade excedida
- **Causa técnica**: Mais alunos que capacidade
- **Solução**: Verificar `capacity`

### Erro 6: Equipamento não retornado
- **Causa técnica**: Empréstimo não finalizado
- **Solução**: Verificar `loan_status`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Reservas por semana | 5-20 | > 30 | > 50 | `lab_reservations` |
| Equipamentos danificados | 0 | > 2 | > 5 | `lab_equipment` |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar equipamentos danificados
- [ ] Revisar reservas pendentes

## 9. Runbook: Criar Reserva

**Tempo estimado**: 3 minutos

1. Abrir **Laboratórios** → aba **Reservas**
2. Clicar em **"+ Nova Reserva"**
3. Selecionar laboratório, data, horário
4. Preencher: título, professor, turma
5. Clicar em **"Salvar"**
6. Verificar ausência de conflitos

## 10. Dependências

- **Depende de**: `teachers`, `classes`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum

## 12. Backup Específico

- **Tabelas**: `laboratories`, `lab_reservations`, `lab_equipment`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_reservations_lab_date ON lab_reservations(lab_id, date);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM laboratories;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `laboratories`, `lab_reservations`
