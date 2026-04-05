# EduGest

Sistema de gestao escolar construido como SPA em React + Vite, com autenticacao, banco de dados e storage no Supabase.

## Documentacao principal

- [docs/DOCUMENTACAO_COMPLETA_DO_SISTEMA.md](docs/DOCUMENTACAO_COMPLETA_DO_SISTEMA.md)
- [docs/README.md](docs/README.md)

## Resumo rapido

- Frontend em React 18 + Vite 6.
- Autenticacao, Postgres com RLS e Storage no Supabase.
- API administrativa serverless em `api/admin/*`.
- Deploy suportado em Vercel e Docker + Nginx.
- Interface principal em formato desktop-like com controle por perfil.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
npm test
```

## Estrutura principal

```text
src/            frontend, paginas, componentes e utilitarios
api/admin/      endpoints serverless administrativos
server/         helpers server-side
supabase/       schema, migrations e seeds SQL
tests/          testes de integracao
docs/           documentacao funcional, tecnica e academica
```
