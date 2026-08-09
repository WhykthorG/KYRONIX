import json
import os
import sys
import urllib.request
import ssl

def download_vis_library():
    local_filename = 'vis-network.min.js'
    
    # Se já existir localmente, verificar se é um arquivo JS válido ou se é HTML
    if os.path.exists(local_filename) and os.path.getsize(local_filename) > 10000:
        try:
            with open(local_filename, 'r', encoding='utf-8', errors='ignore') as f:
                header = f.read(200).strip().lower()
                if not (header.startswith("<!doctype html") or "<html" in header or "<head" in header):
                    print("Usando arquivo local vis-network.min.js já existente.")
                    return True
                else:
                    print("Arquivo vis-network.min.js parece ser um HTML inválido (ex: erro 404). Forçando novo download...")
        except Exception:
            pass
        
    url = "https://cdn.jsdelivr.net/npm/vis-network@9.1.2/dist/vis-network.min.js"
    print(f"Tentando baixar {url}...")
    
    try:
        # Configurar requisição com User-Agent comum para evitar bloqueios de CDN
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'}
        )
        
        # Desabilitar verificação estrita de SSL para evitar falhas comuns de certificados no Windows/Python
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        
        with urllib.request.urlopen(req, context=ctx) as response:
            with open(local_filename, 'wb') as out_file:
                out_file.write(response.read())
        print("vis-network.min.js baixado e salvo com sucesso localmente!")
        return True
    except Exception as e:
        print(f"Aviso: Não foi possível baixar vis-network.min.js ({e}). O visualizador tentará carregar online.")
        return False

