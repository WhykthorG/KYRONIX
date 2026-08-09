# Atualização do Banco de Dados

## Visão Geral

Migrações do banco são gerenciadas manualmente via arquivos SQL no Supabase.

## Criar Nova Migração

```bash
# 1. Criar arquivo de migração
supabase migration new nome_da_migracao

# 2. Editar o arquivo gerado
# supabase/migration_<timestamp>_nome_da_migracao.sql

# 3. Aplicar ao banco
supabase db push
```

### Ou Manualmente

1. Criar arquivo `supabase/migration_<timestamp>_<nome>.sql`
2. Escrever o SQL
3. Aplicar via Supabase Dashboard → SQL Editor
4. Commit do arquivo

## Convencões

### Sempre Usar

```sql
-- Idempotência
CREATE TABLE IF NOT EXISTS nova_tabela (...);
CREATE POLICY IF NOT EXISTS policy_name ON ...;
CREATE INDEX IF NOT EXISTS idx_name ON ...;

-- RLS habilitado
ALTER TABLE nova_tabela ENABLE ROW LEVEL SECURITY;

-- Trigger de updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON nova_tabela
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

### Nunca Fazer

- `DROP TABLE` sem `IF EXISTS`
- `DELETE FROM` sem `WHERE` em produção
- Alterar tipos de colunas existentes sem migrar dados
- Desabilitar RLS em produção

## Testar Migração

```bash
# Verificar diff entre schema local e remoto
supabase db diff

# Verificar migrações pendentes
supabase migration list
```

## Rollback

Se uma migração causar problemas:

```sql
-- Criar arquivo de rollback
-- supabase/migration_<timestamp>_rollback_nome.sql

-- Reverter mudanças
DROP POLICY IF EXISTS policy_name ON tabela;
DROP INDEX IF EXISTS idx_name;
ALTER TABLE tabela DROP COLUMN IF EXISTS nova_coluna;
```

## Aplicar em Produção

1. Testar em ambiente de staging primeiro
2. Criar backup manual antes de aplicar
3. Aplicar durante horário de menor uso
4. Verificar que o sistema funciona após aplicação
5. Monitorar `observability_logs` por erros
