# Runbook: Gerar Horários (Schedule Planner)

## Pré-requisitos

- Permissão `SCHEDULES_MANAGE`
- Estrutura configurada (turnos, ambientes, currículo)
- Questionários de professores respondidos (opcional)

## Passo-a-Passo

### 1. Criar Configuração

```bash
curl -X POST https://seudominio.com/api/admin/schedule-planner/settings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Grade 2026 - Manhã",
    "academic_year": 2026,
    "default_max_lessons_per_day": 6
  }'
```

### 2. Configurar Estrutura

Definir turnos, ambientes e grade curricular via interface ou API:

```bash
curl -X POST https://seudominio.com/api/admin/schedule-planner/structures \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "settingId": "uuid-da-config",
    "shifts": [
      { "name": "Manhã", "start_time": "07:00", "end_time": "12:00", "lessons_count": 6 }
    ],
    "environments": [
      { "name": "Sala 1", "type": "sala", "capacity": 40 },
      { "name": "Lab Info", "type": "laboratorio", "capacity": 30 }
    ],
    "curriculum": [
      { "subject_id": "uuid-mat", "class_id": "uuid-2anoA", "weekly_hours": 4 }
    ]
  }'
```

### 3. Enviar Questionários (Opcional)

```bash
curl -X POST https://seudominio.com/api/admin/schedule-planner/questionnaires \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "settingId": "uuid-da-config",
    "teacherIds": ["uuid-prof1", "uuid-prof2"],
    "dueAt": "2026-08-01T23:59:59Z"
  }'
```

### 4. Ajustar Pesos de Otimização

```bash
curl -X PATCH https://seudominio.com/api/admin/schedule-planner/optimization \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "settingId": "uuid-da-config",
    "reduceTeacherGaps": 8,
    "avoidSingleLessonDays": 6,
    "respectTeacherPreferences": 9
  }'
```

### 5. Gerar Horários

```bash
curl -X POST https://seudominio.com/api/admin/schedule-planner/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "settingId": "uuid-da-config",
    "generationMode": "full"
  }'
```

### 6. Revisar Resultado

- Verificar quality score (0-100)
- Revisar conflitos (`GET /schedule-planner/conflicts`)
- Revisar sugestões (`GET /schedule-planner/suggestions`)

### 7. Resolver Conflitos (se houver)

- Aplicar sugestões: `POST /schedule-planner/suggestions/:id` com `action: "apply"`
- Ou editar manualmente: `POST /schedule-planner/manual-edits`

### 8. Publicar

```bash
curl -X POST https://seudominio.com/api/admin/schedule-planner/publish \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "versionId": "uuid-da-versao",
    "notes": "Grade aprovada pela coordenação"
  }'
```

## Dicas

- Começar com pesos equilibrados (5 em tudo)
- Aumentar `respectTeacherPreferences` se professores reclamarem
- Testar com poucas turmas antes de gerar para todas
- Salvar versão antes de publicar
