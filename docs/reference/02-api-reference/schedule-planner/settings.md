# API: Schedule Planner — Settings

## Endpoints

### POST /api/admin/schedule-planner/settings

Cria uma nova configuração de planejamento com pesos de otimização e regras padrão.

**Permissão**: `SCHEDULES_MANAGE`

**Body**:
```json
{
  "name": "Grade 2026 - Manhã",
  "academic_year": 2026,
  "term_label": "1° Semestre",
  "default_max_lessons_per_day": 6,
  "allow_windows": true,
  "notes": "Configuração para o período da manhã"
}
```

**Todos os campos são opcionais** — valores padrão são usados quando omitidos.

**Comportamento**:
1. Cria registro em `schedule_planner_settings`
2. Cria registros padrão em `schedule_planner_optimization_weights`
3. Cria conjunto padrão de regras

**Response** (201):
```json
{
  "success": true,
  "data": { "id": "uuid", "name": "Grade 2026 - Manhã", ... },
  "traceId": "abc123"
}
```
