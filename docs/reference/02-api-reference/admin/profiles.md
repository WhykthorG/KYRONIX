# API: Admin Profiles

## Endpoints

### POST /api/admin/profiles

Cria um perfil administrativo (professor, coordenador, secretário, administrador) com usuário no Auth.

**Permissão**: `USERS_MANAGE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "email": "professor@escola.com",
  "password": "senha-segura",
  "full_name": "João Silva",
  "profile_type": "professor",
  "phone": "(11) 99999-0000",
  "birth_date": "1990-01-15",
  "document_id": "123.456.789-00",
  "address": { "street": "...", "city": "..." },
  "department": "Ciências",
  "notes": "Professor de Química"
}
```

**Campos obrigatórios**: `email`, `password`, `full_name`, `profile_type`

**Restrições**:
- Apenas `coordenador` e `administrador` podem criar perfis administrativos
- `coordenador` não pode criar `administrador`

**Comportamento**:
1. Cria usuário no Supabase Auth
2. Cria entrada em `user_profiles` com os dados fornecidos
3. Se a criação do perfil falhar, remove o usuário do Auth (rollback)
4. Registra em `audit_logs`

**Response** (201):
```json
{
  "profile": {
    "id": "uuid",
    "user_email": "professor@escola.com",
    "full_name": "João Silva",
    "profile_type": "professor",
    "status": "ativo"
  }
}
```
