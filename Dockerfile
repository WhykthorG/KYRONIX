# ─────────────────────────────────────────────────────────────
# Stage 1 — build
# ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Instala dependências primeiro (camada cacheável)
COPY package.json package-lock.json* ./
RUN npm ci --frozen-lockfile

# Copia o restante do código
COPY . .

# Recebe as variáveis de ambiente em build-time via ARG
# (necessário porque o Vite embute os valores no bundle estático)
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_APP_NAME=EduGest
ARG VITE_STORAGE_BUCKET=edugest-files

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_STORAGE_BUCKET=$VITE_STORAGE_BUCKET

RUN npm run build

# ─────────────────────────────────────────────────────────────
# Stage 2 — serve (imagem final ~25 MB)
# ─────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runner

# Remove config padrão do nginx
RUN rm /etc/nginx/conf.d/default.conf

# Copia nossa config customizada (SPA routing + compressão)
COPY nginx.conf /etc/nginx/conf.d/app.conf

# Copia o build gerado pelo Vite
COPY --from=builder /app/dist /usr/share/nginx/html

# Expõe a porta 80
EXPOSE 80

# Nginx roda em foreground
CMD ["nginx", "-g", "daemon off;"]
