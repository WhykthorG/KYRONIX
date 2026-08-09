# API: Schedule Planner — Publish & Versions

## Endpoints

### POST /api/admin/schedule-planner/publish

Publica uma versão do horário.

**Permissão**: `SCHEDULES_PUBLISH`

**Body**:
```json
{
  "versionId": "uuid",
  "settingId": "uuid",
  "notes": "Grade aprovada pela coordenação",
  "reason": "Aprovação final"
}
```

**Comportamento**:
1. Restaura o snapshot da versão
2. Cria registro de publicação
3. Desativa outras versões publicadas
4. Registra mudança em auditoria

---

### GET /api/admin/schedule-planner/versions

Lista versões de um planejamento.

**Permissão**: `SCHEDULES_MANAGE`, `SCHEDULES_VIEW`, `SCHEDULES_AUDIT` ou `SCHEDULES_PUBLISH`

**Query Parameters**:
| Param | Tipo | Obrigatório |
|-------|------|-------------|
| `settingId` | string | Sim |

**Origens de Versão**:
- `automatica`: Gerada pelo algoritmo
- `manual`: Editada manualmente
- `restaurada`: Restaurada de uma versão anterior
- `publicada`: Publicada para uso

---

### POST /api/admin/schedule-planner/versions/:id

Restaura ou publica uma versão específica.

**Permissão**: `SCHEDULES_MANAGE`

**Body**:
```json
{
  "action": "restore",
  "settingId": "uuid",
  "notes": "Restaurando versão anterior",
  "reason": "Revertendo mudanças indesejadas"
}
```

**Ações**:
- `restore`: Cria nova geração a partir do snapshot, cria versão restaurada, desativa outras
- `publish`: Mesmo que `/publish`
