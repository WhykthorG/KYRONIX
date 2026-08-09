# Sistema de Internacionalização (i18n)

## Visão Geral

O sistema suporta 3 idiomas via i18next com detecção automática.

## Idiomas Suportados

| Código | Idioma | Status |
|--------|--------|--------|
| `pt-BR` | Português (Brasil) | Padrão |
| `en` | English | Parcial |
| `es` | Español | Parcial |

## Configuração

**Arquivo**: `frontend/src/i18n/index.js`

```javascript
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

## Estrutura de Chaves

```json
{
  "common": {
    "save": "Salvar",
    "cancel": "Cancelar",
    "delete": "Excluir",
    "edit": "Editar",
    "search": "Buscar"
  },
  "modules": {
    "students": "Alunos",
    "teachers": "Professores",
    "classes": "Turmas"
  },
  "dashboard": {
    "welcome": "Bem-vindo",
    "totalStudents": "Total de Alunos"
  }
}
```

## Uso em Componentes

```jsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('modules.students')}</h1>
      <button>{t('common.save')}</button>
    </div>
  );
}
```

## Configuração por Usuário

O idioma preferido pode ser salvo em `app_settings.language`:
```sql
UPDATE app_settings SET language = 'en' WHERE id = 'system';
```

## Detecção Automática

O i18next detecta o idioma do navegador na ordem:
1. `localStorage` (se já selecionado)
2. `navigator.language`
3. Fallback: `pt-BR`
