# Criar Novos Testes

## Padrão para Testes de Integração

### Estrutura

```javascript
// tests/nome-modulo.integration.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { functionUnderTest } from '../../shared/src/contracts/nome.js';

describe('Nome do Módulo', () => {
  describe('functionUnderTest', () => {
    it('deve retornar X quando input é Y', () => {
      const result = functionUnderTest(input);
      assert.equal(result, expected);
    });

    it('deve lançar erro quando input é inválido', () => {
      assert.throws(() => functionUnderTest(invalidInput));
    });

    it('deve manter estrutura do contrato', () => {
      const result = functionUnderTest(sampleInput);
      assert.ok(result.hasOwnProperty('field1'));
      assert.ok(result.hasOwnProperty('field2'));
    });
  });
});
```

### Convenções

1. **Nome do arquivo**: `<modulo>.integration.test.js`
2. **Imports**: `node:test` + `node:assert/strict` (sem frameworks externos)
3. **Describe**: Nome do módulo/função
4. **It**: "deve [ação] quando [condição]"
5. **Arrange-Act-Assert**: Separar preparação, execução e verificação

## Padrão para Testes de Schema

Verificar que tabelas e funções existem:

```javascript
it('deve ter tabela xyz com colunas esperadas', () => {
  // Assumir que schema está disponível como objeto
  const table = schema.tables.find(t => t.name === 'xyz');
  assert.ok(table, 'Tabela xyz não encontrada');
  assert.ok(table.columns.includes('id'));
  assert.ok(table.columns.includes('tenant_id'));
});
```

## Padrão para Testes de RBAC

```javascript
it('deve permitir professors lerem grades', () => {
  assert.ok(hasPermission('professor', 'GRADES_READ'));
});

it('deve negar alunos de escreverem grades', () => {
  assert.ok(!hasPermission('aluno', 'GRADES_WRITE'));
});
```

## Onde Colocar

| Tipo de Teste | Local |
|---------------|-------|
| Contratos shared/ | `tests/<modulo>.integration.test.js` |
| Rotas API | `tests/api-routing.integration.test.js` |
| RBAC | `tests/access.integration.test.js` |
| Segurança | `tests/security-controls.test.js` |
| E2E | `cypress/e2e/<nome>.cy.ts` |
| Componente | `cypress/component/<Nome>.cy.tsx` |

## Checklist para Novo Teste

- [ ] Arquivo nomeado corretamente
- [ ] Usa `node:test` + `node:assert/strict`
- [ ] Testa happy path E error path
- [ ] Não depende de estado externo (usa fixtures)
- [ ] Roda individualmente: `node --test tests/novo.test.js`
- [ ] Roda com todos: `npm run test`
