# API: Admin Users [userId]

## Endpoints

### PUT /api/admin/users/:userId

Reseta a senha de um usuário e envia notificação.

**Permissão**: `USERS_MANAGE`  
**Rate Limit**: `admin`

**Body**:
```json
{
  "password": "nova-senha-segura"
}
```

**Comportamento**:
1. Reseta a senha via Supabase Auth Admin API
2. Registra em `audit_logs`
3. Dispara notificação `ACCESS_RESET` para o usuário

**Response** (200):
```json
{
  "user": { "id": "uuid", "email": "user@escola.com" }
}
```

---

### DELETE /api/admin/users/:userId

Exclui um usuário pelo ID.

**Permissão**: `USERS_MANAGE`  
**Rate Limit**: `admin`

**Comportamento**:
1. Remove do Supabase Auth
2. Remove `user_profiles`
3. Registra em `audit_logs`

**Response** (200):
```json
{
  "success": true,
  "authUserDeleted": true,
  "profileDeleted": true
}
```
