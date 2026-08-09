# Manutenção: Chamada por Aula

## 1. Visão Geral

Registro de presença por aula (lesson-level) com janelas de tempo, justificativas, e integração com horário. Professores marcam presença; alunos veem histórico.

- **Perfis**: Professor (`ATTENDANCE_WRITE`), Aluno (visualização)
- **Rota**: `/attendance`
- **Complexidade**: Alta

## 2. Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as Attendance.jsx
    participant Hook as useQuery/useMutation
    participant Service as attendanceClient.js
    participant API as /api/attendance/lesson
    participant DB as Supabase

    UI->>Hook: Selecionar turma + data + aula
    Hook->>Service: GET attendance?class_id=X&date=Y
    Service->>DB: SELECT attendance
    DB-->>Service: Lista
    Service-->>UI: Tabela de presença

    UI->>Hook: Salvar presença
    Hook->>Service: POST /api/attendance/lesson
    Service->>API: Request com entries[]
    API->>DB: UPSERT attendance (com validação)
    DB-->>API: { savedCount, lateEdit }
    API-->>Hook: Resultado
    Hook-->>UI: Toast com contagem
```

## 3. Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `attendance` | R/W | API /attendance/lesson | Registros de presença |
| `classes` | R | supabaseApi | Seleção de turma |
| `subjects` | R | supabaseApi | Seleção de disciplina |
| `students` | R | supabaseApi | Lista de alunos da turma |
| `teachers` | R | supabaseApi | Verificação de autorização |
| `schedules` | R | supabaseApi | Slot de horário |

## 4. Exemplos de Código

### Modo Fallback de Schedule (CENÁRIO NÃO DOCUMENTADO)
```javascript
// frontend/src/pages/Attendance.jsx — Quando não há horário configurado
const lessonWindow = useMemo(() => {
  if (!schedules || schedules.length === 0) {
    return {
      state: 'UNAVAILABLE',
      // "Sem horário configurado para esta aula;
      //  a trava institucional NÃO será aplicada"
      message: 'Modo manual — sem trava de horário'
    };
  }
  // ... lógica normal de janela
}, [schedules, currentLessonIndex]);
```

### Dialog de Justificativa Obrigatória
```javascript
// Quando janela está LATE e professor tenta salvar:
if (lessonWindow.state === 'LATE' && !justification) {
  setShowJustificationDialog(true);
  // Modal exige justificativa antes de salvar
  return;
}
```

### Campo attendanceNotes (NÃO DOCUMENTADO)
```javascript
// Campo de notas adicionais na chamada:
<textarea
  value={attendanceNotes}
  onChange={(e) => setAttendanceNotes(e.target.value)}
  placeholder="Observações da aula..."
