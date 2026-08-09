# API: Admin Laboratories

## Endpoints

### GET /api/admin/laboratories

Lista laboratórios.

**Permissão**: `LABORATORIES_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `status` | string | Filtrar por status (`ativo`, `inativo`, `manutencao`) |

---

### POST /api/admin/laboratories

Cria um laboratório.

**Permissão**: `LABORATORIES_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "name": "Laboratório de Informática",
  "description": "Laboratório com 30 computadores",
  "location": "Prédio B - Sala 12",
  "capacity": 30,
  "status": "ativo"
}
```

---

### PUT /api/admin/laboratories

Atualiza um laboratório.

**Permissão**: `LABORATORIES_WRITE`  
**Rate Limit**: `write`

---

### DELETE /api/admin/laboratories

Exclui um laboratório.

**Permissão**: `LABORATORIES_WRITE`  
**Rate Limit**: `admin`
