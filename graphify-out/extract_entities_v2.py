import os
import re
import json
from pathlib import Path

def extract_entities(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    nodes = []
    edges = []
    
    # Extract bold terms as potential entities
    bold_terms = re.findall(r'\*\*([^*]+)\*\*', content)
    for term in bold_terms:
        term = term.strip()
        if len(term) > 2 and term not in ['TCC', 'S.E.N.O', 'KYRONIX']:
            node_id = re.sub(r'[^a-z0-9]+', '_', term.lower()).strip('_')
            nodes.append({
                'id': node_id,
                'label': term,
                'file_type': 'concept',
                'source_file': file_path,
                'confidence': 'high'
            })
    
    # Extract table names from markdown tables
    lines = content.split('\n')
    in_table = False
    for line in lines:
        if '|' in line:
            if '---' in line:
                continue
            cells = [cell.strip() for cell in line.split('|')[1:-1]]
            if cells and len(cells) >= 2:
                # If first cell looks like a table name (snake_case)
                first_cell = cells[0]
                if re.match(r'^[a-z_]+$', first_cell) and len(first_cell) > 3:
                    nodes.append({
                        'id': first_cell,
                        'label': first_cell,
                        'file_type': 'concept',
                        'source_file': file_path,
                        'confidence': 'high'
                    })
                # Also capture second column as description
                if len(cells) >= 2 and cells[1]:
                    desc = cells[1]
                    if len(desc) > 3:
                        nodes.append({
                            'id': re.sub(r'[^a-z0-9]+', '_', desc.lower()).strip('_'),
                            'label': desc,
                            'file_type': 'concept',
                            'source_file': file_path,
                            'confidence': 'medium'
                        })
    
    # Extract code references that look like table names or module names
    code_refs = re.findall(r'`([a-z_]+)`', content)
    for ref in code_refs:
        if len(ref) > 3 and ref not in ['true', 'false', 'null', 'undefined']:
            nodes.append({
                'id': ref,
                'label': ref,
                'file_type': 'concept',
                'source_file': file_path,
                'confidence': 'high'
            })
    
    # Extract role names from profiles list
    profile_pattern = r'(aluno|professor|coordenador|secretario|administrador)'
    profiles = re.findall(profile_pattern, content, re.IGNORECASE)
    for profile in profiles:
        nodes.append({
            'id': profile.lower(),
            'label': profile.capitalize(),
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
            nodes, edges = extract_entities(file_path)
            all_nodes.extend(nodes)
            all_edges.extend(edges)
    
    # Deduplicate nodes by id
    unique_nodes = {}
    for node in all_nodes:
        if node['id'] not in unique_nodes:
            unique_nodes[node['id']] = node
    all_nodes = list(unique_nodes.values())
    
    # Deduplicate edges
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
    file_nodes = {}
    for node in all_nodes:
        src = node['source_file']
        if src not in file_nodes:
            file_nodes[src] = []
        file_nodes[src].append(node['id'])
    for src, node_ids in file_nodes.items():
        if len(node_ids) >= 3:
            hyperedges.append({
                'ids': node_ids[:10],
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