/>
// Salvo em attendance.notes
```

## 5. Interface do Usuário

### Navegação
1. Desktop → **Chamada**
2. Selecionar **Turma** → **Disciplina** → **Data** → **Aula (1-12)**

### Janela de Tempo
| Estado | Cor | Significado | Ação |
|--------|-----|-------------|------|
| `UNAVAILABLE` | Cinza | Sem horário configurado | Modo manual, sem trava |
| `UPCOMING` | Azul | Aula ainda não começou | Aguardar |
| `OPEN` | Verde | Dentro do horário | Pode registrar |
| `LATE` | Vermelho | Após o horário | Requer justificativa |

### Ações
| Botão | Descrição |
|-------|-----------|
| Salvar | Salva presença (pode exigir justificativa) |
| Presentes Todos | Marca todos como presentes |
| Ausentes Todos | Marca todos como ausentes |
| Calendário | Mostra dias completos (verde) e parciais (amarelo) |

### Calendário Mensal
- **Verde**: Dia com chamada completa
- **Amarelo**: Dia com chamada parcial
- **Sem cor**: Sem chamada registrada

## 6. Erros Comuns e Soluções

### Erro 1: "Professor not authorized"
- **Causa técnica**: Professor não é o titular da disciplina/turma
- **Sintoma visível**: Erro 403 ao salvar
- **Código de erro**: HTTP 403
- **Impacto**: Professor não consegue registrar presença
- **Solução passo-a-passo**:
  1. Verificar vinculação: `SELECT teacher_ids FROM classes WHERE id = 'xxx'`
  2. Verificar disciplina: `SELECT teacher_id FROM schedules WHERE class_id = 'xxx' AND subject_id = 'yyy'`
  3. Vincular professor se necessário
- **SQL de diagnóstico**:
  ```sql
  SELECT t.full_name, t.id as teacher_id
  FROM teachers t
  WHERE 'uuid-prof' = ANY(
    SELECT unnest(teacher_ids) FROM classes WHERE id = 'xxx'
  );
  ```
- **Verificação no Dashboard**: Classes → Verificar teacher_ids
- **Prevenção**: Vincular professor à turma antes de usar módulo
- **Se não resolver**: Contactar coordenador para vinculação

### Erro 2: "Late edit requires justification"
- **Causa técnica**: Professor tenta editar presença de aula passada (>30 min após horário)
- **Sintoma visível**: Modal de justificativa aparece
- **Código de erro**: Validação server-side
- **Impacto**: Edição bloqueada sem justificativa
- **Solução passo-a-passo**:
  1. Preencher campo "Justificativa" no modal
  2. Clicar "Confirmar"
  3. Justificativa será gravada em `attendance.justification`
- **SQL de diagnóstico**:
  ```sql
  -- Presenças com justificativa
  SELECT student_id, status, justification, created_at
  FROM attendance
  WHERE class_id = 'xxx' AND date = '2026-07-25'
  AND justification IS NOT NULL;
  ```
- **Verificação no Dashboard**: Attendance → Filtrar por data → Verificar campo justificativa
- **Prevenção**: Registrar presença no horário da aula
- **Se não resolver**: Verificar timezone do sistema

### Erro 3: Lista de alunos vazia
- **Causa técnica**: Turma não tem alunos vinculados (`current_class_id` NULL)
- **Sintoma visível**: Tabela de presença vazia
- **Código de erro**: Query retorna 0 registros
- **Impacto**: Professor não consegue registrar presença
- **Solução passo-a-passo**:
  1. Verificar: `SELECT COUNT(*) FROM students WHERE current_class_id = 'xxx'`
  2. Se 0, matricular alunos via módulo de matrícula
  3. Verificar que alunos têm `enrollment_status = 'ativo'`
- **SQL de diagnóstico**:
  ```sql
  -- Alunos na turma
  SELECT full_name, enrollment_status, current_class_id
  FROM students
  WHERE current_class_id = 'xxx';
  ```
- **Verificação no Dashboard**: Students → Filtrar por turma
- **Prevenção**: Matricular alunos antes de usar módulo de chamada
- **Se não resolver**: Verificar se `current_class_id` está correto

### Erro 4: Presença não salva para todos os alunos
- **Causa técnica**: Timeout, erro parcial, ou `Promise.all` com falha em uma operação
- **Sintoma visível**: `savedCount` < total de alunos
- **Código de erro**: Resposta parcial da API
- **Impacto**: Presença incompleta
- **Solução passo-a-passo**:
  1. Verificar quais foram salvos: `SELECT student_id, status FROM attendance WHERE class_id = 'xxx' AND date = '2026-07-25'`
  2. Identificar faltantes
  3. Re-salvar para os faltantes individualmente
- **SQL de diagnóstico**:
  ```sql
  -- Alunos sem presença registrada hoje
  SELECT s.full_name
  FROM students s
  WHERE s.current_class_id = 'xxx'
  AND s.id NOT IN (
    SELECT student_id FROM attendance
    WHERE class_id = 'xxx' AND date = '2026-07-25'
  );
  ```
- **Verificação no Dashboard**: Attendance → Verificar contagem de registros
- **Prevenção**: Salvar em lotes menores (< 30 alunos)
- **Se não resolver**: Verificar timeout da API e aumentar se necessário

### Erro 5: Horário não encontrado
- **Causa técnica**: Não existe entry em `schedules` para aquele dia/hora/aula
- **Sintoma visível**: Erro "Schedule slot not found" ou modo UNAVAILABLE
- **Código de erro**: Query retorna NULL
- **Impacto**: Trava de horário desabilitada (modo manual)
- **Solução passo-a-passo**:
  1. Verificar: `SELECT * FROM schedules WHERE class_id = 'xxx' AND is_active = true`
  2. Se vazio, criar horário via Schedule Planner
  3. OU usar modo manual (sem trava)
- **SQL de diagnóstico**:
  ```sql
  -- Horários da turma
  SELECT day_of_week, start_time, end_time, subject_id, teacher_id
  FROM schedules
  WHERE class_id = 'xxx' AND is_active = true
  ORDER BY day_of_week, start_time;
  ```
- **Verificação no Dashboard**: Schedule Planner → Verificar horários publicados
- **Prevenção**: Publicar horário antes de usar módulo de chamada
- **Se não resolver**: Criar schedule entry manualmente

### Erro 6: Data incorreta
- **Causa técnica**: Timezone ou input de data errado (ex: DD/MM vs MM/DD)
- **Sintoma visível**: Presença registrada em dia errado
- **Código de erro**: Formato de data inválido
- **Impacto**: Dados inconsistentes
- **Solução passo-a-passo**:
  1. Verificar formato: `YYYY-MM-DD`
  2. Verificar timezone: `SELECT now(), current_setting('timezone');`
  3. Ajustar data correta
- **SQL de diagnóstico**:
  ```sql
  -- Presenças com data suspeita
  SELECT student_id, date, created_at
  FROM attendance
  WHERE date < '2026-01-01' OR date > CURRENT_DATE + 1;
  ```
- **Verificação no Dashboard**: App Settings → Verificar timezone
- **Prevenção**: Usar date picker em vez de input manual
- **Se não resolver**: Configurar timezone no Supabase Dashboard

### Erro 7: Aluno não pertence à turma
- **Causa técnica**: Aluno foi transferido mas registro antigo permanece
- **Sintoma visível**: Erro de validação ao salvar
- **Código de erro**: FK constraint ou validação server-side
- **Impacto**: Presença não salva para aluno específico
- **Solução passo-a-passo**:
  1. Verificar turma atual: `SELECT current_class_id FROM students WHERE id = 'xxx'`
  2. Se turma errada, atualizar: `UPDATE students SET current_class_id = 'nova-turma' WHERE id = 'xxx'`
- **SQL de diagnóstico**:
  ```sql
  -- Alunos com turma inconsistente
  SELECT s.full_name, s.current_class_id, a.class_id as attendance_class
  FROM students s
  JOIN attendance a ON a.student_id = s.id
  WHERE s.current_class_id != a.class_id;
  ```
- **Verificação no Dashboard**: Students → Verificar current_class_id
- **Prevenção**: Transferir aluno corretamente via módulo de matrícula
- **Se não resolver**: Corrigir `current_class_id` manualmente

### Erro 8: Relatório de presença incorreto
- **Causa técnica**: Dados duplicados ou ausentes afetam contagem
- **Sintoma visível**: Contagem errada de faltas no boletim
- **Código de erro**: Lógica de agregação incorreta
- **Impacto**: Boletim com dados errados
- **Solução passo-a-passo**:
  1. Verificar duplicatas
  2. Deletar registros duplicados
  3. Rodar `refresh_report_card()`
- **SQL de diagnóstico**:
  ```sql
  -- Presenças duplicadas
  SELECT student_id, date, lesson_number, COUNT(*)
  FROM attendance
  GROUP BY student_id, date, lesson_number
  HAVING COUNT(*) > 1;
  ```
- **Verificação no Dashboard**: SQL Editor → Rodar query
- **Prevenção**: Usar UPSERT em vez de INSERT
- **Se não resolver**: Adicionar constraint UNIQUE

### Erro 9: View materializada desatualizada
- **Causa técnica**: `refresh_report_card()` não rodou
- **Sintoma visível**: Boletim com dados antigos de presença
- **Código de erro**: View materializada stale
- **Impacto**: Relatórios incorretos
- **Solução passo-a-passo**:
  1. Rodar: `SELECT refresh_report_card()`
  2. Verificar dados atualizados
- **SQL de diagnóstico**:
  ```sql
  SELECT relname, last_refresh FROM pg_stat_user_tables
  WHERE relname = 'mv_student_report_card';
  ```
- **Verificação no Dashboard**: Database → Materialized Views
- **Prevenção**: Rodar refresh após cada chamada
- **Se não resolver**: Refazer view

### Erro 10: Modo fallback silencioso (CENÁRIO NÃO DOCUMENTADO)
- **Causa técnica**: Quando não há `schedules` para a data, o sistema entra em "modo manual" sem aviso
- **Sintoma visível**: Estado `UNAVAILABLE` — trava de horário desabilitada
- **Código de erro**: Não é erro — é comportamento intencional
- **Impacto**: Professor pode registrar presença em horário errado
- **Solução passo-a-passo**:
  1. Verificar se há horário configurado
  2. Se não, criar horário via Schedule Planner
  3. OU aceitar modo manual e registrar justificativa
- **SQL de diagnóstico**:
  ```sql
  -- Horários para a data selecionada
  SELECT * FROM schedules
  WHERE class_id = 'xxx'
  AND day_of_week = EXTRACT(DOW FROM '2026-07-25'::date);
  ```
- **Verificação no Dashboard**: Schedule Planner → Verificar horários
- **Prevenção**: Sempre publicar horário antes de usar chamada
- **Se não resolver**: Criar schedule entry para o dia da semana

## 7. Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Presença média | > 85% | 70-85% | < 70% | `attendance` |
| Aulas sem chamada | 0 | > 2/semana | > 5/semana | `attendance` |
| Atrasos | < 5% | 5-15% | > 15% | `attendance` |

## 8. Checklist de Manutenção

### Diária
- [ ] Verificar aulas sem chamada registrada para hoje
- [ ] Verificar `observability_logs` por erros

### Semanal
- [ ] Verificar taxa de presença por turma
- [ ] Revisar justificativas pendentes
- [ ] Verificar presenças duplicadas

### Mensal
- [ ] Rodar `refresh_report_card()`
- [ ] Auditar dias sem chamada
- [ ] Verificar consistência com horários

## 9. Runbook: Registrar Chamada Completa

**Pré-requisitos**: Turma com alunos, disciplina vinculada, horário publicado
**Tempo estimado**: 5 minutos

1. Abrir **Chamada**
2. Selecionar **Turma** → **Disciplina** → **Data** → **Aula**
3. Verificar que janela está **OPEN** (verde)
4. Clicar em **"Presentes Todos"** ou marcar individualmente
5. Ajustar ausentes e atrasados
6. Clicar em **"Salvar"**
7. Verificar toast: "X presenças salvas"
8. Se janela **LATE**: preencher justificativa no modal

## 10. Dependências

- **Depende de**: `students`, `classes`, `subjects`, `teachers`, `schedules`, `shared/src/contracts/attendance.js`
- **Dependem deste**: `AcademicRecord`, `Reports`, `GuardianPortal`, `StudentAttendance`, `Dashboard`

## 11. LGPD / Privacidade

- **Dados pessoais**: Presença de alunos (dados sensíveis — localização/ausência)
- **Base legal**: Obrigação legal de registro escolar
- **Retenção**: Presenças devem ser mantidas por no mínimo 5 anos
- **Exclusão**: Não excluir — usar justificativa para ausências
- **Direitos do titular**: Aluno pode solicitar relatório de presença

## 12. Backup Específico

- **Tabela**: `attendance`
- **Comando**: `pg_dump -t attendance > backup_attendance_$(date +%Y%m%d).sql`
- **Frequência**: Semanal

## 13. Performance e Otimização

- **Query lenta**: Listar presenças com JOIN em students
- **Índice**: `CREATE INDEX idx_attendance_class_date ON attendance(class_id, date);`
- **Cache**: TanStack Query com key `['attendance', classId, date]`
- **Paginação**: Virtualização para listas > 30 alunos

## 14. Testes

- **Testes**: `tests/attendance.integration.test.js`, `tests/attendance-contracts.test.js`
- **Rodar**: `node --test tests/attendance.integration.test.js`

## 15. Migração de Dados

- **Exportar**: `SELECT * FROM attendance WHERE date BETWEEN 'X' AND 'Y' INTO OUTFILE 'attendance_export.csv';`
- **Importar**: `COPY attendance FROM 'attendance_import.csv' WITH CSV HEADER;`

## 16. Integrações Externas

- **Nenhuma integração externa** — dados ficam no Supabase
- **Exportação CSV**: Via módulo Reports

## 17. Comportamento Mobile

- **Disponível**: Sim, via Mobile Shell
- **Funcionalidade**: Registro de presença simplificado
- **Restrição**: Calendário mensal pode não ser visualizado corretamente

## 18. Acessibilidade

- **WCAG**: Parcialmente compliant
- **Navegação por teclado**: Funcional
- **Screen reader**: Labels nos campos de presença
- **Contraste**: Cores de janela (verde/vermelho/azul/cinza) verificadas

## 19. Logs e Auditoria

- **Eventos logados**: INSERT, UPDATE em `attendance`
- **Query de auditoria**:
  ```sql
  SELECT al.action, al.actor_email, al.changed_fields, al.created_at
  FROM audit_logs al
  WHERE al.entity_table = 'attendance'
  AND al.created_at > NOW() - INTERVAL '7 days'
  ORDER BY al.created_at DESC;
  ```
- **Retenção**: Indefinida
