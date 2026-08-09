# Primeiros Passos — Tutorial para Novo Desenvolvedor

Este tutorial guia um novo desenvolvedor desde a clonagem do repositório até rodar o sistema completo com testes.

## Passo 1: Preparar o Ambiente

```bash
# Verificar Node.js
node -v   # Deve ser v22.x

# Se não for v22, instalar via nvm:
nvm install 22
nvm use 22

# Verificar npm
npm -v    # Deve ser >=10
```

## Passo 2: Clonar e Instalar

```bash
git clone <repo-url> TCC
cd TCC
npm install
```

Isso instala dependências dos 3 workspaces (frontend, backend, shared) em uma única `node_modules/` na raiz.

## Passo 3: Configurar Variáveis de Ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` com suas credenciais do Supabase:

```bash
VITE_SUPABASE_URL=https://<seu-projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<sua-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<sua-service-role-key>
```

> As credenciais estão no Supabase Dashboard → Settings → API.

## Passo 4: Criar Tabelas no Banco

Se o banco Supabase estiver vazio:

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login

# Linkar ao projeto
supabase link --project-ref <project-id>

# Aplicar schema completo
supabase db push

# Ou aplicar apenas o schema.sql
# Copiar o conteúdo de supabase/schema.sql e executar no Supabase SQL Editor
```

## Passo 5: Resetar Usuários de Teste

```bash
npm run reset:test:auth
```

Isso cria 5 usuários no Supabase Auth com os perfis corretos (admin, professor, aluno, coordenador, secretário).

## Passo 6: Iniciar o Desenvolvimento

```bash
npm run dev
```

O Vite inicia em `http://localhost:5173`. O dev server inclui um proxy customizado que roteia `/api/*` para os handlers do backend.

## Passo 7: Testar o Login

1. Acesse `http://localhost:5173`
2. Faça login com `admin@escola.com` / `Teste@12345`
3. Você verá o Desktop Shell com ícones dos módulos
4. Clique em "Dashboard" para abrir a janela

## Passo 8: Explorar o Código

### Estrutura de um Módulo

Cada módulo desktop segue este padrão:

```
1. Manifest (appManifest.js) → define ícone, cor, permissão, lazy import
2. Página (pages/ModuleName.jsx) → componente principal
3. Serviço (services/) → operações CRUD via Supabase
4. Contrato (shared/contracts/) → tipos e validadores
5. Rota (routes/index.js) → mapeamento de URL
```

### Arquivo-Chave: appManifest.js

```javascript
// frontend/src/lib/appManifest.js
{
  id: 'students',
  label: 'Alunos',
  icon: 'GraduationCap',
  color: '#...',
  permission: 'STUDENTS_READ',
  component: lazy(() => import('@/pages/Students')),
  windowConfig: { width: 900, height: 600 }
}
```

### Fluxo de Dados

```
Componente → useQuery/useMutation → TanStack Query → Supabase (via proxy) → PostgreSQL (RLS)
```

## Passo 9: Rodar os Testes

```bash
# Testes de integração (26 arquivos)
npm run test

# Cypress E2E (5 specs)
npm run cypress:run

# Cypress interativo
npm run cypress:open
```

## Passo 10: Build de Produção

```bash
npm run build
npm run preview
```

O build gera `frontend/dist/` com arquivos estáticos otimizados.

## Próximos Passos

- Ler a [Arquitetura](../00-visao-geral/arquitetura.md) para entender o sistema completo
- Consultar a [API Reference](../02-api-reference/visao-geral-api.md) para endpoints
- Ver o [Schema do Banco](../03-banco-de-dados/schema-completo.md) para tabelas
- Revisar a [Segurança](../04-seguranca/visao-geral.md) para padrões de segurança

## Comandos Úteis

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Dev server com hot reload |
| `npm run build` | Build de produção |
| `npm run lint` | Verifica código com ESLint |
| `npm run test` | Todos os testes |
| `npm run reset:test:auth` | Reset de usuários de teste |
| `npm run seed:requested-profiles` | Cria perfis de teste adicionais |
| `npm run cypress:open` | Cypress interativo |
| `supabase migration new <name>` | Criar nova migração |
| `supabase db push` | Aplicar migrações |

## Solução de Problemas Comuns

### "Module not found" ao importar `@/...`
Verificar se `jsconfig.json` está configurado corretamente e se o Vite está rodando.

### Erro de autenticação no Supabase
Verificar se `.env.local` está preenchido e se os usuários de teste existem (execute `npm run reset:test:auth`).

### Build falha
Executar `npm run lint` para identificar erros de código antes do build.

### Testes de integração falham
Os testes dependem de um Supabase funcional com schema aplicado. Verificar conexão e schema.
