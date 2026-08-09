# Estratégia de Testes

## Visão Geral

O KYRONIX S.E.N.O usa uma estratégia de testes em 3 camadas:

```mermaid
graph TB
    subgraph L1["Camada 1: Unitários / Contratos"]
        A[Testes de contratos shared/]
        B[Testes de utilitários]
    end

    subgraph L2["Camada 2: Integração"]
        C[26 testes Node.js test runner]
        D[Testes de rotas API]
        E[Testes de segurança]
    end

    subgraph L3["Camada 3: E2E"]
        F[Cypress 13 - 5 specs]
        G[Testes de perfil por usuário]
    end

    L1 --> L2 --> L3
```

## Cobertura

| Tipo | Quantidade | Ferramenta | Comando |
|------|-----------|------------|---------|
| Integração | 26 arquivos | Node.js test runner | `npm run test` |
| E2E | 5 specs | Cypress 13 | `npm run cypress:run` |
| Componente | 2 specs | Cypress | via cypress:open |
| Security | 3 arquivos | Node.js test runner | `npm run test` |

## O que Testar Antes de Deploy

```bash
# 1. Lint
npm run lint

# 2. Testes de integração
npm run test

# 3. Build
npm run build

# 4. E2E (opcional mas recomendado)
npm run cypress:run
```

## Convenções

### Testes de Integração

- Localizados em `tests/`
- Nome: `<modulo>.integration.test.js`
- Usam `node:test` + `node:assert/strict`
- Testam contratos e lógica, não UI
- Podem ser rodados individualmente

### Testes E2E

- Localizados em `cypress/e2e/`
- Nome: `<nome>.cy.ts`
- Testam fluxos completos no browser
- Usam credenciais de teste reais

### Perfis de Teste

| Perfil | Email | Senha |
|--------|-------|-------|
| Admin | admin@escola.com | Teste@12345 |
| Professor | professor@escola.com | Teste@12345 |
| Aluno | aluno@escola.com | Teste@12345 |
| Coordenador | coordenador@escola.com | Teste@12345 |
| Secretário | secretario@escola.com | Teste@12345 |
