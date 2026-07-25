import json, glob
from pathlib import Path

# Merge semantic chunks
chunks = sorted(glob.glob('graphify-out/.graphify_chunk_*.json'))
all_nodes, all_edges, all_hyperedges = [], [], []
for c in chunks:
    try:
        d = json.loads(Path(c).read_text(encoding='utf-8'))
        all_nodes += d.get('nodes', [])
        all_edges += d.get('edges', [])
        all_hyperedges += d.get('hyperedges', [])
    except:
        pass

Path('graphify-out/.graphify_semantic.json').write_text(json.dumps({
    'nodes': all_nodes, 'edges': all_edges, 'hyperedges': all_hyperedges,
    'input_tokens': 0, 'output_tokens': 0,
}, indent=2, ensure_ascii=False), encoding='utf-8')
print('Semantic: ' + str(len(all_nodes)) + ' nodes, ' + str(len(all_edges)) + ' edges')

# Merge AST + semantic
ast = json.loads(Path('graphify-out/.graphify_ast.json').read_text(encoding='utf-8'))
seen = {n['id'] for n in ast['nodes']}
merged_nodes = list(ast['nodes'])
for n in all_nodes:
    if n['id'] not in seen:
        merged_nodes.append(n)
        seen.add(n['id'])

merged = {
    'nodes': merged_nodes,
    'edges': ast['edges'] + all_edges,
    'hyperedges': all_hyperedges,
    'input_tokens': 0, 'output_tokens': 0,
}
Path('graphify-out/.graphify_extract.json').write_text(json.dumps(merged, indent=2, ensure_ascii=False), encoding='utf-8')
print('Merged: ' + str(len(merged_nodes)) + ' nodes, ' + str(len(merged['edges'])) + ' edges')
