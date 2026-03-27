# 📋 GUIA DE IMPLEMENTAÇÃO DAS CORREÇÕES

**Data:** 20/03/2026  
**Objetivo:** Tornar o MVP estável, sem telas brancas, com feedback visual e paginação  
**Tempo estimado:** 8-12 horas

---

## ✅ CHECKLIST DE IMPLEMENTAÇÃO

### ✓ JÁ IMPLEMENTADO
- [x] ErrorBoundary global em App.jsx
- [x] Store Zustand (windowStore) para Desktop
- [x] Hooks de formulário (useFormSubmit, useFormValidation)
- [x] Componentes de feedback (FormFeedback, SubmitButton)
- [x] Exemplos prontos (StudentFormExample, PaginatedListExample)
- [x] Validador de CPF (já existia)
- [x] Documentação de migração para Edge Functions

### 🔄 AGORA FAZER
- [ ] Integrar ErrorBoundary em componentes críticos
- [ ] Usar paginação em todas as listas
- [ ] Adicionar feedback visual em formulários
- [ ] Remover credenciais de teste
- [ ] Testar sistema completo

---

## 🚀 PASSO 1: Integração Rápida em Componentes Existentes

### 1.1 Exemplo: Formulário de Usuário (UserManagement.jsx)

**ANTES:**
```jsx
const [formData, setFormData] = useState({...});
const [isLoading, setIsLoading] = useState(false);

const handleSave = async () => {
  setIsLoading(true);
  try {
    await api.save(formData);
    // ❌ Sem feedback ao usuário
  } catch (err) {
    alert(err.message); // ❌ UX ruim
  }
};
```

**DEPOIS:**
```jsx
import { useFormSubmit } from '@/hooks/useFormSubmit';
import { FormFeedback, SubmitButton } from '@/components/common/FormFeedback';

const { isLoading, error, success, submitForm } = useFormSubmit({
  successMessage: 'Usuário salvo com sucesso!',
  onSuccess: () => {
    // Limpar formulário
  }
});

const handleSave = async () => {
  await submitForm(async () => {
    await api.save(formData);
  });
};

// No JSX:
return (
  <form onSubmit={handleSave}>
    {/* campos */}
    <FormFeedback isLoading={isLoading} error={error} success={success} />
    <SubmitButton isLoading={isLoading} success={success}>
      Salvar Usuário
    </SubmitButton>
  </form>
);
```

---

### 1.2 Exemplo: Lista de Componentes (Students.jsx)

**ANTES:**
```jsx
const { data: students = [] } = useQuery({
  queryKey: ['students'],
  queryFn: () => StudentApi.list() // ❌ CARREGA TUDO!
});

return (
  <DataTable data={students} columns={columns} />
);
```

**DEPOIS:**
```jsx
import { usePaginatedQuery } from '@/hooks/usePaginatedQuery';

const {
  items: students,
  isLoading,
  error,
  currentPage,
  totalPages,
  setPage,
} = usePaginatedQuery('students', {
  searchFields: ['name', 'email'],
  orderBy: 'created_at',
});

return (
  <>
    <DataTable data={students} columns={columns} />
    {totalPages > 1 && (
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    )}
  </>
);
```

---

### 1.3 Exemplo: Validação de CPF (SectionPersonal.jsx)

**ANTES:**
```jsx
<Input
  type="text"
  value={cpf}
  onChange={(e) => setCpf(e.target.value)}
  placeholder="000.000.000-00"
/>
// ❌ Sem máscara, sem validação → usuário digita qualquer coisa
```

**DEPOIS:**
```jsx
import { CPFInput } from '@/components/common/ValidatedInput';

<CPFInput
  value={cpf}
  onChange={(formatted) => setCpf(formatted)}
  label="CPF"
  required
/>
// ✅ Máscara automática, validação, feedback visual
```

---

## 🔒 PASSO 2: Segurança - Remover Credenciais de Teste

### 2.1 Deletar arquivo inseguro
```bash
# ❌ Deletar
rm credenciais_teste.md

# ✓ Adicionar ao gitignore
echo "**/credenciais_teste.md" >> .gitignore
```

### 2.2 Remover do Git History
```bash
# Se arquivo já foi versionado, remover do histórico
git filter-branch --tree-filter 'rm -f credenciais_teste.md' HEAD

# Ou usar bfg (mais rápido)
bfg --delete-files credenciais_teste.md
```

