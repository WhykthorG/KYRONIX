# Manutenção: Planejador de Horários

## Visão Geral

O módulo mais complexo do sistema. Gera automaticamente horários escolares com algoritmo de otimização. Gerencia turnos, ambientes, grade curricular, disponibilidade de professores, conflitos e sugestões.

- **Perfis**: Coordenador (`SCHEDULES_MANAGE`), Professor (`SCHEDULES_RESPOND`)
- **Rota**: `/schedule-planner`
- **Complexidade**: Muito Alta

## Fluxo de Dados

```mermaid
sequenceDiagram
    participant UI as SchedulePlanner.jsx
    participant Hook as useQuery/useMutation
    participant Service as schedulePlannerClient.js
    participant API as /api/admin/schedule-planner/*
    participant DB as Supabase (13+ tabelas)

    UI->>Hook: Carregar configurações
    Hook->>Service: GET /settings
    Service->>API: Request
    API->>DB: SELECT school_schedule_settings
    DB-->>API: Dados
    API-->>Hook: Response
    Hook-->>UI: State atualizado

    UI->>Hook: Gerar horários
    Hook->>Service: POST /generate
    Service->>API: Request
    API->>DB: RPC generateSchoolSchedule()
    DB-->>API: Resultado com qualityScore
    API-->>Hook: Response
    Hook-->>UI: Horários gerados
```

## Tabelas Envolvidas

| Tabela | Operação | Via | Descrição |
|--------|----------|-----|-----------|
| `school_schedule_settings` | R/W | API /settings | Configurações do planejamento |
| `schedule_shifts` | R/W | API /structures | Turnos (manhã, tarde, noite) |
| `schedule_environments` | R/W | API /structures | Salas e laboratórios |
| `curriculum_matrix` | R/W | API /structures | Grade curricular |
| `teacher_availability_forms` | R/W | API /questionnaires | Questionários de disponibilidade |
| `teacher_availability_slots` | R/W | API /questionnaires | Slots de horário dos professores |
| `teacher_preferences` | R/W | API /optimization | Pesos de otimização |
| `schedule_generations` | R | API /generations | Resultados de geração |
| `schedule_entries` | R/W | API /manual-edits | Entradas do horário |
| `schedule_conflicts` | R | API /conflicts | Conflitos detectados |
| `schedule_suggestions` | R/W | API /suggestions | Sugestões de melhoria |
| `optimization_settings` | R/W | API /optimization | Pesos de otimização |
| `schedule_versions` | R/W | API /versions | Versões/publicações |

## Exemplos de Código

### Hook Principal
```javascript
// frontend/src/pages/SchedulePlanner.jsx
// Usa useQuery para carregar dados e useMutation para gerar
const { data: settings } = useQuery({
  queryKey: ['schedule-settings'],
  queryFn: () => schedulePlannerClient.getSettings()
});

const generateMutation = useMutation({
  mutationFn: (data) => schedulePlannerClient.generate(data),
  onSuccess: () => {
    queryClient.invalidateQueries(['schedule-generations']);
  }
});
```

### Service
```javascript
// frontend/src/services/schedulePlannerClient.js
export const schedulePlannerClient = {
  getSettings: async () => { /* GET /api/admin/schedule-planner/settings */ },
  generate: async (data) => { /* POST /api/admin/schedule-planner/generate */ },
  publish: async (data) => { /* POST /api/admin/schedule-planner/publish */ },
  // ...
};
```

## Interface do Usuário

### Navegação
1. Abrir **Start Menu** → **Planejador de Horários**
2. Para professores: abertura via **Questionário de Disponibilidade**

### Abas (Coordenador)
| Aba | Função |
|-----|--------|
| Configurações | Criar/editar configuração do planejamento |
| Estrutura | Definir turnos, ambientes, grade curricular |
| Questionários | Enviar questionários de disponibilidade |
| Gerar | Executar algoritmo de geração |
| Conflitos | Visualizar e resolver conflitos |
| Sugestões | Aplicar/rejeitar sugestões do sistema |
| Publicar | Publicar versão final do horário |

