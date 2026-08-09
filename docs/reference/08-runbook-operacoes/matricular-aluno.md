# Runbook: Matricular Aluno

## Pré-requisitos

- Perfil de **secretário**, **coordenador** ou **administrador**
- Dados pessoais do aluno completos
- CPF único (não cadastrado anteriormente)

## Passo-a-Passo

### Via Interface

1. Abrir módulo **Cadastro** ou **Matrículas**
2. Clicar em **"+ Novo Aluno"**
3. Preencher dados pessoais:
   - Nome completo
   - CPF
   - Data de nascimento
   - Gênero
   - Endereço
   - Telefone
4. Preencher dados do responsável:
   - Nome do responsável
   - CPF do responsável
   - Parentesco
   - Telefone
5. Preencher dados acadêmicos:
   - Curso
   - Série
   - Turno
6. Opcionalmente, criar acesso (email + senha)
7. Clicar em **Matricular**

### Via API

```bash
curl -X POST https://seudominio.com/api/admin/enrollments \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "student": {
      "full_name": "Mariana Alves Ferreira",
      "cpf": "529.982.247-25",
      "birth_date": "2008-03-15",
      "gender": "feminino",
      "course": "Ensino Médio",
      "current_grade": "2 ano",
      "shift": "manha",
      "guardian_name": "Ana Ferreira",
      "guardian_cpf": "111.222.333-44",
      "guardian_relationship": "mãe",
      "guardian_phone": "(11) 97777-6666"
    },
    "access": {
      "create_access": true,
      "email": "mariana.ferreira@aluno.escola.com",
      "password": "senha123"
    }
  }'
```

## O que Acontece (Backend)

1. RPC `admin_create_enrollment_transaction` é chamada (transação atômica)
2. Registro criado em `students` com `registration_number` auto-gerado (RA*)
3. Perfil criado em `user_profiles` com tipo `aluno`
4. Se `create_access=true`, usuário criado no Supabase Auth
5. Notificações `ENROLLMENT_CREATED` e `DOCUMENT_PENDING` disparadas
6. Auditoria registrada em `audit_logs`

## Verificação

```sql
-- Verificar aluno
SELECT * FROM students
WHERE cpf = '529.982.247-25';

-- Verificar perfil
SELECT * FROM user_profiles
WHERE user_email = 'mariana.ferreira@aluno.escola.com';

-- Verificar se usuário Auth existe
-- (Supabase Dashboard → Auth → Users)
```

## Troubleshooting

| Problema | Solução |
|----------|---------|
| CPF já cadastrado | Usar outro CPF ou verificar cadastro existente |
| Erro na transação | Verificar dados obrigatórios |
| Usuário Auth não criado | Verificar se `create_access=true` |
| Notificação não enviada | Verificar `app_settings` toggles |
