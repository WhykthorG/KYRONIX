# Manutenção: Comunicados

## 1. Visão Geral

Sistema de comunicados institucionais multi-canal (app + email). Professores secretários e coordenadores enviam; alunos veem apenas comunicados da sua turma.

- **Perfis**: Professor/Secretário/Coordenador (`MESSAGES_WRITE`), Aluno (`MESSAGES_WRITE_OWN_CLASS`)
- **Rota**: `/messages`
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Messages.jsx
    participant Hook as useMutation
    participant Service as notificationsClient.js
    participant API as /api/messages
    participant DB as Supabase

    UI->>Hook: Criar comunicado
    Hook->>Service: POST /api/messages
    Service->>API: Request
    API->>DB: INSERT messages
    API->>DB: Dispatch MESSAGE_POSTED notification
    DB-->>API: Resultado
    API-->>Hook: { message, notificationDispatch }
    Hook-->>UI: Toast sucesso
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `messages` | R/W | API /api/messages | Comunicados |
| `classes` | R | supabaseApi | Seleção de turma |
| `students` | R | supabaseApi | Filtro por turma do aluno |
| `notifications` | W | API (dispatch) | Notificações geradas |

## 4. Exemplos de Código

### Bloqueio Silencioso do Canal Email para Alunos (NÃO DOCUMENTADO)
```javascript
// frontend/src/pages/Messages.jsx — Linha 176
const handleChannelToggle = (channel) => {
  if (isStudent && channel === 'email') {
    return; // Silenciosamente retorna sem erro
    // Aluno não pode selecionar canal email
  }
  setSelectedChannels(prev =>
    prev.includes(channel)
      ? prev.filter(c => c !== channel)
      : [...prev, channel]
  );
};
```

### Deduplicação de Mensagens (NÃO DOCUMENTADO)
```javascript
// Mensagens de broadcast, turma e direta são mescladas
const allMessages = [
  ...broadcastMessages,    // recipient_type = 'todos'
  ...classMessages,        // recipient_type = 'turma' AND class_id matches
  ...directMessages        // recipient_type = 'aluno' AND recipient_ids matches
];
// Deduplicadas por ID
const uniqueMessages = [...new Map(allMessages.map(m => [m.id, m])).values()];
```

## 5. Interface do Usuário

### Professor/Staff — Ações
| Botão | Descrição |
|-------|-----------|
| Novo Comunicado | Criar mensagem |
| Enviar | Publicar e notificar |
| Agendar | Enviar em data futura |
| Rascunho | Salvar sem enviar |

### Aluno — Ações
| Botão | Descrição |
|-------|-----------|
| Ver | Visualizar comunicado |
| Marcar como lido | Atualizar status |

### Restrições para Alunos
- **Canal email**: Bloqueado silenciosamente
- **Destinatários**: Apenas sua turma
- **Criação**: Apenas comunicados para sua turma

## 6. Erros Comuns e Soluções

### Erro 1: Aluno sem turma não recebe comunicados
- **Causa técnica**: Aluno com `current_class_id = NULL`
- **Sintoma visível**: Aluno não vê nenhum comunicado
- **Código de erro**: Query retorna vazio
- **Impacto**: Aluno isolado de comunicados
- **Solução passo-a-passo**:
  1. Verificar: `SELECT current_class_id FROM students WHERE id = 'xxx'`
  2. Se NULL, matricular em turma
  3. Verificar que comunicados da turma existem
- **SQL de diagnóstico**:
  ```sql
  SELECT full_name, current_class_id, enrollment_status
  FROM students
  WHERE current_class_id IS NULL AND enrollment_status = 'ativo';
  ```
- **Verificação no Dashboard**: Students → Filtrar sem turma
- **Prevenção**: Garantir que todo aluno tenha turma
- **Se não resolver**: Vincular aluno manualmente

