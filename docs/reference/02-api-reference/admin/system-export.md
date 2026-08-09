# API: Admin System Export

## Endpoints

### GET /api/admin/system-export

Exporta dados do sistema em XLSX ou CSV.

**Permissão**: `SYSTEM_EXPORT` (apenas `administrador`)  
**Rate Limit**: `critical`  
**Timeout**: 60 segundos

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `format` | string | Sim | `xlsx` ou `csv` |
| `dataset` | string | Não | Chave do dataset (46 disponíveis). Se omitido, exporta todos. |

**Datasets Disponíveis** (46):

| Categoria | Datasets |
|-----------|----------|
| Alunos | students, student_profiles, student_enrollments |
| Professores | teachers, teacher_qualifications |
| Acadêmico | classes, subjects, grades, attendance, assignments, submissions |
| Biblioteca | library_items, library_loans |
| Comunicação | messages, notifications |
| Calendário | events, schedules, teacher_calendar |
| Ocorrências | occurrences, goals, goal_tasks |
| Estágios | internships, internship_companies, internship_diary |
| TCC | tcc_projects, tcc_deliveries, tcc_members |
| Laboratórios | laboratories, lab_reservations |
| Certificados | certificates |
| Cursos | courses, series |
| Sistema | audit_logs, observability_logs, system_events, app_settings |
| Usuários | user_profiles, guardian_student_links |
| Chat | chat_conversations, direct_messages, chat_call_sessions |

**Comportamento**:
1. Verifica que o usuário é `administrador`
2. Bloqueia exportação em modo multi-tenant
3. Consulta cada dataset em lotes de 250 registros
4. Gera arquivo XLSX (ExcelJS) ou CSV (PapaParse)
5. Retorna como download com `Content-Disposition: attachment`

**Response Headers**:
```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="export_2026-07-25.xlsx"
X-System-Job-Type: system.export.generation
X-System-Job-Status: completed
```

**Response** (200): Binário do arquivo
