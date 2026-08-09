# API: Guardian Portal

## Endpoints

### GET /api/guardian/students

Lista alunos vinculados ao responsável.

**Permissão**: Usuário com `profile_type === 'responsavel'` e `status === 'ativo'`

**Comportamento**:
- Chama RPC `list_guardian_portal_students` no Supabase
- Retorna apenas alunos vinculados ao responsável autenticado

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "full_name": "Mariana Alves Ferreira",
      "registration_number": "RA202600001",
      "current_class": "2° Ano A",
      "course": "Ensino Médio"
    }
  ]
}
```

---

### GET /api/guardian/monthly-report

Gera relatório mensal acadêmico de um aluno.

**Permissão**: Mesmo do endpoint anterior

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `studentId` | string | Sim | UUID do aluno |
| `month` | string | Sim | Formato `YYYY-MM` |

**Response** (200):
```json
{
  "data": {
    "student": { "full_name": "Mariana Alves", "registration_number": "RA..." },
    "classRecord": { "name": "2° Ano A", "grade_level": "2" },
    "month": "2026-07",
    "grades": [
      { "subject": "Matemática", "score": 8.5, "bimester": 2 },
      { "subject": "Português", "score": 7.0, "bimester": 2 }
    ],
    "attendance": {
      "total_days": 22,
      "present": 20,
      "absent": 1,
      "justified": 1,
      "percentage": 90.9
    },
    "occurrences": [],
    "subjects": ["Matemática", "Português", "História", "Geografia"]
  }
}
```

---

### POST /api/guardian/documents

Gera URL assinada para documento do aluno.

**Permissão**: Mesmo do endpoint anterior

**Body**:
```json
{
  "studentId": "uuid",
  "filePath": "attachments/uuid/document.pdf"
}
```

**Comportamento**:
1. Valida vínculo responsável-aluno
2. Valida que o documento pertence aos attachments permitidos do aluno
3. Gera URL assinada com validade de 1 hora

**Response** (200):
```json
{
  "signedUrl": "https://...",
  "fileName": "documento.pdf",
  "bucket": "project-wg-files",
  "filePath": "attachments/uuid/document.pdf"
}
```
