# Script: reset-test-auth

## Propósito

Reseta o Supabase Auth para conter exatamente 5 usuários de teste com perfis corretos.

## Usuários Criados

| Perfil | Email | Senha |
|--------|-------|-------|
| Admin | admin@escola.com | Teste@12345 |
| Professor | professor@escola.com | Teste@12345 |
| Aluno | aluno@escola.com | Teste@12345 |
| Coordenador | coordenador@escola.com | Teste@12345 |
| Secretário | secretario@escola.com | Teste@12345 |

## Comando

```bash
npm run reset:test:auth
```

## O que o Script Faz

1. Conecta ao Supabase com service role key
2. Lista todos os usuários existentes no Auth
3. Remove usuários que NÃO estão na lista de 5 permitidos
4. Cria ou atualiza os 5 usuários permitidos
5. Upsert corresponding `user_profiles` rows

## Arquivo

`scripts/reset-test-auth.mjs`

## Pré-requisitos

- `SUPABASE_SERVICE_ROLE_KEY` configurado em `.env.local`
- Conexão com Supabase funcional

## Quando Usar

- Após mudanças no schema que afetam perfis
- Após deletar usuários acidentalmente
- Antes de rodar Cypress E2E
- Setup inicial do ambiente de desenvolvimento
