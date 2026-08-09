# Erros de Build

## npm install falha

### ERESOLVE unable to resolve dependency tree

**Causa**: Conflito de versões entre dependências

**Solução**:
```bash
# Forçar resolução
npm install --legacy-peer-deps

# Ou limpar e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### ENOENT no such file or directory

**Causa**: Arquivo ou diretório não encontrado durante instalação

**Solução**:
```bash
# Limpar cache npm
npm cache clean --force

# Reinstalar
rm -rf node_modules
npm install
```

---

## npm run build falha

### Module not found: Can't resolve '@/...'

**Causa**: Path alias não configurado

**Solução**: Verificar `jsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./frontend/src/*"]
    }
  }
}
```

### Out of memory

**Causa**: Build excedendo memória do Node

**Solução**:
```bash
# Aumentar memória do Node
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Unexpected token '<'

**Causa**: Vite retornando HTML em vez de JS (rota não existe)

**Solução**: Verificar que todos os imports apontam para arquivos existentes.

---

## npm run lint falha

### unused-imports/no-unused-imports

**Sintoma**: Imports não utilizados

**Solução**: Remover imports não usados ou adicionar `_` prefix (para imports intencionais).

### react-hooks/rules-of-hooks

**Sintoma**: Hook chamado condicionalmente

**Solução**: Mover hook para fora de condicionais ou extrair componente.

---

## Vite Dev Server

### Port 5173 already in use

**Solução**:
```bash
# Encontrar processo na porta
netstat -ano | findstr :5173

# Matar processo
taskkill /PID <pid> /F

# Ou usar outra porta
npx vite --port 5174
```

### HMR not working

**Solução**:
```bash
# Limpar cache do Vite
rm -rf node_modules/.vite

# Restart dev server
npm run dev
```
