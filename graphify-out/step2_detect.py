import json
from graphify.detect import detect
from pathlib import Path

result = detect(Path('.'))
Path('graphify-out/.graphify_detect.json').write_text(json.dumps(result, ensure_ascii=False), encoding='utf-8')

# Print summary
total = result['total_files']
words = result['total_words']
code_count = len(result['files'].get('code', []))
doc_count = len(result['files'].get('document', []))
paper_count = len(result['files'].get('paper', []))
image_count = len(result['files'].get('image', []))
video_count = len(result['files'].get('video', []))

print('Corpus: ' + str(total) + ' files, ~' + str(words) + ' words')
if code_count > 0:
    print('  code: ' + str(code_count) + ' files')
if doc_count > 0:
    print('  docs: ' + str(doc_count) + ' files')
if paper_count > 0:
    print('  papers: ' + str(paper_count) + ' files')
if image_count > 0:
    print('  images: ' + str(image_count) + ' files')
if video_count > 0:
    print('  video: ' + str(video_count) + ' files')
