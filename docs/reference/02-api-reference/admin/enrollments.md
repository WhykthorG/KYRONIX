# API: Admin Enrollments

## Endpoints

### POST /api/admin/enrollments

Cria uma matrícula completa (transação atômica: aluno + perfil + opcionalmente usuário Auth).

**Permissão**: `ENROLLMENTS_MANAGE`  
**Rate Limit**: `write`

**Body**:
```json
{
  "student": {
    "full_name": "Mariana Alves Ferreira",
    "cpf": "529.982.247-25",
    "birth_date": "2008-03-15",
    "gender": "feminino",
    "email": "mariana.ferreira@aluno.escola.com",
    "phone": "(11) 98888-7777",
    "guardian_name": "Ana Ferreira",
    "guardian_cpf": "111.222.333-44",
    "guardian_relationship": "mãe",
    "guardian_phone": "(11) 97777-6666",
    "course": "Ensino Médio",
    "current_grade": "2 ano",
    "shift": "manha"
  },
  "access": {
    "create_access": true,
    "email": "mariana.ferreira@aluno.escola.com",
    "password": "senha123"
  }
}
```

**Comportamento**:
1. Valida dados do aluno
2. Chama RPC `admin_create_enrollment_transaction` no Supabase (transação atômica)
   - Cria registro em `students`
   - Cria perfil em `user_profiles`
   - Se `create_access=true`, cria usuário no Auth
3. Se `create_access=true`, dispara notificação `ENROLLMENT_CREATED` e `DOCUMENT_PENDING`
4. Registra em `audit_logs`
5. Em caso de falha, faz rollback completo

**Response** (201):
```json
{
  "student": { "id": "uuid", "registration_number": "RA202600001" },
  "profile": { "id": "uuid", "profile_type": "aluno" },
  "accessCreated": true,
  "traceId": "abc123"
}
```

**Erros Comuns**:
- `400`: Dados obrigatórios faltando ou formato inválido
- `409`: CPF já cadastrado
- `500`: Falha na transação (rollback executado)
