"""Bộ dựng dùng chung cho các công trình làm bằng Blender.
Trục khi dựng: x = mặt trước, y = bên trái khi đứng nhìn theo +x, z = cao, mét (giống LANDMARKS trong web/landmarks.js)."""
import bpy, math, os, random
from mathutils import Vector
from contextlib import contextmanager
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
pi, sin, cos = math.pi, math.sin, math.cos
parts, smooth, KH = {}, set(), [(0, 0, 0, 0)]
bpy.ops.wm.read_factory_settings(use_empty=True)

@contextmanager
def khung(x, y, z=0, a=0):
    """dựng tiếp trong khung dời (x,y,z) và xoay a"""
    KH.append((x, y, z, a)); yield; KH.pop()
def W(p):
    x, y, z = p
    for X, Y, Z, a in reversed(KH): x, y, z = X + x*cos(a) - y*sin(a), Y + x*sin(a) + y*cos(a), Z + z
    return Vector((y, -x, z))  # sang trục Blender để khớp bộ nạp .glb của bản đồ
def add(mat, v, f, muot=False):
    V, F, S = parts.setdefault(mat, ([], [], [])); o = len(V)
    V.extend(W(p) for p in v); F.extend(tuple(o + i for i in q) for q in f); S.extend([muot]*len(f))
def box(mat, x, y, z, sx, sy, sz, day=False, tx=1, ty=1):
    """hộp, z là đáy; tx, ty thu nhỏ mặt trên"""
    a, b = sx/2, sy/2
    v = [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x-a*tx, y-b*ty, z+sz), (x+a*tx, y-b*ty, z+sz), (x+a*tx, y+b*ty, z+sz), (x-a*tx, y+b*ty, z+sz)]
    f = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    add(mat, v, f + ([(3, 2, 1, 0)] if day else []))
def phao(mat, x, y, z, sx, sy, buoc):
    """phào chỉ nhiều cấp chạy quanh khối chữ nhật: buoc = [(nhô, cao)...] từ dưới lên"""
    for d, h in buoc: box(mat, x, y, z, sx + 2*d, sy + 2*d, h, True); z += h
def tien(mat, x, y, ds, n=12, lech=0):
    """khối tròn xoay, ds = [(r, z)...]"""
    v, f = [], []
    for r, z in ds: v += [(x + r*cos(lech + i/n*2*pi), y + r*sin(lech + i/n*2*pi), z) for i in range(n)]
    for k in range(len(ds)-1):
        for i in range(n): j = (i+1) % n; f.append((k*n+i, k*n+j, k*n+n+j, k*n+n+i))
    add(mat, v, f, n > 8)
def cot(mat, x, y, z, h, r=.25, dau='trang', n=12):
    """cột tròn có đế, thân thon và đầu cột"""
    box(dau, x, y, z, r*3, r*3, r*.7); tien(dau, x, y, [(r*1.4, z+r*.7), (r*1.4, z+r*1.1), (r*1.05, z+r*1.5)], n)
    tien(mat, x, y, [(r, z+r*1.5), (r*.98, z+h*.4), (r*.84, z+h-r*2.2)], n)
    tien(dau, x, y, [(r*.84, z+h-r*2.2), (r*1.15, z+h-r*2), (r*.9, z+h-r*1.7), (r*1.45, z+h-r*.8)], n); box(dau, x, y, z+h-r*.8, r*3.1, r*3.1, r*.8, True)
def ong(mat, p, q, r, n=5):
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); s = d.cross(Vector((0, 0, 1)));  s = s.normalized() if s.length > .01 else Vector((1, 0, 0)); w = s.cross(d)
    v = [tuple(c + (s*cos(i/n*2*pi) + w*sin(i/n*2*pi))*r) for c in (p, q) for i in range(n)]
    add(mat, v, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], True)
