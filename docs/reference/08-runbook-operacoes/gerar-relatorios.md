# Runbook: Gerar Relatórios

## Pré-requisitos

- Permissão `SYSTEM_EXPORT` (apenas administradores)

## Exportar Dados do Sistema

### Via Interface

1. Abrir módulo **Relatórios** ou **Configurações**
2. Selecionar tipo de relatório
3. Escolher formato (XLSX ou CSV)
4. Clicar em **Exportar**
5. O arquivo será baixado automaticamente

### Via API

```bash
# Exportar todos os datasets
curl -X GET "https://seudominio.com/api/admin/system-export?format=xlsx" \
  -H "Authorization: Bearer <admin-token>" \
  -o export_completo.xlsx

# Exportar dataset específico
curl -X GET "https://seudominio.com/api/admin/system-export?format=csv&dataset=students" \
  -H "Authorization: Bearer <admin-token>" \
  -o alunos.csv
```

### Datasets Disponíveis

| Dataset | Conteúdo |
|---------|----------|
| `students` | Todos os alunos |
| `teachers` | Todos os professores |
| `classes` | Turmas |
| `subjects` | Disciplinas |
| `grades` | Notas |
| `attendance` | Presença |
| `assignments` | Tarefas |
| `messages` | Comunicados |
| `events` | Eventos |
| `schedules` | Horários |
| `library_items` | Biblioteca |
| `audit_logs` | Auditoria |
| `user_profiles` | Usuários |
| ... | (46 datasets no total) |

## Gerar Boletim do Aluno

```sql
-- Via SQL
SELECT * FROM get_student_report_card('uuid-do-aluno');
```

## Relatório Mensal do Responsável

```bash
curl -X GET "https://seudominio.com/api/guardian/monthly-report?studentId=uuid&month=2026-07" \
  -H "Authorization: Bearer <guardian-token>"
```

## Atualizar View Materializada

```sql
-- Se o boletim estiver desatualizado
SELECT refresh_report_card();
```
