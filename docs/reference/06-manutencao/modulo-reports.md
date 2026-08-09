# Manutenção: Relatórios

## 1. Visão Geral

Exportação de dados em XLSX/CSV e geração de PDFs (boletins, listas de presença).

- **Perfis**: Professor+ (`REPORTS_VIEW`), Admin (`SYSTEM_EXPORT`)
- **Rota**: `/reports`
- **Complexidade**: Média

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Reports.jsx
    participant Hook as useQuery
    participant DB as Supabase
    participant Export as ExcelJS/jsPDF

    UI->>Hook: Selecionar tipo de relatório
    Hook->>DB: SELECT dados
    DB-->>Hook: Dados
    Hook-->>UI: Preview + botão exportar

    UI->>Export: Gerar arquivo
    Export-->>UI: Download
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `students` | R | supabaseApi | Dados dos alunos |
| `grades` | R | supabaseApi | Notas |
| `attendance` | R | supabaseApi | Presença |
| `classes` | R | supabaseApi | Turmas |
| `subjects` | R | supabaseApi | Disciplinas |

## 4. Exemplos de Código

### Geração de PDF
```javascript
// jsPDF + html2canvas para PDF
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const generatePDF = async (elementId) => {
  const element = document.getElementById(elementId);
  const canvas = await html2canvas(element);
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF();
  pdf.addImage(imgData, 'PNG', 0, 0);
  pdf.save('relatorio.pdf');
};
```

### Exportação XLSX
```javascript
import ExcelJS from 'exceljs';

const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet('Notas');
sheet.addRow(['Aluno', 'Nota', 'Bimestre']);
// ... dados
await workbook.xlsx.writeFile('notas.xlsx');
```

## 5. Interface do Usuário

### Tipos de Relatório
| Tipo | Conteúdo |
|------|----------|
| Boletim | Notas do aluno por bimestre |
| Lista de Presença | Presença por turma/data |
| Lista de Alunos | Dados cadastrais |
| Estatísticas | Gráficos e métricas |

## 6. Erros Comuns e Soluções

### Erro 1: PDF vazio
- **Causa técnica**: Filtro retorna 0 registros
- **Solução**: Verificar filtros e dados

### Erro 2: XLSX com formatação errada
- **Causa técnica**: Colunas misturadas
- **Solução**: Verificar mapeamento

### Erro 3: Timeout na exportação
- **Causa técnica**: Muitos registros (>10000)
- **Solução**: Adicionar filtros ou usar lotes

### Erro 4: Boletim incompleto
- **Causa técnica**: `refresh_report_card()` não rodou
- **Solução**: `SELECT refresh_report_card();`

### Erro 5: CSV com encoding errado
- **Causa técnica**: UTF-8 não preservado
- **Solução**: Adicionar BOM

### Erro 6: Relatório de presença com dados faltantes
- **Causa técnica**: Dias sem chamada
- **Solução**: Preencher chamadas faltantes

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Relatórios/mês | 10-50 | > 100 | > 200 | audit_logs |

## 8. Checklist de Manutenção

### Mensal
- [ ] Verificar `refresh_report_card()` rodou
- [ ] Revisar relatórios mais gerados

## 9. Runbook: Gerar Boletim do Aluno

**Tempo estimado**: 3 minutos

1. Abrir **Relatórios**
2. Selecionar **Tipo**: Boletim
3. Selecionar **Aluno**
4. Clicar em **"Gerar"**
5. Baixar PDF

## 10. Dependências

- **Depende de**: `students`, `grades`, `attendance`, `classes`, `subjects`

## 11. LGPD / Privacidade

- **Dados pessoais**: Notas e presença (dados sensíveis)

## 12. Backup Específico

- **Tabelas**: Nenhuma (apenas leitura)

## 13. Performance e Otimização

- **Cache**: TanStack Query
- **Otimização**: Usar view materializada `mv_student_report_card`

## 14. Testes

- **Rodar**: `node --test tests/pdf-reports.integration.test.js`

## 15. Migração de Dados

- **N/A**: Apenas leitura

## 16. Integrações Externas

- **PDF**: jsPDF + html2canvas
- **XLSX**: ExcelJS

## 17. Comportamento Mobile

- **Restrição**: PDF generation pode falhar em mobile

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant

## 19. Logs e Auditoria

- **Eventos logados**: SELECT em múltiplas tabelas (via RLS)
