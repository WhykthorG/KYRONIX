# Manutenção: Certificados

## 1. Visão Geral

Emissão e gestão de certificados (declaração, conclusão, histórico).

- **Perfis**: Secretário+ (`CERTIFICATES_WRITE`)
- **Rota**: `/certificates`
- **Complexidade**: Baixa

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Certificates.jsx
    participant Service as supabaseApi
    participant DB as Supabase

    UI->>Service: GET certificates
    Service->>DB: SELECT
    DB-->>Service: Lista
    Service-->>UI: Tabela
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `certificates` | R/W | supabaseApi | Certificados |

## 4. Exemplos de Código

### Auto-geração de series_number
```sql
-- Trigger ou sequência para gerar número único
SELECT COALESCE(MAX(series_number), 0) + 1 FROM certificates;
```

## 5. Interface do Usuário

### Ações
| Botão | Descrição |
|-------|-----------|
| Novo Certificado | Emitir certificado |
| Imprimir | Gerar PDF |

## 6. Erros Comuns e Soluções

### Erro 1: series_number duplicado
- **Solução**: Gerar number único

### Erro 2: issued_by NULL
- **Solução**: Preencher com email do usuário

### Erro 3: Tipo inválido
- **Solução**: Usar: declaracao, conclusao, historico, curso

### Erro 4: student_id inválido
- **Solução**: Verificar existência

### Erro 5: PDF não gera
- **Solução**: Preencher todos os campos

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Certificados/mês | 0-10 | > 20 | > 50 | `certificates` |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar integridade de series_number

## 9. Runbook: Emitir Certificado

**Tempo estimado**: 2 minutos

1. Abrir **Certificados**
2. Clicar em **"+ Novo Certificado"**
3. Selecionar aluno e tipo
4. Preencher título e observações
5. Clicar em **"Emitir"**

## 10. Dependências

- **Depende de**: `students`, `user_profiles`

## 11. LGPD / Privacidade

- **Dados pessoais**: Dados do aluno no certificado

## 12. Backup Específico

- **Tabela**: `certificates`

## 13. Performance e Otimização

- **Índice**: `CREATE INDEX idx_certificates_student ON certificates(student_id);`

## 14. Testes

- **Rodar**: `node --test tests/access.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM certificates;`

## 16. Integrações Externas

- **PDF Generation**: Gerador de PDF

## 17. Comportamento Mobile

- **Disponível**: Sim

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: INSERT em `certificates`
