# Plano de Recuperação de Desastres

## Visão Geral

Este plano descreve como recuperar o sistema KYRONIX S.E.N.O em caso de falha grave.

## Classificação de Desastres

| Nível | Descrição | Exemplo | RTO | RPO |
|-------|-----------|---------|-----|-----|
| **Nível 1** | Falha parcial | Módulo específico inoperante | 1 hora | 0 |
| **Nível 2** | Falha de serviço | Sistema totalmente inacessível | 4 horas | 1 hora |
| **Nível 3** | Falha de dados | Perda de dados no banco | 24 horas | 24 horas |
| **Nível 4** | Falha de infraestrutura | Supabase Cloud indisponível | 48 horas | 24 horas |

**RTO** (Recovery Time Objective): Tempo máximo aceitável para restaurar o serviço.  
**RPO** (Recovery Point Objective): Máximo de dados que podem ser perdidos.

## Procedimentos por Nível

### Nível 1: Falha Parcial

1. Identificar módulo afetado
2. Verificar logs de erro (`observability_logs`)
3. Verificar se é bug de código ou dados
4. Hotfix via deploy se necessário
5. Verificar que outros módulos funcionam

### Nível 2: Falha de Serviço

1. Verificar status do Supabase (status.supabase.com)
2. Verificar status da plataforma de deploy
3. Verificar DNS e certificado SSL
4. Se Supabase OK: verificar deploy e build
5. Se deploy OK: verificar proxy e rotas

### Nível 3: Falha de Dados

1. **NÃO** tentar corrigir manualmente
2. Contatar suporte Supabase
3. Verificar ponto de restauração disponível
4. Restaurar backup via Dashboard
5. Verificar integridade dos dados após restauração
6. Verificar triggers e RLS

### Nível 4: Falha de Infraestrutura

1. Avaliar duração estimada da indisponibilidade
2. Se > 4 horas: considerar migração temporária
3. Preparar ambiente de emergência (Docker local)
4. Comunicar aos usuários sobre a indisponibilidade
5. Monitorar status até restauração

## Contatos de Emergência

| Nível | Contato | Canal |
|-------|---------|-------|
| Supabase | Suporte Supabase | Dashboard → Support |
| Deploy (Vercel) | Suporte Vercel | vercel.com/support |
| Deploy (Netlify) | Suporte Netlify | netlify.com/support |
| DNS | Provedor de DNS | Painel do provedor |

## Backups de Emergência

### Backup Automático

- Supabase: backups diários automáticos (7-30 dias de retenção)
- Git: todo código está versionado

### Backup Manual (antes de operações de risco)

```bash
# Schema
supabase db dump > backup_$(date +%Y%m%d).sql

# Configurações
tar -czf config_$(date +%Y%m%d).tar.gz .env.local supabase/ shared/src/contracts/
```

## Teste de DR

Executar trimestralmente:
1. Restaurar backup em ambiente de staging
2. Verificar que todas as funcionalidades funcionam
3. Medir tempo de restauração
4. Atualizar este plano se necessário
