# Manutenção: Diário de Classe

## 1. Visão Geral

Registro eletrônico de aulas do professor. Criação de plano de aula, registro de presença, e anexos.

- **Perfis**: Professor (`DIARY_WRITE`)
- **Rota**: `/diary`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Diary.jsx
    participant Hook as useMutation
    participant Storage as Supabase Storage
    participant DB as Supabase

    UI->>Hook: Criar entrada do diário
    Hook->>DB: INSERT class_diary
    DB-->>Hook: Resultado
    Hook-->>UI: Toast

    UI->>Storage: Upload anexo
    Storage-->>UI: URL assinada
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `class_diary` | R/W | supabaseApi | Entradas do diário |
| `lesson_plans` | R/W | supabaseApi | Planos de aula |
| `classes` | R | supabaseApi | Turma |

## 4. Exemplos de Código

### Limpeza de Arquivos no Cancel
```javascript
// Ao cancelar, limpa arquivos uploaded mas não salvos
const handleCancel = async () => {
  const removedFiles = diffRemovedStorageFileReferences(initialFiles, currentFiles);
  await Promise.all(removedFiles.map(f => deleteFile(f.path)));
};
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Nova Entrada | Criar registro de aula |
| Plano de Aula | Criar/reutilizar plano |
| Anexar | Upload de arquivo |

## 6. Erros Comuns e Soluções

### Erro 1: Upload de anexo falha
- **Causa técnica**: Arquivo > 10MB ou MIME type não suportado
- **Solução**: Usar PDF, DOC, DOCX com <10MB

### Erro 2: Presença não registrada
- **Causa técnica**: `attendance_registered = false`
- **Solução**: Marcar checkbox ou integrar com Attendance

### Erro 3: Plano de aula não salva
- **Causa técnica**: Campos obrigatórios faltando
- **Solução**: Preencher `title` e `subject_id`

### Erro 4: Attachment cleanup no cancel
- **Causa técnica**: Arquivo uploaded mas operação cancelada
- **Solução**: Usar `diffRemovedStorageFileReferences`

### Erro 5: Date overflow
- **Causa técnica**: Muitas entradas no mesmo dia
- **Solução**: Verificar UNIQUE constraint

### Erro 6: Conteúdo vazio
- **Causa técnica**: Campos `content` NOT NULL
- **Solução**: Preencher conteúdo da aula

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Entradas por semana | 5-20 | < 3 | 0 | `class_diary` |

## 8. Checklist de Manutenção

### Semanal
- [ ] Verificar diários sem conteúdo

## 9. Runbook: Criar Entrada do Diário

**Tempo estimado**: 5 minutos

1. Abrir **Diário**
2. Selecionar Turma + Disciplina + Data
3. Preencher conteúdo da aula
4. Opcionalmente, vincular plano de aula
5. Anexar arquivos se necessário
6. Clicar em **"Salvar"**

## 10. Dependências

- **Depende de**: `classes`, `subjects`, `teachers`

## 11. LGPD / Privacidade

- **Dados pessoais**: Conteúdo pedagógico (não sensível)

## 12. Backup Específico

- **Tabelas**: `class_diary`, `lesson_plans`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_diary_teacher_date ON class_diary(teacher_id, date);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM class_diary WHERE teacher_id = 'xxx';`

## 16. Integrações Externas

- **Storage**: Upload de anexos

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `class_diary`
