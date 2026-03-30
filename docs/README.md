# Documentacao do Projeto

## Visao geral

Project WG e um sistema de gestao escolar com interface web em formato de desktop, autenticacao via Supabase Auth e persistencia em PostgreSQL com Row Level Security. O sistema cobre cadastro academico, turmas, disciplinas, notas, frequencia, atividades, biblioteca, comunicados, calendario, diario de classe, metas do aluno e gestao de usuarios.

## Leitura recomendada

1. [arquitetura.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/arquitetura.md)
2. [setup-operacao.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/setup-operacao.md)
3. [banco-de-dados.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/banco-de-dados.md)
4. [modulos.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/modulos.md)
5. [fluxo.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/fluxo.md)
6. [rota.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/rota.md)

## Objetivo do sistema

- Centralizar operacoes escolares em uma unica interface.
- Diferenciar experiencia e acesso por perfil de usuario.
- Reduzir logica sensivel no frontend usando RLS no banco.
- Permitir deploy simples como SPA estatica.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite 6 |
| Navegacao | React Router v6 |
| Server state | TanStack React Query v5 |
| UI | Tailwind CSS + Radix UI + shadcn/ui |
| Banco/Auth/Storage | Supabase |
| Deploy | Vercel, Docker, Nginx |

## Estrutura resumida

```text
src/
  App.jsx                     bootstrap da app, auth, rotas protegidas
  pages/                      modulos funcionais
  components/                 UI compartilhada e componentes de dominio
  api/supabaseApi.js          CRUD generico e compatibilidade com base44
  lib/AuthContext.jsx         sessao e autenticacao
  lib/appRegistry.js          lazy loading de paginas
  lib/supabase.js             cliente do Supabase
supabase/
  schema.sql                  schema principal
  migration_*.sql             endurecimento e melhorias
docs/                         documentacao atual
scripts/                      apoio local
```

## Perfis suportados

- `administrador`
- `coordenador`
- `secretario`
- `professor`
- `aluno`

Os perfis aparecem tanto no frontend quanto nas policies do banco. O controle de acesso visual acontece principalmente em [src/App.jsx](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/src/App.jsx) e [src/pages/Desktop.jsx](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/src/pages/Desktop.jsx), enquanto o controle real de dados fica no Supabase.

## Principais capacidades

- Login por email/senha e Google OAuth.
- Area de trabalho com janelas, taskbar, atalhos e chat.
- CRUD de alunos, professores, turmas e disciplinas.
- Lancamento e consulta de notas e frequencia.
- Gestao de tarefas, entregas e tarefas de casa.
- Comunicados, calendario escolar e agenda do professor.
- Biblioteca e emprestimos.
- Metas e tarefas pessoais do aluno.
- Gestao de usuarios e redefinicao de senha.

## Estado atual relevante

- A documentacao foi atualizada para refletir o codigo atual.
- Existem pontos tecnicos relevantes, principalmente:
  - operacoes administrativas agora dependem dos handlers serverless em `/api/admin`;
  - o provisionamento do banco deve seguir a ordem descrita em `setup-operacao.md`.

Veja detalhes operacionais em [setup-operacao.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/setup-operacao.md) e [banco-de-dados.md](/C:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC-2/docs/banco-de-dados.md).
