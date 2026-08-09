# Testes E2E (Cypress)

## Visão Geral

5 specs Cypress 13 testando fluxos completos no browser real.

## Configuração

**Arquivo**: `cypress.config.ts`

| Config | Valor |
|--------|-------|
| Base URL | `http://localhost:5173` |
| Spec Pattern | `cypress/e2e/**/*.cy.{js,jsx,ts,tsx}` |
| Retries (run) | 1 |
| Video | false |
| Viewport | 1280x720 |

## Specs

### 1. smoke.cy.ts — Smoke Test

Testa o fluxo básico:
1. Login
2. Navegação no Desktop
3. Abertura do Start Menu
4. Verificação do diálogo de perfil
5. Logout
6. Abertura de 4 módulos core (Dashboard, Alunos, Configurações, Usuários)

### 2. admin-full.cy.ts — Admin Completo

Testa todos os 23 módulos admin:
1. Login como admin
2. Abre cada módulo do Start Menu
3. Clica no botão de ação primário ("Novo Aluno", "+ Novo Professor", etc.)
4. Valida títulos das páginas
5. Testa Settings (export, color picker)

### 3. conscious-system.cy.ts — Multi-Perfil

Testa 5 perfis de usuário:
1. Admin: login + módulos admin
2. Professor: login + módulos acadêmicos
3. Aluno: login + módulos do aluno
4. Coordenador: login + módulos de gestão
5. Secretário: login + módulos administrativos

Valida:
- Proteção do formulário de login
- Recuperação de senha
- Contratos de acesso por perfil

### 4. permissions.cy.ts — Isolamento de Permissões

Testa que permissões funcionam:
1. Login como professor
2. Verifica que módulos admin NÃO aparecem (Usuarios, Configurações, Portal Prof.)

### 5. system.cy.ts — Navegação Completa

Navega por todos os 23 módulos admin:
1. Abre cada módulo
2. Valida que o título da página corresponde ao esperado

## Rodar

```bash
# Interativo
npm run cypress:open

# Headless
npm run cypress:run

# Com perfil específico
npm run cypress:run:conscious
```

## Adicionar Novo Spec

1. Criar arquivo em `cypress/e2e/nome.cy.ts`
2. Usar credenciais de teste:
```typescript
const ADMIN = {
  email: 'admin@escola.com',
  password: 'Teste@12345'
};
```
3. Usar comandos customizados de `cypress/support/commands.ts`

## Comandos Customizados

```typescript
// Login rápido
cy.login('admin@escola.com', 'Teste@12345');

// Abrir módulo pelo Start Menu
cy.openModule('Dashboard');

// Verificar que módulo está visível
cy.isModuleVisible('Alunos');
```
