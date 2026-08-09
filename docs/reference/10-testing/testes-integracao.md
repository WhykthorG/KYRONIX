# Testes de Integração

## Visão Geral

26 arquivos de teste usando Node.js test runner (`node:test`) + `node:assert/strict`.

## Lista de Testes

| Arquivo | O que Testa |
|---------|-------------|
| `auth.integration.test.js` | `completeFirstAccess`: atualização de senha, lógica de retry |
| `audit.integration.test.js` | Definições de eventos de auditoria, sanitização de metadata |
| `chat.contracts.test.js` | `buildDirectConversationId`, payloads de mensagem, schemas |
| `chat-calls.integration.test.js` | ICE server resolution, `buildRtcConfiguration`, timeout de ringing |
| `api-routing.integration.test.js` | Normalização de segmentos, resolução de handlers, bridge Netlify |
| `enterprise-data.integration.test.js` | Migrações enterprise: tenant_id, system_events, idempotency_keys |
| `observability.integration.test.js` | Definições de eventos, sanitização, restrições client/server |
| `notifications.integration.test.js` | Mapeamento de preferências, templates, normalização |
| `messages.integration.test.js` | `buildMessagePayload`, forçar turma de aluno, políticas RLS |
| `assignments.integration.test.js` | Publicação, auto-close, limites de grupo |
| `grades.integration.test.js` | Filtragem de visão do aluno, normalização de alias |
| `attendance.integration.test.js` | Construção de payload diário, cobertura de calendário |
| `attendance-contracts.test.js` | Estados de janela de aula, payload de presença |
| `pdf-reports.integration.test.js` | Layout de PDF, modelo de boletim, lista de presença |
| `enrollment.integration.test.js` | Permissões, normalização de payload, filtros pendentes |
| `access.integration.test.js` | Helpers RBAC, acesso a páginas, matriz de permissões |
| `guardian-portal.integration.test.js` | Portal do responsável, schema de migração, segurança |
| `calendar.integration.test.js` | Exportação ICS (eventos timed/all-day) |
| `settings.integration.test.js` | Normalização de settings, detecção de schema ausente |
| `system-export.integration.test.js` | Flatten de records, manifest, exportação CSV/XLSX |
| `storage.integration.test.js` | Extração de paths, normalização, diff, otimização de imagem |
| `premium-foundation.integration.test.js` | Mapa de eventos, contratos de jobs, backlog AI |
| `desktop-shell.integration.test.js` | Gerenciamento de janelas, cálculo de IDs, resize handles |
| `security-controls.test.js` | Extração de IP, hashing, taxas de política, schemas |
| `security-proxy.smoke.mjs` | Smoke tests completos do proxy Supabase |
| `paginated-list-security.test.js` | Validação de identificadores, prevenção SQL injection |

## Rodar Todos

```bash
npm run test
```

## Rodar Individual

```bash
node --test tests/access.integration.test.js
```

## Rodar com Verbose

```bash
node --test --test-reporter spec tests/auth.integration.test.js
```

## Padrões

### Estrutura de Teste

```javascript
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Feature Name', () => {
  it('deve fazer X quando Y', () => {
    // Arrange
    const input = { ... };
    
    // Act
    const result = feature(input);
    
    // Assert
    assert.equal(result.field, expected);
  });
});
```

### Testes de Contrato

Verificam que funções/shared contracts mantêm seu formato:
```javascript
it('deve ter estrutura correta de mensagem', () => {
  const payload = buildMessagePayload({...});
  assert.ok(payload.subject);
  assert.ok(payload.content);
  assert.ok(Array.isArray(payload.channels));
});
```

### Testes de Schema

Verificam que tabelas/RPCs existem:
```javascript
it('deve ter tabela chat_conversations', () => {
  // Verifica que a tabela existe no schema
  assert.ok(schema.tables.includes('chat_conversations'));
});
```