## Erros Comuns e Soluções

### Erro 1: "Permission denied" ao acessar o módulo
- **Causa**: Usuário não tem `SCHEDULES_MANAGE` ou `SCHEDULES_RESPOND`
- **Sintoma**: Módulo não aparece no Start Menu ou erro 403
- **Solução**:
  1. Verificar perfil: `SELECT profile_type FROM user_profiles WHERE user_email = 'user@escola.com'`
  2. Verificar permissão: `SELECT * FROM user_profiles WHERE profile_type IN ('coordenador', 'administrador')`
  3. Se necessário, atualizar perfil: `UPDATE user_profiles SET profile_type = 'coordenador' WHERE user_email = '...'`
- **SQL de diagnóstico**:
  ```sql
  SELECT up.user_email, up.profile_type
  FROM user_profiles up
  WHERE up.user_email = 'user@escola.com';
  ```
- **Prevenção**: Garantir que apenas coordenadores/admins acessam o módulo

### Erro 2: "Teacher not linked" — Professor não vinculado à tabela teachers
- **Causa**: Professor criado via Auth mas sem registro correspondente na tabela `teachers`
- **Sintoma**: Questionários não podem ser enviados para este professor
- **Solução**:
  1. Verificar: `SELECT * FROM teachers WHERE employee_id = 'xxx'`
  2. Criar registro: `INSERT INTO teachers (employee_id, full_name, cpf, status) VALUES ('xxx', 'Nome', 'CPF', 'ativo')`
  3. Vincular ao perfil: `UPDATE user_profiles SET teacher_id = 'uuid-do-teacher' WHERE user_email = '...'`
- **SQL de diagnóstico**:
  ```sql
  -- Professores sem vínculo
  SELECT up.user_email, up.full_name
  FROM user_profiles up
  WHERE up.profile_type = 'professor'
  AND up.teacher_id IS NULL;
  ```
- **Prevenção**: Ao criar professor, sempre criar registro na tabela `teachers`

### Erro 3: Geração retorna qualityScore baixo
- **Causa**: Dados insuficientes (poucos ambientes, muitas disciplinas, preferências conflitantes)
- **Sintoma**: Muitos conflitos e sugestões
- **Solução**:
  1. Verificar número de ambientes: `SELECT COUNT(*) FROM schedule_environments WHERE setting_id = 'xxx'`
  2. Verificar carga horária: `SELECT SUM(weekly_hours) FROM curriculum_matrix WHERE setting_id = 'xxx'`
  3. Ajustar pesos de otimização para ser menos restritivo
  4. Adicionar mais ambientes se necessário
- **SQL de diagnóstico**:
  ```sql
  -- Conflitos por tipo
  SELECT conflict_type, COUNT(*)
  FROM schedule_conflicts
  WHERE generation_id = 'xxx'
  GROUP BY conflict_type;
  ```
- **Prevenção**: Configurar estrutura completa antes de gerar

### Erro 4: Publicação falha
- **Causa**: Versão não existe ou já foi publicada
- **Sintoma**: Erro 409 ou 404 na API
- **Solução**:
  1. Verificar versões: `SELECT id, origin, is_published FROM schedule_versions WHERE setting_id = 'xxx'`
  2. Se versão não existe, gerar nova: `POST /generate`
  3. Se já publicada, criar nova versão primeiro

### Erro 5: Questionário não chega ao professor
- **Causa**: Email do professor incorreto ou notificação não configurada
- **Sintoma**: Professor não recebe push notification
- **Solução**:
  1. Verificar email: `SELECT user_email FROM user_profiles WHERE teacher_id = 'uuid'`
  2. Verificar notificações: `SELECT * FROM notifications WHERE event_type = 'message_posted' AND recipient_email = '...'`
  3. Verificar toggle: `SELECT notification_message FROM app_settings WHERE id = 'system'`

