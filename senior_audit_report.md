# 🏗️ Relatório de Auditoria Arquitetural Avançada (Nível Sênior)

## 1. Visão Geral e Maturidade Arquitetural
O sistema "Project WG" apresenta-se como um ERP escolar (SaaS) estruturado como Single Page Application (SPA) em React/Vite com Backend-as-a-Service (Supabase/PostgreSQL). 

**Avaliação de Maturidade:** Nível 2 (Em transição para nível de produção).
A adoção de tecnologias modernas (React Query, Tailwind, Supabase) é louvável, indicando uma intenção de arquitetura robusta e reativa (State-of-the-art frontend stack). No entanto, estruturalmente, o frontend sofre do que chamamos de "Arquitetura Monolítica Disfarçada em Desktop". O padrão empregado (aplicativo mock-desktop rodando instâncias de rotas em `iframes`) quebra dogmas fundamentais de desenvolvimento SPA (Single-Tree Render e Memória Compartilhada).

**Padrões Utilizados:**
- *Anti-Pattern:* Utilização de iframes para renderização de componentes internos controlados na mesma origem (Isolamento forçado desnecessário).
- *Pattern (Parcial):* Wrapper genérico de API (Active Record pattern simplificado via Supabase Client). Precisa de evolução para Repository Pattern real.

---

## 2. Problemas Críticos e Classificação

