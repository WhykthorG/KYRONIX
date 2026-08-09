# API: Internships — Diary

## Endpoints

### GET /api/internships/diary

Lista entradas do diário de estágio.

**Permissão**: `INTERNSHIPS_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `internship_id` | string | Sim | UUID do estágio |

---

### POST /api/internships/diary

Cria uma entrada no diário.

**Permissão**: `INTERNSHIPS_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "internship_id": "uuid",
  "date": "2026-07-25",
  "activities_performed": "Auxíliei na configuração de servidores...",
  "challenges_faced": "Dificuldade com firewall",
  "learnings": "Aprendi sobre regras de iptables",
  "hours_worked": 6
}
```

**Campos obrigatórios**: `internship_id`, `activities_performed`

---

### PUT /api/internships/diary

Atualiza uma entrada do diário.

**Permissão**: `INTERNSHIPS_WRITE`  
**Rate Limit**: `write`

**Body**: `id` (obrigatório) + campos para atualizar

---

### DELETE /api/internships/diary

Exclui uma entrada do diário.

**Permissão**: `INTERNSHIPS_WRITE`  
**Rate Limit**: `admin`

**Query Parameters**: `id` (obrigatório)