def main():
    print("Iniciando a geração do visualizador de grafos...")
    
    # Caminhos dos arquivos
    graph_path = 'graph.json'
    labels_path = '.graphify_labels.json'
    analysis_path = '.graphify_analysis.json'
    output_html = 'visualize_graph.html'
    
    if not os.path.exists(graph_path):
        print(f"Erro: {graph_path} não encontrado no diretório atual.")
        sys.exit(1)
        
    # Carregar dados
    print("Carregando graph.json...")
    with open(graph_path, 'r', encoding='utf-8') as f:
        graph_data = json.load(f)
        
    labels = {}
    if os.path.exists(labels_path):
        print("Carregando .graphify_labels.json...")
        with open(labels_path, 'r', encoding='utf-8') as f:
            labels = json.load(f)
            
    analysis = {}
    if os.path.exists(analysis_path):
        print("Carregando .graphify_analysis.json...")
        with open(analysis_path, 'r', encoding='utf-8') as f:
            analysis = json.load(f)
            
    # Tratar dados do grafo
    nodes_raw = graph_data.get('nodes', [])
    links_raw = graph_data.get('links', [])
    
    print(f"Grafo carregado com {len(nodes_raw)} nós e {len(links_raw)} links.")
    
    # Calcular graus
    degrees = {}
    for link in links_raw:
        s = link.get('source')
        t = link.get('target')
        degrees[s] = degrees.get(s, 0) + 1
        degrees[t] = degrees.get(t, 0) + 1
        
    node_to_comm = {}
    if 'communities' in analysis:
        for comm_id, node_list in analysis['communities'].items():
            for node_id in node_list:
                node_to_comm[node_id] = str(comm_id)
                
    nodes_processed = []
    for n in nodes_raw:
        node_id = n.get('id')
        comm_id = str(n.get('community', node_to_comm.get(node_id, 'unassigned')))
        
        # Obter nome amigável da comunidade
        comm_name = labels.get(comm_id, f"Comunidade {comm_id}" if comm_id != 'unassigned' else "Sem Comunidade")
        
        # Determinar o tipo do nó com base no ID
        node_id_lower = node_id.lower()
        if (node_id_lower.startswith("table_") or node_id_lower.startswith("table::") or 
            node_id_lower.startswith("tbl_") or node_id_lower.startswith("db_") or 
            node_id_lower.endswith("_table") or node_id_lower.endswith("_table_links")):
            node_type = "tabela"
        elif (node_id_lower.startswith("page_") or node_id_lower.startswith("component::") or 
              node_id_lower.startswith("file_") or node_id_lower.startswith("file::") or 
              node_id_lower.endswith("_jsx") or node_id_lower.endswith(".jsx") or 
              node_id_lower.endswith(".js") or node_id_lower.endswith(".css")):
            node_type = "componente"
        elif (node_id_lower.startswith("role_") or node_id_lower.startswith("role::") or 
              node_id_lower.endswith("_role") or "profile" in node_id_lower):
            node_type = "cargo"
        elif (node_id_lower.startswith("route_") or node_id_lower.startswith("route::") or 
              node_id_lower.startswith("api_") or node_id_lower.startswith("api::") or
              node_id_lower.startswith("contract_") or node_id_lower.startswith("contract::")):
            node_type = "rota"
        elif (node_id_lower.startswith("vuln::") or "sql_inject" in node_id_lower or 
              "threat" in node_id_lower or node_id_lower.startswith("issue::")):
            node_type = "vulnerabilidade"
        elif (node_id_lower.startswith("tech_") or node_id_lower.startswith("tech::") or 
              node_id_lower.endswith("_technology") or node_id_lower.startswith("infra_") or
              node_id_lower.startswith("asset_") or node_id_lower.startswith("asset::")):
            node_type = "tecnologia"
        else:
            node_type = "outro"
            
        nodes_processed.append({
            'id': node_id,
            'label': n.get('label', node_id),
            'communityId': comm_id,
            'communityName': comm_name,
            'sourceFile': n.get('source_file', 'Não especificado'),
            'degree': degrees.get(node_id, 0),
            'type': node_type
        })
        
    links_processed = []
    for l in links_raw:
        links_processed.append({
            'from': l.get('source'),
            'to': l.get('target')
        })
        
    # Agrupar comunidades para o menu dropdown do HTML
    communities_grouped = {}
    for n in nodes_processed:
        cid = n['communityId']
        cname = n['communityName']
        if cid not in communities_grouped:
            communities_grouped[cid] = {
                'id': cid,
                'name': cname,
                'count': 0
            }
        communities_grouped[cid]['count'] += 1
        
    communities_list = sorted(list(communities_grouped.values()), key=lambda x: x['name'])
    
    # Baixar a biblioteca vis-network se necessário
    has_local_vis = download_vis_library()
    vis_js_import = ""
    
    if has_local_vis and os.path.exists('vis-network.min.js'):
        try:
            print("Lendo vis-network.min.js local para injeção...")
            with open('vis-network.min.js', 'r', encoding='utf-8') as vis_file:
                vis_content = vis_file.read()
            vis_js_import = f"<script type=\"text/javascript\">{vis_content}</script>"
            print("Injeção em linha (inline) configurada!")
        except Exception as e:
            print(f"Erro ao ler vis-network.min.js local: {e}. Usando fallback online.")
            has_local_vis = False
            
    if not has_local_vis or not vis_js_import:
        # Fallback para CDN online caso falhe
        vis_js_import = '<script type="text/javascript" src="https://cdn.jsdelivr.net/npm/vis-network@9.1.2/dist/vis-network.min.js"></script>'
    
    # Template HTML com marcadores de posição simples
    html_template = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visualizador de Grafo - TCC</title>
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    
    <!-- Biblioteca Vis.js Importada (Em linha ou CDN) -->
    __VIS_JS_IMPORT__
    
    <!-- FontAwesome para ícones -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <style>
        :root {
            --bg-color: #0d0e12;
            --sidebar-bg: rgba(20, 22, 30, 0.7);
            --border-color: rgba(255, 255, 255, 0.08);
            --text-main: #f3f4f6;
            --text-muted: #9ca3af;
            --accent-glow: rgba(99, 102, 241, 0.15);
            --accent-color: #6366f1;
            --accent-hover: #4f46e5;
            --card-bg: rgba(30, 41, 59, 0.5);
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Outfit', sans-serif;
            background-color: var(--bg-color);
            color: var(--text-main);
            height: 100vh;
            overflow: hidden;
            display: flex;
        }

        /* Painel Lateral (Dashboard) */
        #sidebar {
            width: 420px;
            background: var(--sidebar-bg);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border-right: 1px solid var(--border-color);
            display: flex;
            flex-direction: column;
            height: 100%;
            z-index: 10;
            box-shadow: 10px 0 30px rgba(0, 0, 0, 0.5);
            transition: all 0.3s ease;
        }

        #network-container {
            flex: 1;
            height: 100%;
            position: relative;
            background-color: #0b0c10;
            background-image: 
                radial-gradient(var(--border-color) 1px, transparent 0),
                radial-gradient(var(--border-color) 1px, transparent 0);
            background-size: 24px 24px;
            background-position: 0 0, 12px 12px;
        }

        /* Cabeçalho da Sidebar */
        .sidebar-header {
            padding: 24px;
            border-bottom: 1px solid var(--border-color);
            background: rgba(0,0,0,0.2);
        }

        .sidebar-header h1 {
            font-size: 22px;
            font-weight: 800;
            background: linear-gradient(135deg, #a78bfa, #6366f1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .sidebar-header p {
            font-size: 13px;
            color: var(--text-muted);
            margin-top: 4px;
        }

        /* Conteúdo da Sidebar (Scrollable) */
        .sidebar-content {
            flex: 1;
            overflow-y: auto;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        /* Custom Scrollbar */
        .sidebar-content::-webkit-scrollbar {
            width: 6px;
        }
        .sidebar-content::-webkit-scrollbar-track {
            background: transparent;
        }
        .sidebar-content::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 3px;
        }
        .sidebar-content::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.2);
        }

        /* Formulários e Filtros */
        .control-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .control-group label {
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--text-muted);
        }

        .select-input, .text-input {
            width: 100%;
            background: rgba(15, 17, 26, 0.8);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 12px 16px;
            color: var(--text-main);
            font-family: inherit;
            font-size: 14px;
            outline: none;
            transition: all 0.2s ease;
        }

        .select-input:focus, .text-input:focus {
            border-color: var(--accent-color);
            box-shadow: 0 0 0 3px var(--accent-glow);
        }

        /* Detalhes do Nó Selecionado */
        #node-details {
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 18px;
            margin-top: 10px;
            display: none;
            animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .detail-title {
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 12px;
            color: #a78bfa;
            border-bottom: 1px solid rgba(255,255,255,0.05);
            padding-bottom: 8px;
        }

        .detail-row {
            margin-bottom: 10px;
            font-size: 13px;
        }

        .detail-label {
            font-weight: 600;
            color: var(--text-muted);
            margin-bottom: 2px;
        }

        .detail-val {
            font-family: 'JetBrains Mono', monospace;
            background: rgba(0,0,0,0.2);
            padding: 4px 8px;
            border-radius: 4px;
            word-break: break-all;
            display: inline-block;
            max-width: 100%;
            border: 1px solid rgba(255,255,255,0.03);
        }

        .detail-val.path {
            font-size: 11px;
            color: #34d399;
        }

        /* Estatísticas rápidas */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
        }

        .stat-card {
            background: rgba(15, 17, 26, 0.5);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 12px;
            text-align: center;
        }

        .stat-num {
            font-size: 18px;
            font-weight: 800;
            color: var(--accent-color);
        }

        .stat-label {
            font-size: 10px;
            color: var(--text-muted);
            text-transform: uppercase;
            margin-top: 2px;
        }

        /* Filtro de Grau Mínimo */
        .slider-container {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .slider-container input {
            flex: 1;
            accent-color: var(--accent-color);
        }

        .slider-val {
            font-family: 'JetBrains Mono', monospace;
            font-weight: bold;
            font-size: 14px;
            width: 25px;
            text-align: right;
        }

        /* Rodapé da Sidebar */
        .sidebar-footer {
            padding: 16px 24px;
            border-top: 1px solid var(--border-color);
            font-size: 11px;
            color: var(--text-muted);
            text-align: center;
            background: rgba(0,0,0,0.1);
        }

        /* Indicador de Carregamento e Controles do Grafo */
        #loader {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 15px;
            z-index: 5;
            background: rgba(13, 14, 18, 0.9);
            padding: 30px 40px;
            border-radius: 16px;
            border: 1px solid var(--border-color);
            box-shadow: 0 20px 50px rgba(0,0,0,0.5);
        }

        .spinner {
            width: 50px;
            height: 50px;
            border: 3px solid rgba(99, 102, 241, 0.1);
            border-radius: 50%;
            border-top-color: var(--accent-color);
            animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        #loader span {
            font-size: 14px;
            font-weight: 600;
            color: var(--text-main);
        }

        .floating-controls {
            position: absolute;
            bottom: 24px;
            right: 24px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            z-index: 5;
        }

        .btn-round {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: rgba(20, 22, 30, 0.8);
            border: 1px solid var(--border-color);
            color: var(--text-main);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            backdrop-filter: blur(8px);
            transition: all 0.2s ease;
            outline: none;
        }

        .btn-round:hover {
            background: var(--accent-color);
            border-color: var(--accent-color);
            transform: translateY(-2px);
        }

        /* Legenda de cores flutuante */
        #legend-panel {
            position: absolute;
            top: 24px;
            right: 24px;
            background: rgba(20, 22, 30, 0.85);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 16px;
            max-width: 300px;
            max-height: 250px;
            overflow-y: auto;
            backdrop-filter: blur(8px);
            z-index: 5;
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
            display: none;
        }

        .legend-title {
            font-size: 11px;
            text-transform: uppercase;
            font-weight: 800;
            color: var(--text-muted);
            letter-spacing: 0.05em;
            margin-bottom: 10px;
        }

        .legend-item {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            margin-bottom: 6px;
        }

        .legend-color {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            flex-shrink: 0;
        }

        /* Dicas Rápidas */
        .tip-box {
            background: rgba(99, 102, 241, 0.05);
            border-left: 3px solid var(--accent-color);
            padding: 12px;
            border-radius: 4px;
            font-size: 12px;
            line-height: 1.5;
            color: #d1d5db;
        }

        /* Autocomplete dropdown styling */
        .autocomplete-container {
            position: relative;
        }

        .suggestions-list {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #14161e;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            margin-top: 4px;
            max-height: 200px;
            overflow-y: auto;
            z-index: 20;
            box-shadow: 0 10px 25px rgba(0,0,0,0.5);
            display: none;
        }

        .suggestion-item {
            padding: 10px 16px;
            font-size: 13px;
            cursor: pointer;
            transition: background 0.15s ease;
        }

        .suggestion-item:hover {
            background: rgba(99, 102, 241, 0.15);
            color: #fff;
        }

        .suggestion-item .sub-desc {
            font-size: 10px;
            color: var(--text-muted);
            display: block;
            margin-top: 2px;
        }

        /* === Collapsible Sidebar === */
        #sidebar-toggle {
            width: 32px;
            height: 32px;
            border: 1px solid var(--border-color);
            background: rgba(0,0,0,0.3);
            color: var(--text-main);
            border-radius: 8px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            transition: all 0.2s ease;
            outline: none;
            flex-shrink: 0;
        }
        #sidebar-toggle:hover {
            background: var(--accent-color);
            border-color: var(--accent-color);
            box-shadow: 0 0 12px rgba(99,102,241,0.4);
        }
        #sidebar.collapsed {
            width: 60px;
            min-width: 60px;
        }
        #sidebar.collapsed .sidebar-header h1 span,
        #sidebar.collapsed .sidebar-header p,
        #sidebar.collapsed .control-group label,
        #sidebar.collapsed .tip-box,
        #sidebar.collapsed .sidebar-footer,
        #sidebar.collapsed .detail-title span,
        #sidebar.collapsed .detail-label,
        #sidebar.collapsed .stat-label,
        #sidebar.collapsed .slider-val {
            display: none;
        }
        #sidebar.collapsed .sidebar-header {
            justify-content: center;
            padding: 16px 8px;
        }
        #sidebar.collapsed .sidebar-header h1 {
            font-size: 16px;
        }
        #sidebar.collapsed .sidebar-header h1 i {
            margin-right: 0;
        }
        #sidebar.collapsed .sidebar-content {
            padding: 16px 8px;
            gap: 16px;
        }
        #sidebar.collapsed .stat-card {
            padding: 8px;
        }
        #sidebar.collapsed .stat-num {
            font-size: 14px;
        }
        #sidebar.collapsed .select-input,
        #sidebar.collapsed .text-input,
        #sidebar.collapsed .slider-container {
            opacity: 0;
            pointer-events: none;
            height: 0;
            padding: 0;
            margin: 0;
            overflow: hidden;
        }
        #sidebar.collapsed #node-details {
            display: none;
        }
        #sidebar.collapsed .control-group {
            display: none;
        }
        #sidebar.collapsed .control-group:first-of-type,
        #sidebar.collapsed .control-group:nth-child(2) {
            display: flex;
        }
        #sidebar.collapsed .control-group label {
            display: none;
        }
        #sidebar.collapsed #search-input {
            opacity: 1;
            pointer-events: auto;
            height: auto;
            padding: 10px 32px 10px 8px;
        }
        #sidebar.collapsed #search-input::placeholder {
            color: transparent;
        }
        #sidebar.collapsed #btn-focus-node {
            padding: 8px;
            font-size: 0;
        }
        #sidebar.collapsed #btn-focus-node i {
            font-size: 14px;
        }
        #sidebar.collapsed #community-select {
            opacity: 1;
            pointer-events: auto;
        }
        #sidebar.collapsed #community-select option:not(:first-child) {
            display: none;
        }
        #sidebar.collapsed #degree-slider {
            opacity: 1;
            pointer-events: auto;
        }
        #sidebar.collapsed .degree-val-display {
            display: none;
        }
        #sidebar.collapsed #detail-id,
        #sidebar.collapsed #detail-source,
        #sidebar.collapsed #detail-degree {
            display: none;
        }

        /* Sidebar toggle icon transition */
        #sidebar-toggle i {
            transition: transform 0.3s ease;
        }
        #sidebar.collapsed #sidebar-toggle i {
            transform: rotate(180deg);
        }

        /* Node details callout arrow */
        .detail-callout {
            position: relative;
        }
        .detail-callout::before {
            content: '';
            position: absolute;
            left: -6px;
            top: 20px;
            width: 0;
            height: 0;
            border-top: 6px solid transparent;
            border-bottom: 6px solid transparent;
            border-right: 6px solid var(--border-color);
        }

        /* Type badge */
        .type-badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 8px;
        }
        .type-badge.tabela { background: rgba(99,102,241,0.2); color: #a78bfa; }
        .type-badge.componente { background: rgba(16,185,129,0.2); color: #6ee7b7; }
        .type-badge.cargo { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .type-badge.rota { background: rgba(59,130,246,0.2); color: #93c5fd; }
        .type-badge.vulnerabilidade { background: rgba(244,63,94,0.2); color: #fda4af; }
        .type-badge.tecnologia { background: rgba(6,182,212,0.2); color: #67e8f9; }
        .type-badge.outro { background: rgba(156,163,175,0.2); color: #d1d5db; }

        /* Copy button */
        .copy-btn {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 4px 10px;
            border-radius: 6px;
            background: rgba(0,0,0,0.2);
            border: 1px solid var(--border-color);
            color: var(--text-muted);
            font-size: 11px;
            cursor: pointer;
            transition: all 0.2s ease;
            outline: none;
            font-family: inherit;
        }
        .copy-btn:hover {
            background: var(--accent-color);
            border-color: var(--accent-color);
            color: #fff;
        }
        .copy-btn.copied {
            background: #10b981;
            border-color: #10b981;
            color: #fff;
        }

        /* Empty state overlay */
        #empty-state {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            display: none;
            z-index: 3;
            padding: 40px;
            background: rgba(13,14,18,0.9);
            border-radius: 16px;
            border: 1px solid var(--border-color);
            backdrop-filter: blur(12px);
            max-width: 360px;
        }
        #empty-state.visible {
            display: block;
            animation: fadeIn 0.3s ease;
        }
        #empty-state i {
            font-size: 32px;
            color: var(--text-muted);
            margin-bottom: 12px;
        }
        #empty-state p {
            font-size: 14px;
            color: var(--text-main);
            margin-bottom: 16px;
        }
        #empty-state .btn-clear {
            padding: 8px 20px;
            border-radius: 8px;
            background: var(--accent-color);
            border: none;
            color: white;
            cursor: pointer;
            font-family: inherit;
            font-size: 13px;
            font-weight: 600;
            transition: background 0.2s ease;
            outline: none;
        }
        #empty-state .btn-clear:hover {
            background: var(--accent-hover);
        }

        /* Help overlay */
        #help-overlay {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.6);
            backdrop-filter: blur(4px);
            z-index: 100;
            display: none;
            align-items: center;
            justify-content: center;
        }
        #help-overlay.visible {
            display: flex;
            animation: fadeIn 0.2s ease;
        }
        #help-content {
            background: #14161e;
            border: 1px solid var(--border-color);
            border-radius: 16px;
            padding: 32px;
            max-width: 420px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        }
        #help-content h2 {
            font-size: 18px;
            font-weight: 700;
            margin-bottom: 16px;
            color: var(--text-main);
        }
        .shortcut-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid var(--border-color);
        }
        .shortcut-row:last-child {
            border-bottom: none;
        }
        .shortcut-keys {
            display: flex;
            gap: 4px;
            align-items: center;
        }
        .kbd {
            display: inline-block;
            padding: 2px 8px;
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--border-color);
            border-radius: 4px;
            font-family: 'JetBrains Mono', monospace;
            font-size: 11px;
            color: var(--text-main);
        }
        .shortcut-desc {
            font-size: 13px;
            color: var(--text-muted);
        }

        /* Search clear button */
        .search-clear {
            position: absolute;
            right: 8px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
            font-size: 12px;
            padding: 4px;
            display: none;
            outline: none;
            z-index: 2;
        }
        .search-clear.visible {
            display: block;
        }
        .search-clear:hover {
            color: var(--text-main);
        }

        /* Highlighted text in search results */
        mark.highlight {
            background: rgba(99,102,241,0.3);
            color: #fff;
            border-radius: 2px;
            padding: 0 1px;
        }

        /* Animated counter */
        @keyframes countUp {
            from { opacity: 0; transform: translateY(4px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .stat-num.animated {
            animation: countUp 0.4s ease forwards;
        }

        /* Graph fade transition */
        @keyframes graphFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .graph-fade-in {
            animation: graphFadeIn 0.3s ease;
        }

        /* Button hover glow */
        .btn-round {
            transition: all 0.2s ease;
        }
        .btn-round:hover {
            box-shadow: 0 0 16px rgba(99,102,241,0.4);
        }

        /* Improved focus ring */
        .select-input:focus, .text-input:focus {
            box-shadow: 0 0 0 3px var(--accent-glow), 0 0 0 1px var(--accent-color);
        }

        /* Responsive */
        @media (max-width: 1024px) {
            #sidebar {
                width: 60px;
                min-width: 60px;
            }
            #sidebar .sidebar-header h1 span,
            #sidebar .sidebar-header p,
            #sidebar .control-group label,
            #sidebar .tip-box,
            #sidebar .sidebar-footer {
                display: none;
            }
            #sidebar .sidebar-content {
                padding: 16px 8px;
                gap: 16px;
            }
            #sidebar .select-input,
            #sidebar .text-input,
            #sidebar .slider-container {
                opacity: 0;
                pointer-events: none;
                height: 0;
                padding: 0;
                margin: 0;
                overflow: hidden;
            }
            #sidebar #node-details {
                display: none;
            }
            #sidebar .control-group {
                display: none;
            }
            #sidebar .control-group:first-of-type,
            #sidebar .control-group:nth-child(2) {
                display: flex;
            }
            #sidebar-toggle {
                display: none;
            }
        }
        @media (max-width: 768px) {
            body {
                flex-direction: column;
            }
            #sidebar {
                position: fixed;
                top: 0;
                left: 0;
                bottom: 0;
                z-index: 50;
                box-shadow: 4px 0 24px rgba(0,0,0,0.5);
                transform: translateX(-100%);
                transition: transform 0.3s ease;
            }
            #sidebar.mobile-open {
                transform: translateX(0);
            }
            #network-container {
                width: 100% !important;
            }
        }

        /* Improved card with gradient and border-left */
        .stat-card {
            background: linear-gradient(135deg, rgba(15,17,26,0.6), rgba(20,22,30,0.4));
            border-left: 3px solid var(--accent-color);
        }

        /* Elevated node details card */
        #node-details {
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        }
</head>
<body>

    <!-- Painel Lateral -->
    <div id="sidebar">
