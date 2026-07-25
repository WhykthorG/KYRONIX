import os
import re
import json
from pathlib import Path

def extract_from_markdown(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    nodes = []
    edges = []
    
    # Extract headings as nodes
    headings = re.findall(r'^#{1,6}\s+(.+)$', content, re.MULTILINE)
    for heading in headings:
        heading_clean = heading.strip()
        # Create node ID from heading
        node_id = re.sub(r'[^a-z0-9]+', '_', heading_clean.lower()).strip('_')
        if node_id and len(node_id) > 2:
            nodes.append({
                'id': node_id,
                'label': heading_clean,
                'file_type': 'concept',
                'source_file': file_path,
                'confidence': 'medium'
            })
    
    # Extract table rows as nodes (simplified)
    table_lines = [line for line in content.split('\n') if '|' in line]
    for line in table_lines:
        # Skip header and separator lines
        if '---' in line or '---' in line:
            continue
        cells = [cell.strip() for cell in line.split('|')[1:-1]]
        if cells:
            # Use first cell as label
            label = cells[0]
            node_id = re.sub(r'[^a-z0-9]+', '_', label.lower()).strip('_')
            if node_id and len(node_id) > 2:
                nodes.append({
                    'id': node_id,
                    'label': label,
                    'file_type': 'concept',
                    'source_file': file_path,
                    'confidence': 'medium'
                })
    
    # Extract code references (backticks)
    code_refs = re.findall(r'`([^`]+)`', content)
    for code_ref in code_refs:
        # Filter out common non-entity references
        if len(code_ref) > 3 and not code_ref.startswith('--') and 'http' not in code_ref:
            node_id = re.sub(r'[^a-z0-9]+', '_', code_ref.lower()).strip('_')
            if node_id and len(node_id) > 2:
                nodes.append({
                    'id': node_id,
                    'label': code_ref,
                    'file_type': 'concept',
                    'source_file': file_path,
                    'confidence': 'high'
                })
    
    # Extract relationships from "Relacionamentos" sections
    rel_section = re.search(r'## Relacionamentos\s*\n(.*?)(?=\n##|\Z)', content, re.DOTALL)
    if rel_section:
        rel_text = rel_section.group(1)
        # Look for "- ... [[...]]" patterns
        rels = re.findall(r'-\s+(.*?)\s*\[\[(.*?)\]\]', rel_text)
        for src, target in rels:
            # Create edge from current file heading to referenced node
            # Get file heading (first heading)
            first_heading = re.search(r'^#\s+(.+)$', content, re.MULTILINE)
            if first_heading:
                src_id = re.sub(r'[^a-z0-9]+', '_', first_heading.group(1).lower()).strip('_')
                target_id = re.sub(r'[^a-z0-9]+', '_', target.lower()).strip('_')
                edges.append({
                    'source': src_id,
                    'target': target_id,
                    'type': 'related_to',
                    'confidence': 'medium'
                })
    
    return nodes, edges

def main():
    files = [
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\manuais\professor.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\manuais\secretario.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria-do-projeto.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\00-Indice.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\2026-07-13.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\API_Reference.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Aluno.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Alunos.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Atividades.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Avaliacoes.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Bem-vindo.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Biblioteca.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Calendario_Escolar.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Calendario_Provas.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Certificados.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Changelog.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Comunicados.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Configuracoes.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Conselho_Classe.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Cursos.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\DOCUMENTACAO_COMPLETA_DO_SISTEMA.md',
        r'C:\Users\Home\Desktop\TCC\memoria\memoria\memoria\Dashboard.md'
    ]
    
    all_nodes = []
    all_edges = []
    
    for file_path in files:
        if os.path.exists(file_path):
            nodes, edges = extract_from_markdown(file_path)
            all_nodes.extend(nodes)
            all_edges.extend(edges)
    
    # Deduplicate nodes by id
    unique_nodes = {}
    for node in all_nodes:
        if node['id'] not in unique_nodes:
            unique_nodes[node['id']] = node
    all_nodes = list(unique_nodes.values())
    
    # Deduplicate edges
    unique_edges = set()
    for edge in all_edges:
        key = (edge['source'], edge['target'], edge['type'])
        if key not in unique_edges:
            unique_edges.add(edge['source'] + edge['target'] + edge['type'])
            # Actually keep edge dict
    # Actually, let's keep edge dicts and deduplicate by tuple
    seen_edges = set()
    deduped_edges = []
    for edge in all_edges:
        key = (edge['source'], edge['target'], edge['type'])
        if key not in seen_edges:
            seen_edges.add(key)
            deduped_edges.append(edge)
    all_edges = deduped_edges
    
    # Hyperedges: group nodes from same file
    hyperedges = []
    # Group nodes by source_file
    file_nodes = {}
    for node in all_nodes:
        src = node['source_file']
        if src not in file_nodes:
            file_nodes[src] = []
        file_nodes[src].append(node['id'])
    for src, node_ids in file_nodes.items():
        if len(node_ids) >= 3:
            hyperedges.append({
                'ids': node_ids[:10],  # limit to 10
                'label': f'Nodes from {os.path.basename(src)}',
                'confidence': 'medium'
            })
    
    output = {
        'nodes': all_nodes,
        'edges': all_edges,
        'hyperedges': hyperedges,
        'input_tokens': 0,
        'output_tokens': 0
    }
    
    with open(r'C:\Users\Home\Desktop\TCC\graphify-out\.graphify_chunk_07.json', 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    
    print(f'Extracted {len(all_nodes)} nodes, {len(all_edges)} edges, {len(hyperedges)} hyperedges')

if __name__ == '__main__':
    main()