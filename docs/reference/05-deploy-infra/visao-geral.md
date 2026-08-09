# Deploy e Infraestrutura — Visão Geral

## Opções de Deploy

O KYRONIX S.E.N.O suporta 3 métodos de deploy:

```mermaid
graph LR
    A[Código Fonte] --> B{Escolher Deploy}
    B -->|Self-hosted| C[Docker + Nginx]
    B -->|Edge| D[Vercel]
    B -->|Serverless| E[Netlify Functions]
    C --> F[(Supabase)]
    D --> F
    E --> F
```

| Método | Ideal Para | Complexidade | Custo |
|--------|-----------|--------------|-------|
| Docker + Nginx | Self-hosted, on-premise | Média | Infraestrutura própria |
| Vercel | Deploy rápido, edge | Baixa | Free tier disponível |
| Netlify Functions | Serverless completo | Média | Free tier disponível |

## Pré-requisitos Comuns

| Item | Versão | Obrigatório |
|------|--------|-------------|
| Node.js | 22.x | Sim |
| npm | >=10 <11 | Sim |
| Supabase | Cloud ou self-hosted | Sim |
| .env.local | Configurado | Sim |

## Fluxo de Deploy

```mermaid
sequenceDiagram
    participant Dev as Desenvolvedor
    participant Git as GitHub
    participant CI as CI/CD
    participant Deploy as Plataforma
    participant Supabase as Supabase

    Dev->>Git: git push
    Git->>CI: Trigger build
    CI->>CI: npm ci + npm run build
    CI->>Deploy: Deploy artifacts
    Deploy->>Supabase: Verifica schema/migrações
    Deploy-->>Dev: Deploy concluído
```

## Variáveis de Ambiente

Todas as variáveis estão documentadas em [variaveis-ambiente.md](variaveis-ambiente.md).

**Regra crítica**: `SUPABASE_SERVICE_ROLE_KEY` NUNCA deve estar exposta ao frontend.