### 2.3 Gerar credenciais automaticamente (script)
```javascript
// scripts/generate_test_profiles.js (melhorado)
import { createClient } from '@supabase/supabase-js';

const profiles = [
  { email: 'admin@teste.com', password: generateSecurePassword(), role: 'admin' },
  { email: 'teacher@teste.com', password: generateSecurePassword(), role: 'teacher' },
  { email: 'student@teste.com', password: generateSecurePassword(), role: 'student' },
];

// Escrever APENAS em stdout ou .env temp (não commitar)
console.log('CREDENCIAIS GERADAS (anote e delete depois):');
profiles.forEach(p => {
  console.log(`${p.role}: ${p.email} / ${p.password}`);
});
```

---

## 🧪 PASSO 3: Testar Tudo

### 3.1 Testar Error Boundary
```jsx
// Em um componente qualquer, adicione erro intencional para testar:
throw new Error('Erro de teste!');
// Deve exibir tela de erro bonita, não branca
```

### 3.2 Testar Paginação
```
✓ Abrir Students.jsx
✓ Deve exibir contagem total no topo
✓ Clicar "Próxima" deve carregar nova página
✓ Tabela não deve ficar em branco durante carregamento
✓ Campo de busca deve filtrar em tempo real
```

### 3.3 Testar Feedback de Formulário
```
✓ Clicar salvar deve mostrar "Salvando..."
✓ Após salvar, deve mostrar "Salvo com sucesso!"
✓ Se erro, deve exibir mensagem em vermelho
✓ Botão deve ficar disabled durante submit
```

### 3.4 Testar CPF
```
✓ Digitar "12345678901" → deve formatar para "123.456.789-01"
✓ CPF inválido "111.111.111-11" → deve mostrar erro
✓ CPF válido → deve mostrar ✓ verde
```

---

## 📝 PASSO 4: Checklist de Produção

```
SEGURANÇA:
- [ ] credenciais_teste.md deletado
- [ ] VITE_SUPABASE_SERVICE_ROLE_KEY removido do .env.local
- [ ] .gitignore atualizado
- [ ] Nenhuma senha / chave em arquivos

ESTABILIDADE:
- [ ] ErrorBoundary envolvendo AppShell
- [ ] Nenhuma tela branca em erros
- [ ] Todos os fetch/API calls com try/catch
- [ ] Tratamento de erro genérico (não expõe estrutura)

UX/UI:
- [ ] Todos os forms com feedback (loading/success/error)
- [ ] Botões desabilitados durante submit
- [ ] Mensagens de validação claras
- [ ] Paginação em listas com >100 registros

PERFORMANCE:
- [ ] Paginação implementada (Page size = 50)
- [ ] Nenhuma query sem limit
- [ ] Lazy load em listas grandes
- [ ] Cache ativo (React Query staleTime)

ACESSIBILIDADE:
- [ ] Labels em todos os inputs
- [ ] Mensagens de erro visíveis
- [ ] Contraste >= 4.5:1 (AA)
- [ ] Navegação via keyboard funciona

TESTES:
- [ ] Abrir sistema pela primeira vez → sem erros
- [ ] Criar novo usuário → feedback clear
- [ ] Listar 1000 alunos → não trava
- [ ] Desconectar e reconectar → funciona
- [ ] F5 durante operação → não quebra
```

---

## 🎯 PRIORIZAÇÃO

### Semana 1 (CRÍTICO)
- [ ] ErrorBoundary
- [ ] Remover credenciais
- [ ] Feedback em formulários (main ones)
- [ ] CPF validation integrado

### Semana 2 (IMPORTANTE)
- [ ] Paginação em Students/Teachers/Classes
- [ ] Edge Functions para admin operations
- [ ] CSP headers no Nginx

### Semana 3 (BOM TER)
- [ ] Audit logging
- [ ] RLS policies refinement
- [ ] Melhorias de UX

---

## 📚 REFERÊNCIAS

- `src/components/common/ErrorBoundary.jsx` - como usar
- `src/hooks/useFormSubmit.js` - validação e feedback
- `src/components/common/FormFeedback.jsx` - componentes visuais
- `src/lib/stores/windowStore.js` - Zustand para estado
- `MIGRATION_ADMIN_TO_EDGE_FUNCTION.md` - segurança

---

## 🤝 SUPORTE

Se encontrar problemas:

1. **Tela branca?** → Verificar ErrorBoundary em App.jsx
2. **CPF não formata?** → Verificar se usando `CPFInput`, não `Input` simples
3. **Botão carrega eternamente?** → Verificar try/catch em API call
4. **Paginação lenta?** → Verificar índices em DB (schema.sql)

---

**Próximo passo:** Implementar as mudanças seguindo a priorização de Semana 1.
