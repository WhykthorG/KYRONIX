# Manutenção: Mobile Shell

## 1. Visão Geral

Shell mobile com navegação adaptada para dispositivos móveis.

- **Perfis**: Todos autenticados
- **Rota**: `/mobile`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant U as Usuário
    participant UI as MobilePage.jsx
    participant Shell as MobileShellRoot

    U->>UI: Acessa via mobile
    UI->>Shell: Renderizar shell mobile
    Shell-->>UI: Navegação + módulos
```

## 3. Tabelas Envolvidas

Nenhuma tabela direta — usa hooks do shell.

## 4. Exemplos de Código

### Detecção de Mobile
```javascript
// frontend/src/hooks/useIsMobile.js
export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(
    window.innerWidth < breakpoint
  );
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [breakpoint]);
  return isMobile;
}
```

## 5. Interface do Usuário

### Funcionalidades
| Funcionalidade | Descrição |
|----------------|-----------|
| Bottom Navigation | Navegação inferior |
| Swipe | Navegação por gestos |
| Pull to Refresh | Atualizar dados |
| Push Notifications | Notificações (se configurado) |

## 6. Erros Comuns e Soluções

### Erro 1: Layout não adapta
- **Causa**: Viewport não detectado como mobile
- **Solução**: Verificar `useIsMobile()` hook

### Erro 2: Módulos não aparecem
- **Causa**: Filtrados por permissão
- **Solução**: Verificar `getAppsForProfile()`

### Erro 3: Notificações push não funcionam
- **Causa**: Service worker não registrado
- **Solução**: Verificar `useMobileShellNotifications.js`

### Erro 4: Orientação errada
- **Causa**: Force portrait/landscape não configurado
- **Solução**: Configurar via CSS

### Erro 5: Performance lenta
- **Causa**: Muitos módulos carregados
- **Solução**: Lazy loading (já implementado)

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Usuários mobile | Variável | 0 | 0 | observability_logs |

## 8. Checklist de Manutenção

### Mensal
- [ ] Testar em dispositivos reais
- [ ] Verificar notificações push

## 9. Runbook: Testar Mobile

**Tempo estimado**: 5 minutos

1. Abrir Chrome DevTools
2. Ativar device toolbar
3. Selecionar iPhone/Android
4. Navegar pelo shell
5. Testar abertura de módulos

## 10. Dependências

- **Depende de**: `usePermissions`, `useIsMobile`, `appManifest`

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum adicional

## 12. Backup Específico

- **N/A**

## 13. Performance e Otimização

- **Lazy loading**: Módulos carregados sob demanda
- **Skeleton**: Estados de carregamento

## 14. Testes

- **Rodar**: Testes manuais em device toolbar

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Push Notifications**: Service Worker

## 17. Comportamento Mobile

- **Otimizado para**: Smartphones e tablets

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Touch targets**: Mínimo 44px

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum
