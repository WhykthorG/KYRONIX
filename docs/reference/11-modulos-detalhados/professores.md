# Módulo: Professores

## Visão Geral

CRUD de professores com dados profissionais, qualificações e disciplinas.

## Acesso

- **Leitura**: `TEACHERS_READ` (professor+)
- **Escrita**: `TEACHERS_WRITE` (coordenador+)
- **Rota**: `/teachers`

## Funcionalidades

| Funcionalidade | Permissão | Descrição |
|----------------|-----------|-----------|
| Listar professores | `TEACHERS_READ` | Lista com busca |
| Ver detalhes | `TEACHERS_READ` | Ficha completa |
| Criar professor | `TEACHERS_WRITE` | Cadastro com auth user |
| Editar professor | `TEACHERS_WRITE` | Atualizar dados |
| Disciplinas | `TEACHERS_WRITE` | Vincular disciplinas |

## Dados do Professor

| Campo | Tipo | Descrição |
|-------|------|-----------|
| employee_id | TEXT | Matrícula funcional (única) |
| full_name | TEXT | Nome completo |
| cpf | TEXT | CPF (único) |
| subject_ids | UUID[] | Disciplinas que leciona |
| certifications | JSONB | Certificações |
| specializations | JSONB | Especializações |
| contract_type | TEXT | Tipo de contrato |
| workload_hours | NUMERIC | Carga horária |
| salary | NUMERIC | Salário |
| status | TEXT | ativo/inativo/licenca/demitido |

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/security/supabase/rest/v1/teachers` | Listar |
| POST | `/api/admin/profiles` | Criar (com auth user) |
| PUT | `/api/security/supabase/rest/v1/teachers?id=eq.{id}` | Atualizar |
