# API: Admin Courses

## Endpoints

### GET /api/admin/courses

Lista cursos.

**Permissão**: `COURSES_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `status` | string | Filtrar por status (`ativo`, `inativo`) |
| `include_series` | boolean | Incluir séries associadas |

**Response** (200):
```json
{
  "courses": [
    {
      "id": "uuid",
      "name": "Ensino Médio",
      "description": "...",
      "status": "ativo",
      "series": [{ "id": "...", "name": "1 Serie" }]
    }
  ],
  "traceId": "abc123"
}
```

---

### POST /api/admin/courses

Cria um curso.

**Permissão**: `COURSES_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "name": "Ensino Fundamental",
  "description": "EJA Ensino Fundamental",
  "status": "ativo"
}
```

---

### PUT /api/admin/courses

Atualiza um curso.

**Permissão**: `COURSES_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "id": "uuid",
  "name": "Ensino Fundamental Atualizado",
  "status": "ativo"
}
```

---

### DELETE /api/admin/courses

Exclui um curso.

**Permissão**: `COURSES_WRITE`  
**Rate Limit**: `admin`

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `id` | string | Sim | UUID do curso |
