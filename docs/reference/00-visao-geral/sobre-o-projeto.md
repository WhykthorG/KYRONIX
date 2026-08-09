# Sobre o Projeto

KYRONIX S.E.N.O é um sistema de gestão escolar inteligente (Sistema Escolar Inteligente), construído como uma aplicação web SPA com metáfora de interface desktop (estilo Windows — janelas arrastáveis, barra de tarefas, menu inicial).

## Stack Tecnológico

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18, Vite 6, React Router v6, TanStack Query v5, Tailwind CSS 3, shadcn/ui (Radix) |
| State | Zustand 5 (desktop/mobile shell), React Context (auth) |
| Backend | Node.js serverless (file-based routing) |
| Banco de Dados | PostgreSQL via Supabase com RLS e multi-tenancy |
| Autenticação | Supabase Auth (email/password + OAuth Google) |
| Storage | Supabase Storage (bucket privado `project-wg-files`) |
| Internacionalização | i18next (PT-BR padrão, EN, ES) |
| Testes | Node.js test runner (26 testes de integração), Cypress 13 (5 specs E2E) |
| Deploy | Vercel, Docker + Nginx 1.27, Netlify Functions |
| Linguagem | JavaScript (ESM) primário; TypeScript para type-checking |
| Licença | GPLv3 |
| Node | 22.x |

## Visão Geral do Sistema

```mermaid
graph TB
    subgraph Frontend["Frontend (React SPA)"]
        A[index.html] --> B[main.jsx]
        B --> C[App.jsx]
        C --> D[AuthProvider]
        C --> E[TanStack Query]
        C --> F[Router]
        F --> G[Desktop Shell]
        G --> H[35+ Módulos]
    end

    subgraph API["API Layer (Serverless)"]
        H -->|HTTP| I["/api/*"]
        I --> J[Route Resolver]
        J --> K[Security Middleware]
        K --> L[Route Handler]
    end

    subgraph Supabase["Supabase"]
        L -->|service role| O[PostgREST]
        H -->|browser| P[Security Proxy]
        P -->|anon key| O
        O --> Q[(PostgreSQL)]
        O --> R[RLS Policies]
        O --> S[RPCs]
        O --> T[Triggers + Audit]
        O --> U[Storage]
    end
```

## Módulos Funcionais

O sistema possui 35+ módulos organizados em categorias:

### Gestão Acadêmica
- Dashboard, Alunos, Professores, Turmas, Disciplinas
- Notas, Chamada, Tarefas/Assignments, Diário de Classe
- Metas do Aluno, Ocorrências, Avaliações/Melhorias

### Calendário e Horários
- Calendário Escolar, Calendário do Professor
- Planejador de Horários (generação automática com otimização)

### Comunicação
- Comunicados, Chat Direto, Chamadas de voz/vídeo (WebRTC)
- Notificações (app + email)

### Gestão Administrativa
- Usuários, Cadastro, Configurações do Sistema
- Matrículas, Registros Acadêmicos, Relatórios

### Módulos Especializados
- Biblioteca, Laboratórios, Estágios, Empresas de Estágio
- Projetos TCC, Certificados, Cursos

### Portais
- Portal do Responsável, Portal do Professor

## Perfis de Usuário

| Perfil | Descrição | Acesso Principal |
|--------|-----------|-----------------|
| `aluno` | Estudante | Dados próprios, tarefas, notas, calendário |
| `responsavel` | Responsável | Portal do responsável, relatórios mensais |
| `professor` | Docente | Notas, chamada, tarefas, diário, chat |
| `secretario` | Secretário | Matrículas, alunos, professores, configurações |
| `coordenador` | Coordenador | + gestão de usuários, calendário global |
| `administrador` | Administrador | Total + exportação do sistema |

## Versão Atual

- **Versão**: 2026.07.1 (CalVer)
- **Data**: 2026-07-17
- **Última atualização**: Unificação dos codebases MIMO e TCC, 14 novas páginas, 72 permissões RBAC

## Recursos Técnicos

- **Multi-tenancy**: `tenant_id` em todas as tabelas sensíveis, resolvido via JWT/headers
- **RBAC**: 72 permissões granulares com 6 perfis
- **Auditoria**: Triggers em 25+ tabelas gravando `audit_logs` com snapshots before/after
- **Rate Limiting**: 4 tiers (read/write/admin/critical) no proxy de segurança
- **Storage Privado**: Bucket `project-wg-files` com validação de MIME e caminhos
- **Realtime**: Chat com WebRTC, sinalização, e sincronização de grupos acadêmicos via triggers
- **Idempotency**: Keys de idempotência para operações críticas
- **Exportação**: 46 datasets exportáveis em XLSX/CSV
