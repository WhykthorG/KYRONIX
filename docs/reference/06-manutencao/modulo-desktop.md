# Manutenção: Desktop Shell

## 1. Visão Geral

Shell principal estilo Windows com janelas arrastáveis, barra de tarefas e menu inicial.

- **Perfis**: Todos autenticados
- **Rota**: `/` (principal)
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Desktop.jsx
    participant Store as desktopShellStore (Zustand)
    participant DB as Supabase

    UI->>Store: Carregar estado do workspace
    Store->>DB: SELECT user_workspace_state
    DB-->>Store: Estado salvo
    Store-->>UI: Layout restaurado

    UI->>Store: Abrir módulo
    Store->>Store: Adicionar janela
    Store-->>UI: Janela renderizada
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `user_workspace_state` | R/W | supabaseApi | Estado do workspace |

## 4. Exemplos de Código

### Estado do Workspace
```javascript
// frontend/src/stores/desktopShellStore.js
const useDesktopShellStore = create((set, get) => ({
  windows: [],
  openWindow: (appId) => { /* ... */ },
  closeWindow: (windowId) => { /* ... */ },
  focusWindow: (windowId) => { /* ... */ },
  // ...
}));
```

### Persistência
```javascript
// frontend/src/hooks/useWorkspacePersistence.js
const saveWorkspace = async (state) => {
  await supabase.from('user_workspace_state').upsert({
    user_id: user.id,
    workspace_state: state
  });
};
```

## 5. Interface do Usuário

### Componentes
| Componente | Descrição |
|------------|-----------|
| Desktop | Área de trabalho com ícones |
| Window | Janela arrastável/resizável |
| Taskbar | Barra de tarefas |
| StartMenu | Menu inicial |
| ContextMenu | Menu de contexto |

### Atalhos de Teclado
| Atalho | Ação |
|--------|------|
| Ctrl+K | Busca global |
| Ctrl+G | Grid de ícones |
| Ctrl+Shift+O | Overview |

## 6. Erros Comuns e Soluções

### Erro 1: Janelas não abrem
- **Causa**: Módulo não encontrado no appManifest
- **Solução**: Verificar `frontend/src/lib/appManifest.js`

### Erro 2: Permissão negada para módulo
- **Causa**: `canAccessPage()` retorna false
- **Solução**: Verificar perfil e permissão

### Erro 3: Workspace não persiste
- **Causa**: localStorage cheio ou erro de serialização
- **Solução**: `localStorage.removeItem('desktop-workspace');`

### Erro 4: Atalhos não funcionam
- **Causa**: Conflito com navegador
- **Solução**: Verificar `useDesktopShortcutsLayout.js`

### Erro 5: Start Menu não aparece
- **Causa**: Estado do menu corrompido
- **Solução**: Recarregar página

### Erro 6: Ícones com posição errada
- **Causa**: Layout salvo corrompido
- **Solução**: `DELETE FROM user_workspace_state WHERE user_id = 'xxx';`

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Janelas abertas | 1-5 | > 10 | > 20 | desktopShellStore |
| Tempo de abertura | < 200ms | > 500ms | > 1000ms | observability_logs |

## 8. Checklist de Manutenção

### Mensal
- [ ] Limpar workspaces corrompidos
- [ ] Verificar atalhos de teclado

## 9. Runbook: Resetar Desktop

**Tempo estimado**: 1 minuto

1. Abrir console do navegador
2. Executar: `localStorage.removeItem('desktop-workspace');`
3. Recarregar página

## 10. Dependências

- **Depende de**: `user_workspace_state`, `appManifest.js`, `usePermissions`

## 11. LGPD / Privacidade

- **Dados pessoais**: Estado do workspace (posições de ícones)

## 12. Backup Específico

- **Tabela**: `user_workspace_state`

## 13. Performance e Otimização

- **Cache**: Zustand (in-memory)
- **Persistência**: localStorage + Supabase

## 14. Testes

- **Rodar**: `node --test tests/desktop-shell.integration.test.js`

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Desktop**: Não aplicável
- **Mobile**: Usa MobilePage.jsx

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Atalhos**: Implementados

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum (UI state only)
