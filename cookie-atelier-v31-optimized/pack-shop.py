"""Run from the game directory to rebuild shop.glb with shared textures."""
import json, struct, sys
detailed = "--detailed" in sys.argv
from pathlib import Path

root = Path('..')
assets = json.loads((root/'optimized-assets/candidate-asset-manifest.json').read_bytes())['assets']
low = json.loads((root/'optimized-assets/runtime-low-index.json').read_bytes())['low']
out = {k: [] for k in 'nodes meshes accessors bufferViews materials images textures samplers extensionsUsed'.split()}
data = bytearray()
views = {}
total = copies = 0

def intern(key, value):
    if value not in out[key]:
        out[key].append(value)
    return out[key].index(value)

def remap(obj, textures):
    for key, value in obj.items():
        if isinstance(value, dict):
            if key.endswith('Texture'):
                value['index'] = textures[value['index']]
            remap(value, textures)

for asset in assets:
    # Exclude the exterior plane, plinth below the boards and unused steps/rails.
    if asset['id'] in ('group35-prototype0','group4-prototype0') or 64 <= asset['group'] <= 102:
        continue
    part = int(asset['id'].split('prototype')[1])
    upgrade = asset['group'] in (104, 106, 107) or (asset['group'] == 36 and 82 <= part <= 123)
    source = asset['candidate_glb'] if detailed and upgrade else low[asset['id']]
    raw = (root/source).read_bytes()
    total += len(raw)
    size = struct.unpack_from('<I', raw, 12)[0]
    g = json.loads(raw[20:20+size])
    buf = raw[28+size:]
    for ext in g.get('extensionsUsed', []):
        intern('extensionsUsed', ext)
    ids = []
    for view in g['bufferViews']:
        start = view.pop('byteOffset', 0)
        block = buf[start:start+view['byteLength']]
        key = (block, json.dumps(view, sort_keys=True))
        if key not in views:
            views[key] = len(out['bufferViews'])
            out['bufferViews'].append(dict(view, byteOffset=len(data)))
            data.extend(block)
            data.extend(bytes(-len(data)%4))
        ids.append(views[key])
    images = []
    for image in g.get('images', []):
        copies += 1
        images.append(intern('images', dict(bufferView=ids[image['bufferView']],mimeType=image['mimeType'])))
    textures = []
    for tex in g.get('textures', []):
        tex['source'] = images[tex['source']]
        if 'sampler' in tex:
            tex['sampler'] = intern('samplers', g['samplers'][tex['sampler']])
        textures.append(intern('textures', tex))
    base = len(out['accessors'])
    for acc in g['accessors']:
        acc['bufferView'] = ids[acc['bufferView']]
        out['accessors'].append(acc)
    mesh, = g['meshes']
    prim, = mesh['primitives']
    prim['indices'] += base
    for attr in prim['attributes']:
        prim['attributes'][attr] += base
    mat = g['materials'][prim['material']]
    remap(mat, textures)
    prim['material'] = intern('materials', mat)
    meta = {k:asset[k] for k in ('id','group','instances','placement_matrices')}
    out['nodes'].append(dict(mesh=len(out['meshes']),extras=dict(shopAsset=meta)))
    out['meshes'].append(mesh)

out.update(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(out['nodes']))))],buffers=[dict(byteLength=len(data))])
header = json.dumps(out,separators=(',',':')).encode()
header += b' '*(-len(header)%4)
result = struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(data),len(header),b'JSON')+header+struct.pack('<I4s',len(data),b'BIN\0')+data
Path('shop-detail.glb' if detailed else 'shop.glb').write_bytes(result)
print(len(out['nodes']), total, len(result), copies, len(out['images']),len(out['textures']))
