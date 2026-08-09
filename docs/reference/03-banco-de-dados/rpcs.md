# RPCs (Stored Procedures)

## Visão Geral

RPCs (Remote Procedure Calls) são funções SQL executadas via PostgREST. Elas operam com permissões elevadas (SECURITY DEFINER) e são usadas para operações que requerem bypass de RLS ou transações complexas.

## RPCs Disponíveis

### `search_workspace`

Busca global cross-entity com filtragem RBAC.

**Parâmetros**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `query` | TEXT | Sim | Termo de busca |
| `limit` | INTEGER | Não | Máximo de resultados (default: 20) |
| `max` | INTEGER | Não | Limite por tipo de entidade |

**Entidades pesquisadas** (10):
- students, teachers, classes, subjects
- library_items, events, messages
- assignments, goals, occurrences

**Comportamento**:
- Usa `pg_trgm` para busca fuzzy (trigram similarity)
- Filtra por permissões do perfil do usuário
- Filtra por tenant

**Exemplo**:
```sql
SELECT * FROM search_workspace('matemática', 10, 5);
```

---

### `dashboard_summary`

Retorna contagens agregadas para o dashboard.

**Parâmetros**: Nenhum (usa JWT para resolver tenant e perfil)

**Retorno**:
```json
{
  "totalStudents": 150,
  "totalTeachers": 12,
  "totalClasses": 8,
  "totalSubjects": 15,
  "activeEnrollments": 145,
  "pendingEvents": 3
}
```

---

### `list_guardian_portal_students`

Lista alunos vinculados ao responsável autenticado.

**Parâmetros**: Nenhum (usa JWT)

**Retorno**: Lista de alunos com dados básicos (id, nome, matrícula, turma, curso)

---

### `admin_create_enrollment_transaction`

Cria matrícula completa em uma transação atômica.

**Parâmetros**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `student_data` | JSONB | Dados do aluno |
| `access_data` | JSONB | Dados de acesso (email, password, create_access) |
| `requester_id` | UUID | ID do usuário que está matriculando |

**Comportamento**:
1. Cria registro em `students`
2. Cria perfil em `user_profiles` com tipo `aluno`
3. Se `create_access = true`, cria usuário no Supabase Auth
4. Em caso de falha, faz rollback completo

**Segurança**: SECURITY DEFINER — executa com privilégios do owner do schema

---

### `admin_cleanup_enrollment_transaction`

Rollback de uma matrícula falha.

**Parâmetros**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `student_id` | UUID | ID do aluno para remover |
| `profile_id` | UUID | ID do perfil para remover |

---

### `refresh_report_card`

Atualiza a view materializada `mv_student_report_card`.

**Parâmetros**: Nenhum

**Comportamento**: REFRESH MATERIALIZED VIEW CONCURRENTLY (não bloqueia leituras)

**Quando usar**: Após alterações significativas de notas ou presença

---

### `get_student_report_card`

Retorna boletim do aluno com notas e presença pré-computadas.

**Parâmetros**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `student_id` | UUID | Sim | ID do aluno |

**Retorno**:
```json
{
  "student": { "full_name": "...", "registration_number": "..." },
  "subjects": [
    {
      "subject": "Matemática",
      "grades": { "bimester1": 8.5, "bimester2": 7.0, ... },
      "attendance": { "total": 22, "present": 20, "absent": 2 }
    }
  ]
}
```

---

## RPCs de Infraestrutura (Security)

### `register_security_request`

Registra e valida request de segurança (rate limiting).

**Parâmetros**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `p_ip_hash` | TEXT | Hash SHA-256 do IP |
| `p_action` | TEXT | Tier (read/write/admin/critical) |
| `p_request_hash` | TEXT | Hash do request |

**Retorno**:
```json
{
  "allowed": true,
  "reason": null,
  "retry_after_seconds": null
}
```

Se `allowed = false`, o middleware retorna 429 ou 403.
