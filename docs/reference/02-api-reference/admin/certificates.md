# API: Admin Certificates

## Endpoints

### GET /api/admin/certificates

Lista certificados.

**Permissão**: `CERTIFICATES_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `student_id` | string | Filtrar por aluno |
| `type` | string | Filtrar por tipo |
| `status` | string | Filtrar por status |

---

### POST /api/admin/certificates

Cria um certificado. O `series_number` é gerado automaticamente.

**Permissão**: `CERTIFICATES_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "student_id": "uuid",
  "type": "conclusao",
  "title": "Certificado de Conclusão",
  "notes": "..."
}
```

**Comportamento**:
- `series_number` gerado automaticamente
- `issued_by` preenchido com o email do usuário autenticado

---

### PUT /api/admin/certificates

Atualiza um certificado.

**Permissão**: `CERTIFICATES_WRITE`  
**Rate Limit**: `write`

---

### DELETE /api/admin/certificates

Exclui um certificado.

**Permissão**: `CERTIFICATES_WRITE`  
**Rate Limit**: `admin`

**Query Parameters**: `id` (obrigatório)