# ---- hình phẳng trong mặt tường (s, z)
def vom(c, z, w, h, nhon=False, n=10):
    """ô vòm: tròn hoặc nhọn kiểu Gothic; h là chiều cao tới đỉnh"""
    r = w/2
    if nhon:
        k = min(h*.5, r*1.55); R = (k*k + r*r)/(2*r); t = math.acos((R-r)/R); z1 = z+h-k
        a = [(c-r+R - R*cos(i/n*t), z1 + R*sin(i/n*t)) for i in range(n+1)]; b = [(2*c-x, y) for x, y in a[-2::-1]]
        return [(c-r, z)] + a + b + [(c+r, z)] if z1 > z + .01 else a + b
    k = min(r, h); z1 = z+h-k
    return [(c-r, z)] + [(c - r*cos(i/n*pi), z1 + k*sin(i/n*pi)) for i in range(n+1)] + [(c+r, z)]
def tron(c, z, r, n=20): return [(c + r*cos(i/n*2*pi), z + r*sin(i/n*2*pi)) for i in range(n)]
def o(c, z, w, h): return [(c-w/2, z), (c+w/2, z), (c+w/2, z+h), (c-w/2, z+h)]
def truoc(x, s=1): return lambda a, z, d: (x + s*d, s*a, z)   # mặt nhìn theo +x (s=1) hoặc -x
def ben(y, s=1): return lambda a, z, d: (-s*a, y + s*d, z)    # mặt nhìn theo +y hoặc -y
def tam(mat, mp, vien, lo=(), day=.3, lui=0, muot=False):
    """tấm phẳng dày `day` (mặt ngoài ở lui), khoét các lỗ `lo` xuyên suốt"""
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'FRONT'
    for ds in (vien, *lo):
        # bỏ điểm trùng
        q = [p for i, p in enumerate(ds) if math.dist(p, ds[i-1]) > 1e-4]; s = c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u = True
        for a, b in zip(s.points, q): a.co = (*b, 0, 1)
    ob = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(ob); me = ob.to_mesh()
    add(mat, [mp(v.co.x, v.co.y, lui) for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    ob.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.curves.remove(c)
    for ds in (vien, *lo):
        n = len(ds); add(mat, [mp(s, z, e) for e in (lui, lui-day) for s, z in ds], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], muot)
def no_(ds, t):
    """nới đường bao ra t"""
    n, ra = len(ds), []
    A = sum(ds[i-1][0]*ds[i][1] - ds[i][0]*ds[i-1][1] for i in range(n)); g = 1 if A > 0 else -1
    for i in range(n):
        p, q, r = (Vector(ds[(i+k) % n]) for k in (-1, 0, 1)); a, b = (q-p), (r-q)
        if a.length < 1e-5 or b.length < 1e-5: ra.append(tuple(q)); continue
        a.normalize(); b.normalize(); na, nb = Vector((a.y, -a.x))*g, Vector((b.y, -b.x))*g; m = na+nb; m = m/max(.35, m.length_squared/2); ra.append(tuple(q + m*t))
    return ra
def vien(mat, mp, ds, t=.2, day=.12, lui=.1, ho=False):
    """gờ viền quanh ô; ho=True thì bỏ cạnh đáy"""
    ng = no_(ds, t)
    if ho: z = min(q[1] for q in ds); ng = [(s, max(z, y)) for s, y in ng]; tam(mat, mp, ng + ds[::-1], (), day, lui) if False else None
    n = len(ds); k = range(n-1) if ho else range(n)
    for i in k:
        j = (i+1) % n; a, b, c, d = ds[i], ds[j], ng[j], ng[i]
        add(mat, [mp(*a, lui), mp(*b, lui), mp(*c, lui), mp(*d, lui), mp(*a, lui-day), mp(*b, lui-day), mp(*c, lui-day), mp(*d, lui-day)], [(0, 1, 2, 3), (0, 1, 5, 4), (3, 2, 6, 7)])
def cua(mp, ds, mat='kinh', lui=-.22, song=None):
    """cánh cửa/kính nằm lùi trong ô, song = (số đứng, số ngang)"""
    tam(mat, mp, ds, (), .04, lui)
    if song:
        a, b = min(p[0] for p in ds), max(p[0] for p in ds); z, t = min(p[1] for p in ds), max(p[1] for p in ds)
        for i in range(1, song[0]): s = a + (b-a)*i/song[0]; h = max((y for x, y in ds if abs(x-s) < (b-a)*.3), default=t) - z; k = .96 if song[0] == 2 else .9; hop(mp, 'khung', s, z, .06, h*k, .07, lui+.06)
        for i in range(1, song[1]): hop(mp, 'khung', (a+b)/2, z + (t-z)*.72*i/song[1]*1.15, b-a, .06, .07, lui+.06)
def hop(mp, mat, s, z, w, h, day, lui=0):
    """hộp gắn trên mặt tường"""
    v = [mp(a, b, d) for d in (lui, lui-day) for a, b in ((s-w/2, z), (s+w/2, z), (s+w/2, z+h), (s-w/2, z+h))]
    add(mat, v, [(0, 1, 2, 3), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
def chop(mp, mat, s, z, w, h, lui=0, k=12):
    """cửa lá sách"""
    hop(mp, mat, s, z, w, h, .05, lui)
    for i in range(k): hop(mp, mat, s, z + h*(i+.15)/k, w*.84, h/k*.5, .05, lui+.045)
def lan_can(mat, p, q, z, h=.9, b=.32, r=.075, tru=0):
    """lan can con tiện từ p đến q"""
    p, q = Vector(p), Vector(q); L = (q-p).length; a = math.atan2(q.y-p.y, q.x-p.x)
    with khung(p.x, p.y, z, a):
        box(mat, L/2, 0, 0, L, .24, .1); box(mat, L/2, 0, h-.12, L, .28, .12, True); n = max(1, round(L/b))
        for i in range(n): tien(mat, (i+.5)*L/n, 0, [(r*.7, .1), (r*1.25, .1+h*.25), (r*.5, h*.62), (r*.9, h-.12)], 6)
        if tru:
            for i in range(round(L/tru)+1): box(mat, i*L/max(1, round(L/tru)), 0, 0, .34, .34, h+.08)
# ---- mái ngói: hàng ngói dương chạy theo dốc, thật là khối nổi
def doc(mat, a, b, c, d, song=.42, r=.06):
    """một mặt dốc a-b (diềm) tới d-c (nóc) với các sống ngói"""
    a, b, c, d = map(Vector, (a, b, c, d)); tg = (c-d).length < .02
    add(mat, [tuple(x) for x in (a, b, c)] + ([] if tg else [tuple(d)]), [(0, 1, 2) if tg else (0, 1, 2, 3)])
    e = (b-a); L = e.length; e.normalize(); nrm = e.cross(d-a if not tg else c-a).normalized(); nrm = nrm if nrm.z > 0 else -nrm
    up = nrm.cross(e).normalized(); up = up if up.z > 0 else -up
    P = [((p-a).dot(e), (p-a).dot(up)) for p in (a, b, c, d)]; n = int(L/song)
    for i in range(n):
        s = (i+.5)*L/n; t = 1e9
        for (x0, y0), (x1, y1) in ((P[0], P[3]), (P[3], P[2]), (P[2], P[1])):
            if abs(x1-x0) > 1e-6 and min(x0, x1)-1e-6 <= s <= max(x0, x1)+1e-6: t = min(t, y0 + (y1-y0)*(s-x0)/(x1-x0))
        if t > 1e8 or t < .25: continue
        p, q = a + e*s, a + e*s + up*t; v = [p-e*r, p+nrm*r*1.1, p+e*r, q-e*r, q+nrm*r*1.1, q+e*r]
        add(mat, [tuple(x) for x in v], [(0, 1, 4, 3), (1, 2, 5, 4), (0, 2, 1)])
def mai(mat, x, y, z, sx, sy, h, nx=None, ny=None, bo='bo', diem='trang', day=.18, song=.42):
    """mái bốn dốc, nx, ny = nửa dài nóc theo x, y"""
    a, b = sx/2, sy/2; m = min(a, b); nx = a-m if nx is None else nx; ny = b-m if ny is None else ny
    A, B, C, D = (x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z); E, F, G, H = (x-nx, y-ny, z+h), (x+nx, y-ny, z+h), (x+nx, y+ny, z+h), (x-nx, y+ny, z+h)
    for q in ((A, B, F, E), (B, C, G, F), (C, D, H, G), (D, A, E, H)): doc(mat, *q, song)
    if diem: box(diem, x, y, z-day, sx-.1, sy-.1, day-.01, True)
    for p, q in ((A, E), (B, F), (C, G), (D, H)): ong(bo, p, q, .13)
    if nx > .05 or ny > .05: ong(bo, E, G if nx < .05 or ny < .05 else F, .16)
def hoi(mat, tuong, x, y, z, sx, sy, h, doc_y=True, bo='bo'):
    """mái hai dốc, nóc chạy theo x"""
    a, b = sx/2, sy/2
    for s in (-1, 1): doc(mat, (x-a, y+s*b, z), (x+a, y+s*b, z), (x+a, y, z+h), (x-a, y, z+h))
    for s in (-1, 1): add(tuong, [(x+s*(a-.3), y-b+.2, z), (x+s*(a-.3), y+b-.2, z), (x+s*(a-.3), y, z+h-.1)], [(0, 1, 2)])
    ong(bo, (x-a, y, z+h), (x+a, y, z+h), .16)
def la(mat, x, y, z, r, h=None, n=9, seed=1):
    """tán cây kiểng: cầu sần"""
    h = h or r; R = random.Random(seed*97+x*13+y*7); v = [(x, y, z-h)]; m = 5
    for k in range(1, m):
        t = k/m*pi
        for i in range(n): u = r*(.82+R.random()*.36); a = (i+k*.5)/n*2*pi; v.append((x+u*sin(t)*cos(a), y+u*sin(t)*sin(a), z-h*cos(t)*(.9+R.random()*.2)))
    v.append((x, y, z+h)); f = [(0, 1+(i+1) % n, 1+i) for i in range(n)] + [(1+k*n+i, 1+k*n+(i+1) % n, 1+k*n+n+(i+1) % n, 1+k*n+n+i) for k in range(m-2) for i in range(n)] + [(len(v)-1, 1+(m-2)*n+i, 1+(m-2)*n+(i+1) % n) for i in range(n)]
    add(mat, v, f)
def chau(x, y, z=0, s=1, hoa=None):
    tien('chau', x, y, [(.28*s, z), (.3*s, z+.1*s), (.55*s, z+.5*s), (.62*s, z+.6*s), (.5*s, z+.58*s), (0, z+.52*s)], 10); ong('go', (x, y, z+.5*s), (x+.08*s, y, z+1.2*s), .06*s)
    R = random.Random(int(x*31+y*17)); ong('go', (x+.08*s, y, z+1.1*s), (x-.22*s, y+.1*s, z+1.55*s), .04*s); ong('go', (x+.08*s, y, z+1.1*s), (x+.2*s, y-.1*s, z+1.9*s), .035*s)
    for c, (dx, dy, dz, r) in enumerate(((-.3, .1, 1.5, .42), (.3, -.12, 1.75, .36), (0, .08, 2.15, .3))):  # từng tầng tán bonsai, gồm nhiều chùm lá nhỏ
        for i in range(11):
            a, q = i*2.4, r*math.sqrt((i+.5)/11); la(hoa if hoa and R.random() < .6 else 'la', x+(dx+q*cos(a))*s, y+(dy+q*sin(a))*s, z+(dz+R.random()*.14-q*.25)*s, (.13+R.random()*.06)*s, .1*s, 6, i)
def chu(mat, txt, mp_x, y, z, size, s=1, day=.06, gian=1.05):
    c = bpy.data.curves.new('c', 'FONT'); c.body = txt; c.size = size; c.extrude = day/2; c.align_x = 'CENTER'; c.space_character = gian; c.resolution_u = 2
    ob = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(ob); me = ob.to_mesh()
    add(mat, [(mp_x + s*v.co.z, y + s*v.co.x, z + v.co.y) for v in me.vertices], [tuple(p.vertices) for p in me.polygons]); ob.to_mesh_clear(); bpy.data.objects.remove(ob)
def thanh_gia(mat, x, y, z, h, t=.16):
    box(mat, x, y, z, t, t*1.3, h); box(mat, x, y, z+h*.62, t, h*.62, t*1.3, True)
    for s in (-1, 1): box(mat, x, y+s*h*.31, z+h*.62-t*.35, t*1.1, t*.9, t*2, True)
    box(mat, x, y, z+h-t*.3, t*1.1, t*2, t*.9, True)

# ---- vật liệu, nướng ảnh, xuất
def rgb(h): return [((int(h[i:i+2], 16)/255 + .055)/1.055)**2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16)/255/12.92 for i in (1, 3, 5)]
MAU = {'trang': '#f4efe3', 'bo': '#8d4a36', 'kinh': '#3d4f5a', 'khung': '#ece7da', 'go': '#5d3b28', 'da': '#b9b2a4', 'chau': '#9c4a34', 'la': '#4d7a3a', 'toi': '#2b2622', 'den_sang': '#fff3c4', 'den_xanh': '#3b5cff', 'den_vang': '#ffe27a'}
def _vl(ten, img, mau):
    goc = ten.split(':')[0]; kieu = ten.split(':')[1] if ':' in ten else ''
    m = bpy.data.materials.new(ten); m.use_nodes = True; t = m.node_tree; n = t.nodes; n.clear(); L = t.links.new
    def N(k, **kw):
        q = n.new(k)
        for a, b in kw.items(): setattr(q, a, b)
        return q
    def ma(op, a, b=None):
        q = N('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L(v, q.inputs[i])
        return q.outputs[0]
    geo = N('ShaderNodeNewGeometry'); xyz = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], xyz.inputs[0]); nr = N('ShaderNodeSeparateXYZ'); L(geo.outputs['True Normal'], nr.inputs[0]); X, Y, Z = xyz.outputs
    def noi(s, d=6):
        q = N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = s; q.inputs['Detail'].default_value = d; L(geo.outputs['Position'], q.inputs['Vector']); return q.outputs[0]
    k = ma('ADD', .85, ma('MULTIPLY', noi(.6), .3)); k = ma('MULTIPLY', k, ma('ADD', .94, ma('MULTIPLY', noi(9, 3), .12)))
    g = ma('GREATER_THAN', ma('ABSOLUTE', nr.outputs[0]), ma('ABSOLUTE', nr.outputs[1])); doc_ = ma('ADD', ma('MULTIPLY', g, Y), ma('MULTIPLY', ma('SUBTRACT', 1, g), X))
    if kieu == 'ngoi':
        k = ma('MULTIPLY', k, ma('ADD', .72, ma('MULTIPLY', ma('FRACT', ma('MULTIPLY', Z, 6.2)), .34))); k = ma('MULTIPLY', k, ma('ADD', .72, ma('MULTIPLY', noi(2.6, 8), .56)))
    if kieu == 'tuong':  # ố chân tường và vệt nước chảy
        k = ma('MULTIPLY', k, ma('ADD', .84, ma('MULTIPLY', ma('MINIMUM', 1, ma('MULTIPLY', ma('ADD', Z, noi(1.5)), .55)), .16)))
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.2, 2.2, .18); L(geo.outputs['Position'], mp.inputs[0]); q = N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 1.3; L(mp.outputs[0], q.inputs['Vector'])
        k = ma('MULTIPLY', k, ma('ADD', .9, ma('MULTIPLY', q.outputs[0], .2)))
    if kieu == 'o':  # tường cũ ố đen phía trên
        q = noi(.9, 8); k = ma('MULTIPLY', k, ma('ADD', .62, ma('MULTIPLY', ma('MINIMUM', 1, ma('MULTIPLY', q, 1.25)), .5)))
    if kieu == 'gach':
        u = ma('ABSOLUTE', ma('SUBTRACT', ma('FRACT', ma('MULTIPLY', X, 2.5)), .5)); v = ma('ABSOLUTE', ma('SUBTRACT', ma('FRACT', ma('MULTIPLY', Y, 2.5)), .5)); k = ma('MULTIPLY', k, ma('SUBTRACT', 1, ma('MULTIPLY', ma('GREATER_THAN', ma('MAXIMUM', u, v), .465), .22)))
        k = ma('MULTIPLY', k, ma('ADD', .8, ma('MULTIPLY', noi(.9, 8), .4)))
    if kieu == 'da':
        q = N('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); q.inputs['Scale'].default_value = 2.1; L(geo.outputs['Position'], q.inputs['Vector']); k = ma('MULTIPLY', k, ma('ADD', .68, ma('MULTIPLY', ma('MINIMUM', 1, ma('MULTIPLY', q.outputs[0], 14)), .36)))
    if kieu == 'la': k = ma('MULTIPLY', k, ma('ADD', .45, ma('MULTIPLY', noi(7, 8), 1.1)))
    ao = N('ShaderNodeAmbientOcclusion', samples=16); ao.inputs['Distance'].default_value = 2.2; k = ma('MULTIPLY', k, ma('ADD', .4, ma('MULTIPLY', ao.outputs['AO'], .6)))
    mx = N('ShaderNodeVectorMath', operation='SCALE'); mx.inputs[0].default_value = rgb(mau[goc] if goc in mau else MAU[goc]); L(k, mx.inputs['Scale'])
    em = N('ShaderNodeEmission'); L(mx.outputs[0], em.inputs[0]); out = N('ShaderNodeOutputMaterial'); L(em.outputs[0], out.inputs[0])
    im = N('ShaderNodeTexImage', image=img); n.active = im; im.select = True; return m
def xuat(ten, mau={}, co=2048, kieu={}, nhin=()):
    """kieu: mã vật liệu -> ngoi/tuong/gach/da/la; phần den_* tách riêng để sáng đèn ban đêm"""
    K = {'la': 'la', 'da': 'gach', 'trang': 'tuong', **kieu}; img = bpy.data.images.new(ten, co, co); ds, den = [], []
    for t, (v, f, s) in parts.items():
        me = bpy.data.meshes.new(t); me.from_pydata([tuple(p) for p in v], [], f); me.polygons.foreach_set('use_smooth', s)
        o = bpy.data.objects.new(t, me); bpy.context.collection.objects.link(o)
        if t.startswith('den_'):
            m = bpy.data.materials.new(t); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (*rgb(MAU[t]), 1); me.materials.append(m); den.append(o); continue
        me.materials.append(_vl(t + (':' + K[t] if t in K else ''), img, mau)); ds.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ds: o.select_set(True)
    bpy.context.view_layer.objects.active = ds[0]; bpy.ops.object.join(); o = ds[0]; o.name = ten
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0008, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT')
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.world = bpy.data.worlds.new('w'); bpy.ops.object.bake(type='EMIT', margin=4)
    me = o.data; me.materials.clear(); m = bpy.data.materials.new(ten); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); ti = m.node_tree.nodes.new('ShaderNodeTexImage'); ti.image = img; m.node_tree.links.new(ti.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .85; me.materials.append(m)
    me.polygons.foreach_set('material_index', [0]*len(me.polygons))
    for d in den: d.select_set(True)
    out = os.path.join(ROOT, 'public', 'models', ten + '.glb'); bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='WEBP', export_image_quality=80, use_selection=True, export_apply=True, export_meshopt_compression_enable=True, export_meshopt_extension='EXT_meshopt_compression')
    print('TRI', ten, sum(len(p.vertices)-2 for p in me.polygons), 'KB', os.path.getsize(out)//1024)
    shot = os.environ.get('XEM_THU')
    if shot:
        sc.world.use_nodes = True; bg = sc.world.node_tree.nodes.get('Background') or sc.world.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.55, .7, .9, 1); bg.inputs[1].default_value = .8
        for d in den: d.hide_render = True
        ld = bpy.data.lights.new('s', 'SUN'); ld.energy = 3; lo = bpy.data.objects.new('s', ld); bpy.context.collection.objects.link(lo); cd = bpy.data.cameras.new('c'); cd.lens = 30; co_ = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(co_); sc.camera = co_
        sc.render.resolution_x, sc.render.resolution_y = 1000, 650; sc.view_settings.view_transform = 'Standard'; sc.cycles.samples = 12
        for i, (a, t) in enumerate(nhin):
            A, T = W(a), W(t); h = (T-A).normalized(); lo.rotation_euler = (h + Vector((h.y*.7, -h.x*.7, -1.0))).to_track_quat('-Z', 'Y').to_euler(); co_.location = A; co_.rotation_euler = (T-A).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{shot}{ten}{i}.png'; bpy.ops.render.render(write_still=True)
