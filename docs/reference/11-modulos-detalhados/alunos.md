# Módulo: Alunos

## Visão Geral

CRUD completo de alunos com busca, filtros e detalhes.

## Acesso

- **Leitura**: `STUDENTS_READ` (professor+) ou `STUDENTS_READ_SELF` (aluno)
- **Escrita**: `STUDENTS_WRITE` (secretario+)
- **Rota**: `/students`

## Funcionalidades

| Funcionalidade | Permissão | Descrição |
|----------------|-----------|-----------|
| Listar alunos | `STUDENTS_READ` | Lista com busca e filtros |
| Ver detalhes | `STUDENTS_READ` | Ficha completa do aluno |
| Criar aluno | `STUDENTS_WRITE` | Formulário de cadastro |
| Editar aluno | `STUDENTS_WRITE` | Atualizar dados |
| Foto do aluno | `STUDENTS_WRITE` | Upload de foto |
| Exportar | `STUDENTS_READ` | Exportar lista em XLSX/CSV |

## Dados do Aluno

| Campo | Tipo | Obrigatório |
|-------|------|-------------|
| full_name | TEXT | Sim |
| cpf | TEXT | Sim (único) |
| birth_date | DATE | Sim |
| gender | TEXT | Não |
| email | TEXT | Não |
| phone | TEXT | Não |
| address | JSONB | Não |
| guardian_name | TEXT | Não |
| guardian_cpf | TEXT | Não |
| course | TEXT | Sim |
| current_grade | TEXT | Sim |
| shift | TEXT | Sim |

## Número de Matrícula

Gerado automaticamente no formato `RA{YEAR}{NNNNN}`:
- `RA202600001`, `RA202600002`, etc.
- Sequência: `students_ra_seq`

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/security/supabase/rest/v1/students` | Listar (via proxy) |
| POST | `/api/admin/enrollments` | Matricular (transação atômica) |
| PUT | `/api/security/supabase/rest/v1/students?id=eq.{id}` | Atualizar |
| DELETE | `/api/security/supabase/rest/v1/students?id=eq.{id}` | Remover |
