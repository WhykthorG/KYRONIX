import json
from graphify.export import to_json
from pathlib import Path

# Force write the graph
graph_data = json.loads(Path('graphify-out/.graphify_extract.json').read_text(encoding='utf-8'))
from graphify.build import build_from_json
G = build_from_json(graph_data, root='.', directed=False)

# Read communities from analysis
analysis = json.loads(Path('graphify-out/.graphify_analysis.json').read_text(encoding='utf-8'))
communities = {int(k): v for k, v in analysis['communities'].items()}

# Force write
import networkx as nx
from graphify.export import to_json
to_json(G, communities, 'graphify-out/graph.json', force=True)
print('Graph forced written: ' + str(G.number_of_nodes()) + ' nodes, ' + str(G.number_of_edges()) + ' edges')
