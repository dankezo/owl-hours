"""Owl Hours • build an editable studio from our procedural mesh.
Run as a Blender background script. Use a brand new output directory.
"""
from pathlib import Path
import bpy
from mathutils import Vector
from math import pi, sin, cos, ceil
import argparse
import sys
import json
import struct


BASE = Path(__file__).resolve().parent
P = argparse.ArgumentParser()
P.add_argument('--owl', type=Path, default=BASE.parent / 'docs/assets/owl.glb')
P.add_argument('--out', required=True, type=Path)
P.add_argument('--clip', choices=['Idle', 'Bounce', 'Blink', 'Tilt', 'Wave', 'Settle', 'Dream'], default='Idle')
P.add_argument('--render', choices=['none', 'still', 'loop'], default='none')
P.add_argument('--studio', action='store_true', help='Include seamless background')
P.add_argument('--samples', type=int, default=48)
P.add_argument('--size', type=int, default=768)
P.add_argument('--fps', type=int, default=30)
P.add_argument('--phase', type=float, default=0, help='Still frame position, in [0, 1)')
P.add_argument('--glb', action='store_true', help='Optional re-export of one selected clip')
opt = P.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
if not bpy.app.background or bpy.app.version < (4, 5, 0):
    raise RuntimeError("Use Blender 4.5 or newer in background mode")
if not (0 <= opt.phase < 1 and 1 <= opt.samples <= 4096 and 128 <= opt.size <= 8192 and 1 <= opt.fps <= 120):
    raise ValueError('Check --phase, --samples, --size and --fps')

# Only reads tightly packed accessors written by build_owl_glb.js.
src = opt.owl.read_bytes()
magic, version, total, size, fmt = struct.unpack_from('<5I', src)
if (magic, version, total, fmt) != (0x46546C67, 2, len(src), 0x4E4F534A):
    raise ValueError('Expected the packed Owl Hours GLB')
doc = json.loads(src[20:20+size])
if doc['asset']['generator'] != 'Owl Hours / procedural character studio':
    raise ValueError('Use the bundled GLB. General glTF files require the standard importer.')
offset = size+28
clip = next(a for a in doc['animations'] if a['name'] == opt.clip)
out = opt.out.expanduser().resolve()
out.mkdir(parents=True, exist_ok=False)


def read(accessor):
    a = doc['accessors'][accessor]
    view = doc['bufferViews'][a['bufferView']]
    width = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    code = {5123: 'H', 5126: 'f'}[a['componentType']]
    loc = offset + view['byteOffset']
    vals = list(struct.iter_unpack('<'+str(width)+code, src[loc:loc+view['byteLength']]))
    assert len(vals) == a['count']
    return vals if width > 1 else [v[0] for v in vals]


# Background-only process with a factory-startup file. Link all owl parts to a
# separate collection. No default object or studio rig enters the web asset.
scene = bpy.context.scene
scene.name = 'Owl Hours | '+opt.clip
for obj in tuple(scene.objects):
    obj.hide_render = True
    obj.hide_viewport = True
    obj.select_set(False)
character = bpy.data.collections.new('01 | Pip the jelly owl')
studio = bpy.data.collections.new('02 | Softbox studio')
for collection in (character, studio):
    scene.collection.children.link(collection)


def make(name, data, collection=studio):
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    return obj


