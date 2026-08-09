t = open('C:/Users/Home/Desktop/TCC/graphify-out/generate_vis.py', 'r', encoding='utf-8').read()
idx = t.find('<div id="network-container">')
print('Found at index:', idx)
print(repr(t[idx:idx+1000]))
