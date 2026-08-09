# API: Admin Users

## Endpoints

### GET /api/admin/users

Busca um usuário pelo email.

**Permissão**: `USERS_MANAGE`  
**Rate Limit**: `admin`

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `email` | string | Sim | Email do usuário |

**Response** (200):
```json
{
  "user": {
    "id": "uuid",
    "email": "user@escola.com",
    "user_metadata": { "full_name": "..." }
  }
}
```

---

### POST /api/admin/users

Cria um novo usuário no Supabase Auth + perfil em `user_profiles`.

**Permissão**: `USERS_MANAGE`  
**Rate Limit**: `admin`  
**Validation**: `adminUserCreateSchema`

**Body**:
```json
{
  "email": "novo@escola.com",
  "password": "senha123"
}
```

**Comportamento**:
1. Cria usuário no Supabase Auth
2. Cria entrada em `user_profiles` com status `pendente`
3. Registra em `audit_logs`

**Response** (201):
```json
{
  "user": { "id": "uuid", "email": "novo@escola.com" }
}
```

---

### DELETE /api/admin/users

Exclui um usuário do Auth e seu perfil.

**Permissão**: `USERS_MANAGE`  
**Rate Limit**: `admin`  
**Validation**: `adminUserDeleteSchema`

**Query Parameters**:
| Param | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `email` | string | Condicional* | Email do usuário |
| `profileId` | string | Condicional* | UUID do perfil |

*pelo menos um é obrigatório

**Restrições**:
- **Auto-operação bloqueada**: Um usuário não pode excluir a si mesmo
- **Hierarquia admin**: Usuários não-admin não podem excluir coordenadores ou administradores

**Response** (200):
```json
{
  "success": true,
  "authUserDeleted": true,
  "profileDeleted": true
}
```
