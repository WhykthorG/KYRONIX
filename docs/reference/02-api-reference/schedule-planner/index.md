# API: Schedule Planner — Visão Geral

O Schedule Planner é um módulo avançado para geração automática de horários escolares com otimização.

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/admin/schedule-planner/settings` | Criar configuração |
| GET | `/api/admin/schedule-planner/structures` | Carregar estrutura |
| POST | `/api/admin/schedule-planner/structures` | Salvar estrutura |
| POST | `/api/admin/schedule-planner/questionnaires` | Enviar questionários |
| POST | `/api/admin/schedule-planner/generate` | Gerar horários |
| GET | `/api/admin/schedule-planner/generations/:id` | Carregar geração |
| GET | `/api/admin/schedule-planner/optimization` | Carregar pesos |
| PATCH | `/api/admin/schedule-planner/optimization` | Salvar pesos |
| POST | `/api/admin/schedule-planner/publish` | Publicar versão |
| GET | `/api/admin/schedule-planner/conflicts` | Listar conflitos |
| POST | `/api/admin/schedule-planner/manual-edits` | Edição manual |
| GET | `/api/admin/schedule-planner/audit-log` | Log de auditoria |
| GET | `/api/admin/schedule-planner/suggestions` | Listar sugestões |
| POST | `/api/admin/schedule-planner/suggestions/:id` | Aplicar/rejeitar sugestão |
| GET | `/api/admin/schedule-planner/versions` | Listar versões |
| POST | `/api/admin/schedule-planner/versions/:id` | Restaurar/publicar versão |

## Permissões

| Ação | Permissão Necessária |
|------|---------------------|
| Criar configuração | `SCHEDULES_MANAGE` |
| Gerar horários | `SCHEDULES_MANAGE` |
| Publicar | `SCHEDULES_PUBLISH` |
| Visualizar | `SCHEDULES_VIEW` ou `SCHEDULES_MANAGE` |
| Auditoria | `SCHEDULES_AUDIT` ou `SCHEDULES_MANAGE` |
| Responder questionário | `SCHEDULES_RESPOND` |

## Fluxo Geral

```mermaid
graph LR
    A[Settings] --> B[Structures]
    B --> C[Questionnaires]
    C --> D[Generate]
    D --> E{Conflicts?}
    E -->|Sim| F[Manual Edits / Suggestions]
    F --> D
    E -->|Não| G[Publish]
    G --> H[Version Snapshot]
```

## Pesos de Otimização

7 pesos (escala 1-10) que controlam a geração:

| Peso | Descrição | Default |
|------|-----------|---------|
| `reduceTeacherGaps` | Reduzir intervalos entre aulas do professor | 5 |
| `avoidSingleLessonDays` | Evitar dias com apenas 1 aula | 5 |
| `balanceDailyLoad` | Distribuir carga diária uniformemente | 5 |
| `preferMorningSlots` | Preferir horários da manhã | 5 |
| `minimizeRoomChanges` | Reduzir mudança de sala | 5 |
| `respectTeacherPreferences` | Respeitar preferências dos professores | 7 |
| `avoidConsecutiveSameSubject` | Evitar aulas consecutivas da mesma disciplina | 4 |

## Regras

- **HARD**: Devem ser satisfeitas (ex: professor não pode estar em 2 salas ao mesmo tempo)
- **SOFT**: Otimizadas pelo algoritmo (ex: preferência de horário)
