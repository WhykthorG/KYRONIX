# Manutenção: Notificações

## 1. Visão Geral

Sistema de notificações multi-canal (app + email) com 13 tipos de eventos.

- **Perfis**: Todos autenticados
- **Rota**: Global (usado por vários módulos)
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant Event as Evento (ex: matrícula)
    participant API as /api/messages
    participant Dispatch as MESSAGE_POSTED
    participant DB as notifications
    participant UI as Componente

    Event->>API: Criar evento
    API->>Dispatch: Despachar notificação
    Dispatch->>DB: INSERT notifications
    DB-->>UI: Notificação entregue
    UI-->>UI: Toast/badge
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `notifications` | R/W | API /api/notifications | Notificações |
| `app_settings` | R | supabaseApi | Toggles |

## 4. Exemplos de Código

### Tipos de Evento
```javascript
// shared/src/contracts/notifications.js
export const EVENT_TYPES = {
  ENROLLMENT_CREATED: 'enrollment_created',
  DOCUMENT_PENDING: 'document_pending',
  MESSAGE_POSTED: 'message_posted',
  ACCESS_RESET: 'access_reset',
  GRADE_PUBLISHED: 'grade_published',
  ATTENDANCE_ALERT: 'attendance_alert',
  PAYMENT_DUE: 'payment_due',
  ASSIGNMENT_PUBLISHED: 'assignment_published',
  SCHEDULE_CHANGE: 'schedule_change',
  LIBRARY_REMINDER: 'library_reminder',
  TCC_UPDATE: 'tcc_update',
  INTERNSHIP_UPDATE: 'internship_update',
  EXAM_SCHEDULED: 'exam_scheduled'
};
```

### Toggles
```sql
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

### Funcionalidades
| Funcionalidade | Descrição |
|----------------|-----------|
| Badge | Contador de não lidas |
| Toast | Notificação momentânea |
| Lista | Centro de notificações |
| Marcar lida | Atualizar status |

## 6. Erros Comuns e Soluções

### Erro 1: Notificação não chega (app)
- **Causa**: Toggle desabilitado
- **Solução**: `SELECT notification_message FROM app_settings;`

### Erro 2: Email não enviado
- **Causa**: email_status = 'falhou'
- **Solução**: Verificar configuração de email

### Erro 3: Metadata sensível exposta
- **Causa**: Redaction não funcionou
- **Solução**: Verificar sensitiveKeys

### Erro 4: Notificação duplicada
- **Causa**: Dispatch chamado duas vezes
- **Solução**: Usar idempotency keys

### Erro 5: read_at não atualiza
- **Causa**: Trigger não configurado
- **Solução**: `UPDATE notifications SET read_at = NOW() WHERE id = 'xxx';`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Notificações/dia | 10-50 | > 100 | > 200 | notifications |
| Emails falhos | 0 | > 2 | > 5 | notifications |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar emails falhos
- [ ] Revisar notificações pendentes

## 9. Runbook: Verificar Notificações

**Tempo estimado**: 2 minutos

1. Acessar SQL Editor
2. Executar:
  ```sql
  SELECT event_type, COUNT(*), app_status
  FROM notifications
  WHERE created_at > NOW() - INTERVAL '7 days'
  GROUP BY event_type, app_status;
  ```

## 10. Dependências

- **Depende de**: `app_settings`

## 11. LGPD / Privacidade

- **Dados pessoais**: Conteúdo de notificações
- **Base legal**: Comunicação institucional
- **Retenção**: Manter por 30 dias

## 12. Backup Específico

- **Tabela**: `notifications`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_notifications_recipient ON notifications(recipient_email, app_status);`

## 14. Testes

- **Rodar**: `node --test tests/notifications.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM notifications WHERE created_at > NOW() - INTERVAL '30 days';`

## 16. Integrações Externas

- **Email**: Supabase Edge Functions

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Push**: Se configurado

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT em `notifications`