### Erro 2: Email não enviado
- **Causa técnica**: Canal `email` não habilitado em `app_settings` ou dispatch falhou
- **Sintoma visível**: App mostra comunicado mas email não chega
- **Código de erro**: notification.email_status = 'falhou'
- **Impacto**: Comunicação incompleta
- **Solução passo-a-passo**:
  1. Verificar toggle: `SELECT notification_message FROM app_settings WHERE id = 'system'`
  2. Verificar status: `SELECT email_status FROM notifications WHERE event_type = 'message_posted'`
  3. Reenviar se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Notificações com email falhou
  SELECT n.recipient_email, n.email_status, n.created_at
  FROM notifications n
  WHERE n.event_type = 'message_posted'
  AND n.email_status = 'falhou'
  ORDER BY n.created_at DESC;
  ```
- **Verificação no Dashboard**: Settings → Notificações → Verificar toggle
- **Prevenção**: Habilitar email em Settings
- **Se não resolver**: Verificar configuração de email no Supabase

### Erro 3: Student sem permissão para enviar
- **Causa técnica**: Aluno tenta comunicado sem `MESSAGES_WRITE_OWN_CLASS`
- **Sintoma visível**: Erro 403
- **Código de erro**: HTTP 403
- **Impacto**: Aluno não consegue criar comunicado
- **Solução passo-a-passo**:
  1. Verificar permissão em `shared/src/contracts/access.js`
  2. Verificar perfil: `SELECT profile_type FROM user_profiles WHERE user_email = 'xxx'`
- **SQL de diagnóstico**:
  ```sql
  SELECT up.user_email, up.profile_type
  FROM user_profiles up
  WHERE up.user_email = 'xxx@escola.com';
  ```
- **Verificação no Dashboard**: User Management → Verificar perfil
- **Prevenção**: Apenas staff pode criar comunicados gerais
- **Se não resolver**: Verificar RLS policies

### Erro 4: Conteúdo vazio
- **Causa técnica**: Validação Zod rejeita conteúdo em branco
- **Sintoma visível**: Erro 400
- **Código de erro**: Zod validation
- **Impacto**: Mensagem não salva
- **Solução passo-a-passo**:
  1. Preencher `subject` (1-180 caracteres)
  2. Preencher `content` (1-12000 caracteres)
  3. Selecionar destinatários
- **SQL de diagnóstico**: N/A (validação de input)
- **Verificação no Dashboard**: N/A
- **Prevenção**: Preencher todos os campos obrigatórios
- **Se não resolver**: Verificar schema em `requestSchemas.js`

### Erro 5: Comunicado agendado não foi enviado
- **Causa técnica**: `scheduled_at` no futuro
- **Sintoma visível**: Status = `agendado`
- **Código de erro**: Lógica de agendamento
- **Impacto**: Mensagem não entregue
- **Solução passo-a-passo**:
  1. Verificar: `SELECT scheduled_at, status FROM messages WHERE id = 'xxx'`
  2. Se scheduled_at > NOW(), aguardar ou atualizar para enviar agora
- **SQL de diagnóstico**:
  ```sql
  -- Mensagens agendadas
  SELECT id, subject, scheduled_at, status
  FROM messages
  WHERE status = 'agendado'
  ORDER BY scheduled_at;
  ```
- **Verificação no Dashboard**: Messages → Filtrar por "Agendados"
- **Prevenção**: Verificar data antes de agendar
- **Se não resolver**: Atualizar status manualmente

### Erro 6: Filtro de comunicados do aluno incorreto
- **Causa técnica**: `filterMessagesForStudent` retorna dados errados
- **Sintoma visível**: Aluno vê comunicados de outras turmas
- **Código de erro**: Lógica de filtro incorreta
- **Impacto**: Privacidade comprometida
- **Solução passo-a-passo**:
  1. Verificar lógica de filtro no frontend
  2. Limpar cache: `queryClient.invalidateQueries(['messages'])`
  3. Verificar RLS
- **SQL de diagnóstico**:
  ```sql
  -- Mensagens que aluno deveria ver
  SELECT m.id, m.subject, m.class_id, m.recipient_type
  FROM messages m
  WHERE m.status = 'enviado'
  AND (m.class_id = 'turma-do-aluno' OR m.recipient_type = 'todos');
  ```
- **Verificação no Dashboard**: Messages → Filtrar por turma do aluno
- **Prevenção**: Usar RLS corretamente
- **Se não resolver**: Corrigir lógica de filtro

### Erro 7: Prioridade não refletida na UI
- **Causa técnica**: Cores de prioridade não mapeadas corretamente
- **Sintoma visível**: Todos os comunicados parecem iguais
- **Código de erro**: Mapeamento de cores
- **Impacto**: UX piora
- **Solução passo-a-passo**:
  1. Verificar mapeamento: baixa(cinza), normal(azul), alta(amarelo), urgente(vermelho)
  2. Corrigir se necessário
- **SQL de diagnóstico**: N/A (UI)
- **Verificação no Dashboard**: N/A
- **Prevenção**: Verificar CSS de cores
- **Se não resolver**: Adicionar classes CSS corretas

### Erro 8: Rascunho não pode ser editado
- **Causa técnica**: Status já é `enviado`
- **Sintoma visível**: Erro ao tentar editar
- **Código de erro**: Validação de status
- **Impacto**: Mensagem não pode ser corrigida
- **Solução passo-a-passo**:
  1. Criar novo comunicado
  2. OU usar `DELETE` e recriar
- **SQL de diagnóstico**:
  ```sql
  SELECT id, subject, status FROM messages WHERE id = 'xxx';
  ```
- **Verificação no Dashboard**: Messages → Verificar status
- **Prevenção**: Revisar antes de enviar
- **Se não resolver**: Deletar e recriar

### Erro 9: read_count não atualiza
- **Causa técnica**: Trigger de contagem não configurado ou lógica incorreta
- **Sintoma visível**: read_count sempre 0
- **Código de erro**: Trigger ausente
- **Impacto**: Remetente não sabe quem leu
- **Solução passo-a-passo**:
  1. Verificar trigger: `SELECT * FROM pg_trigger WHERE tgname = 'update_read_count'`
  2. Criar trigger se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Mensagens com read_count = 0
  SELECT id, subject, read_count, created_at
  FROM messages
  WHERE read_count = 0 AND status = 'enviado';
  ```
- **Verificação no Dashboard**: SQL Editor → Verificar triggers
- **Prevenção**: Criar trigger na tabela messages
- **Se não resolver**: Atualizar read_count manualmente

### Erro 10: Destinatários não resolvem
- **Causa técnica**: `recipient_ids` contém IDs inválidos
- **Sintoma visível**: Notificações não chegam
- **Código de erro**: Referência órfã
- **Impacto**: Comunicado não entregue
- **Solução passo-a-passo**:
  1. Verificar IDs: `SELECT unnest(recipient_ids) FROM messages WHERE id = 'xxx'`
  2. Verificar se existem em `user_profiles`
  3. Corrigir IDs inválidos
- **SQL de diagnóstico**:
  ```sql
  -- IDs inválidos em recipient_ids
  SELECT m.id, unnest(m.recipient_ids) as invalid_id
  FROM messages m
  WHERE unnest(m.recipient_ids) NOT IN (SELECT id FROM user_profiles);
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Validar IDs antes de salvar
- **Se não resolver**: Corrigir dados manualmente

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Mensagens por semana | 5-20 | > 30 | > 50 | `messages` |
| Taxa de leitura | > 70% | 50-70% | < 50% | `read_count` |
| Emails falhos | 0 | > 2 | > 5 | `notifications` |

## 8. Checklist de Manutenção

### Diária
- [ ] Verificar emails falhos em `notifications`

### Semanal
- [ ] Verificar mensagens sem leitura
- [ ] Revisar mensagens agendadas

### Mensal
- [ ] Limpar mensagens antigas (manter 1 ano)
- [ ] Auditar `recipient_ids` inválidos

## 9. Runbook: Enviar Comunicado para Turma

**Pré-requisitos**: Permissão `MESSAGES_WRITE`, turma com alunos
**Tempo estimado**: 5 minutos

1. Abrir **Comunicados**
2. Clicar em **"Novo Comunicado"**
3. Preencher **Assunto** (1-180 chars)
4. Preencher **Conteúdo** (1-12000 chars)
5. Selecionar **Destinatário**: "Turma"
6. Selecionar **Turma** específica
7. Definir **Prioridade**: Normal
8. Selecionar **Canais**: App (+ Email se necessário)
9. Clicar em **"Enviar"**
10. Verificar toast: "Comunicado enviado"

## 10. Dependências

- **Depende de**: `user_profiles`, `students`, `classes`, `app_settings`, `shared/src/contracts/messages.js`
- **Dependem deste**: `Notifications` (dispatch automático), `GuardianPortal` (comunicados visíveis)

## 11. LGPD / Privacidade

- **Dados pessoais**: Nome do remetente, conteúdo da mensagem
- **Base legal**: Comunicação institucional (obrigação escolar)
- **Retenção**: Manter por no mínimo 1 ano
- **Exclusão**: Mensagens podem ser arquivadas
- **Direitos**: Destinatário pode solicitar exclusão

## 12. Backup Específico

- **Tabela**: `messages`
- **Comando**: `pg_dump -t messages > backup_messages_$(date +%Y%m%d).sql`
- **Frequência**: Mensal

## 13. Performance e Otimização

- **Query lenta**: Listar mensagens com joins em recipient_ids
- **Índice**: `CREATE INDEX idx_messages_class_status ON messages(class_id, status);`
- **Cache**: TanStack Query com key `['messages']`
- **Paginação**: Lazy loading

## 14. Testes

- **Testes**: `tests/messages.integration.test.js`
- **Rodar**: `node --test tests/messages.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM messages WHERE created_at > '2026-01-01' INTO OUTFILE 'messages_export.csv';`
- **Importar**: `COPY messages FROM 'messages_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Email**: Supabase Edge Functions (opcional)
- **Push Notification**: Via `notifications` table

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Funcionalidade**: Leitura e envio de comunicados
- **Restrição**: Canal email pode não funcionar em mobile

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional
- **Screen reader**: Labels nos campos
- **Contraste**: Cores de prioridade verificadas

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `messages`
- **Query de auditoria**:
  ```sql
  SELECT al.action, al.actor_email, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'messages'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
