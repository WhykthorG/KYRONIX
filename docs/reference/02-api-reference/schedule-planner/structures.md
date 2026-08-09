# API: Schedule Planner — Structures

## Endpoints

### GET /api/admin/schedule-planner/structures

Carrega a estrutura de planejamento (turnos, ambientes, grade curricular).

**Permissão**: `SCHEDULES_MANAGE`

**Query Parameters**:
| Param | Tipo | Obrigatório |
|-------|------|-------------|
| `settingId` | string | Sim |

**Response** (200):
```json
{
  "shifts": [
    { "id": "uuid", "name": "Manhã", "start_time": "07:00", "end_time": "12:00" }
  ],
  "environments": [
    { "id": "uuid", "name": "Sala 1", "type": "sala", "capacity": 40 }
  ],
  "curriculum": [
    { "subject_id": "uuid", "class_id": "uuid", "weekly_hours": 4 }
  ]
}
```

---

### POST /api/admin/schedule-planner/structures

Salva a estrutura de planejamento.

**Permissão**: `SCHEDULES_MANAGE`

**Body**:
```json
{
  "settingId": "uuid",
  "shifts": [...],
  "environments": [...],
  "curriculum": [...]
}
```

**Comportamento**:
- Valida campos obrigatórios de cada item
- Faz upsert (insert ou update) de todos os registros
- Retorna erros de validação individuais
