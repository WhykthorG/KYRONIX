# Variáveis de Ambiente — Referência Completa

## Visão Geral

Todas as variáveis de ambiente do KYRONIX S.E.N.O.

## Frontend (VITE_*)

Variáveis com prefixo `VITE_` são embutidas no bundle e acessíveis no browser.

| Variável | Obrigatória | Default | Descrição |
|----------|-------------|---------|-----------|
| `VITE_SUPABASE_URL` | Sim | — | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Sim | — | Anon/public key do Supabase |
| `VITE_APP_NAME` | Não | `KYRONIX S.E.N.O` | Nome exibido na aplicação |
| `VITE_STORAGE_BUCKET` | Não | `project-wg-files` | Bucket do Supabase Storage |
| `VITE_ADMIN_API_BASE_URL` | Não | `/api/admin` | Base URL da API admin |
| `VITE_TURN_URLS` | Não | — | URLs do servidor TURN para WebRTC |
| `VITE_TURN_USERNAME` | Não | — | Usuário do servidor TURN |
| `VITE_TURN_CREDENTIAL` | Não | — | Credencial do servidor TURN |
| `VITE_WEBRTC_ICE_SERVERS` | Não | — | JSON completo de ICE servers (override) |

### Exemplo .env.local

```bash
VITE_SUPABASE_URL=https://gesdwvfrudlxrgycvdxv.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_APP_NAME=EduGest
VITE_STORAGE_BUCKET=project-wg-files
VITE_TURN_URLS=turns.metered.ca:80,turns.metered.ca:443
VITE_TURN_USERNAME=xxx
VITE_TURN_CREDENTIAL=xxx
```

## Backend (Server-Side)

Variáveis sem prefixo `VITE_` estão disponíveis APENAS server-side.

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `SUPABASE_SERVICE_ROLE_KEY` | Sim | Service role key do Supabase |

> **CRÍTICO**: `SUPABASE_SERVICE_ROLE_KEY` bypassa RLS. NUNCA exponha ao frontend.

## Testes

| Variável | Descrição |
|----------|-----------|
| `TEST_USER_PASSWORD` | Senha padrão para usuários de teste |
| `REQUESTED_PROFILES_PASSWORD` | Senha para perfis do script seed |
| `CYPRESS_ADMIN_PASSWORD` | Senha do admin para Cypress |
| `CYPRESS_PROFESSOR_PASSWORD` | Senha do professor para Cypress |
| `CYPRESS_ALUNO_PASSWORD` | Senha do aluno para Cypress |
| `CYPRESS_COORDENADOR_PASSWORD` | Senha do coordenador para Cypress |
| `CYPRESS_SECRETARIO_PASSWORD` | Senha do secretário para Cypress |
| `CYPRESS_BASE_URL` | URL base para Cypress (default: http://localhost:5173) |

## Segurança

| Variável | Descrição |
|----------|-----------|
| `SECURITY_IP_HASH_SALT` | Salt para hash SHA-256 de IPs |

## Onde Configurar

| Ambiente | Local |
|----------|-------|
| Desenvolvimento local | `.env.local` (não committar) |
| Vercel | Dashboard → Settings → Environment Variables |
| Netlify | Dashboard → Site → Build & deploy → Environment |
| Docker | `docker-compose.yml` via `env_file` |
