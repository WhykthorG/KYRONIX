# API: Laboratories — Reservations

## Endpoints

### GET /api/laboratories/reservations

Lista reservas de laboratório.

**Permissão**: `LABORATORIES_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `lab_id` | string | Filtrar por laboratório |
| `date` | string | Filtrar por data (`YYYY-MM-DD`) |
| `status` | string | Filtrar por status |

**Response inclui**: Dados do laboratório via join.

---

### POST /api/laboratories/reservations

Cria uma reserva de laboratório.

**Permissão**: `LABORATORIES_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "lab_id": "uuid",
  "title": "Aula de Informática",
  "date": "2026-07-28",
  "start_time": "08:00",
  "end_time": "10:00",
  "class_id": "uuid",
  "teacher_id": "uuid",
  "notes": "Precisa de projetor"
}
```

**Validação de Conflito**:
- A função `isReservationConflict` verifica sobreposição de horários
- Se houver conflito, retorna HTTP 409 com detalhes da reserva conflitante

**Response** (201):
```json
{
  "reservation": {
    "id": "uuid",
    "lab_id": "uuid",
    "date": "2026-07-28",
    "start_time": "08:00",
    "end_time": "10:00",
    "status": "confirmada"
  },
  "traceId": "abc123"
}
```

---

### PUT /api/laboratories/reservations

Atualiza uma reserva.

**Permissão**: `LABORATORIES_WRITE`  
**Rate Limit**: `write`

---

### DELETE /api/laboratories/reservations

Exclui uma reserva.

**Permissão**: `LABORATORIES_WRITE`  
**Rate Limit**: `admin`
