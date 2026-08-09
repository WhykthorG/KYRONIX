# Manutenção: Storage / Uploads

## 1. Visão Geral

Upload e gestão de arquivos no Supabase Storage (bucket privado).

- **Perfis**: Todos autenticados (com restrições por perfil)
- **Rota**: Global (usado por vários módulos)
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Componente
    participant Service as supabaseApi
    participant Storage as Supabase Storage
    participant DB as storage.objects

    UI->>Service: Upload arquivo
    Service->>Storage: upload(path, file)
    Storage->>DB: INSERT storage.objects
    DB-->>Storage: URL
    Storage-->>Service: URL assinada
    Service-->>UI: path salvo
```

## 3. Tabelas Envolvidas

| Recurso | Operação | Via | Descrição |
|---------|----------|-----|-----------|
| `storage.objects` | R/W | Supabase Storage API | Arquivos |
| `storage.buckets` | R | Supabase Dashboard | Configuração |

## 4. Exemplos de Código

### Upload com Validação
```javascript
const { data, error } = await supabase.storage
  .from('project-wg-files')
  .upload(`${path}/${fileName}`, file, {
    contentType: file.type,
    upsert: false
  });
```

### URL Assinada
```javascript
const { data } = await supabase.storage
  .from('project-wg-files')
  .createSignedUrl(path, 3600); // 1 hora
```

### Validação de Path
```sql
-- storage_extract_known_path()
-- Retorna: 'attachments', 'submissions', 'diary', etc.
SELECT storage_extract_known_path('attachments/uuid/file.pdf');
```

## 5. Interface do Usuário

### Paths Permitidos
| Path | Perfil | Descrição |
|------|--------|-----------|
| `attachments/{uid}/` | Staff | Documentos de alunos |
| `submissions/{uid}/` | Aluno | Entregas de tarefas |
| `diary/` | Professor | Diário de classe |
| `chat-voice/direct/{email}/` | Todos | Áudio do chat |
| `chat-recordings/recordings/{sid}/` | Todos | Gravações |

## 6. Erros Comuns e Soluções

### Erro 1: Upload falha (MIME type)
- **Causa**: Tipo não permitido
- **Solução**: Usar tipos permitidos (PDF, DOC, imagens)

### Erro 2: Upload falha (tamanho)
- **Causa**: Arquivo > limite
- **Solução**: Reduzir tamanho

### Erro 3: Path traversal detectado
- **Causa**: Filename contém `../`
- **Solução**: Usar nomes limpos

### Erro 4: RLS bloqueia acesso
- **Causa**: Usuário sem permissão para o path
- **Solução**: Verificar RLS policies

### Erro 5: Arquivo não encontrado
- **Causa**: Path incorreto ou deletado
- **Solução**: Verificar path no banco

### Erro 6: URL assinada expirada
- **Causa**: TTL expirado (1 hora)
- **Solução**: Gerar nova URL

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Uploads/dia | 10-50 | > 100 | > 200 | storage.objects |
| Espaço usado | < 5GB | > 10GB | > 20GB | Supabase Dashboard |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar uso de espaço
- [ ] Limpar arquivos órfãos

## 9. Runbook: Verificar Storage

**Tempo estimado**: 3 minutos

1. Acessar Supabase Dashboard → Storage
2. Verificar bucket `project-wg-files`
3. Verificar uso de espaço
4. Verificar políticas RLS

## 10. Dependências

- **Depende de**: Supabase Storage

## 11. LGPD / Privacidade

- **Dados pessoais**: Arquivos de alunos (documentos, fotos)
- **Base legal**: Necessidade operacional
- **Retenção**: Conforme política de retenção

## 12. Backup Específico

- **Bucket**: `project-wg-files`
- **Nota**: Supabase não tem backup automático de storage

## 13. Performance e Otimização

- **Cache**: URLs assinadas com TTL
- **Compressão**: Supabase aplica automaticamente

## 14. Testes

- **Rodar**: `node --test tests/storage.integration.test.js`

## 15. Migração de Dados

- **Exportar**: Usar Supabase Storage API
- **Importar**: Usar Supabase Storage API

## 16. Integrações Externas

- **Supabase Storage**: Backend de armazenamento

## 17. Comportamento Mobile

- **Disponível**: Sim
- **Upload**: Funcional via input file

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: Uploads em `audit_logs` (via triggers)
