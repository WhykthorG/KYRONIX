# API: Admin TCC Projects

## Endpoints

### GET /api/admin/tcc-projects

Lista projetos TCC com joins em advisor, co_advisor e tcc_members.

**Permissão**: `TCC_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `status` | string | Filtrar por status |
| `advisor_id` | string | Filtrar por orientador |
| `class_id` | string | Filtrar por turma |

---

### POST /api/admin/tcc-projects

Cria um projeto TCC com membros.

**Permissão**: `TCC_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "title": "Análise de Desempenho em Redes",
  "advisor_id": "uuid",
  "co_advisor_id": "uuid",
  "description": "...",
  "members": [
    { "student_id": "uuid1" },
    { "student_id": "uuid2" }
  ]
}
```

**Comportamento**:
1. Cria o projeto
2. Insere `tcc_members` — primeiro membro = `lider`, resto = `membro`

---

### PUT /api/admin/tcc-projects

Atualiza projeto e substitui membros.

**Permissão**: `TCC_WRITE`  
**Rate Limit**: `write`

**Regras de Defesa**:
- `canDefenseTcc(profileType)`: valida transições de fase de defesa

---

### DELETE /api/admin/tcc-projects

Exclui um projeto TCC.

**Permissão**: `TCC_WRITE`  
**Rate Limit**: `admin`
