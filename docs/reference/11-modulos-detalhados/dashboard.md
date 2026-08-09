# Módulo: Dashboard

## Visão Geral

Página principal exibida após login. Fornece visão geral do sistema com métricas e atalhos.

## Acesso

- **Permissão**: `DASHBOARD_VIEW`
- **Perfis**: secretario, coordenador, administrador
- **Rota**: `/dashboard` ou Desktop "Dashboard"

## Funcionalidades

### Métricas

| Métrica | Fonte RPC | Descrição |
|---------|-----------|-----------|
| Total de Alunos | `dashboard_summary()` | Alunos ativos |
| Total de Professores | `dashboard_summary()` | Professores ativos |
| Total de Turmas | `dashboard_summary()` | Turmas ativas |
| Total de Disciplinas | `dashboard_summary()` | Disciplinas ativas |

### Atalhos

- Acesso rápido a módulos frequentes
- Cards clicáveis para navegação

## Componentes

| Componente | Arquivo | Descrição |
|------------|---------|-----------|
| DashboardPage | `pages/Dashboard.jsx` | Página principal |
| MetricCard | `components/` | Card de métrica |

## Dados

```sql
-- Métricas do dashboard
SELECT * FROM dashboard_summary();
```
