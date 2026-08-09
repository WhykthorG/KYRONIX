# API: Attendance

## Endpoints

### POST /api/attendance/lesson

Salva a chamada por aula (lesson-level attendance).

**Permissão**: `ATTENDANCE_WRITE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "classId": "uuid",
  "subjectId": "uuid",
  "date": "2026-07-25",
  "lessonNumber": 2,
  "justification": "Aula especial - palestra",
  "notes": "Todos presentes",
  "entries": [
    { "studentId": "uuid1", "status": "presente" },
    { "studentId": "uuid2", "status": "ausente" },
    { "studentId": "uuid3", "status": "atrasado" }
  ]
}
```

**Status de Presença**:
- `presente` — Aluno presente
- `ausente` — Aluno ausente
- `justificado` — Ausência justificada
- `atrasado` — Aluno chegou atrasado

**Comportamento**:
1. Valida que a turma existe
2. Resolve o slot de horário (day_of_week, lesson_index)
3. Verifica autorização do professor (deve ser o professor da disciplina/turma)
4. Valida pertença dos alunos à turma
5. Detecta edições tardias (requer justificativa)
6. Faz upsert dos registros de presença
7. Registra em `audit_logs`

**Response** (200):
```json
{
  "success": true,
  "lateEdit": false,
  "savedCount": 3,
  "lesson": {
    "date": "2026-07-25",
    "lessonNumber": 2,
    "totalStudents": 3,
    "presentCount": 2,
    "absentCount": 1
  }
}
```

**Erros Comuns**:
- `400`: Dados obrigatórios faltando
- `403`: Professor não autorizado para esta turma/disciplina
- `409`: Conflito de horário