<div class="sidebar-header">
            <div style="display: flex; align-items: center; gap: 10px;">
                <button id="sidebar-toggle" title="Recolher/Expandir painel"><i class="fa-solid fa-bars"></i></button>
                <h1><i class="fa-solid fa-circle-nodes"></i> <span>Graphify Kyronix</span></h1>
            </div>
            <p>Visualizador Interativo de Dependencias - TCC</p>
        </div>

        <div class="sidebar-content">
            <!-- Estatísticas rápidas -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-num" id="stat-nodes">0</div>
                    <div class="stat-label">Nós</div>
                </div>
                <div class="stat-card">
                    <div class="stat-num" id="stat-links">0</div>
                    <div class="stat-label">Conexões</div>
                </div>
                <div class="stat-card">
                    <div class="stat-num" id="stat-comms">0</div>
                    <div class="stat-label">Grupos</div>
                </div>
            </div>

            <!-- Filtro de Visualização por Comunidade -->
            <div class="control-group">
                <label for="community-select">Focar em Comunidade/Módulo</label>
                <select id="community-select" class="select-input">
                    <!-- Gerado dinamicamente -->
                </select>
            </div>

            <!-- Busca de Nós -->
            <div class="control-group autocomplete-container">
                <label for="search-input">Buscar Componente / Tabela / Arquivo</label>
                <div style="position: relative;">
                    <input type="text" id="search-input" class="text-input" placeholder="Digite para buscar..." autocomplete="off">
                    <button class="search-clear" id="btn-search-clear" title="Limpar busca"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div id="suggestions" class="suggestions-list"></div>
            </div>

            <!-- Filtro de Grau Mínimo -->
            <div class="control-group" id="degree-filter-group">
                <label for="degree-slider">Complexidade Mínima (Conexões)</label>
                <div class="slider-container">
                    <input type="range" id="degree-slider" min="0" max="25" value="3">
                    <span class="slider-val" id="degree-val">3</span>
                </div>
                <p style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                    Oculta nós com poucas conexões para facilitar a visualização de grandes estruturas.
                </p>
            </div>

            <!-- Detalhes do Nó Selecionado -->
            <div id="node-details">
                <div class="detail-title"><i class="fa-solid fa-circle-info"></i> Detalhes do No</div>
                <div class="detail-row">
                    <div class="detail-label">Nome / Rotulo</div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div class="detail-val" id="detail-label" style="font-weight: bold; color: #fff;">-</div>
                        <button class="copy-btn" id="btn-copy-label" title="Copiar nome"><i class="fa-solid fa-copy"></i></button>
                    </div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Tipo de Elemento</div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span class="type-badge" id="detail-type-badge">-</span>
                        <div class="detail-val" id="detail-type" style="font-weight: bold; color: #6366f1;">-</div>
                    </div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">ID no Sistema</div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div class="detail-val" id="detail-id">-</div>
                        <button class="copy-btn" id="btn-copy-id" title="Copiar ID"><i class="fa-solid fa-copy"></i></button>
                    </div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Comunidade</div>
                    <div class="detail-val" id="detail-community" style="color: #a78bfa;">-</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Arquivo de Origem</div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div class="detail-val path" id="detail-source">-</div>
                        <button class="copy-btn" id="btn-copy-path" title="Copiar caminho"><i class="fa-solid fa-copy"></i></button>
                    </div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Grau de Conexao</div>
                    <div class="detail-val" id="detail-degree">-</div>
                </div>
                <div class="detail-row" style="margin-top: 12px; margin-bottom: 0;">
                    <button id="btn-focus-node" style="width: 100%; padding: 8px; border-radius: 6px; background: var(--accent-color); border: none; color: white; cursor: pointer; font-weight: 600; transition: background 0.2s;">
                        <i class="fa-solid fa-crosshairs"></i> Focar neste No
                    </button>
                </div>
            </div>

            <!-- Caixa de Dicas -->
            <div class="tip-box">
                <strong>💡 Dicas de Navegação:</strong><br>
                • <strong>Zoom:</strong> Role o scroll do mouse sobre o grafo.<br>
                • <strong>Arrastar:</strong> Clique e arraste na área vazia para mover o grafo.<br>
                • <strong>Mover Nós:</strong> Clique e segure um nó para reposicioná-lo.<br>
                • <strong>Detalhes:</strong> Clique em qualquer nó para ver metadados detalhados.
            </div>
        </div>

        <div class="sidebar-footer">
            Desenvolvido para Relatório de Arquitetura de Software TCC &bull; 2026
        </div>
    </div>

    <!-- Área do Grafo -->
    <div id="network-container">
        <!-- Loader -->
        <div id="loader">
            <div class="spinner"></div>
            <span id="loader-text">Processando dados do grafo...</span>
        </div>

        <!-- Empty State Overlay -->
        <div id="empty-state">
            <i class="fa-solid fa-filter-circle-xmark"></i>
            <p id="empty-state-msg">Nenhum n� encontrado</p>
            <button class="btn-clear" id="btn-clear-filters">Limpar Filtros</button>
        </div>

        <!-- Legenda Flutuante -->
        <div id="legend-panel">
            <div class="legend-title">Legenda de Cores</div>
            <div id="legend-items"></div>
        </div>

        <!-- Botões de Controle Flutuantes -->
        <div class="floating-controls">
            <button class="btn-round" id="btn-zoom-in" title="Aumentar Zoom"><i class="fa-solid fa-plus"></i></button>
            <button class="btn-round" id="btn-zoom-out" title="Diminuir Zoom"><i class="fa-solid fa-minus"></i></button>
            <button class="btn-round" id="btn-fit" title="Ajustar à Tela"><i class="fa-solid fa-expand"></i></button>
            <button class="btn-round" id="btn-toggle-physics" title="Pausar/Iniciar Física"><i class="fa-solid fa-play"></i></button>
            <button class="btn-round" id="btn-toggle-legend" title="Mostrar/Ocultar Legenda"><i class="fa-solid fa-list"></i></button>
        </div>
    </div>

    <!-- Dados Incorporados e Lógica -->
    <script>
        // Verificação se a biblioteca Vis foi carregada corretamente
        const isVisLoaded = typeof vis !== 'undefined';
        if (!isVisLoaded) {
            console.error("Erro crítico: A biblioteca vis-network.js não pôde ser carregada.");
            setTimeout(() => {
                const loaderText = document.getElementById('loader-text');
                if (loaderText) {
                    loaderText.innerHTML = "<span style='color: #ef4444;'><i class='fa-solid fa-triangle-exclamation'></i> Falha ao carregar vis.js!</span><br><small style='color: #9ca3af; font-weight: normal; margin-top: 5px; display: inline-block;'>Se estiver sem internet ou em iframe restrito, abra o arquivo no navegador diretamente.</small>";
                    const spinner = document.querySelector('.spinner');
                    if (spinner) spinner.style.borderTopColor = '#ef4444';
                }
            }, 100);
        }

        // Dados brutos injetados pelo Python
        const rawNodes = __NODES_PLACEHOLDER__;
        const rawLinks = __LINKS_PLACEHOLDER__;
        const communitiesList = __COMMUNITIES_PLACEHOLDER__;

        let network = null;
        let nodesDataset = null;
        let edgesDataset = null;
        let physicsEnabled = true;
        let sidebarCollapsed = false;

        // Paleta de cores moderna (HSL)
        const colorsPalette = [
            '#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', 
            '#ef4444', '#8b5cf6', '#06b6d4', '#14b8a6', '#84cc16', 
            '#10b981', '#a855f7', '#f43f5e', '#d946ef', '#0ea5e9'
        ];

        // Mapear cada ID de comunidade a uma cor consistente
        const communityColors = {};
        communitiesList.forEach((comm, idx) => {
            communityColors[comm.id] = colorsPalette[idx % colorsPalette.length];
        });
        // Adicionar cor para não mapeados
        communityColors['unassigned'] = '#6b7280';

        document.addEventListener('DOMContentLoaded', () => {
            initUI();
            if (isVisLoaded) {
                loadGraph('reduced'); // Inicializa no modo reduzido para performance
            }
        });

        function initUI() {
            // Sidebar toggle
            const sidebar = document.getElementById('sidebar');
            const toggleBtn = document.getElementById('sidebar-toggle');
            toggleBtn.addEventListener('click', () => {
                sidebarCollapsed = !sidebarCollapsed;
                sidebar.classList.toggle('collapsed', sidebarCollapsed);
                setTimeout(() => {
                    if (network && isVisLoaded) {
                        network.setSize(
                            document.getElementById('network-container').clientWidth,
                            document.getElementById('network-container').clientHeight
                        );
                        network.redraw();
                    }
                }, 350);
            });

            // Popular Select de Comunidades
            const select = document.getElementById('community-select');
            
            // Opções padrão de visualização ampla
            const optReduced = document.createElement('option');
            optReduced.value = 'reduced';
            optReduced.textContent = 'Todo o Grafo (Apenas nós principais - grau >= 3)';
            select.appendChild(optReduced);

            const optAll = document.createElement('option');
            optAll.value = 'all';
            optAll.textContent = 'Todo o Grafo (Completo - Cuidado: Lento)';
            select.appendChild(optAll);

            // Adicionar separador visual
            const optGroup = document.createElement('optgroup');
            optGroup.label = "Comunidades / Módulos Específicos";
            
            communitiesList.forEach(comm => {
                // Apenas listar no dropdown comunidades com tamanho razoável ou que possuam rótulo personalizado
                const opt = document.createElement('option');
                opt.value = 'comm_' + comm.id;
                opt.textContent = `${comm.name} (${comm.count} nós)`;
                optGroup.appendChild(opt);
            });
            select.appendChild(optGroup);

            // Event Listeners
            select.addEventListener('change', (e) => {
                if (isVisLoaded) {
                    loadGraph(e.target.value);
                }
            });

            const slider = document.getElementById('degree-slider');
            const sliderVal = document.getElementById('degree-val');
            slider.addEventListener('input', (e) => {
                sliderVal.textContent = e.target.value;
                if (isVisLoaded) {
                    applyFilters();
                }
            });

            // Controle de Física
            const physBtn = document.getElementById('btn-toggle-physics');
            physBtn.addEventListener('click', () => {
                physicsEnabled = !physicsEnabled;
                if (network && isVisLoaded) {
                    network.setOptions({ physics: { enabled: physicsEnabled } });
                }
                physBtn.innerHTML = physicsEnabled ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
                physBtn.style.background = physicsEnabled ? 'var(--accent-color)' : 'rgba(20, 22, 30, 0.8)';
            });

            // Botões de zoom flutuantes
            document.getElementById('btn-zoom-in').addEventListener('click', () => {
                if (network && isVisLoaded) network.moveTo({ scale: network.getScale() * 1.3 });
            });
            document.getElementById('btn-zoom-out').addEventListener('click', () => {
                if (network && isVisLoaded) network.moveTo({ scale: network.getScale() * 0.7 });
            });
            document.getElementById('btn-fit').addEventListener('click', () => {
                if (network && isVisLoaded) network.fit({ animation: true });
            });

            // Legenda
            const legendBtn = document.getElementById('btn-toggle-legend');
            const legendPanel = document.getElementById('legend-panel');
            legendBtn.addEventListener('click', () => {
                const isVisible = legendPanel.style.display === 'block';
                legendPanel.style.display = isVisible ? 'none' : 'block';
                legendBtn.style.background = isVisible ? 'rgba(20, 22, 30, 0.8)' : 'var(--accent-color)';
            });

            // Gerar itens da legenda flutuante
            const legendItems = document.getElementById('legend-items');
            communitiesList.slice(0, 15).forEach(comm => { // Mostrar as 15 primeiras principais
                const item = document.createElement('div');
                item.className = 'legend-item';
                item.innerHTML = `
                    <div class="legend-color" style="background-color: ${communityColors[comm.id]}"></div>
                    <span>${comm.name}</span>
                `;
                legendItems.appendChild(item);
            });
            if (communitiesList.length > 15) {
                const more = document.createElement('div');
                more.className = 'legend-item';
                more.innerHTML = `<span style="font-size: 10px; color: var(--text-muted); margin-left: 20px;">... e mais ${communitiesList.length - 15} comunidades</span>`;
                legendItems.appendChild(more);
            }

            // Busca por Autocomplete
            const searchInput = document.getElementById('search-input');
            const suggestions = document.getElementById('suggestions');

            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase().trim();
                if (!query) {
                    suggestions.style.display = 'none';
                    return;
                }

                // Encontrar os 10 primeiros nós correspondentes
                const matches = rawNodes.filter(n => 
                    n.label.toLowerCase().includes(query) || 
                    n.id.toLowerCase().includes(query)
                ).slice(0, 10);

                if (matches.length === 0) {
                    suggestions.innerHTML = '<div class="suggestion-item"><span style="color: var(--text-muted)">Nenhum nó encontrado</span></div>';
                } else {
                    suggestions.innerHTML = matches.map(n => `
                        <div class="suggestion-item" data-node-id="${n.id}">
                            <strong>${n.label}</strong>
                            <span class="sub-desc">ID: ${n.id} | ${n.communityName}</span>
                        </div>
                    `).join('');
                }
                suggestions.style.display = 'block';
            });

            suggestions.addEventListener('click', (e) => {
                const item = e.target.closest('.suggestion-item');
                if (item && isVisLoaded) {
                    const nodeId = item.getAttribute('data-node-id');
                    const selectedNode = rawNodes.find(n => n.id === nodeId);
                    searchInput.value = selectedNode.label;
                    suggestions.style.display = 'none';
                    
                    // Se o nó não estiver visível na renderização atual, focar na comunidade dele
                    const select = document.getElementById('community-select');
                    const isVisible = nodesDataset && nodesDataset.get(nodeId);
                    
                    if (!isVisible) {
                        select.value = 'comm_' + selectedNode.communityId;
                        loadGraph('comm_' + selectedNode.communityId, () => {
                            selectAndFocusNode(nodeId);
                        });
                    } else {
                        selectAndFocusNode(nodeId);
                    }
                }
            });

            // Fechar autocomplete ao clicar fora
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.autocomplete-container')) {
                    suggestions.style.display = 'none';
                }
            });

            // Focar no nó selecionado
            document.getElementById('btn-focus-node').addEventListener('click', () => {
                if (network && isVisLoaded) {
                    const selected = network.getSelectedNodes();
                    if (selected.length > 0) {
                        network.focus(selected[0], {
                            scale: 1.2,
                            animation: { duration: 1000, easingFunction: 'easeInOutQuad' }
                        });
                    }
                }
            });
        }

        function selectAndFocusNode(nodeId) {
            if (network && isVisLoaded) {
                network.selectNodes([nodeId]);
                showNodeDetails(nodeId);
                network.focus(nodeId, {
                    scale: 1.2,
                    animation: { duration: 1000, easingFunction: 'easeInOutQuad' }
                });
            }
        }

        function showNodeDetails(nodeId) {
            const node = rawNodes.find(n => n.id === nodeId);
            if (!node) return;

            document.getElementById('detail-label').textContent = node.label;
            document.getElementById('detail-id').textContent = node.id;
            
            const typeLabels = {
                'tabela': '🛢️ Tabela de Banco de Dados',
                'componente': '📦 Componente / Arquivo de Código',
                'cargo': '🔺 Cargo / Perfil de Usuário',
                'rota': '💎 Endpoint / Rota de API',
                'vulnerabilidade': '⭐ Risco / Vulnerabilidade',
                'tecnologia': '🛠️ Tecnologia / Infraestrutura',
                'outro': '🟢 Outro / Conceito'
            };
            document.getElementById('detail-type').textContent = typeLabels[node.type] || 'Outro / Conceito';
            
            document.getElementById('detail-community').textContent = node.communityName;
            document.getElementById('detail-community').style.color = communityColors[node.communityId];
            document.getElementById('detail-source').textContent = node.sourceFile;
            document.getElementById('detail-degree').textContent = `${node.degree} conexões`;

            document.getElementById('node-details').style.display = 'block';
        }

        function applyFilters() {
            if (!isVisLoaded || !nodesDataset || !edgesDataset) return;
            
            const filterVal = document.getElementById('community-select').value;
            const minDegree = parseInt(document.getElementById('degree-slider').value);
            
            // Só filtrar por grau mínimo se estiver em visualização ampla ("reduced" ou "all")
            if (filterVal === 'reduced' || filterVal === 'all') {
                const nodesToKeep = rawNodes.filter(n => n.degree >= minDegree);
                const nodeIdsSet = new Set(nodesToKeep.map(n => n.id));
                
                const filteredEdges = rawLinks.filter(l => nodeIdsSet.has(l.from) && nodeIdsSet.has(l.to));
                
                nodesDataset.clear();
                nodesDataset.add(nodesToKeep.map(formatNodeForVis));
                edgesDataset.clear();
                edgesDataset.add(filteredEdges);

                updateStats(nodesToKeep.length, filteredEdges.length);
            }
        }

        function formatNodeForVis(n) {
            // Tamanho proporcional ao grau (centralidade do nó)
            const minSize = 10;
            const maxSize = 35;
            const size = Math.min(maxSize, minSize + (n.degree * 1.5));
            
            const color = communityColors[n.communityId] || '#6366f1';
            
            let shape = 'dot';
            let customColor = color;
            if (n.type === 'tabela') {
                shape = 'database';
            } else if (n.type === 'cargo') {
                shape = 'triangle';
            } else if (n.type === 'vulnerabilidade') {
                shape = 'star';
                customColor = '#f43f5e'; // Força vermelho/rosa vibrante para vulnerabilidades
            } else if (n.type === 'rota') {
                shape = 'diamond';
            } else if (n.type === 'componente') {
                shape = 'box';
            } else if (n.type === 'tecnologia') {
                shape = 'square';
            }
            
            return {
                id: n.id,
                label: n.label,
                title: `<b>${n.label}</b><br>ID: ${n.id}<br>Tipo: ${n.type.toUpperCase()}<br>Grau: ${n.degree}<br>Classe/Origem: ${n.sourceFile}`,
                size: size,
                shape: shape,
                color: {
                    background: customColor,
                    border: '#ffffff',
                    highlight: {
                        background: customColor,
                        border: '#ffffff'
                    },
                    hover: {
                        background: customColor,
                        border: '#ffffff'
                    }
                },
                font: {
                    color: '#f3f4f6',
                    size: 13,
                    face: 'Outfit'
                },
                borderWidth: 1.5,
                borderWidthSelected: 3.5,
                shadow: {
                    enabled: true,
                    color: 'rgba(0,0,0,0.5)',
                    size: 5,
                    x: 0,
                    y: 2
                }
            };
        }

        function loadGraph(mode, callback = null) {
            if (!isVisLoaded) return;
            
            const loader = document.getElementById('loader');
            const sliderGroup = document.getElementById('degree-filter-group');
            
            loader.style.display = 'flex';
            document.getElementById('loader-text').textContent = "Carregando novos dados do grafo...";

            // Atraso de timeout para que a tela de loading apareça antes da UI travar na geração do grafo
            setTimeout(() => {
                let nodesToRender = [];
                let edgesToRender = [];

                if (mode === 'all') {
                    sliderGroup.style.display = 'none';
                    nodesToRender = [...rawNodes];
                    edgesToRender = [...rawLinks];
                } else if (mode === 'reduced') {
                    sliderGroup.style.display = 'block';
                    const minDegree = parseInt(document.getElementById('degree-slider').value);
                    nodesToRender = rawNodes.filter(n => n.degree >= minDegree);
                    const nodeIdsSet = new Set(nodesToRender.map(n => n.id));
                    edgesToRender = rawLinks.filter(l => nodeIdsSet.has(l.from) && nodeIdsSet.has(l.to));
                } else if (mode.startsWith('comm_')) {
                    sliderGroup.style.display = 'none';
                    const commId = mode.replace('comm_', '');
                    
                    // Filtrar nós da comunidade
                    const commNodes = rawNodes.filter(n => n.communityId === commId);
                    const commNodeIds = new Set(commNodes.map(n => n.id));
                    
                    // Incluir também os vizinhos imediatos para dar contexto à comunidade
                    const borderNodeIds = new Set();
                    const internalEdges = [];
                    const borderEdges = [];

                    rawLinks.forEach(link => {
                        const f = link.from;
                        const t = link.to;
                        
                        if (commNodeIds.has(f) && commNodeIds.has(t)) {
                            internalEdges.push(link);
                        } else if (commNodeIds.has(f)) {
                            borderNodeIds.add(t);
                            borderEdges.push(link);
                        } else if (commNodeIds.has(t)) {
                            borderNodeIds.add(f);
                            borderEdges.push(link);
                        }
                    });

                    // Montar conjunto final de nós e conexões
                    const borderNodes = rawNodes.filter(n => borderNodeIds.has(n.id));
                    nodesToRender = [...commNodes, ...borderNodes];
                    edgesToRender = [...internalEdges, ...borderEdges];
                }

                renderNetwork(nodesToRender, edgesToRender);
                loader.style.display = 'none';

                if (callback) callback();
            }, 50);
        }

        function renderNetwork(nodesList, edgesList) {
            if (!isVisLoaded) return;
            
            const container = document.getElementById('network-container');
            
            // Converter dados para formato vis.js
            const formattedNodes = nodesList.map(formatNodeForVis);
            
            // Colorir nós que são vizinhos de fronteira (mais escuros ou transparentes) caso estejamos visualizando uma comunidade específica
            const selectValue = document.getElementById('community-select').value;
            if (selectValue.startsWith('comm_')) {
                const targetCommId = selectValue.replace('comm_', '');
                formattedNodes.forEach(nodeObj => {
                    const rawNode = rawNodes.find(n => n.id === nodeObj.id);
                    if (rawNode.communityId !== targetCommId) {
                        // Tornar os nós de borda mais discretos
                        nodeObj.color.background = 'rgba(30, 41, 59, 0.4)';
                        nodeObj.color.border = 'rgba(255, 255, 255, 0.2)';
                        nodeObj.font.color = '#6b7280';
                        nodeObj.size = 12;
                    }
                });
            }

            nodesDataset = new vis.DataSet(formattedNodes);
            edgesDataset = new vis.DataSet(edgesList);

            const data = {
                nodes: nodesDataset,
                edges: edgesDataset
            };

            const options = {
                nodes: {
                    shape: 'dot',
                    scaling: {
                        min: 10,
                        max: 30
                    }
                },
                edges: {
                    color: {
                        color: 'rgba(255, 255, 255, 0.15)',
                        highlight: '#818cf8',
                        hover: 'rgba(255, 255, 255, 0.3)'
                    },
                    width: 1.2,
                    smooth: {
                        type: 'continuous',
                        roundness: 0.5
                    }
                },
                interaction: {
                    hover: true,
                    tooltipDelay: 200,
                    selectable: true,
                    selectConnectedEdges: true,
                    navigationButtons: false,
                    keyboard: false
                },
                physics: {
                    enabled: physicsEnabled,
                    solver: 'barnesHut',
                    barnesHut: {
                        gravitationalConstant: -3000,
                        centralGravity: 0.15,
                        springLength: 95,
                        springConstant: 0.04,
                        damping: 0.09,
                        avoidOverlap: 0.5
                    },
                    stabilization: {
                        enabled: true,
                        iterations: 150,
                        updateInterval: 25
                    }
                }
            };

            network = new vis.Network(container, data, options);

            // Tratar eventos de clique
            network.on('click', (params) => {
                if (params.nodes.length > 0) {
                    showNodeDetails(params.nodes[0]);
                } else {
                    document.getElementById('node-details').style.display = 'none';
                }
            });

            updateStats(nodesList.length, edgesList.length);
        }

        function updateStats(nLen, eLen) {
            document.getElementById('stat-nodes').textContent = nLen;
            document.getElementById('stat-links').textContent = eLen;
            document.getElementById('stat-comms').textContent = communitiesList.length;
        }
    </script>

    <!-- Keyboard Shortcuts Help Overlay -->
    <div id="help-overlay">
        <div id="help-content">
            <h2><i class="fa-solid fa-keyboard"></i> Atalhos do Teclado</h2>
            <div class="shortcut-row"><span class="shortcut-keys"><span class="kbd">Espa�o</span></span><span class="shortcut-desc">Pausar/retomar f�sica</span></div>
            <div class="shortcut-row"><span class="shortcut-keys"><span class="kbd">F</span></span><span class="shortcut-desc">Ajustar � tela (fit)</span></div>
            <div class="shortcut-row"><span class="shortcut-keys"><span class="kbd">+</span> <span class="kbd">-</span></span><span class="shortcut-desc">Zoom in / out</span></div>
            <div class="shortcut-row"><span class="shortcut-keys"><span class="kbd">Esc</span></span><span class="shortcut-desc">Desselecionar n� / fechar painel</span></div>
            <div class="shortcut-row"><span class="shortcut-keys"><span class="kbd">Ctrl</span>+<span class="kbd">F</span></span><span class="shortcut-desc">Focar na busca</span></div>
            <div class="shortcut-row"><span class="shortcut-keys"><span class="kbd">?</span></span><span class="shortcut-desc">Mostrar este painel</span></div>
            <div style="text-align: center; margin-top: 20px;">
                <button class="btn-clear" id="btn-close-help" style="background: var(--accent-color);">Fechar</button>
            </div>
        </div>
    </div>

</body>
</html>
"""
    
    # Substituir os marcadores de posição pelos dados reais em formato JSON
    print("Injetando os dados no template HTML...")
    html_content = html_template.replace('__VIS_JS_IMPORT__', vis_js_import)
    html_content = html_content.replace('__NODES_PLACEHOLDER__', json.dumps(nodes_processed, ensure_ascii=False))
    html_content = html_content.replace('__LINKS_PLACEHOLDER__', json.dumps(links_processed, ensure_ascii=False))
    html_content = html_content.replace('__COMMUNITIES_PLACEHOLDER__', json.dumps(communities_list, ensure_ascii=False))

    print(f"Escrevendo arquivo HTML de visualização ({output_html})...")
    with open(output_html, 'w', encoding='utf-8') as f:
        f.write(html_content)
        
    print("Sucesso! Visualizador gerado com êxito.")
    
if __name__ == '__main__':
    main()
