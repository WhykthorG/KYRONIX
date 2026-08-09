# Script: security-check

## Propósito

Executa 12 verificações de segurança no projeto.

## Comando

```bash
node scripts/security-check.mjs
```

## Verificações

| # | Verificação | Esperado |
|---|-------------|----------|
| 1 | `xlsx` não instalado | Removido por vulnerabilidade |
| 2 | `exceljs` instalado | Substituto seguro |
| 3 | `@anthropic-ai/sdk` não no frontend | Não deve estar em frontend/ |
| 4 | `.env.local` em `.gitignore` | Protegido de commits |
| 5 | Credenciais TURN não hardcoded | Usar variáveis de ambiente |
| 6 | Endpoint `/api/admin/users` existe | Funcionalidade admin |
| 7 | Endpoint `/api/security/me/profile` existe | Perfil do usuário |
| 8 | Nginx security headers configurados | X-Frame-Options, etc. |
| 9 | Cypress env vars configuradas | 5 perfis de teste |
| 10 | Scripts usam variáveis de ambiente | Sem hardcoded secrets |
| 11 | MIME validation funcional | Upload seguro |
| 12 | `npm audit` sem vulnerabilidades críticas | Dependências seguras |

## Saída

```
[SECURITY CHECK] Iniciando verificações...

[1/12] xlsx removido... ✅ PASS
[2/12] exceljs instalado... ✅ PASS
[3/12] @anthropic-ai/sdk ausente no frontend... ✅ PASS
[4/12] .env.local em .gitignore... ✅ PASS
[5/12] TURN credentials não hardcoded... ✅ PASS
...
[RESULTADO] 12/12 verificações passaram ✅
```

## Quando Usar

- Antes de cada deploy
- Após mudanças de dependências
- Em pipelines de CI/CD
- Auditorias periódicas (trimestral)
