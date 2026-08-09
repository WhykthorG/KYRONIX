# Restauração de Backup

## Via Supabase Dashboard

### Restaurar Backup Automático

1. Acessar Supabase Dashboard → Database → Backups
2. Selecionar o backup desejado
3. Clicar em "Restore"
4. Confirmar a restauração
5. Aguardar conclusão (pode levar alguns minutos)

### Criar Novo Projeto a partir de Backup

1. Acessar Dashboard → New Project
2. Na etapa de restore, selecionar backup existente
3. Configurar nova região se necessário

## Via Supabase CLI

### Exportar

```bash
# Schema completo
supabase db dump > backup_$(date +%Y%m%d_%H%M%S).sql

# Apenas dados
supabase db dump --data-only > data_$(date +%Y%m%d_%H%M%S).sql

# Apenas schema
supabase db dump --schema-only > schema_$(date +%Y%m%d_%H%M%S).sql
```

### Importar

```bash
# Conectar ao banco
psql "postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres" < backup.sql

# Ou via Supabase SQL Editor
# Copiar conteúdo do .sql e colar no Dashboard → SQL Editor
```

## Verificação Pós-Restauração

```sql
-- Verificar que todas as tabelas existem
SELECT tablename FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Verificar que RLS está habilitado
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = false;

-- Verificar triggers
SELECT triggername FROM pg_trigger
WHERE tgisinternal = false;

-- Verificar RPCs
SELECT proname FROM pg_proc
WHERE pronamespace = 'public'::regnamespace;
```

## Restaurar Apenas uma Tabela

```bash
# Exportar tabela específica
pg_dump -t students "postgresql://..." > students_only.sql

# Importar
psql "postgresql://..." < students_only.sql
```
