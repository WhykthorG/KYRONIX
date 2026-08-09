# Auditoria de Dependências

## Comando Principal

```bash
npm audit
```

## Entendendo a Saída

```
# npm audit output
found 0 vulnerabilities

# Ou
found 3 vulnerabilities (1 moderate, 2 high)
  moderate: lodash < 4.17.21 (Prototype Pollution)
  high: axios < 0.21.1 (SSRF)
```

## Severidade

| Severidade | Ação | Prazo |
|------------|------|-------|
| Critical | Corrigir imediatamente | 24 horas |
| High | Corrigir em até 1 semana | 1 semana |
| Moderate | Corrigir no próximo sprint | 1 mês |
| Low | Avaliar risco | Conforme planejamento |

## Correções

### Automática (patches)

```bash
# Corrigir patches automaticamente
npm audit fix

# Corrigir incluindo breaking changes
npm audit fix --force
```

### Manual (maiorias)

```bash
# Verificar vulnerabilidade específica
npm audit --json | grep "lodash"

# Atualizar manualmente
npm install lodash@latest

# Verificar se resolveu
npm audit
```

## Script de Auditoria do Projeto

```bash
node scripts/security-check.mjs
```

Este script verifica:
- `xlsx` não está instalado (removido por vulnerabilidade)
- `@anthropic-ai/sdk` não está no frontend
- `.env.local` está em `.gitignore`
- Credenciais TURN não hardcoded
- Endpoints obrigatórios existem
- Nginx headers configurados
- Cypress env vars configuradas

## Dependências Criticas

| Dependência | Risco | Ação |
|-------------|-------|------|
| `@supabase/supabase-js` | Alto | Manter atualizado |
| `react` / `react-dom` | Alto | Atualizar com cautela |
| `vite` | Alto | Atualizar com cautela |
| `zod` | Médio | Atualizar regularmente |
| `exceljs` | Médio | Verificar vulnerabilidades |

## Integração CI/CD

```yaml
# GitHub Actions
- name: Security audit
  run: npm audit --audit-level=high
  continue-on-error: false
```

## Relatório

Gerar relatório periódico:

```bash
# Salvar output
npm audit > audit-report-$(date +%Y%m%d).txt

# Ou em JSON
npm audit --json > audit-report-$(date +%Y%m%d).json
```
