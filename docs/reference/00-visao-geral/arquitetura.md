# Arquitetura do Sistema

## Visão de Alto Nível

O KYRONIX S.E.N.O é uma aplicação SPA monolítica no frontend com backend serverless. O frontend React roda inteiramente no navegador e se comunica com Supabase diretamente (via proxy de segurança) e com endpoints API serverless para operações que requerem a service role key.

```mermaid
graph LR
    subgraph Browser["Navegador"]
        SPA[React SPA]
    end

    subgraph Edge["Edge / CDN"]
        Nginx[Nginx 1.27]
    end

    subgraph Serverless["Serverless Functions"]
        API["/api/* handlers"]
        Proxy["/api/security/supabase/*"]
    end

    subgraph Supabase["Supabase Cloud"]
        PostgREST[PostgREST API]
        Auth[Supabase Auth]
        Storage[Storage Bucket]
        DB[(PostgreSQL)]
    end

    SPA -->|1. Autenticação| Auth
    SPA -->|2. Dados via Proxy| Proxy
    SPA -->|3. Operações admin| API
    Proxy -->|anon key| PostgREST
    API -->|service role| PostgREST
    PostgREST --> DB
    Nginx --> SPA
```

## Fluxo de Autenticação

```mermaid
sequenceDiagram
    participant U as Usuário
    participant SPA as React SPA
    participant Auth as Supabase Auth
    participant DB as PostgreSQL
    participant API as API Serverless

    U->>SPA: Login (email/senha)
    SPA->>Auth: signInWithPassword()
    Auth-->>SPA: JWT + Session
    SPA->>DB: SELECT user_profiles WHERE user_email = email
    DB-->>SPA: { profile_type, status, ... }
    SPA->>SPA: AuthContext.Provider (user, profile, permissions)
    SPA->>SPA: canAccessPage(profile_type, route)
    Note over SPA: RBAC: 72 permissões<br/>6 perfis
```

## Camadas de Segurança

O sistema implementa segurança em camadas (defense in depth):

```mermaid
graph TB
    subgraph L1["Camada 1: Frontend"]
        A1[RBAC UI Filtering]
        A2[canAccessPage / hasPermission]
        A3[Hidden routes + modules]
    end

    subgraph L2["Camada 2: API"]
        B1[enforceRequestSecurity]
        B2[parseRequestSchema - Zod]
        B3[Permission checks]
    end

    subgraph L3["Camada 3: Supabase Proxy"]
        C1[Rate Limiting - 4 tiers]
        C2[IP Blocking]
        C3[Audit Event Logging]
        C4[Tenant Header Injection]
    end

    subgraph L4["Camada 4: Database"]
        D1[RLS Policies]
        D2[Profile-based access]
        D3[Permission-based access]
        D4[Tenant isolation]
    end

    L1 --> L2 --> L3 --> L4
```

## Arquitetura do Backend (Serverless)

O backend não é um servidor tradicional. Cada rota é uma função serverless independente:

```
backend/src/
├── server.js                          # Entry point: exporta resolver + Netlify bridge
├── routes/
│   ├── admin/                         # 13 rotas admin
│   │   ├── users.js                   # GET/POST/DELETE /api/admin/users
│   │   ├── users/[userId].js          # PUT/DELETE /api/admin/users/:id
│   │   ├── profiles.js                # POST /api/admin/profiles
│   │   ├── enrollments.js             # POST /api/admin/enrollments
│   │   ├── courses.js                 # GET/POST/PUT/DELETE /api/admin/courses
│   │   ├── series.js                  # GET/POST/PUT/DELETE /api/admin/series
│   │   ├── certificates.js            # GET/POST/PUT/DELETE /api/admin/certificates
│   │   ├── internship-companies.js    # GET/POST/PUT/DELETE /api/admin/internship-companies
│   │   ├── internships.js             # GET/POST/PUT/DELETE /api/admin/internships
│   │   ├── laboratories.js            # GET/POST/PUT/DELETE /api/admin/laboratories
│   │   ├── tcc-projects.js            # GET/POST/PUT/DELETE /api/admin/tcc-projects
│   │   └── system-export.js           # GET /api/admin/system-export
│   ├── attendance/lesson.js           # POST /api/attendance/lesson
│   ├── audit/events.js                # POST /api/audit/events
│   ├── chat/
│   │   ├── media-url.js               # POST /api/chat/media-url
│   │   ├── conversations/index.js     # GET/POST /api/chat/conversations
│   │   └── calls/                     # start, [callId]/end, join, recordings, signals
│   ├── guardian/                      # students, monthly-report, documents
│   ├── internships/diary.js           # GET/POST/PUT/DELETE /api/internships/diary
│   ├── laboratories/reservations.js   # GET/POST/PUT/DELETE /api/laboratories/reservations
│   ├── messages/index.js              # POST /api/messages
│   ├── notifications/                 # GET/PATCH /api/notifications
│   ├── observability/events.js        # POST /api/observability/events
│   ├── security/
│   │   ├── me/profile.js              # GET /api/security/me/profile
│   │   └── supabase/[...path].js      # ANY /api/security/supabase/*
│   └── tcc/deliveries.js             # GET/POST/PUT/DELETE /api/tcc/deliveries
├── services/
│   ├── apiRouteResolver.js            # File-based route resolution
│   ├── netlifyApiBridge.js            # Netlify Functions adapter
│   ├── supabaseProxyServer.js         # Server-side Supabase proxy
│   └── supabaseAdminServer.js         # Service role client
└── middlewares/
    ├── requestSecurity.js             # Rate limiting, IP blocking, audit
    └── requestSchemas.js              # Zod validation schemas
```

