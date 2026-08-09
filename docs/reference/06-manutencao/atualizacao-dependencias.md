# Atualização de Dependências

## Visão Geral

Guia para atualizar dependências com segurança, minimizando risco de quebras.

## Procedimento

### 1. Auditar Vulnerabilidades

```bash
# Verificar vulnerabilidades conhecidas
npm audit

# Verificar apenas vulnerabilidades críticas
npm audit --audit-level=critical
```

### 2. Atualizar Dependências Menores (Patch)

Atualizações de patch (ex: 18.2.0 → 18.2.1) são geralmente seguras:

```bash
# Atualizar todas as dependências menores
npm update

# Rodar testes
npm run test
npm run cypress:run

# Build de produção
npm run build
```

### 3. Atualizar Dependências Maiores (Minor/Major)

Atualizações maiores (ex: 18.2.0 → 19.0.0) precisam de mais cautela:

```bash
# Atualizar UMA dependência por vez
npm install react@19 react-dom@19

# Rodar testes imediatamente
npm run test
npm run cypress:run

# Verificar se o build funciona
npm run build

# Se tudo OK, commit
git add -A
git commit -m "deps: atualizar react para v19"

# Se quebrar, reverter
git checkout -- package.json package-lock.json
npm install
```

### 4. Dependências Críticas

Estas dependências requerem atenção especial:

| Dependência | Risco | Procedimento |
|-------------|-------|--------------|
| `@supabase/supabase-js` | Alto | Testar todas as queries RLS |
| `react` / `react-dom` | Alto | Testar rendering de todas as páginas |
| `vite` | Alto | Verificar build e dev server |
| `tailwindcss` | Médio | Verificar estilos visuais |
| `zod` | Médio | Verificar validação de schemas |
| `@tanstack/react-query` | Médio | Testar cache e refetch |
| `cypress` | Baixo | Rodar todos os specs E2E |

### 5. Dependências do Backend

O backend tem apenas `exceljs` como dependência:

```bash
cd backend
npm update
npm run test  # Rodar testes de integração
```

### 6. Dependências de Desenvolvimento

DevDependencies são mais seguras para atualizar (não afetam produção):

```bash
# ESLint, TypeScript, etc. podem ser atualizados mais livremente
npm install --save-dev eslint@latest
```

##after Atualização

Sempre após atualização significativa:
1. Rodar `npm run lint`
2. Rodar `npm run test`
3. Rodar `npm run cypress:run`
4. Rodar `npm run build`
5. Testar manualmente os módulos principais
