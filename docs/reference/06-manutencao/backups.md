# Backups

## Visão Geral

O KYRONIX S.E.N.O depende do Supabase para backups automáticos do banco de dados.

## Backups do Supabase

### Free Tier

| Tipo | Frequência | Retenção | Disponível |
|------|-----------|----------|------------|
| Pontual (point-in-time) | Contínuo | 7 dias | Não (plano pago) |
| Diário | 1x/dia | 7 dias | Sim |

### Pro Tier ($25/mês)

| Tipo | Frequência | Retenção | Disponível |
|------|-----------|----------|------------|
| Pontual (point-in-time) | Contínuo | 7 dias | Sim |
| Diário | 1x/dia | 30 dias | Sim |
| Manual | Sob demanda | Até download | Sim |

## Criar Backup Manual

### Via Supabase Dashboard

1. Acessar Supabase Dashboard → Database → Backups
2. Clicar "Create a backup"
3. Adicionar nome descritivo
4. Confirmar

### Via Supabase CLI

```bash
# Exportar schema completo
supabase db dump > backup_$(date +%Y%m%d).sql

# Exportar apenas dados (sem schema)
supabase db dump --data-only > data_$(date +%Y%m%d).sql

# Exportar apenas schema (sem dados)
supabase db dump --schema-only > schema_$(date +%Y%m%d).sql
```

## Restaurar Backup

### Via Supabase Dashboard

1. Acessar Database → Backups
2. Selecionar o backup
3. Clicar "Restore to a new project" ou "Restore"

### Via Supabase CLI

```bash
# Restaurar schema completo
supabase db reset --db-url "postgres://..."

# Ou aplicar SQL manualmente
psql -h db.xxx.supabase.co -U postgres -d postgres -f backup.sql
```

## Backup de Arquivos (Storage)

O Storage do Supabase não possui backup automático. Para backups de storage:

```bash
# Usar Supabase Storage API para listar e baixar arquivos
# Implementar script de backup periódico
```

## Backup de Configurações

### Arquivos Importantes para Backup

| Arquivo | Conteúdo |
|---------|----------|
| `.env.local` | Variáveis de ambiente (manter seguro) |
| `supabase/schema.sql` | Schema completo |
| `supabase/migration_*.sql` | Migrações |
| `shared/src/contracts/access.js` | RBAC |
| `infra/` | Configurações de deploy |

### Script de Backup de Configurações

```bash
#!/bin/bash
DATE=$(date +%Y%m%d)
BACKUP_DIR="backups/config_$DATE"

mkdir -p $BACKUP_DIR
cp .env.local $BACKUP_DIR/
cp -r supabase/ $BACKUP_DIR/
cp -r shared/src/contracts/ $BACKUP_DIR/
cp -r infra/ $BACKUP_DIR/

echo "Backup de configurações salvo em $BACKUP_DIR"
```

## Verificação de Integridade

```bash
# Verificar que o schema está correto
supabase db diff

# Verificar que as migrações estão aplicadas
supabase migration list

# Verificar RLS
supabase inspect db policies
```
