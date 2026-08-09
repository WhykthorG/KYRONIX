# Deploy com Vercel

## Visão Geral

Deploy na Vercel com SPA static + serverless functions para o backend.

**Arquivo**: `infra/vercel.json`

## Configuração

```json
{
  "rewrites": [
    {
      "source": "/((?!api/).*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

## Deploy

### Opção 1: CLI Vercel

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy de produção
vercel --prod

# Deploy de preview
vercel
```

### Opção 2: Git Integration

1. Conectar repositório no Vercel Dashboard
2. Configurar:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `frontend/dist`
   - **Root Directory**: `.` (raiz do monorepo)
3. Adicionar variáveis de ambiente no Dashboard

### Opção 3: Vercel CLI com Config

```bash
vercel --build-env VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
       --build-env VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
```

## Variáveis de Ambiente no Vercel

Configurar no Vercel Dashboard → Settings → Environment Variables:

| Variável | Ambiente | Valor |
|----------|----------|-------|
| `VITE_SUPABASE_URL` | Production + Preview | URL do Supabase |
| `VITE_SUPABASE_ANON_KEY` | Production + Preview | Anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production + Preview | Service role (server-side only) |

## Limitações

- **Serverless timeout**: 10 segundos (free), 60 segundos (pro)
- **Body size**: 4.5 MB (free), 5 MB (pro)
- **System export** pode exceder timeout em datasets grandes

## Verificação

```bash
# Verificar deploy
vercel ls

# Verificar logs
vercel logs
```
