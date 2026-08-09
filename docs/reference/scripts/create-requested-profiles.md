# Script: create-requested-profiles

## Propósito

Cria 6 perfis de teste adicionais para desenvolvimento e testes.

## Perfis Criados

| Nome | Email | Perfil |
|------|-------|--------|
| Davi Carlos | davi.carlos@escola.com | aluno |
| Diego Nascimento | diego.nascimento@escola.com | professor |
| Julia Varini | julia.varini@escola.com | coordenador |
| Nicolas Araujo | nicolas.araujo@escola.com | secretário |
| Paulo Eduardo | paulo.eduardo@escola.com | aluno |
| Rhayan Eduardo | rhayan.eduardo@escola.com | aluno |

## Comando

```bash
npm run seed:requested-profiles
```

## O que o Script Faz

1. Cria usuários no Supabase Auth
2. Cria perfis correspondentes em `user_profiles`
3. Usa `REQUESTED_PROFILES_PASSWORD` como senha

## Pré-requisitos

- `SUPABASE_SERVICE_ROLE_KEY` configurado
- `REQUESTED_PROFILES_PASSWORD` configurado (ou usa padrão)
- Usuários de teste base já criados (`npm run reset:test:auth`)

## Quando Usar

- Setup de ambiente de desenvolvimento
- Testes com múltiplos perfis
- Demonstração do sistema