### Resolução de Rotas

O `apiRouteResolver.js` resolve rotas por sistema de arquivos:

1. Normaliza o caminho (remove `/.netlify/functions/api/` ou `/api/`)
2. Para cada segmento, procura: arquivo `.js` → diretório → `[param].js` (dinâmico) → `[...param].js` (catch-all)
3. Se nenhum arquivo no índice, busca `index.js` no diretório

### Bridge Netlify

O `netlifyApiBridge.js` adapta requisições do formato Netlify para o formato interno do handler, permitindo o mesmo código rodar em Vercel, Netlify e Docker.

## Arquitetura do Frontend

```mermaid
graph TB
    subgraph Entry["Entry Point"]
        A[index.html] --> B[main.jsx]
        B --> C[App.jsx]
    end

    subgraph Providers["Providers"]
        C --> D[QueryClientProvider - TanStack]
        C --> E[AuthProvider - Context]
        C --> F[RouterProvider - React Router]
    end

    subgraph Layout["Layout"]
        F --> G[Desktop.jsx - Shell principal]
        F --> H[MobilePage.jsx - Shell mobile]
        G --> I[Window.jsx - Janelas arrastáveis]
        G --> J[Taskbar.jsx - Barra de tarefas]
        G --> K[StartMenu.jsx - Menu inicial]
    end

    subgraph Modules["35+ Módulos"]
        I --> L[Dashboard]
        I --> M[Students]
        I --> N[Teachers]
        I --> O[...]
    end

    subgraph State["State Management"]
        D --> P[TanStack Query Cache]
        E --> Q[AuthContext useReducer]
        G --> R[desktopShellStore - Zustand]
        H --> S[mobileShellStore - Zustand]
    end
```

### Padrões de Dados

- **`createEntityApi`**: Abstração genérica para operações CRUD em entidades Supabase
- **TanStack Query**: Cache, refetch, optimistic updates para dados do servidor
- **Zustand**: Estado local da UI (janelas, foco, z-order do desktop)
- **localStorage**: Persistência de workspace (posições de ícones, etc.)

## Arquitetura do Banco de Dados

### Multi-Tenancy

```mermaid
graph LR
    JWT["JWT Claims"] --> CT["current_tenant_id()"]
    Header["x-tenant-id Header"] --> CT
    CT --> RLS["tenant_matches_current(tenant_id)"]
    RLS --> Table["Qualquer tabela com tenant_id"]
```

Todas as tabelas sensíveis possuem coluna `tenant_id`. A função `current_tenant_id()` extrai o tenant do JWT ou header. A função `tenant_matches_current()` é usada nas políticas RLS.

### Audit Trail

```mermaid
sequenceDiagram
    participant App as Aplicação
    participant Trigger as AFTER Trigger
    participant Audit as audit_logs

    App->>Tabela: INSERT/UPDATE/DELETE
    Tabela->>Trigger: Fires trigger
    Trigger->>Trigger: audit_changed_fields(old, new)
    Trigger->>Audit: INSERT com snapshot completo
    Note over Audit: entity_table, record_id,<br/>action, actor,<br/>changed_fields,<br/>previous_record, new_record
```

25+ tabelas possuem triggers de auditoria que gravam automaticamente em `audit_logs`.

## Topologia de Deploy

```mermaid
graph TB
    subgraph Docker["Docker (Auto-hospedado)"]
        D1[Node 20 Builder] --> D2[Nginx 1.27 Runner]
        D2 --> D3["Port 3000:80"]
    end

    subgraph Vercel["Vercel (Edge)"]
        V1[SPA Static] 
        V2[Serverless Functions]
    end

    subgraph Netlify["Netlify Functions"]
        N1[Static Assets]
        N2["/.netlify/functions/api/*"]
    end

    Docker --> DB[(Supabase)]
    Vercel --> DB
    N2 --> DB
```

## Convenções de Código

- **JavaScript ESM** como linguagem primária
- **`checkJs: true`** no tsconfig para type-checking sem TypeScript
- **Path aliases**: `@/` → `frontend/src/`, `@shared/` → `shared/src/`
- **ESLint 9 flat config** com plugins React, React Hooks, unused-imports
- **Tailwind CSS** com CSS variables para theming
- **Zod** para validação de schema em rotas API
- **CalVer** para versionamento (YYYY.MM.PATCH)
