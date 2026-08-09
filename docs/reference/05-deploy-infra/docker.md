# Deploy com Docker + Nginx

## Visão Geral

Deploy self-hosted usando Docker multi-stage build com Nginx para servir o SPA estático.

**Arquivos**:
- `infra/Dockerfile` — Build multi-stage
- `infra/docker-compose.yml` — Composição do serviço
- `infra/nginx.conf` — Configuração do Nginx

## Dockerfile

### Estágio 1: Builder (Node 20 Alpine)

```dockerfile
FROM node:20-alpine AS builder

# Instala dependências
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/
COPY backend/package.json ./backend/
COPY shared/package.json ./shared/
RUN npm ci --frozen-lockfile

# Copia código fonte
COPY . .

# Variáveis de build (injetadas no build do Vite)
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_APP_NAME=KYRONIX S.E.N.O
ARG VITE_STORAGE_BUCKET=project-wg-files
ARG VITE_TURN_URLS
ARG VITE_TURN_USERNAME
ARG VITE_TURN_CREDENTIAL
ARG VITE_WEBRTC_ICE_SERVERS

# Build de produção
RUN npm run build
```

### Estágio 2: Runner (Nginx 1.27 Alpine)

```dockerfile
FROM nginx:1.27-alpine

# Copia configuração do Nginx
COPY infra/nginx.conf /etc/nginx/nginx.conf

# Copia build do estágio anterior
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Tamanho final**: ~25 MB

## Docker Compose

```yaml
services:
  kyronix:
    build:
      context: .
      dockerfile: infra/Dockerfile
      args:
        VITE_SUPABASE_URL: ${VITE_SUPABASE_URL}
        VITE_SUPABASE_ANON_KEY: ${VITE_SUPABASE_ANON_KEY}
    ports:
      - "3000:80"
    env_file:
      - .env.local
    restart: unless-stopped
    labels:
      - "com.kyronix.app=web"
```

## Nginx Configuration

```nginx
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Gzip
    gzip on;
    gzip_level 6;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    server {
        listen 80;
        server_name _;
        root /usr/share/nginx/html;

        # Assets estáticos (cache 1 ano)
        location /assets/ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # SPA routing
        location / {
            try_files $uri $uri/ /index.html;
            add_header Cache-Control "no-cache, no-store, must-revalidate";
        }

        # Headers de segurança
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    }
}
```

## Comandos

```bash
# Build
docker compose build

# Run
docker compose up -d

# Logs
docker compose logs -f kyronix

# Stop
docker compose down

# Rebuild after code changes
docker compose up -d --build
```

## Deploy com Variáveis

```bash
# Usando .env.local
docker compose up -d --build

# Ou passando variáveis diretamente
VITE_SUPABASE_URL=https://xxx.supabase.co \
VITE_SUPABASE_ANON_KEY=xxx \
docker compose up -d --build
```
