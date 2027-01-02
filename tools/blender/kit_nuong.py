"""Đồ nghề chung: vật liệu vẽ bằng nút, khối dựng tay, nướng một ảnh chung, xuất ba mức chi tiết cho Unity."""
import bpy, math, os, random, struct, numpy as np
from mathutils import Vector, Matrix
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; pi = math.pi
def hx(h): return [((int(h[i:i+2], 16)/255 + .055)/1.055)**2.4 for i in (1, 3, 5)]
VL = {}
def vl(mau, kieu=''):
    """mau: màu nền; kieu: inox, thep, nhua, vai, la, qua, go"""
    k = mau + kieu
    if k in VL: return VL[k]
    m = bpy.data.materials.new(k); m.use_nodes = True; t = m.node_tree; n = t.nodes; n.clear(); L = t.links.new
    def N(ten, **a):
        q = n.new(ten)
        for x, y in a.items(): setattr(q, x, y)
        return q
    def ma(op, a, b):
        q = N('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L(v, q.inputs[i])
        return q.outputs[0]
    g = N('ShaderNodeNewGeometry'); tc = N('ShaderNodeTexCoord')
    def noi(s, d=4, v=None):
        q = N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = s; q.inputs['Detail'].default_value = d; L(v or tc.outputs['Object'], q.inputs['Vector']); return q.outputs[0]
    bien = {'inox': .22, 'thep': .5, 'nhua': .2, 'vai': .26, 'la': .7, 'qua': .55, 'go': .6}.get(kieu, .3)
    f = ma('ADD', 1 - bien/2, ma('MULTIPLY', noi(7 if kieu != 'qua' else 26), bien))
    if kieu in ('qua', 'la'): f = ma('MULTIPLY', f, ma('ADD', .78, ma('MULTIPLY', g.outputs['Random Per Island'], .44)))
    if kieu == 'inox':  # xước dọc mờ
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3, 160, 160); L(tc.outputs['Object'], mp.inputs[0]); f = ma('MULTIPLY', f, ma('ADD', .9, ma('MULTIPLY', noi(1, 2, mp.outputs[0]), .2)))
    ao = N('ShaderNodeAmbientOcclusion', samples=16); ao.inputs['Distance'].default_value = .45
    f = ma('MULTIPLY', f, ma('ADD', .26, ma('MULTIPLY', ao.outputs['AO'], .74)))
    goc = N('ShaderNodeRGB'); goc.outputs[0].default_value = (*hx(mau), 1); c = goc.outputs[0]
    def tron(c, mau2, fac):
        q = N('ShaderNodeMix', data_type='RGBA'); L(fac, q.inputs['Factor']); L(c, q.inputs[6]); q.inputs[7].default_value = (*hx(mau2), 1); return q.outputs[2]
    if kieu == 'thep': c = tron(c, '#7a4a30', ma('MULTIPLY', ma('GREATER_THAN', noi(11), .57), .7))
    if kieu == 'da':  # đá mài: hạt sẫm và hạt trắng li ti
        c = tron(c, '#5f574c', ma('MULTIPLY', ma('GREATER_THAN', noi(130, 1), .6), .75)); c = tron(c, '#f2eee4', ma('MULTIPLY', ma('GREATER_THAN', noi(95, 1, None), .63), .6))
    if kieu in ('nhua', 'vai'): c = tron(c, '#8d8578', ma('MULTIPLY', ma('MAXIMUM', ma('SUBTRACT', noi(5, 6), .5), 0), 1.5))
    if kieu == 'qua':  # cuống và má trái ngả màu
        c = tron(c, '#6c7a2c', ma('MULTIPLY', ma('GREATER_THAN', g.outputs['Random Per Island'], .74), .38))
    v = N('ShaderNodeVectorMath', operation='SCALE'); L(c, v.inputs[0]); L(f, v.inputs['Scale'])
    e = N('ShaderNodeEmission'); L(v.outputs[0], e.inputs[0]); o = N('ShaderNodeOutputMaterial'); L(e.outputs[0], o.inputs[0]); VL[k] = m; return m

class Khoi:
    def __init__(s): s.v, s.f, s.m, s.tr, s.ds = [], [], [], [], []
    def them(s, v, f, m, tron=False):
        o = len(s.v); s.v += [tuple(p) for p in v]; s.f += [tuple(o+i for i in q) for q in f]
        if m not in s.ds: s.ds.append(m)
        s.m += [s.ds.index(m)]*len(f); s.tr += [tron]*len(f)
    def hop(s, c, d, m, M=None):
        a = [Vector(((i & 1)*2-1, (i >> 1 & 1)*2-1, (i >> 2)*2-1)) for i in range(8)]
        v = [Vector((p.x*d[0]/2, p.y*d[1]/2, p.z*d[2]/2)) for p in a]; v = [(M @ p if M else p) + Vector(c) for p in v]
        s.them(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m)
    def thanh(s, a, b, r, m, n=4):  # thanh nối hai điểm
        a, b = Vector(a), Vector(b); d = (b-a).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); w = d.cross(u)
        k = [(u*math.cos(t)+w*math.sin(t))*r*(1.414 if n == 4 else 1) for t in [2*pi*(i+.5)/n for i in range(n)]]
        s.them([a+p for p in k]+[b+p for p in k], [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))], m, n > 5)
    def xoay(s, dg, n, m, c=(0, 0, 0), M=None, nhan=None):  # mặt tròn xoay theo biên dạng (r,z)
        v = []; f = []
        for j, (r, z) in enumerate(dg):
            for i in range(n):
                t = 2*pi*i/n; q = nhan(t, j/(len(dg)-1)) if nhan else 1; p = Vector((math.cos(t)*r*q, math.sin(t)*r*q, z)); v.append((M @ p if M else p)+Vector(c))
        for j in range(len(dg)-1):
            for i in range(n): a, b = j*n+i, j*n+(i+1) % n; f.append((a, b, b+n, a+n))
        s.them(v, f, m, True)
    def ob(s, ten):
        me = bpy.data.meshes.new(ten); me.from_pydata(s.v, [], s.f)
        for m in s.ds: me.materials.append(m)
        me.polygons.foreach_set('material_index', s.m); me.polygons.foreach_set('use_smooth', s.tr); me.validate(); me.update()
        o = bpy.data.objects.new(ten, me); bpy.context.collection.objects.link(o); return o
