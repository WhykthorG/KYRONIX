# Manutenção: Internacionalização (i18n)

## 1. Visão Geral

Sistema de tradução com i18next. PT-BR padrão, EN e ES parciais.

- **Perfis**: Todos
- **Rota**: Global (afeta todo o sistema)
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Componente
    participant Hook as useTranslation
    participant i18n as i18next
    participant Locale as locales/pt-BR.json

    UI->>Hook: t('chave')
    Hook->>i18n: Traduzir
    i18n->>Locale: Buscar tradução
    Locale-->>i18n: Texto traduzido
    i18n-->>Hook: Texto
    Hook-->>UI: Renderizar
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `app_settings` | R | supabaseApi | Idioma preferido |

## 4. Exemplos de Código

### Configuração i18n
```javascript
// frontend/src/i18n/index.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import BrowserLanguageDetector from 'i18next-browser-languagedetector';

import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';
import es from './locales/es.json';

i18n
  .use(BrowserLanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      'pt-BR': { translation: ptBR },
      'en': { translation: en },
      'es': { translation: es }
    },
    fallbackLng: 'pt-BR',
    interpolation: { escapeValue: false }
  });
```

### Uso em Componentes
```jsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  return <h1>{t('modules.students')}</h1>;
}
```

## 5. Interface do Usuário

### Configuração
- Detecção automática do idioma do navegador
- Seleção manual em Settings → Idioma
- Persistência em `app_settings.language`

## 6. Erros Comuns e Soluções

### Erro 1: Texto em inglês aparece
- **Causa**: Chave não encontrada no PT-BR
- **Solução**: Adicionar chave em `locales/pt-BR.json`

### Erro 2: Idioma não muda
- **Causa**: Detecção automática override
- **Solução**: `i18n.changeLanguage('en')`

### Erro 3: Interpolação errada
- **Causa**: Variável não passada
- **Solução**: `t('key', { variable: value })`

### Erro 4: Chave duplicada
- **Causa**: JSON com chaves repetidas
- **Solução**: Verificar `locales/pt-BR.json`

### Erro 5: Fallback para inglês
- **Causa**: Chave ausente
- **Solução**: Adicionar todas as chaves

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Chaves traduzidas | 100% | < 90% | < 70% | build output |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar traduções ausentes
- [ ] Atualizar chaves novas

## 9. Runbook: Adicionar Nova Tradução

**Tempo estimado**: 5 minutos

1. Adicionar chave em `frontend/src/i18n/locales/pt-BR.json`
2. Adicionar em `en.json` e `es.json`
3. Testar: `t('nova-chave')`

## 10. Dependências

- **Depende de**: i18next, react-i18next

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum

## 12. Backup Específico

- **Arquivos**: `frontend/src/i18n/locales/*.json`

## 13. Performance e Otimização

- **Bundle splitting**: Locales carregados sob demanda

## 14. Testes

- **Rodar**: Verificar visualmente cada idioma

## 15. Migração de Dados

- **N/A**

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Nenhum
