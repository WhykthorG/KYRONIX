# Manutenção: Reset de Senha

## 1. Visão Geral

Fluxo de redefinição de senha via link enviado por email.

- **Perfis**: Qualquer usuário
- **Rota**: `/reset-password`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant U as Usuário
    participant UI as ResetPassword.jsx
    participant Auth as Supabase Auth

    U->>UI: Clica "Esqueci senha"
    UI->>Auth: resetPasswordForEmail()
    Auth-->>U: Email enviado
    U->>UI: Clica link no email
    UI->>Auth: updateUser({ password })
    Auth-->>UI: Senha atualizada
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| Supabase Auth | W | Auth API | Atualização de senha |

## 4. Exemplos de Código

### Reset Flow
```javascript
// Solicitar reset
const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/reset-password`
});

// Atualizar senha (após click no link)
const { error } = await supabase.auth.updateUser({
  password: newPassword
});
```

### Validação de Senha
```javascript
// Requisitos: mínimo 8 caracteres
if (password.length < 8) {
  throw new Error('Senha deve ter pelo menos 8 caracteres');
}
```

## 5. Interface do Usuário

### Funcionalidades
| Funcionalidade | Descrição |
|----------------|-----------|
| Formulário | Email para reset |
| Novo password | Campo de nova senha |
| Confirmação | Confirmar nova senha |

## 6. Erros Comuns e Soluções

### Erro 1: Link expirado
- **Causa**: Link com TTL (1 hora)
- **Solução**: Solicitar novo link

### Erro 2: Senha não atende requisitos
- **Causa**: < 8 caracteres
- **Solução**: Usar 8+ caracteres

### Erro 3: Token inválido
- **Causa**: Link corrompido ou já usado
- **Solução**: Solicitar novo link

### Erro 4: Email não chega
- **Causa**: Email do Supabase bloqueado
- **Solução**: Verificar Supabase Auth → Email Templates

### Erro 5: Erro de rede
- **Causa**: Conexão perdida
- **Solução**: Tentar novamente

### Erro 6: Senha reutilizada
- **Causa**: Nova senha igual à anterior
- **Solução**: Usar senha diferente

### Erro 7: Account não existe
- **Causa**: Email não registrado
- **Solução**: Criar conta primeiro

### Erro 8: Session não persiste após reset
- **Causa**: Supabase client não configurado
- **Solução**: Verificar persistSession: true

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Resets/dia | 0-5 | > 10 | > 20 | auth logs |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar emails de reset não bloqueados

## 9. Runbook: Resetar Senha Manualmente

**Tempo estimado**: 2 minutos

1. Acessar Supabase Dashboard → Auth → Users
2. Buscar usuário
3. Clicar em "Reset Password"
4. Enviar link

## 10. Dependências

- **Depende de**: Supabase Auth

## 11. LGPD / Privacidade

- **Dados pessoais**: Email
- **Base legal**: Segurança da conta

## 12. Backup Específico

- **N/A**: Supabase Auth gerencia

## 13. Performance e Otimização

- **N/A**: Operação pontual

## 14. Testes

- **Rodar**: `node --test tests/auth.integration.test.js`

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Supabase Auth**: Envio de email

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Reset requests em `audit_logs`
