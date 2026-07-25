import json
import re

def clean_nodes(nodes):
    cleaned = []
    for node in nodes:
        label = node['label']
        # Skip nodes that are too short
        if len(label) < 3:
            continue
        # Skip nodes that are obviously not entities
        if re.match(r'^\d+', label) or label.startswith('✅') or label.endswith(':'):
            continue
        # Skip generic terms
        generic = ['data', 'descrição', 'valor', 'status', 'ação', 'opção', 'campo', 'tipo', 'nome', 'arquivo', 'função', 'tabela', 'coluna', 'linha', 'página', 'módulo', 'relacionamento']
        if label.lower() in generic:
            continue
        # Skip nodes that are just numbers or percentages
        if re.match(r'^[\d\.\%\(\)]+$', label):
            continue
        cleaned.append(node)
    return cleaned

def main():
    with open(r'C:\Users\Home\Desktop\TCC\graphify-out\.graphify_chunk_07.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    data['nodes'] = clean_nodes(data['nodes'])
    
    # Remove edges that reference non-existent nodes
    node_ids = {node['id'] for node in data['nodes']}
    data['edges'] = [edge for edge in data['edges'] if edge['source'] in node_ids and edge['target'] in node_ids]
    
    # Remove hyperedges that reference non-existent nodes
    data['hyperedges'] = [hyp for hyp in data['hyperedges'] if all(id in node_ids for id in hyp['ids'])]
    
    with open(r'C:\Users\Home\Desktop\TCC\graphify-out\.graphify_chunk_07.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'After cleanup: {len(data["nodes"])} nodes, {len(data["edges"])} edges, {len(data["hyperedges"])} hyperedges')

if __name__ == '__main__':
    main()