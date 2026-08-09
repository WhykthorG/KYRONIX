# Plano: Melhoria de Design do Visualizador de Grafo

## Objetivo
Aprimorar `visualize_graph.html` com foco em **Layout/UX** primeiro, depois **Refinamento Visual**, mantendo toda a funcionalidade existente.

## Arquivos Afetados
1. `generate_vis.py` (template HTML + injeção de dados)
2. `visualize_graph.html` (regenerado após alterações no template)

## Fase 1 — Layout e UX (B)

### 1.1 Sidebar Recolhível
- **Problema**: Sidebar fixa de 420px consome muito espaço em telas menores.
- **Solução**: 
  - Adicionar botão toggle no header da sidebar (`☰` / `✕`).
  - Estados: `expanded` (420px) e `collapsed` (60px apenas ícones).
  - Transição suave `width 0.3s ease`, com `overflow: hidden` e `white-space: nowrap`.
  - No estado recolhido, mostrar apenas ícones dos controles principais.
  - Labels dos controles somem, tooltips aparecem no hover.

### 1.2 Painel de Detalhes do Nó Melhorado
- **Problema**: Painel aparece mas não há indicação clara de como interagir.
- **Solução**:
  - Adicionar seta/indicador visual conectando o nó selecionado ao painel (estilo "callout").
  - Auto-scroll suave para o painel quando um nó é clicado.
  - Adicionar botão "Copiar ID" e "Copiar Caminho" com feedback visual (tooltip "Copiado!").
  - Mostrar badge colorido do tipo de elemento ao lado do nome.

### 1.3 Estado Vazio e Tratamento de Erros
- **Problema**: Quando filtros retornam 0 nós, o grafo fica vazio sem explicação.
- **Solução**:
  - Overlay central no `#network-container` com ícone, mensagem e botão "Limpar Filtros".
  - Mensagens específicas: "Nenhum nó encontrado para esta comunidade" / "Ajuste o grau mínimo".
  - Manter loader visível durante transições de filtro.

### 1.4 Busca e Autocomplete
- **Problema**: Autocomplete não tem navegação por teclado.
- **Solução**:
  - Navegação com `ArrowUp`/`ArrowDown` e `Enter` para selecionar.
  - `Escape` para fechar dropdown.
  - Botão "✕" dentro do input para limpar busca rapidamente.
  - Highlight do texto correspondente nos resultados.

### 1.5 Atalhos de Teclado
- Adicionar overlay discreto "?" que mostra atalhos disponíveis.
- Atalhos:
  - `Space` — pausar/retomar física
  - `F` — ajustar à tela (fit)
  - `+` / `-` — zoom
  - `Esc` — deselecionar nó / fechar painel
  - `Ctrl+F` — focar na busca (evitando conflito com busca do browser)

### 1.6 Micro-interações e Transições
- Transição suave ao trocar de comunidade (fade-out/fade-in do grafo).
- Animação dos botões de controle flutuante no hover (elevação + glow).
- Estatísticas com contador animado (count-up) ao carregar novo grafo.

## Fase 2 — Refinamento Visual (A)

### 2.1 Tipografia
- Escala modular: headings `20px/24px/28px`, corpo `14px`, pequeno `12px`.
- Melhor hierarquia no header: título maior, subtítulo com peso 300 e opacidade.
- Monospace apenas para paths/IDs (`JetBrains Mono`), resto em `Outfit`.

### 2.2 Espaçamento e Grid
- Sistema de espaçamento baseado em 8px: `gap: 16px` entre seções, `padding: 20px` nos cards.
- Reduzir densidade vertical: `gap: 16px` na sidebar (era 20px).

### 2.3 Cores e Contraste
- Garantir contraste mínimo WCAG AA (4.5:1) em textos principais.
- Usar `#f3f4f6` para texto principal, `#9ca3af` para secundário (manter).
- Acentos: gradiente `#6366f1 → #8b5cf6` para ações principais.
- Vulnerabilidades: manter `#f43f5e` mas adicionar sombra/glow sutil.

### 2.4 Cartões e Superfícies
- Stats cards: adicionar gradiente sutil de fundo e border-left colorida por tipo.
- Node details: card com sombra elevada (`box-shadow` maior) e border-left de 3px na cor da comunidade.
- Inputs: focus ring mais visível (`ring: 2px solid accent`).

### 2.5 Sombras e Profundidade
- Sidebar: sombra mais suave (`box-shadow: 8px 0 24px rgba(0,0,0,0.4)`).
- Floating controls: glass effect mais forte (`backdrop-filter: blur(12px)`).
- Legend panel: elevar z-index e adicionar transição de entrada.

### 2.6 Ícones e Elementos Visuais
- Padronizar tamanho de ícones: `14px` em labels, `16px` em botões.
- Adicionar ícone de seta nos selects customizados.
- Badges de tipo de nó nos detalhes com cor própria (não apenas texto).

### 2.7 Responsividade Básica
- Em telas < 1024px: sidebar começa recolhida por padrão.
- Em telas < 768px: sidebar overlay com backdrop blur (não empurra o grafo).
- Botões flutuantes reposicionados para não cobrir elementos importantes.

## Ordem de Implementação Sugerida
1. Modificar `generate_vis.py` — template HTML com todas as mudanças de CSS/HTML/JS.
2. Regenerar `visualize_graph.html` executando `python generate_vis.py`.
3. Validar no browser: funcionalidade, responsividade e acessibilidade básica.

## Validação
- Abrir `visualize_graph.html` em Chrome/Edge.
- Testar: toggle sidebar, busca com teclado, filtros, seleção de nós, atalhos.
- Verificar contraste com DevTools (Lighthouse Accessibility).
- Testar resize de janela para comportamento responsivo.

## Fora do Escopo (nesta fase)
- Mini-mapa de navegação.
- Exportação de imagem do grafo.
- Tema claro/escuro alternável.
- Internacionalização além de pt-BR.
