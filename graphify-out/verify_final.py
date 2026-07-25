import json
import networkx as nx
from pathlib import Path

graph_data = json.loads(Path('graphify-out/graph.json').read_text(encoding='utf-8'))
G = nx.node_link_graph(graph_data, edges='links')

# Find all docs/ nodes
docs_nodes = []
for n in G.nodes():
    source = G.nodes[n].get('source_file', '')
    if 'docs/' in source:
        docs_nodes.append(n)

print('=== docs/ Nodes Analysis (New Graph) ===')
print('Total docs/ nodes:', len(docs_nodes))
print()

# Categorize by connection status
connected = []
isolated = []
for n in docs_nodes:
    label = G.nodes[n].get('label', n)[:50]
    degree = G.degree(n)
    community = G.nodes[n].get('community', '?')
    source = G.nodes[n].get('source_file', '')[:40]
    
    if degree > 2:
        connected.append((n, label, degree, community, source))
    else:
        isolated.append((n, label, degree, community, source))

print('CONNECTED docs/ nodes (' + str(len(connected)) + '):')
for n, label, degree, community, source in sorted(connected, key=lambda x: -x[2])[:15]:
    print('  ' + str(label) + ' (degree=' + str(degree) + ', community=' + str(community) + ')')
    print('    source: ' + str(source))
print()

print('ISOLATED docs/ nodes (' + str(len(isolated)) + '):')
for n, label, degree, community, source in isolated[:10]:
    print('  ' + str(label) + ' (degree=' + str(degree) + ', community=' + str(community) + ')')
    print('    source: ' + str(source))
if len(isolated) > 10:
    print('  ... and ' + str(len(isolated) - 10) + ' more')

print()
print('=== Connection Statistics ===')
print('Connected: ' + str(len(connected)) + ' (' + str(round(100 * len(connected) / len(docs_nodes), 1)) + '%)')
print('Isolated: ' + str(len(isolated)) + ' (' + str(round(100 * len(isolated) / len(docs_nodes), 1)) + '%)')

# Compare with previous graph
print()
print('=== Comparison with Previous Graph ===')
print('Previous: 126 connected (45.7%), 150 isolated (54.3%)')
print('Current: ' + str(len(connected)) + ' connected (' + str(round(100 * len(connected) / len(docs_nodes), 1)) + '%), ' + str(len(isolated)) + ' isolated (' + str(round(100 * len(isolated) / len(docs_nodes), 1)) + '%)')
improvement = len(connected) - 126
print('Improvement: +' + str(improvement) + ' connected nodes')
