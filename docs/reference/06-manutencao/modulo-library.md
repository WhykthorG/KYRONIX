# Manutenção: Biblioteca

## 1. Visão Geral

Catálogo de itens (livros, DVDs, ebooks, etc.) e sistema de empréstimos com multas.

- **Perfis**: Professor+ (`LIBRARY_WRITE`), Aluno (leitura `LIBRARY_READ`)
- **Rota**: `/library`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as LibraryPage.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET library_items + library_loans
    Service->>DB: SELECT
    DB-->>Service: Dados
    Service-->>UI: Catálogo + empréstimos
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `library_items` | R/W | supabaseApi | Itens do catálogo |
| `library_loans` | R/W | supabaseApi | Empréstimos |

## 4. Exemplos de Código

### Atualização Automática de Disponibilidade
```sql
-- Após criar empréstimo, decrementar available_copies
UPDATE library_items SET available_copies = available_copies - 1 WHERE id = 'xxx';

-- Após devolução, incrementar
UPDATE library_items SET available_copies = available_copies + 1 WHERE id = 'xxx';
```

### Multa Automática
```sql
-- Calcular multa para atraso
UPDATE library_loans SET
  fine_amount = (CURRENT_DATE - due_date) * 2.00,  -- R$2 por dia
  status = 'atrasado'
WHERE due_date < CURRENT_DATE AND status = 'emprestado';
```

## 5. Interface do Usuário

### Abas
| Aba | Conteúdo |
|-----|----------|
| Catálogo | Itens disponíveis |
| Empréstimos | Empréstimos ativos e histórico |

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Item | Adicionar ao catálogo |
| Emprestar | Criar empréstimo |
| Devolver | Finalizar empréstimo |

## 6. Erros Comuns e Soluções

### Erro 1: Sem cópias disponíveis
- **Causa técnica**: `available_copies = 0`
- **Solução**:
  ```sql
  SELECT title, total_copies, available_copies FROM library_items WHERE available_copies = 0;
  ```

### Erro 2: Empréstimo atrasado não atualiza status
- **Causa técnica**: `status` não muda automaticamente
- **Solução**:
  ```sql
  UPDATE library_loans SET status = 'atrasado'
  WHERE due_date < CURRENT_DATE AND status = 'emprestado';
  ```

### Erro 3: Multa não calculada
- **Causa técnica**: `fine_amount` sempre 0
- **Solução**: Calcular: `(CURRENT_DATE - due_date) * taxa_diaria`

### Erro 4: Item não encontrado na busca
- **Causa técnica**: Índice pg_trgm não criado
- **Solução**:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_library_title_trgm ON library_items USING gin (title gin_trgm_ops);
  ```

### Erro 5: Deletar item com empréstimo ativo
- **Causa técnica**: Foreign key constraint
- **Solução**: Verificar empréstimos antes de excluir

### Erro 6: ISBN duplicado
- **Causa técnica**: UNIQUE constraint
- **Solução**:
  ```sql
  SELECT isbn, COUNT(*) FROM library_items WHERE isbn IS NOT NULL GROUP BY isbn HAVING COUNT(*) > 1;
  ```

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Itens disponíveis | > 50% | < 30% | < 10% | `library_items` |
| Empréstimos atrasados | 0 | > 5 | > 15 | `library_loans` |
| Multas pendentes | 0 | > R$100 | > R$500 | `library_loans` |

## 8. Checklist de Manutenção

### Semanal
- [ ] Atualizar status de empréstimos atrasados
- [ ] Verificar itens sem cópias

### Mensal
- [ ] Calcular multas pendentes
- [ ] Verificar integridade de dados

## 9. Runbook: Emprestar Item

**Tempo estimado**: 2 minutos

1. Abrir **Biblioteca**
2. Buscar item por título ou ISBN
3. Clicar em **"Emprestar"**
4. Selecionar aluno
5. Definir data de devolução (padrão: 14 dias)
6. Clicar em **"Confirmar"**

## 10. Dependências

- **Depende de**: `students`
- **Dependem deste**: Nenhum

## 11. LGPD / Privacidade

- **Dados pessoais**: Nome do mutuário, histórico de empréstimos
- **Base legal**: Serviço bibliotecário
- **Retenção**: Manter por 2 anos

## 12. Backup Específico

- **Tabelas**: `library_items`, `library_loans`
- **Comando**: `pg_dump -t library_items -t library_loans > backup_library_$(date +%Y%m%d).sql`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_library_title_trgm ON library_items USING gin (title gin_trgm_ops);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM library_items;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Busca e visualização

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `library_items` e `library_loans`
