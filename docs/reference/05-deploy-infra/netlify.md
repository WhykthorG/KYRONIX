# Deploy com Netlify Functions

## Visão Geral

Deploy via Netlify com Functions serverless para o backend e SPA estático para o frontend.

**Arquivos**:
- `netlify.toml` — Configuração do Netlify
- `infra/netlify/functions/api.js` — Handler universal
- `infra/netlify/functions/apiRouteManifest.js` — Manifest de rotas

## Configuração (netlify.toml)

```toml
[build]
  command = "npm run build"
  publish = "frontend/dist"
  functions = "infra/netlify/functions"

[build.environment]
  NODE_VERSION = "22"

[build.processing]
  bundle = true
  bundler = "esbuild"

[build.processing.js]
  node_modules = "backend/node_modules"

[build.processing.jsx]
  include = ["backend/src/**"]

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## API Route Manifest

O `apiRouteManifest.js` mapeia 38 rotas para handlers lazy-loaded:

```javascript
const routes = {
  'admin/users': () => import('../../backend/src/routes/admin/users.js'),
  'admin/users/[userId]': () => import('../../backend/src/routes/admin/users/[userId].js'),
  'admin/profiles': () => import('../../backend/src/routes/admin/profiles.js'),
  // ... 35 rotas mais
};
```

## Deploy

### Opção 1: CLI Netlify

```bash
# Instalar Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Linkar projeto
netlify init

# Deploy de produção
netlify deploy --prod

# Deploy de preview
netlify deploy
```

### Opção 2: Git Integration

1. Conectar repositório no Netlify Dashboard
2. Configurar build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
   - **Functions directory**: `infra/netlify/functions`
3. Adicionar variáveis de ambiente

## Functions

A function `api.js` é um handler universal que:
1. Recebe a requisição do Netlify
2. Normaliza o path
3. Resolve o handler via manifest
4. Cria bridge request/response
5. Invoca o handler

## Limitações

- **Function timeout**: 10 segundos (free), 26 segundos (pro)
- **Body size**: 6 MB (free), 50 MB (pro)
- **Memory**: 1024 MB
- **Bandwidth**: 100 GB/mês (free)

## Verificação

```bash
# Verificar deploy
netlify status

# Verificar functions
netlify functions:list
```
