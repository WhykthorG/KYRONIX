# Ambiente de Desenvolvimento

## Pré-requisitos

| Ferramenta | Versão | Propósito |
|------------|--------|-----------|
| Node.js | 22.x | Runtime JavaScript |
| npm | >=10 <11 | Gerenciador de pacotes |
| Git | 2.x | Controle de versão |
| Supabase CLI | Última | Gerenciamento de banco e migrações |

> O arquivo `.nvmrc` na raiz do projeto define a versão do Node. Use `nvm use` para ativar.

## Estrutura do Monorepo

O projeto usa **npm workspaces** com 3 pacotes:

```
TCC/
├── frontend/          # React SPA (frontend workspace)
├── backend/           # Serverless handlers (backend workspace)
├── shared/            # Contratos e validadores compartilhados
├── package.json       # Root: workspaces, scripts, dependências
├── supabase/          # Schema, migrações, seeds SQL
├── infra/             # Docker, Nginx, Vercel, Netlify
├── tests/             # Testes de integração (Node.js test runner)
├── cypress/           # Testes E2E (Cypress 13)
├── scripts/           # Scripts utilitários
└── docs/              # Documentação existente + reference/
```

## Configuração do Supabase CLI

```bash
# Login (primeira vez)
supabase login

# Linkar ao projeto
supabase link --project-ref <project-id>

# Criar migração
supabase migration new <nome-da-migracao>

# Aplicar migrações
supabase db push

# Gerar tipos TypeScript (opcional)
supabase gen types typescript --local > frontend/src/types/supabase.ts
```

## Configuração do Supabase

O projeto usa Supabase Cloud (não self-hosted). Credenciais em `.env.local`:

```bash
# Criar o arquivo .env.local a partir do exemplo
cp .env.example .env.local

# Preencher com credenciais do Supabase Dashboard:
# Settings > API > URL e anon/public key
# Settings > API > service_role key (NUNCA no frontend!)
```

## Dependências Principais

### Frontend (`frontend/package.json`)

| Categoria | Pacotes Principais |
|-----------|-------------------|
| UI | React 18, shadcn/ui (24 Radix packages), Framer Motion, Lucide icons |
| State | Zustand 5, TanStack Query 5, React Hook Form + Zod |
| Backend | @supabase/supabase-js 2 |
| i18n | i18next, react-i18next |
| Dados | Recharts (gráficos), ExcelJS (exportação), jsPDF, PapaParse |
| Desktop | react-rnd, react-resizable-panels |
| Utils | date-fns, lodash, DOMPurify, canvas-confetti |

### Backend (`backend/package.json`)

Apenas `exceljs` como dependência (operações de exportação).

### Shared (`shared/package.json`)

Zero dependências externas — apenas código JavaScript puro.

## Scripts NPM

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia frontend + backend (Vite dev server com proxy) |
| `npm run dev:frontend` | Apenas frontend |
| `npm run build` | Build de produção (Vite) |
| `npm run preview` | Preview do build de produção |
| `npm run lint` | ESLint no frontend |
| `npm run test` | Todos os testes de integração + security proxy |
| `npm run cypress:open` | Cypress interativo |
| `npm run cypress:run` | Cypress headless |
| `npm run reset:test:auth` | Reset de usuários de teste no Supabase Auth |
| `npm run seed:requested-profiles` | Criar perfis de teste adicionais |