### Erro 6: Horário publicado não aparece para alunos
- **Causa**: Versão não está ativa ou query errada
- **Sintoma**: StudentSchedule vazio
- **Solução**:
  1. Verificar versão ativa: `SELECT * FROM schedule_versions WHERE is_published = true AND setting_id = 'xxx'`
  2. Verificar entries: `SELECT * FROM schedule_entries WHERE generation_id = 'xxx'`

### Erro 7: Edição manual não persiste
- **Causa**: Conflito de horário na edição manual
- **Sintoma**: 409 Conflict
- **Solução**:
  1. Verificar conflito: `SELECT * FROM schedule_entries WHERE shift_id = X AND day_of_week = Y AND lesson_index = Z AND id != 'entry-id'`
  2. Resolver conflito antes de editar

### Erro 8: Pesos de otimização não têm efeito
- **Causa**: Pesos muito baixos ou configuração incorreta
- **Sintoma**: Geração ignora preferências
- **Solução**:
  1. Verificar pesos: `SELECT * FROM optimization_settings WHERE setting_id = 'xxx'`
  2. Aumentar peso da restrição desejada (1-10)
  3. Regenerar horário

### Erro 9: Suggestion apply falha
- **Causa**: Entrada da sugestão foi modificada desde a geração
- **Sintoma**: Erro de consistência
- **Solução**:
  1. Regenerar horário
  2. Aplicar sugestões imediatamente após geração

### Erro 10: Performance lenta na geração
- **Causa**: Muitas disciplinas/turnos/ambientes
- **Sintoma**: Request timeout (>60s)
- **Solução**:
  1. Reduzir escopo: gerar por turno separadamente
  2. Verificar dados: `SELECT COUNT(*) FROM curriculum_matrix WHERE setting_id = 'xxx'`
  3. Considere dividir em planejamentos menores

## Métricas e Alertas

| Métrica | Normal | Warning | Crítico | Fonte |
|---------|--------|---------|---------|-------|
| Quality Score | >70 | 40-70 | <40 | schedule_generations |
| Conflitos gerados | <5 | 5-15 | >15 | schedule_conflicts |
| Tempo de geração | <30s | 30-60s | >60s | observability_logs |
| Sugestões pendentes | <10 | 10-30 | >30 | schedule_suggestions |

## Checklist de Manutenção

### Semanal
- [ ] Verificar se há versões não publicadas
- [ ] Revisar conflitos pendentes
- [ ] Verificar questionários aguardando resposta

### Mensal
- [ ] Backup das configurações de horário
- [ ] Revisar qualidade das gerações anteriores
- [ ] Limpar versões antigas não publicadas

## Runbook: Gerar Horário Completo

**Pré-requisitos**: Configuração criada, estrutura definida, questionários respondidos
**Tempo estimado**: 30 minutos

1. Acessar **Planejador de Horários** → aba **Configurações**
2. Verificar que configuração está ativa
3. Ir para aba **Estrutura**
4. Verificar turnos, ambientes e grade curricular
5. Ir para aba **Pesos de Otimização**
6. Ajustar pesos conforme necessidade
7. Ir para aba **Gerar**
8. Clicar em **"Gerar Horários"**
9. Aguardar resultado (ver quality score)
10. Se score > 70: ir para aba **Publicar**
11. Se score < 70: resolver conflitos e regenerar
12. Publicar versão final

## Dependências

- **Depende de**: `classes`, `teachers`, `subjects`, `schedules`, `user_profiles`
- **Dependem deste**: `StudentSchedule` (horário do aluno)

## Comandos SQL de Referência

```sql
-- Verificar configurações ativas
SELECT * FROM school_schedule_settings WHERE status = 'active';

-- Contar conflitos por geração
SELECT g.id, g.quality_score, COUNT(c.id) as conflicts
FROM schedule_generations g
LEFT JOIN schedule_conflicts c ON c.generation_id = g.id
GROUP BY g.id, g.quality_score;

-- Versões publicadas
SELECT * FROM schedule_versions WHERE is_published = true;
```
