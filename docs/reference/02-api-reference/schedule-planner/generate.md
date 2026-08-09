# API: Schedule Planner — Generate

## Endpoints

### POST /api/admin/schedule-planner/generate

Executa o algoritmo de geração de horários.

**Permissão**: `SCHEDULES_MANAGE`  
**Rate Limit**: `critical`

**Body**:
```json
{
  "settingId": "uuid",
  "generationMode": "full"
}
```

**Modos de Geração**:
- `full`: Geração completa do zero
- `incremental`: Ajustes parciais na geração existente

**Comportamento**:
1. Carrega contexto (turnos, ambientes, currículo, questionários de professores)
2. Executa `generateSchoolSchedule()` com os pesos de otimização
3. Persiste entradas, conflitos e sugestões
4. Cria snapshot da versão
5. Registra métricas de performance

**Response** (200):
```json
{
  "success": true,
  "data": {
    "generationId": "uuid",
    "qualityScore": 85.5,
    "entriesCount": 120,
    "conflictsCount": 2,
    "suggestionsCount": 5,
    "durationMs": 1250
  }
}
```

---

### GET /api/admin/schedule-planner/generations/:id

Carrega uma geração específica com todas as entradas, conflitos e sugestões.

**Permissão**: `SCHEDULES_MANAGE`, `SCHEDULES_VIEW` ou `SCHEDULES_AUDIT`

**Response** (200):
```json
{
  "generation": {
    "id": "uuid",
    "qualityScore": 85.5,
    "entries": [
      {
        "id": "uuid",
        "shift_id": "uuid",
        "day_of_week": 1,
        "lesson_index": 2,
        "subject_id": "uuid",
        "teacher_id": "uuid",
        "class_id": "uuid",
        "environment_id": "uuid"
      }
    ],
    "conflicts": [...],
    "suggestions": [...],
    "versions": [...]
  }
}
```