| Problema / Anti-Pattern | Causa Raiz | Impacto a Longo Prazo | Criticidade |
| :--- | :--- | :--- | :---: |
| **Iframes Renderizando Componentes React** | Tentativa ingênua de simular multitarefa de OS isolando o viewport. | Multiplicação do bundle em RAM, repetição de instâncias do React Query, OOM (Out of Memory) em abas web. Impossibilidade lógica de share state entre "janelas". | **CRÍTICO** |
| **Wrapper de API Pobre (Sem Paginação Global)** | O módulo genérico ([createEntityApi](file:///c:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC/src/api/supabaseApi.js#28-124)) introduziu `limit(1000)` por padrão em vez de paginação baseada no cursor / page. | Quando tabelas como `attendance` ou `messages` crescerem, queries "cegas" derrubarão os workers do Supabase (Timeout e consumo de I/O). | **ALTO** |
| **Políticas RLS Genéricas DEMAIS** | Definição ampla (`admin manage profiles` para todos admins) baseada em uma checagem de enum no BD. | Em um cenário multi-tenant (várias escolas ou filiais), um administrador da Escola A deletará registros da Escola B. | **ALTO** |
| **Falta de State Management Coeso p/ Multitarefa** | Inexistência de um gerenciador global robusto (Zustand/Redux) projetado para gerenciar "janelas" e dados em cache. | Requisições duplicadas. Alta latência percebida pelo cliente sem cache apropriado. | **MÉDIO** |

---

## 3. Performance de Memória e Rede
Sob a perspectiva técnica (DevTools / V8 Engine):
1. **Consumo de Memória (RAM):** O uso de `iframes` obriga o V8 a instanciar novos contextos globais (DOM completo, Event Loop próprio, recarga estática do JS via network - mesmo em cache). O crescimento de memória é *O(n)* onde *n* é o número de janelas abertas. Em laptops escolares simples, o sistema vai asfixiar o browser rapidamente.
2. **CPU (Render Loop):** Vários React doms em iframes disparando callbacks simultaneamente. Redimensionar "janelas" reflows mútuos severos.
3. **Estratégias Corretivas de Performance:**
   - **Lazy Loading & Suspense:** Substituir os iframes por `<Suspense>` e lazy loading (`React.lazy(() => import('./pages/App'))`). A janela é apenas um contêiner no DOM principal.
   - **Memoization:** Usar agressivamente `React.memo` nas views das janelas não ativas para "adormecê-las" (Virtualização das janelas).
   - **React Query + Dehydrate/Hydrate:** Implementar Server-state caching real. Uma requisição de Professor deve popular o cache na Janela A de tal forma que a Janela B não necessite refazer o fetch.

---

## 4. Segurança de Aplicação (OWASP & Riscos)
A API do Supabase expõe a string de conexão (anon_key) no frontend. Segurança é garantida exclusivamente pelas Row Level Security (RLS) policies.
- **Vazamento Inadvertido de Dados (IDOR mitigado na teoria, falho na prática):** A function `auth_profile_type()` e policies garantem acesso. Porém, um erro na modelagem de quem gerencia quem pode comprometer a aplicação por conta do alto acoplamento da logica restritiva (A falta de tenants).
- **Risco de Denial of Wallet (DoW):** Queries em tabelas grandes via `limit(1000)` chamadas repetidamente pelo Client Component causarão pico massivo no painel do Supabase, estourando eventuais créditos ou quotas free.
- **Auditoria de Sessão:** JWT gerencia acesso. A prática de guardar flags confidenciais no `profile.notes` ("primeiro_acesso") é inadequada. Flags de estado de usuário (`first_login`) deveriam ser booleanos tipados e protegidos por constraints de updates restritivos para que um request client-side fabricado não sobreescreva dados sensíveis no field genérico `notes`.

---

## 5. Arquitetura de Banco de Dados e Engenharia de Dados
**Diagnóstico do Schema SQL atual:** A estrutura está coesa e apresenta normalização adequada (até 3FN em boa parte do schema), mas faltam estruturas críticas pensando em escalabilidade de Queries Analíticas (OLAP em base OLTP):
- **Boas Práticas Observadas:** Uso de UUIDs (segurança contra enumeração indireta em requisições REST/GraphQL), foreign keys configuradas globalmente (`ON DELETE CASCADE`), e `pg_trgm` para buscas fuzzy.
- **Pontos de Estrangulamento:**
  - `idx_students_name` com `gin_trgm_ops` é ótimo, mas consultas longas na API sobre `attendance` baseadas em datas e classes não possuem índices compostos otimizados. Ex: Criar índice em [(date, class_id)](file:///c:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC/src/api/supabaseApi.js#185-190) na tabela `attendance`.
  - Falta materialização de dados. Para visualizações do "Dashboard", o frontend não deveria recalcular ou puxar todos os registros de presença ou notas. Deve-se criar `MATERIALIZED VIEWS` refrescadas usando hooks cron lógicos (pg_cron) ou triggers controladas.

---

## 6. Arquitetura Front-End e Responsabilidades
A tentativa de construir um Window Manager acoplou severamente a lógica de layout à de negócio.
**Refatoração Imperativa (Arquitetura):**
- **Camada de Core (Desacoplamento):** O core da multi-renderização deve possuir um state-manager (ex: Zustand) `useDesktopStore` mantendo os arrays de *janelas abertas*.
- **O Componente *Renderer*:** O [Desktop.jsx](file:///c:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC/src/pages/Desktop.jsx) itera sobre as tasks, usando um Component Registry `<DynamicComponent id="Dashboard" />`, sem renderizar em iFrames, mantendo total acessibilidade CSS e compartilhamento de hooks contextuais globais (`useSupabase`, `useAuth`).

---

## 7. Escalabilidade Horizontal (O Futuro Multi-Tenant)
Se este SaaS planeja atender múltiplas instituições simultaneamente (B2B):
- O banco atual **não suporta multi-tenancy nativo**. Não existe a coluna `tenant_id` ou `school_id`. Um administrador da "Escola X" listará alunos, e o BD não diferenciará automaticamente da "Escola Y" a menos que RLS sejam severamente reescritas com dependências de tabelas cruzadas ou que cada escola ganhe uma nova instância de Supabase (Padrão caro de *Silo*).
- **Conselho:** Adotar Row-Level Security pautado em *Foreign Keys de Instituição*, acoplado a um JWT custom claim de `tenant_id`, reduzindo gargalos computacionais no RLS.

---

## 8. UX/UI sob a Ótica Técnica
- A UX "Windows" para sistemas gerenciais web pode frustrar mais do que engajar. Mobile devices (esferas onde alunos tipicamente checam notas) não funcionam com multi-janelas (Window.jsx tem constraints e listeners de mouse complexos: `Rnd`, `dragHandle`). Se não houver uma visão PWA / Mobile nativa (Responsividade), o produto é inerentemente frágil e perderá acessos via smartphone, segmentando drasticamente a adoção do produto pelos alunos.

---

## 9. Plano de Evolução Estratégico (Roadmap)

### Fase 1: Estabilização de Risco / Curto Prazo (Semana 1-4)
- **Erradicação dos Iframes:** Refatorar `<Window>` para montar Componentes React de forma dinâmica na mesma árvore virtual.
- **Implementação Genuína de Paginação:** Adicionar controle de cursor/Páginação Server-side nas rotinas CRUD ([createEntityApi](file:///c:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC/src/api/supabaseApi.js#28-124) via query [range(inicio, fim)](file:///c:/Users/Home/Pictures/TCC_Claude/projeto/escola-supabase/TCC/src/pages/Desktop.jsx#338-342)).
- **Indexação Composta em BD:** Criar Índices B-Tree compostos para data/classe e aluno/turma onde os painéis de Dashboard agregam dados primários.

### Fase 2: Otimização e Segurança / Médio Prazo (Mês 2-4)
- **Caching Avançado e Offline:** Integrar Persistência Local do React Query (ex: OPFS ou IndexedDB). Permitir que diários de classe em modo off-line (em salas de aula com wifi ruim) sejam re-sincronizados.
- **Desacoplamento do Wrapper de API:** Migrar o wrapper monolítico para injeções limpas baseadas no padrão Repository. O isolamento garantirá fácil testabilidade automatizada (Mocks para Jest).
- **Reestruturação RLS Security:** Revisar Policies isolando permissões com granularidade mais explícita (Role Based Access Control RBAC refinado nas definições de schema do backend).

### Fase 3: Maturidade SaaS Escalonada / Longo Prazo (Mês 5+)
- **Multi-tenant Core Architecture:** Empregar `tenant_id` em toda estrutura de banco para sustentar assinaturas B2B. Configurar `request.jwt.claim.tenant_id` nas rules RLS.
- **CQRS Mínimo para Dashboards:** Quebrar transações de Relatórios de Leitura da pipeline de Escrita (Transactions). Implantar Materialized Views (MVs) das agregações na madrugada.
- **UX Adaptativa:** Transição dos painéis Windows-like em Mobile para design `bottom sheet` e interfaces swipe-nativas para garantir operabilidade móvel perfeita.

---

## 10. RISCO DE PRODUÇÃO E PARECER TÉCNICO

**Risco de Produção Atual: Elevado (RED FLAG)**
O sistema **NÃO ESTÁ PRONTO** para operar comercialmente como SaaS devido essencialmente a duas barreiras restritas e letais à experiência a longo prazo:
1. A abordagem de iframes desmoronará em máquinas clientes normais/inferiores (Chrome crashing `Result: SIGILL` ou abas colapsando por memória) à medida que o uso intensificar.
2. Não existe delineamento formal B2B no schema (multi-tenant ausente). Se o produto vai para a nuvem servir diferentes clientes amanhã, gerará mescla indesejada ou vazamentos severos.

**Veredito:**
Um excelente Minimum Viable Product (MVP) conceitualmente. O design system demonstra dedicação impecável, e o escopo de negócio é formidável para um mercado bilionário. Contudo, do ponto de vista arquitetural de software, antes de aceitar cobranças de assinaturas (Pix/Cartão/SaaS), as Refatorações da "Fase 1 e 2" precisam mandatariamentente serem cumpridas. Execute as correções sob a mentoria sênior proposta, e a base de código escalará formidavelmente.
