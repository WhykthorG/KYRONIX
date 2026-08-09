# Decisões Arquiteturais (ADRs)

Architecture Decision Records documentam decisões de design significativas e suas justificativas.

---

## ADR-001: SPA com Metáfora Desktop

**Status**: Aceito  
**Data**: 2026-01  
**Contexto**: O sistema precisa de uma interface rica que suporte múltiplos módulos abertos simultaneamente, similar a um desktop operacional.  
**Decisão**: Implementar um shell desktop com janelas arrastáveis/resizáveis (react-rnd), barra de tarefas e menu inicial. Cada módulo é uma "janela" que pode ser aberta, fechada, minimizada e reordenada.  
**Consequências**:
- Permite multitarefa visual (coordenador vendo alunos + notas ao mesmo tempo)
- Complexidade adicional no gerenciamento de estado (Zustand store para janelas)
- Alternativa descartada: SPA com rotas tradicionais (perda de contexto entre módulos)

---

## ADR-002: Backend Serverless com File-Based Routing

**Status**: Aceito  
**Data**: 2026-01  
**Contexto**: O backend precisa rodar em múltiplos provedores (Vercel, Netlify, Docker) sem mudança de código.  
**Decisão**: Criar um sistema de rotas baseado em arquivos (`apiRouteResolver.js`) que resolve handlers dinamicamente. Cada rota é um arquivo `.js` em `backend/src/routes/`.  
**Consequências**:
- Mesmo código roda em Vercel (serverless), Netlify (functions) e Docker (custom server)
- Não há servidor sempre ligado — cold starts em operações pouco frequentes
- Bridge layer (`netlifyApiBridge.js`) adapta formatos de request/response

---

## ADR-003: Supabase como Backend-as-a-Service

**Status**: Aceito  
**Data**: 2026-01  
**Contexto**: Equipe pequena precisa de auth, banco, storage e realtime sem infraestrutura própria.  
**Decisão**: Usar Supabase para PostgreSQL, Auth, Storage e Realtime. Backend serverless opera como camada de serviço entre o frontend e o Supabase.  
**Consequências**:
- RLS no banco garante segurança mesmo se o código tiver bugs
- Service role key usada apenas server-side para operações admin
- Proxy de segurança (`/api/security/supabase/*`) protege acesso anônimo
- Lock-in parcial no Supabase (mitigado por ser PostgreSQL compatível)

---

## ADR-004: RBAC em Duas Camadas (Frontend + Database)

**Status**: Aceito  
**Data**: 2026-03  
**Contexto**: O sistema precisa de controle de acesso granular que funcione mesmo se o frontend for comprometido.  
**Decisão**: Implementar RBAC em duas camadas: (1) Frontend filtra UI baseado em permissões (UX), (2) RLS no banco enforcece acesso (segurança). 72 permissões, 6 perfis.  
**Consequências**:
- Frontend pode ser "enganado" mas o banco não permite acesso não autorizado
- Mantenedores precisam sincronizar permissões em `shared/src/contracts/access.js` com RLS no banco
- Matriz de permissões definida em código, não em banco de dados

---

## ADR-005: Multi-Tenancy via Coluna tenant_id

**Status**: Aceito  
**Data**: 2026-03  
**Contexto**: O sistema pode servir múltiplas escolas (saaS) ou uma única escola (self-hosted).  
**Decisão**: Adicionar coluna `tenant_id` em todas as tabelas sensíveis. Função `current_tenant_id()` extrai o tenant de JWT claims ou headers. Políticas RLS usam `tenant_matches_current()`.  
**Consequências**:
- Isolamento total entre tenants no nível do banco
- Opera como tenant único quando `tenant_id` é NULL (self-hosted)
- Performance: índices compostos em `(tenant_id, ...)` em queries frequentes

---

## ADR-006: Auditoria Automática via Database Triggers

**Status**: Aceito  
**Data**: 2026-03  
**Contexto**: Operações em dados acadêmicos precisam de trilha de auditoria completa para compliance.  
**Decisão**: Criar triggers AFTER INSERT/UPDATE/DELETE em 25+ tabelas que gravam em `audit_logs` com snapshot before/after.  
**Consequências**:
- Auditoria funciona independentemente do código da aplicação
- Performance: overhead de ~10-15% em operações de escrita nas tabelas auditadas
- Logs completos permitem debugging e compliance educacional

---

## ADR-007: Desktop Shell com Zustand

**Status**: Aceito  
**Data**: 2026-05  
**Contexto**: O estado do desktop (janelas abertas, posições, foco, z-order) precisa ser persistido e performático.  
**Decisão**: Usar Zustand para gerenciar estado do shell desktop (desktopShellStore) e mobile (mobileShellStore). Estado persistido em localStorage via middleware.  
**Consequências**:
- Zustand é leve e rápido para updates frequentes (reposições de janela)
- Persistência em localStorage permite restore na mesma sessão
- Alternativa descartada: React Context (re-renders excessivos com many windows)

---

## ADR-008: CalVer para Versionamento

**Status**: Aceito  
**Data**: 2026-07  
**Contexto**: O projeto precisa de versionamento claro que reflita quando as mudanças foram feitas.  
**Decisão**: Usar CalVer (Calendar Versioning) no formato `YYYY.MM.PATCH`. Ex: `2026.07.1`.  
**Consequências**:
- Fácil entender quando uma feature foi adicionada
- Padrão adotado por projetos com releases frequentes
- Changelog no `CHANGELOG.md` segue formato Keep a Changelog

---

## ADR-009: i18n com i18next

**Status**: Aceito  
**Data**: 2026-07  
**Contexto**: O sistema precisa suportar PT-BR (padrão), EN e ES.  
**Decisão**: Usar i18next com detecção automática de idioma do navegador. Chaves de tradução em arquivos JSON separados por locale.  
**Consequências**:
- Detecção automática melhora UX para usuários não-brasileiros
- Chaves de tradução centralizadas facilitam manutenção
- Trade-off: tradução manual para cada string (não automática)

---

## ADR-010: Proxy de Segurança para Supabase

**Status**: Aceito  
**Data**: 2026-04  
**Contexto**: Acesso direto ao Supabase pelo browser expõe a anon key e permite requests sem rate limiting.  
**Decisão**: Roteirizar requests sensíveis do browser通过 `/api/security/supabase/*` que aplica rate limiting, IP blocking, audit logging e tenant header injection antes de encaminhar ao Supabase.  
**Consequências**:
- Rate limiting previne abuso (120 reads, 40 writes, 15 admin, 8 critical por 5 min)
- IP blocking protege contra ataques persistentes
- Audit trail no proxy complementa audit trail no banco
- Trade-off: latência adicional de ~5-20ms por request proxy