def xuat(DS, anh, tep, CO=2048, cach=6, nham=.62, LOD=((0, 1), (1, .3), (2, .07))):
    obs = []
    for i, (ten, k) in enumerate(DS.items()): o = k.ob(ten); o.location = ((i % 4)*cach, (i//4)*cach, 0); obs.append(o)
    bpy.context.view_layer.update()
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0006, area_weight=0, correct_aspect=True); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('quay', CO, CO)
    for m in VL.values(): q = m.node_tree.nodes.new('ShaderNodeTexImage'); q.image = img; m.node_tree.nodes.active = q; q.select = True
    S.render.engine = 'CYCLES'; S.cycles.samples = 16; S.cycles.device = 'CPU'; S.world = bpy.data.worlds.new('w'); S.render.bake.margin = 4
    bpy.ops.object.bake(type='EMIT')
    img.filepath_raw = G+'/unity/Assets/Anh/'+anh+'.png'; img.file_format = 'PNG'; img.save()
    chung = bpy.data.materials.new('quay'); chung.use_nodes = True; bs = next(q for q in chung.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); ti = chung.node_tree.nodes.new('ShaderNodeTexImage'); ti.image = img; chung.node_tree.links.new(ti.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = nham
    ra = []
    def lay(o):
        d = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(d); m = e.to_mesh(); m.calc_loop_triangles(); nl = len(m.loops)
        co = np.empty(len(m.vertices)*3); m.vertices.foreach_get('co', co); li = np.empty(nl, int); m.loops.foreach_get('vertex_index', li); no = np.empty(nl*3); m.corner_normals.foreach_get('vector', no); uv = np.empty(nl*2); m.uv_layers.active.data.foreach_get('uv', uv)
        t = np.empty(len(m.loop_triangles)*3, int); m.loop_triangles.foreach_get('loops', t); e.to_mesh_clear(); v = np.zeros((nl, 15), np.float32); v[:, :3] = co.reshape(-1, 3)[li]; v[:, 3:5] = uv.reshape(-1, 2); v[:, 7:10] = no.reshape(-1, 3); v[:, 11:] = 1
        u, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True); return u.astype(np.float32), np.asarray(inv).reshape(-1)[t].astype(np.int32)
    for o in obs:
        o.data.materials.clear(); o.data.materials.append(chung); o.data.polygons.foreach_set('material_index', [0]*len(o.data.polygons)); o.location = (0, 0, 0)
        for muc, tl in LOD:
            if tl < 1: d = o.modifiers.new('g', 'DECIMATE'); d.ratio = tl
            v, t = lay(o); ra.append((o.name+('' if not muc else '_L%d' % muc), v, t)); print('QUAY', ra[-1][0], len(v), len(t)//3, np.round(v[:, :3].min(0), 2), np.round(v[:, :3].max(0), 2)); o.modifiers.clear()
    with open(G+'/unity/Assets/DuLieu/'+tep+'.bytes', 'wb') as f:
        f.write(struct.pack('<i', len(ra)))
        for ten, v, i in ra: b = ten.encode(); f.write(struct.pack('<i', len(b))+b+struct.pack('<ii', len(v), len(i))+v.tobytes()+i.tobytes())
    shot = os.environ.get('XEM_THU')
    if shot: chup(obs, shot+tep, cach)
    return obs, chung
def chup(obs, shot, cach):
    for i, o in enumerate(obs): o.location = ((i % 4)*cach*.8, (i//4)*-cach*.9, 0)
    S.world.use_nodes = True; b = S.world.node_tree.nodes.get('Background') or S.world.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (.6, .72, .9, 1); b.inputs[1].default_value = .6
    l = bpy.data.lights.new('n', 'SUN'); l.energy = 3; lo = bpy.data.objects.new('n', l); lo.rotation_euler = (.7, .3, 0); bpy.context.collection.objects.link(lo); cd = bpy.data.cameras.new('c'); cd.lens = 30; cd.clip_end = 400; c = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(c); S.camera = c
    S.render.resolution_x, S.render.resolution_y = 1500, 900; S.view_settings.view_transform = 'Standard'; S.cycles.samples = 24
    for n, (a, t) in enumerate([((cach*1.2, -cach*3, cach*1.1), (cach*1.2, -cach*.3, 1)), ((cach*.5, -cach*1.05, cach*.4), (0, 0, 1))]): c.location = a; c.rotation_euler = (Vector(t)-Vector(a)).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = f'{shot}{n}.png'; bpy.ops.render.render(write_still=True)
