# API: Admin Internships

## Endpoints

### GET /api/admin/internships

Lista estágios com joins em student, company, supervisor e teacher_advisor.

**Permissão**: `INTERNSHIPS_READ`  
**Rate Limit**: `read`

**Query Parameters**:
| Param | Tipo | Descrição |
|-------|------|-----------|
| `status` | string | Filtrar por status |
| `student_id` | string | Filtrar por aluno |
| `company_id` | string | Filtrar por empresa |
| `class_id` | string | Filtrar por turma |

---

### POST /api/admin/internships

Cria um registro de estágio.

**Permissão**: `INTERNSHIPS_WRITE`  
**Rate Limit**: `write`

---

### PUT /api/admin/internships

Atualiza um estágio. Valida regras de aprovação e conclusão.

**Permissão**: `INTERNSHIPS_WRITE`  
**Rate Limit**: `write`

**Regras de Transição**:
- **Aprovar**: Apenas `coordenador` e `administrador` podem aprovar (de `pendente` para `aprovado`)
- **Concluir**: `professor`, `coordenador` e `administrador` podem concluir (de `aprovado` para `concluido`)

**Funções de Validação**:
- `canApproveInternship(profileType)`: true para coordenador/administrador
- `canCompleteInternship(profileType)`: true para professor/coordenador/administrador

---

### DELETE /api/admin/internships

Exclui um registro de estágio.

**Permissão**: `INTERNSHIPS_WRITE`  
**Rate Limit**: `admin`
