# Erros do Supabase/PostgreSQL

## Erros Comuns

### relation "table_name" does not exist

**Causa**: Tabela não foi criada ou schema não foi aplicado

**Solução**:
```bash
# Aplicar schema
supabase db push

# Ou executar schema.sql manualmente no Dashboard
```

---

### new row violates row-level security policy

**Causa**: RLS policy bloqueando INSERT/UPDATE

**Causas comuns**:
- Usuário não tem o perfil correto
- tenant_id não está sendo injetado
- Política muito restritiva

**Solução**:
```sql
-- Verificar políticas da tabela
SELECT * FROM pg_policies WHERE tablename = 'target_table';

-- Verificar perfil do usuário
SELECT auth_profile_type();

-- Verificar tenant
SELECT current_tenant_id();
```

---

### permission denied for table table_name

**Causa**: Usuário não tem permissão de acesso à tabela

**Solução**:
```sql
-- Verificar permissões
SELECT has_table_privilege('authenticated', 'students', 'SELECT');

-- Conceder permissão (apenas admin)
GRANT SELECT ON students TO authenticated;
```

---

### duplicate key value violates unique constraint

**Causa**: Tentativa de inserir registro com valor duplicado em coluna UNIQUE

**Exemplos comuns**:
- CPF já cadastrado (`students.cpf`)
- Email já em uso (`user_profiles.user_email`)
- Matrícula duplicada (`students.registration_number`)

**Solução**: Verificar dados antes de inserir ou usar UPSERT.

---

### insert or update on table violates foreign key constraint

**Causa**: Referência a registro inexistente em tabela pai

**Solução**: Verificar que o registro referenciado existe.

---

### current transaction is aborted

**Causa**: Erro anterior na transação não foi tratado

**Solução**: Rollback da transação e retry.

---

### too many connections

**Causa**: Limite de conexões do Supabase excedido

**Solução**:
```sql
-- Verificar conexões ativas
SELECT count(*) FROM pg_stat_activity;

-- Matar conexões idle
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'idle'
AND query_start < NOW() - INTERVAL '10 minutes';
```

---

### SSL connection must be made

**Causa**: Conexão requer SSL

**Solução**: Adicionar `?sslmode=require` na connection string.

---

## Debugging

### Habilitar Log de Queries

```sql
-- No Supabase Dashboard → SQL Editor
SET log_statement = 'all';
SET client_min_messages = 'debug';
```

### Verificar Query Performance

```sql
-- Queries mais lentas
SELECT query, calls, mean_time, total_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Verificar Índices

```sql
-- Índices não utilizados
SELECT indexrelname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC;
```
