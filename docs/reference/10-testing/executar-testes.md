# Como Rodar os Testes

## Todos os Testes

```bash
npm run test
```

Isso roda todos os 22+ testes de integração + security proxy smoke test sequencialmente.

## Testes de Integração (Node.js)

```bash
# Todos
npm run test

# Individual
node --test tests/access.integration.test.js

# Com output detalhado
node --test --test-reporter spec tests/auth.integration.test.js

# Filtrar por nome
node --test --test-name-pattern "deve validar" tests/*.test.js
```

## Testes E2E (Cypress)

```bash
# Interativo (abre browser)
npm run cypress:open

# Headless (sem browser)
npm run cypress:run

# Com perfis conscientes
npm run cypress:run:conscious

# Com URL específica
CYPRESS_BASE_URL=http://localhost:5174 npm run cypress:run

# Spec específica
npx cypress run --spec cypress/e2e/smoke.cy.ts
```

## Security Tests

```bash
# Security proxy smoke test
npm run test:security-proxy

# Security controls
node --test tests/security-controls.test.js

# Script de verificação de segurança
node scripts/security-check.mjs
```

## Scripts de Teste

```bash
# Reset de usuários de teste
npm run reset:test:auth

# Criar perfis adicionais
npm run seed:requested-profiles
```

## Pré-requisitos

1. Supabase acessível (variáveis em `.env.local`)
2. Schema do banco aplicado (`supabase db push`)
3. Usuários de teste criados (`npm run reset:test:auth`)
4. Node 22.x ativo

## CI/CD

Para integrar em pipeline:

```yaml
# Exemplo GitHub Actions
- name: Run tests
  run: |
    npm ci
    npm run test
    npm run build

- name: Run E2E tests
  run: |
    npm run cypress:run
  env:
    CYPRESS_BASE_URL: ${{ secrets.STAGING_URL }}
```
