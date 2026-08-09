# Manutenção: Cursos e Séries

## 1. Visão Geral

Gestão de cursos e suas séries/sequências.

- **Perfis**: Secretário+ (`COURSES_WRITE`)
- **Rota**: `/courses`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Courses.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET courses + series
    Service->>DB: SELECT
    DB-->>Service: Dados
    Service-->>UI: Abas (Cursos/Séries)
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `courses` | R/W | supabaseApi | Cursos |
| `series` | R/W | supabaseApi | Séries |

## 4. Exemplos de Código

### Cursos com Séries
```sql
SELECT c.name, c.status, COUNT(s.id) as series_count
FROM courses c LEFT JOIN series s ON s.course_id = c.id
GROUP BY c.id;
```

## 5. Interface do Usuário

### Abas
| Aba | Conteúdo |
|-----|----------|
| Cursos | Lista de cursos |
| Séries | Séries vinculadas |

## 6. Erros Comuns e Soluções

### Erro 1: Deletar curso com séries
- **Solução**: Deletar séries antes

### Erro 2: Curso sem séries
- **Solução**: Criar séries

### Erro 3: Nome duplicado
- **Solução**: `SELECT name, COUNT(*) FROM courses GROUP BY name HAVING COUNT(*) > 1;`

### Erro 4: Séries com ano inválido
- **Solução**: Usar formato padronizado

### Erro 5: Status inconsistente
- **Solução**: Atualizar séries ao inativar curso

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Cursos ativos | Variável | 0 | 0 | `courses` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar cursos sem séries

## 9. Runbook: Criar Curso

**Tempo estimado**: 3 minutos

1. Abrir **Cursos**
2. Clicar em **"+ Novo Curso"**
3. Preencher: nome, descrição
4. Clicar em **"Salvar"**
5. Adicionar séries

## 10. Dependências

- **Depende de**: Nenhuma

## 11. LGPD / Privacidade

- **Dados pessoais**: Nenhum

## 12. Backup Específico

- **Tabelas**: `courses`, `series`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_courses_status ON courses(status);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM courses;`

## 16. Integrações Externas

- **Nenhuma**

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `courses`, `series`