def shade(name, rgb, rough, coat=0.0, gel=0.0, emit=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    bs = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bs.inputs['Base Color'].default_value = (*rgb, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['IOR'].default_value = 1.385 if gel else 1.46
    bs.inputs['Coat Weight'].default_value = coat
    bs.inputs['Coat Roughness'].default_value = .112
    if gel:
        bs.inputs['Transmission Weight'].default_value = gel
        bs.inputs['Subsurface Weight'].default_value = .096
        bs.inputs['Subsurface Scale'].default_value = .095
        bs.inputs['Subsurface Radius'].default_value = (.52, 1.0, .83)
    if emit:
        bs.inputs['Emission Color'].default_value = (*rgb, 1)
        bs.inputs['Emission Strength'].default_value = emit
    return mat


materials = []
for item in doc['materials']:
    base = item['pbrMetallicRoughness']
    coat = item.get('extensions', {}).get('KHR_materials_clearcoat', {}).get('clearcoatFactor', 0.)
    gel = {'SeaGlass': .28, 'Turquoise': .19, 'Mint': .14}.get(item['name'], 0.)
    materials.append(shade(item['name'], tuple(base['baseColorFactor'][:3]),
                           base['roughnessFactor'], coat, gel, .50 if item['name'] == 'Gleam' else 0.))


def make_mesh(name, verts, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = True
    return data


meshes = []
for spec in doc['meshes']:
    prim = spec['primitives'][0]
    idx = read(prim['indices'])
    faces = [tuple(idx[i:i+3]) for i in range(0, len(idx), 3)]
    meshes.append(make_mesh(spec['name'], read(prim['attributes']['POSITION']), faces, materials[prim['material']]))

axis = make('Axis | Y up to Z up', None, character)
axis.rotation_euler.x = pi/2
axis.empty_display_size = .12
parts = []
for n in doc['nodes']:
    obj = make(n['name'], meshes[n['mesh']] if 'mesh' in n else None, character)
    obj.location, obj.scale = n['translation'], n['scale']
    obj.rotation_mode = 'QUATERNION'
    x,y,z,w = n['rotation']
    obj.rotation_quaternion = (w,x,y,z)
    if obj.type == 'EMPTY':
        obj.empty_display_size = .105
    else:
        # Smoothing is non-destructive. Shared data keeps paired details editable.
        smooth = obj.modifiers.new('Silicone finish', 'SUBSURF')
        smooth.levels = 1
        smooth.render_levels = 1
    parts.append(obj)
for i,n in enumerate(doc['nodes']):
    for child in n.get('children', []):
        parts[child].parent = parts[i]
parts[0].parent = axis

# Rebuild the selected clip as editable transform keys. Use one hidden seam key
# after the final rendered frame. The next loop starts at frame 1.
scene.render.fps, scene.render.fps_base = opt.fps, 1.0
duration = max(read(s['input'])[-1] for s in clip['samplers'])
length = round(duration*opt.fps)
scene.frame_start, scene.frame_end = 1, length
for ch in clip['channels']:
    target = ch['target']
    obj = parts[target['node']]
    track = clip['samplers'][ch['sampler']]
    prop = {'translation':'location', 'rotation':'rotation_quaternion', 'scale':'scale'}[target['path']]
    times, values = read(track['input']), read(track['output'])
    assert len(times) == len(values)
    for t, value in zip(times, values):
        if prop == 'rotation_quaternion':
            value = (value[3], *value[:3])
        setattr(obj, prop, value)
        obj.keyframe_insert(data_path=prop, frame=1+length*t/duration, group=opt.clip)
scene.timeline_markers.new(opt.clip+' | start', frame=1)
scene.timeline_markers.new('Loop seam', frame=1+length)
scene.frame_set(1 if opt.render == 'loop' else min(length, 1+round(opt.phase*length)))
# Quarter-circle cove joins floor to back wall with continuous slope.
profile = [(-8., -1.137), (1.6, -1.137)]
for j in range(1, 33):
    a = .5*pi*j/32
    profile.append((1.6+2.20*sin(a), -1.137+2.20*(1-cos(a))))
profile.append((3.8, 10.))
verts = [(x,y,z) for y,z in profile for x in (-8., 8.)]
faces = [(j, j+1, j+3, j+2) for j in range(0, len(verts)-2, 2)]
backdrop = make('Cove | soft mist', make_mesh('Sweep', verts, faces,
                  shade('Porcelain stage', (.704,.807,.785), .77)))
backdrop.hide_render = not opt.studio
backdrop.hide_viewport = not opt.studio

def aim(obj, target=(0.,0.,.09)):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z', 'Y').to_euler()


def softbox(name, pos, watts, color, width, height):
    data = bpy.data.lights.new(name, 'AREA')
    data.shape, data.size, data.size_y = 'RECTANGLE', width, height
    data.energy, data.color = watts, color
    ob = make(name, data)
    ob.location = pos
    aim(ob)


softbox('Key | silk', (-3.3,-4.,4.7), 460, (1,.906,.823), 3.0, 4.0)
softbox('Fill | blue hour', (3.2,-2.7,1.5), 185, (.70,.866,1), 3.8, 3.4)
softbox('Rim | dawn', (1.5,2.3,3.3), 410, (1.,.804,.582), 1.35, 3.0)
softbox('Strip | mint', (-3.,.9,1.), 150, (.56,1.,.91), .56, 3.0)
world = bpy.data.worlds.new('Cloud')
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = (.76,.83,1.,1.)
bg.inputs['Strength'].default_value = .31
scene.world = world

cam = make('Camera | portrait', bpy.data.cameras.new('Owl Hours portrait'))
cam.location = (0.,-7.,.50)
cam.data.type, cam.data.ortho_scale = 'ORTHO', 3.72 if opt.clip=='Wave' else 3.25
aim(cam)
scene.camera = cam
scene.render.engine = 'CYCLES'
scene.cycles.samples = opt.samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.transmission_bounces = 5
scene.render.resolution_x = scene.render.resolution_y = opt.size
scene.render.resolution_percentage = 100
scene.render.film_transparent = not opt.studio
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'
stem = 'Pip-'+opt.clip
scene.render.filepath = str(out / (stem+'-####' if opt.render == 'loop' else stem+'.png'))
scene.render.use_file_extension = True
bpy.context.view_layer.update()
assert len(parts) == len(doc['nodes'])
assert all(o.parent is not None for o in parts)
assert all(o.data.polygons for o in parts if o.type == 'MESH')
bpy.ops.wm.save_as_mainfile(filepath=str(out/(stem+'.blend')), check_existing=False)
if opt.glb:
    for ob in character.objects:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = axis
    scene.frame_end = length+1
    try:
        result = bpy.ops.export_scene.gltf(filepath=str(out/(stem+'.glb')),
            check_existing=False, export_format='GLB', use_selection=True,
            export_animations=True, export_animation_mode='SCENE',
            export_frame_range=True, export_force_sampling=True, export_apply=False)
        if 'FINISHED' not in result:
            raise RuntimeError('GLB export cancelled')
    finally:
        scene.frame_end = length
if opt.render == 'still':
    bpy.ops.render.render(write_still=True)
elif opt.render == 'loop':
    bpy.ops.render.render(animation=True)
print('Owl Hours studio written to', out)
