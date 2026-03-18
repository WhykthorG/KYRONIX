# Project WG— Sistema de Gestão Escolar

> React 18 + Vite + Supabase · Deployável no Vercel · Migrado do Base44

---

## Índice

1. [Arquitetura](#arquitetura)
2. [Stack tecnológica](#stack)
3. [Estrutura do projeto](#estrutura)
4. [Configuração do Supabase](#supabase)
5. [Desenvolvimento local](#local)
6. [Deploy no Vercel](#vercel)
7. [Variáveis de ambiente](#env)
8. [Sistema de permissões](#permissoes)
9. [Exemplos de queries](#queries)
10. [O que mudou em relação ao Base44](#diff)

---

## Arquitetura

```
Browser (React SPA)
       │
       ├── Supabase Auth      ← login / sessão / JWT
       ├── Supabase Database  ← PostgreSQL com RLS
       └── Supabase Storage   ← upload de arquivos (anexos, fotos)
```

Não há servidor Node.js customizado. O frontend faz chamadas diretas ao
Supabase via `@supabase/supabase-js`. As políticas RLS do PostgreSQL garantem
que cada usuário acesse apenas os dados permitidos pelo seu perfil.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18, Vite 6 |
| Roteamento | React Router v6 |
| Estado server | TanStack React Query v5 |
| UI | Tailwind CSS + Radix UI + shadcn/ui |
| Auth | Supabase Auth (email/senha + Google OAuth) |
| Banco | Supabase PostgreSQL (RLS ativo) |
| Storage | Supabase Storage |
| Deploy | Vercel |

---

## Estrutura do projeto

```
├── public/
├── src/
│   ├── api/
│   │   ├── base44Client.js      ← shim de compatibilidade (aponta para supabaseApi)
│   │   └── supabaseApi.js       ← camada CRUD genérica sobre o Supabase
│   ├── components/
│   │   ├── common/              ← DataTable, PageHeader, BulkImportDialog, …
│   │   ├── dashboard/           ← StatsCard, RecentActivity, …
│   │   ├── desktop/             ← Window, Taskbar, StartMenu, DesktopIcon
│   │   ├── enrollment/          ← seções do formulário de matrícula
│   │   ├── hooks/
│   │   │   └── usePermissions.jsx
│   │   ├── teacher/             ← TeacherAnalytics, StudentPerformance, …
│   │   ├── ui/                  ← componentes shadcn/ui gerados
│   │   └── usermanagement/      ← UserRoleDialog, PermissionPanel, …
│   ├── hooks/
│   │   └── use-mobile.jsx
│   ├── lib/
│   │   ├── supabase.js          ← createClient com VITE_SUPABASE_*
│   │   ├── AuthContext.jsx      ← Provider, useAuth hook
│   │   ├── app-params.js        ← shim sem dependência do Base44
│   │   ├── query-client.js
│   │   ├── NavigationTracker.jsx
│   │   ├── PageNotFound.jsx
│   │   └── utils.js
│   ├── pages/
│   │   ├── Login.jsx            ← página de login (nova)
│   │   ├── Desktop.jsx          ← área de trabalho principal
│   │   ├── Dashboard.jsx
│   │   ├── Students.jsx
│   │   ├── Teachers.jsx
│   │   ├── Classes.jsx
│   │   ├── Subjects.jsx
│   │   ├── Grades.jsx
│   │   ├── Attendance.jsx
│   │   ├── Assignments.jsx
│   │   ├── Diary.jsx
│   │   ├── Messages.jsx
│   │   ├── LibraryPage.jsx
│   │   ├── Reports.jsx
│   │   ├── SchoolCalendar.jsx
│   │   ├── TeacherCalendar.jsx
│   │   ├── TeacherPortal.jsx
│   │   ├── StudentGoals.jsx
│   │   ├── StudentEnrollment.jsx
│   │   ├── Registration.jsx
│   │   ├── UserManagement.jsx
│   │   └── SettingsPage.jsx
│   ├── utils/
│   │   └── index.ts
│   ├── App.jsx                  ← rotas protegidas + AuthProvider
│   ├── Layout.jsx
│   ├── pages.config.js
│   ├── main.jsx
│   └── index.css
├── supabase/
│   └── schema.sql               ← DDL completo (tabelas + RLS + triggers)
├── .env.example
├── .gitignore
├── vercel.json
├── vite.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

---

## Configuração do Supabase

### 1. Criar projeto

1. Acesse [supabase.com](https://supabase.com) → **New project**
2. Escolha um nome, senha forte para o banco e a região mais próxima (ex: `sa-east-1`)
3. Aguarde o provisionamento (~2 min)

### 2. Executar o schema

1. No dashboard do projeto, vá em **SQL Editor → New query**
2. Cole o conteúdo de `supabase/schema.sql`
3. Clique em **Run** — todas as tabelas, índices, triggers e políticas RLS serão criados

### 3. Criar bucket de Storage

1. Vá em **Storage → New bucket**
2. Nome: `project-wg-files`
3. **Public bucket**: ✅ (necessário para URLs públicas de anexos)
4. Clique em **Save**

### 4. Configurar autenticação

#### Email/senha
- Já habilitado por padrão em **Authentication → Providers → Email**

#### Google OAuth (opcional)
1. Crie um projeto no [Google Cloud Console](https://console.cloud.google.com)
2. Ative a **Google+ API** e crie credenciais OAuth 2.0
3. URI de redirecionamento autorizado: `https://<seu-projeto>.supabase.co/auth/v1/callback`
4. No Supabase: **Authentication → Providers → Google** → cole Client ID e Client Secret

### 5. Criar o primeiro usuário administrador

Após o primeiro login, execute no SQL Editor:

```sql
INSERT INTO user_profiles (user_email, full_name, profile_type, status)
VALUES ('seu@email.com', 'Administrador', 'administrador', 'ativo')
ON CONFLICT (user_email) DO NOTHING;
```

### 6. Obter as credenciais

Em **Settings → API**:
- **Project URL** → `VITE_SUPABASE_URL`
- **anon public** → `VITE_SUPABASE_ANON_KEY`

---

## Desenvolvimento local

```bash
# 1. Clone o repositório
git clone <repo-url>
cd project-wg

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com seus valores do Supabase

# 4. Inicie o servidor de desenvolvimento
npm run dev
# → http://localhost:5173
```

---

## Deploy no Vercel

### Via Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Via GitHub (recomendado)

1. Faça push do projeto para um repositório GitHub
2. Acesse [vercel.com](https://vercel.com) → **New Project** → importe o repositório
3. Em **Environment Variables**, adicione:

| Nome | Valor |
|---|---|
| `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbG...` |
| `VITE_APP_NAME` | `Project WG` |
| `VITE_STORAGE_BUCKET` | `project-wg-files` |

4. Clique em **Deploy**

O `vercel.json` já configura o rewrite para SPA (`/* → /index.html`).

### Configurar domínio no Supabase

Após o deploy, adicione a URL do Vercel nos **Allowed Redirect URLs** do Supabase:
- **Authentication → URL Configuration**
- Site URL: `https://seu-projeto.vercel.app`
- Redirect URLs: `https://seu-projeto.vercel.app/**`

---

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `VITE_SUPABASE_URL` | ✅ | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Chave anônima (pública) |
| `VITE_APP_NAME` | — | Nome exibido na UI (padrão: `Project WG`) |
| `VITE_STORAGE_BUCKET` | — | Nome do bucket (padrão: `project-wg-files`) |

---

## Sistema de permissões

Os perfis são armazenados na tabela `user_profiles.profile_type`:

| Perfil | Código | Acesso |
|---|---|---|
| Administrador | `administrador` | Total |
| Coordenador | `coordenador` | Gestão pedagógica e usuários |
| Secretário | `secretario` | Alunos, pagamentos, biblioteca |
| Professor | `professor` | Notas, frequência, diário, turmas |
| Aluno | `aluno` | Próprias notas, frequência, metas |

As políticas RLS no PostgreSQL aplicam essas restrições diretamente no banco,
independente do frontend. Um aluno nunca consegue ler notas de outro aluno,
mesmo chamando a API diretamente.

O hook `usePermissions()` expõe booleanos convenientes:

```js
const {
  profileType,     // 'administrador' | 'coordenador' | ...
  isAdmin,
  isTeacher,
  isStudent,
  canViewReports,
  canManageUsers,
  canViewFinancial,
} = usePermissions();
```

---

## Exemplos de queries

### Listar alunos ativos com busca

```js
import { supabase } from '@/lib/supabase';

const { data } = await supabase
  .from('students')
  .select('*')
  .eq('enrollment_status', 'ativo')
  .ilike('full_name', `%${search}%`)
  .order('full_name');
```

### Notas de um aluno em um bimestre

```js
const { data } = await supabase
  .from('grades')
  .select(`
    *,
    subjects(name, code),
    teachers(full_name)
  `)
  .eq('student_id', studentId)
  .eq('bimester', 1)
  .eq('year', 2025);
```

### Frequência de uma turma em uma data

```js
const { data } = await supabase
  .from('attendance')
  .select('*, students(full_name, registration_number)')
  .eq('class_id', classId)
  .eq('date', '2025-03-15');
```

### Criar nota e invalidar cache

```js
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client'; // usa supabaseApi por baixo

const queryClient = useQueryClient();
const mutation = useMutation({
  mutationFn: (data) => base44.entities.Grade.create(data),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['grades'] }),
});
```

### Perfil do usuário logado

```js
const { data: profiles } = await supabase
  .from('user_profiles')
  .select('*')
  .eq('user_email', session.user.email)
  .single();
```

---

## O que mudou em relação ao Base44

| Antes (Base44) | Depois (Supabase) |
|---|---|
| `@base44/sdk` | `@supabase/supabase-js` |
| `base44.entities.X.list()` | `supabase.from('x').select('*')` (via shim) |
| `base44.auth.me()` | `supabase.auth.getUser()` |
| `base44.auth.logout()` | `supabase.auth.signOut()` |
| `base44.integrations.Core.UploadFile` | `supabase.storage.from(bucket).upload()` |
| `base44.integrations.Core.ExtractDataFromUploadedFile` | PapaParse / SheetJS (client-side) |
| `base44.appLogs.logUserInApp` | Removido (NavigationTracker simplificado) |
| Auth via redirect para Base44 | Login próprio em `/login` (email+senha ou Google) |
| Backend gerenciado pelo Base44 | PostgreSQL + RLS no Supabase |

O shim `src/api/base44Client.js` exporta o mesmo objeto `base44` que o código
original usava, fazendo com que todos os 20+ pages funcionem sem alteração de
importação. As chamadas `base44.entities.Student.list()` são mapeadas para
`supabase.from('students').select('*').order('created_at', { ascending: false })`.
