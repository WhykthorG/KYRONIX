# Guia do Desenvolvedor

## Visão Geral

Este guia é para desenvolvedores que vão trabalhar no código-fonte do KYRONIX S.E.N.O. Cobrirá setup, convenções, fluxo de trabalho e arquitetura de código.

## Setup Local

```bash
# 1. Clonar o repositório
git clone <repo-url> TCC
cd TCC

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env.local
# Editar .env.local com credenciais do Supabase

# 4. Verificar se o Node 22 está ativo
node -v  # deve mostrar v22.x

# 5. Iniciar desenvolvimento
npm run dev
```

O frontend roda em `http://localhost:5173` com hot reload via Vite.

## Convenções de Código

### Formatação e Linting

- **ESLint 9 flat config** com plugins: React, React Hooks, unused-imports
- **Regras principais**: `unused-imports/no-unused-imports: error`, `react-hooks/rules-of-hooks: error`, `react-hooks/exhaustive-deps: warn`
- **Sem Prettier configurado** — seguir o estilo existente

### Estrutura de Arquivos

```
frontend/src/
├── main.jsx              # Bootstrap: ReactDOM.createRoot
├── App.jsx               # Providers + Router + RBAC
├── Layout.jsx            # Layout wrapper
├── pages/                # Componentes de página (1 arquivo por rota)
├── components/           # Componentes reutilizáveis
│   ├── desktop/          # Shell desktop (Window, Taskbar, StartMenu)
│   ├── mobile-shell/     # Shell mobile
│   └── ui/               # shadcn/ui components
├── lib/                  # Utilitários e configurações
│   ├── appManifest.js    # Manifesta de todos os módulos
│   ├── supabase.js       # Cliente Supabase com proxy
│   ├── AuthContext.jsx    # Context de autenticação
│   └── query-client.js   # TanStack Query client
├── hooks/                # Custom hooks React
├── services/             # Clientes de API
├── stores/               # Zustand stores
├── i18n/                 # Internacionalização
└── routes/               # Configuração de rotas
```

### Padrões de Componentes

- **Componentes de página**: `pages/ModuleName.jsx` — componente de página completa
- **Componentes de shell**: `components/desktop/Window.jsx` — gerencia janela individual
- **Custom hooks**: `hooks/useEntityName.js` — lógica extraída de componentes
- **Services**: `services/entityService.js` — operações CRUD via Supabase

### Path Aliases

```javascript
// jsconfig.json
{
  "paths": {
    "@/*": ["./frontend/src/*"],
    "@shared/*": ["./shared/src/*"]
  }
}
```

Uso: `import { someFunction } from '@/lib/utils'` ao invés de caminhos relativos.

### Contratos Compartilhados

Arquivos em `shared/src/contracts/` definem:
- **Permissões RBAC** (`access.js`): 72 constantes de permissão e matrizes por perfil
- **Validadores** (`validators.js`): Funções de validação compartilhadas
- **Contratos de domínio**: Estruturas de dados para cada entidade (auth, chat, grades, etc.)

### Adicionar um Novo Módulo Desktop

1. Criar página em `frontend/src/pages/NewModule.jsx`
2. Adicionar entrada em `frontend/src/lib/appManifest.js`
3. Adicionar rota em `frontend/src/routes/index.js`
4. Adicionar permissões em `shared/src/contracts/access.js` (se necessário)
5. Criar RLS policies no banco (se necessário)

### Adicionar uma Nova Rota API

1. Criar arquivo em `backend/src/routes/<domain>/<endpoint>.js`
2. Exportar `async function handler(req, res)`
3. Adicionar schema de validação em `requestSchemas.js` (se aplicável)
4. Aplicar `enforceRequestSecurity` no handler
5. Adicionar entrada no Netlify manifest (`infra/netlify/functions/apiRouteManifest.js`)

## Fluxo de Trabalho

### Branching

```bash
main          # Produção, sempre deployável
├── feature/  # Features novas
├── fix/      # Correções de bugs
└── docs/     # Atualizações de documentação
```

### Commits

Seguir Conventional Commits:
```
feat: adicionar módulo de certificados
fix: corrigir cálculo de média bimestral
docs: atualizar API reference de enrollments
refactor: extrair hook useAttendance
```

### Testes

```bash
# Rodar todos os testes
npm run test

# Rodar um teste específico
node --test tests/access.integration.test.js

# Rodar Cypress interativo
npm run cypress:open

# Rodar Cypress headless
npm run cypress:run
```

## Perfis de Teste

| Perfil | Email | Senha |
|--------|-------|-------|
| Admin | admin@escola.com | Teste@12345 |
| Professor | professor@escola.com | Teste@12345 |
| Aluno | aluno@escola.com | Teste@12345 |
| Coordenador | coordenador@escola.com | Teste@12345 |
| Secretário | secretario@escola.com | Teste@12345 |

Para resetar: `npm run reset:test:auth`

## Ferramentas de Desenvolvimento

- **Vite**: Dev server com HMR, API proxy customizado (`createApiDevPlugin`)
- **ESLint**: Verificação de código
- **Cypress**: Testes E2E e componentes
- **Node.js test runner**: Testes de integração
- **Supabase CLI**: Migrações e gerenciamento de banco

## Pontos de Atenção

1. **NUNCA** committar `.env.local` — ele contém chaves de serviço
2. **NUNCA** usar `SUPABASE_SERVICE_ROLE_KEY` no frontend — apenas server-side
3. **RLS deve estar habilitado** em todas as tabelas — teste com `anon` key
4. **tenant_id** deve ser consistente — queries devem filtrar por tenant
5. **Audit triggers** não devem ser desabilitados em produção
