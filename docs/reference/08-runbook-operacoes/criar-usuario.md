# Runbook: Criar Usuário

## Pré-requisitos

- Perfil de **coordenador** ou **administrador**
- Email único (não pode estar em uso)

## Passo-a-Passo

### Via Interface (Recomendado)

1. Abrir módulo **Usuários** no Desktop
2. Clicar em **"+ Novo Usuário"**
3. Preencher:
   - Email
   - Senha (mínimo 8 caracteres)
   - Nome completo
   - Tipo de perfil (aluno/professor/coordenador/secretario/administrador)
4. Clicar em **Salvar**
5. Confirmar criação

### Via API

```bash
# 1. Criar perfil administrativo
curl -X POST https://seudominio.com/api/admin/profiles \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "novo.professor@escola.com",
    "password": "senha-segura",
    "full_name": "João Silva",
    "profile_type": "professor",
    "phone": "(11) 99999-0000"
  }'
```

### Via Supabase Dashboard

1. Acessar Auth → Users
2. Clicar em "Add user"
3. Preencher email e senha
4. Acessar SQL Editor e criar perfil:
```sql
INSERT INTO user_profiles (user_email, full_name, profile_type, status)
VALUES ('novo@escola.com', 'Nome Completo', 'professor', 'ativo');
```

## Verificação

```sql
-- Verificar que o usuário foi criado
SELECT * FROM user_profiles
WHERE user_email = 'novo.professor@escola.com';

-- Verificar que o auth user existe
-- (Supabase Dashboard → Auth → Users)
```

## Troubleshooting

| Problema | Solução |
|----------|---------|
| Email já existe | Usar outro email |
| Erro de permissão | Verificar que o perfil tem USERS_MANAGE |
| Usuário criado mas não aparece | Verificar status = 'ativo' |
