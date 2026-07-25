import json, math
from pathlib import Path
from collections import defaultdict

detect = json.loads(Path('graphify-out/.graphify_detect.json').read_text(encoding='utf-8'))

semantic_files = []
for cat in ('document', 'paper', 'image'):
    semantic_files.extend(detect['files'].get(cat, []))

# Split into chunks of ~22 files, group by directory
by_dir = defaultdict(list)
for f in semantic_files:
    p = Path(f)
    parts = p.parts
    if len(parts) >= 2:
        key = '/'.join(parts[:2])
    else:
        key = '(root)'
    by_dir[key].append(f)

# Flatten into chunks
chunks = []
current_chunk = []
for dir_key in sorted(by_dir.keys()):
    files = by_dir[dir_key]
    for f in files:
        current_chunk.append(f)
        if len(current_chunk) >= 22:
            chunks.append(current_chunk)
            current_chunk = []
if current_chunk:
    chunks.append(current_chunk)

print('Semantic files: ' + str(len(semantic_files)))
print('Chunks: ' + str(len(chunks)))

# Save chunks
manifest = []
for i, chunk in enumerate(chunks):
    chunk_file = Path('graphify-out/.chunk_' + str(i+1).zfill(2) + '_files.txt')
    chunk_file.write_text('\n'.join(chunk), encoding='utf-8')
    manifest.append({'chunk': i+1, 'files': chunk, 'count': len(chunk)})
    print('  Chunk ' + str(i+1) + ': ' + str(len(chunk)) + ' files')

Path('graphify-out/.chunk_manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')
