# API: TCC — Deliveries

## Endpoints

### GET /api/tcc/deliveries

Lista entregas de um projeto TCC.

**Permissão**: `TCC_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `tcc_id` | string | Sim | UUID do projeto TCC |

---

### POST /api/tcc/deliveries

Cria uma entrega de marco do TCC.

**Permissão**: `TCC_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "tcc_id": "uuid",
  "title": "Proposta Inicial",
  "description": "Envio da proposta para aprovação do orientador",
  "due_date": "2026-08-15",
  "status": "pendente"
}
```

**Campos obrigatórios**: `tcc_id`, `title`

**Status de Entrega**:
- `pendente` — Aguardando envio
- `enviado` — Aluno enviou
- `avaliado` — Orientador avaliou
- `aprovado` — Aprovado
- `reprovado` — Reprovado

---

### PUT /api/tcc/deliveries

Atualiza uma entrega.

**Permissão**: `TCC_WRITE`  
**Rate Limit**: `write`

---

### DELETE /api/tcc/deliveries

Exclui uma entrega.

**Permissão**: `TCC_WRITE`  
**Rate Limit**: `admin`

**Query Parameters**: `id` (obrigatório)
