# Project WG

Sistema de gestao escolar construído como SPA em React + Vite, com autenticacao, banco e storage no Supabase.

## Documentacao

- Guia principal: [docs/README.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/README.md)
- Arquitetura: [docs/arquitetura.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/arquitetura.md)
- Setup e operacao: [docs/setup-operacao.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/setup-operacao.md)
- Banco de dados e RLS: [docs/banco-de-dados.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/banco-de-dados.md)
- Modulos e rotas: [docs/modulos.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/modulos.md)
- Fluxos: [docs/fluxo.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/fluxo.md)
- Mapa de navegacao: [docs/rota.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/rota.md)

## Resumo rapido

- Frontend: React 18, Vite 6, React Router, TanStack Query.
- UI: Tailwind CSS, Radix UI, shadcn/ui.
- Backend gerenciado: Supabase Auth, PostgreSQL com RLS e Storage.
- Deploy: Vercel ou container Docker com Nginx.
- Modelo de uso: app desktop-like com janelas, atalhos e permissao por perfil.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Estrutura principal

```text
src/
  api/           camada de acesso ao Supabase
  components/    UI comum, desktop, chat, dashboard e formularios
  lib/           auth, registry de paginas, cliente Supabase e utilitarios
  pages/         modulos de negocio
supabase/        schema, migrations e seeds SQL
docs/            documentacao funcional e tecnica
scripts/         scripts auxiliares para perfis de teste
```

## Observacoes importantes

- O frontend fala direto com o Supabase; nao existe servidor Node intermediario.
- As operacoes administrativas de usuarios agora passam por endpoints serverless em `/api/admin`, evitando expor `service_role` no bundle do frontend.
- O `schema.sql` foi ajustado para nao referenciar mais policies de `payments` sem tabela correspondente.
