# Manutenção: Configurações

## 1. Visão Geral

Configurações globais do sistema: dados da escola, toggles de notificação, aparência.

- **Perfis**: Secretário+ (`SETTINGS_WRITE`)
- **Rota**: `/settings`
- **Complexidade**: Baixa-Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as SettingsPage.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET app_settings
    Service->>DB: SELECT (singleton)
    DB-->>Service: Configurações
    Service-->>UI: Formulário
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `app_settings` | R/W | supabaseApi | Configurações (singleton) |

## 4. Exemplos de Código

### Singleton Pattern
```sql
-- app_settings é um singleton com id = 'system'
INSERT INTO app_settings (id) VALUES ('system') ON CONFLICT DO NOTHING;
SELECT * FROM app_settings WHERE id = 'system';
```

### Toggles de Notificação
```sql
-- 7 booleanos para controlar notificações
SELECT
  notification_enrollment,
  notification_document,
  notification_message,
  notification_access_reset,
  notification_grade,
  notification_attendance,
  notification_payment
FROM app_settings WHERE id = 'system';
```

## 5. Interface do Usuário

### Seções
| Seção | Conteúdo |
|-------|----------|
| Dados da Escola | Nome, endereço, telefone, email |
| Notificações | Toggles por tipo de evento |
| Aparência | Cor primária, idioma |
| LGPD | Informações de privacidade |

## 6. Erros Comuns e Soluções

### Erro 1: app_settings não existe
- **Solução**: `INSERT INTO app_settings (id) VALUES ('system') ON CONFLICT DO NOTHING;`

### Erro 2: Fallback para localStorage
- **Causa técnica**: Tabela inacessível
- **Solução**: Verificar RLS e conectividade

### Erro 3: Color picker não salva
- **Solução**: `UPDATE app_settings SET primary_color = '#3b82f6' WHERE id = 'system';`

### Erro 4: Toggle de notificação não funciona
- **Solução**: Verificar booleanos

### Erro 5: Idioma não muda
- **Solução**: `UPDATE app_settings SET language = 'en' WHERE id = 'system';`

### Erro 6: Exportação de configurações falha
- **Solução**: Verificar integridade dos dados

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Configurações salvas | 1 | 0 | 0 | `app_settings` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar integridade de configurações
- [ ] Revisar toggles de notificação

## 9. Runbook: Alterar Cor Primária

**Tempo estimado**: 1 minuto

1. Abrir **Configurações**
2. Ir para seção **Aparência**
3. Selecionar nova cor
4. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: Nenhuma

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum (dados institucionais)

## 12. Backup Específico

- **Tabela**: `app_settings`

## 13. Performance e Otimização

- **Cache**: TanStack Query com stale time longo

## 14. Testes

- **Rodar**: `node --test tests/settings.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM app_settings;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: UPDATE em `app_settings`
