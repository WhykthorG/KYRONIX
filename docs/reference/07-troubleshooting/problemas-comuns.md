# Problemas Comuns e Soluções

## 1. Build falha com "Module not found"

**Sintoma**: Erro de import durante `npm run build` ou `npm run dev`

**Causas**:
- Path alias `@/` não configurado
- Arquivo renomeado mas imports não atualizados
- Dependência não instalada

**Solução**:
```bash
# Verificar jsconfig.json
cat jsconfig.json

# Reinstalar dependências
rm -rf node_modules
npm install

# Verificar imports quebrados
npm run lint
```

## 2. Login não funciona

**Sintoma**: Credenciais corretas mas login falha

**Causas**:
- `.env.local` com variáveis erradas
- Usuários de teste não existem no Supabase Auth
- RLS bloqueando acesso

**Solução**:
```bash
# 1. Verificar .env.local
cat .env.local | grep VITE_SUPABASE

# 2. Resetar usuários de teste
npm run reset:test:auth

# 3. Testar login diretamente no Supabase Dashboard
```

## 3. RLS bloqueia acesso

**Sintoma**: Queries retornam vazio ou erro 403

**Causas**:
- Políticas RLS não aplicadas
- Usuário sem perfil correto
- tenant_id inconsistente

**Solução**:
```sql
-- Verificar se RLS está habilitado
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public';

-- Verificar políticas de uma tabela
SELECT * FROM pg_policies WHERE tablename = 'students';

-- Verificar perfil do usuário
SELECT * FROM user_profiles WHERE user_email = 'user@escola.com';
```

## 4. Erro 429 Too Many Requests

**Sintoma**: Requests retornam HTTP 429

**Causa**: Rate limit excedido

**Solução**:
```bash
# Verificar tier da rota
# Read: 120/5min, Write: 40/5min, Admin: 15/5min, Critical: 8/5min

# Em desenvolvimento, o rate limiting é bypassed
# Verificar se NODE_ENV está como 'production'
```

## 5. WebRTC não conecta

**Sintoma**: Chamadas de voz/vídeo não conectam

**Causas**:
- Variáveis TURN não configuradas
- Servidor TURN indisponível
- Firewall bloqueando UDP

**Solução**:
```bash
# Verificar variáveis TURN
cat .env.local | grep TURN

# Testar conectividade TURN
curl -s "https://api.metered.ca/tools/turnservercredentials?apiKey=YOUR_KEY"
```

## 6. Upload falha

**Sintoma**: Erro ao enviar arquivos

**Causas**:
- MIME type não permitido
- Tamanho excede limite
- Path inválido

**Solução**:
- Verificar lista de MIME types permitidos em `04-seguranca/uploads.md`
- Verificar tamanho do arquivo
- Usar path dentro de prefixes permitidos

## 7. Build de produção muito lento

**Sintoma**: `npm run build` demora mais de 5 minutos

**Causas**:
- Muitas dependências não tree-shakeable
- Assets grandes não otimizados

**Solução**:
```bash
# Analisar bundle
npx vite-bundle-visualizer

# Remover dependências não usadas
npm run lint
```

## 8. Erro "Cross-origin" no console

**Sintoma**: Requests bloqueados por CORS

**Causa**: Supabase URL incorreta ou proxy não configurado

**Solução**:
```bash
# Verificar URL do Supabase
cat .env.local | grep VITE_SUPABASE_URL

# Verificar se o proxy está funcionando
curl -I http://localhost:5173/api/security/me/profile
```

## 9. Testes de integração falham

**Sintoma**: `npm run test` retorna erros

**Causas**:
- Supabase não acessível
- Schema desatualizado
- Variáveis de teste não configuradas

**Solução**:
```bash
# Verificar conexão
supabase db diff

# Rodar teste individual
node --test tests/access.integration.test.js

# Verificar variáveis
cat .env.local | grep TEST_USER_PASSWORD
```

## 10. Dashboard não carrega dados

**Sintoma**: Dashboard mostra zeros ou erro

**Causa**: RPC `dashboard_summary()` não existe ou RLS bloqueia

**Solução**:
```sql
-- Verificar se a RPC existe
SELECT * FROM pg_proc WHERE proname = 'dashboard_summary';

-- Testar diretamente
SELECT * FROM dashboard_summary();
```
