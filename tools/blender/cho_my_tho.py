# Dựng Chợ Mỹ Tho bằng Blender rồi xuất public/models/choMyTho.glb.
# Chạy: /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender/cho_my_tho.py
# Hệ trục khi dựng: e = đông (đường Trưng Trắc), n = bắc, u = cao, mét. Hàm P đổi sang trục Blender để khớp bộ nạp .glb của bản đồ.
import bpy, math, random, os
from mathutils import Vector
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'models', 'choMyTho.glb')
SIZE = 4096  # ảnh cho Unity; bản .glb của web thu về 2048
random.seed(27)
bpy.ops.wm.read_factory_settings(use_empty=True)
P = lambda e, n, u: Vector((n, -e, u))
parts = {}

def add(mat, verts, faces):
    v, f = parts.setdefault(mat, ([], []))
    o = len(v)
    v.extend(P(*p) for p in verts)
    f.extend(tuple(o + i for i in q) for q in faces)

def box(mat, e, n, u, se, sn, su, bottom=False):
    a, b, c = se / 2, sn / 2, su
    v = [(e-a, n-b, u), (e+a, n-b, u), (e+a, n+b, u), (e-a, n+b, u), (e-a, n-b, u+c), (e+a, n-b, u+c), (e+a, n+b, u+c), (e-a, n+b, u+c)]
    f = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    if bottom: f.append((3, 2, 1, 0))
    add(mat, v, f)

def hip(mat, e, n, u, se, sn, h, along='e', inset=None, eave=.22):
    """Mái bốn dốc, có viền diềm mái dày eave."""
    a, b = se / 2, sn / 2
    r = inset if inset is not None else min(a, b)
    ra, rb = (max(a - r, 0), 0) if along == 'e' else (0, max(b - r, 0))
    v = [(e-a, n-b, u), (e+a, n-b, u), (e+a, n+b, u), (e-a, n+b, u), (e-ra, n-rb, u+h), (e+ra, n+rb, u+h)]
    if along == 'e': f = [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)]
    else: f = [(0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5)]
    add(mat, v, f)
    box('trim', e, n, u - eave, se, sn, eave, True)
    # bờ nóc và bờ chảy
    tops = [Vector(v[4]), Vector(v[5])]
    for i, t in ((0, 0), (1, 1 if along == 'e' else 0), (2, 1), (3, 0 if along == 'e' else 1)): bar('ridge', Vector(v[i]), tops[t], .16)
    if (tops[0] - tops[1]).length > .1: bar('ridge', tops[0], tops[1], .2)

def bar(mat, p, q, r):
    d = (q - p).normalized()
    s = d.cross(Vector((0, 0, 1)))
    s = s.normalized() * r if s.length > .01 else Vector((r, 0, 0))
    w = s.cross(d).normalized() * r
    v = [p-s, p+s, p+w*1.2, q-s, q+s, q+w*1.2]
    add(mat, [tuple(x) for x in v], [(0, 2, 5, 3), (2, 1, 4, 5), (0, 1, 2), (3, 5, 4)])

# ---- thân nhà lồng: hàng cột, vòm tối bên trong, tường lan can trắng
E, N = 26, 21
# lòng chợ nhìn thấy được: trần tối có đà, hàng cột, lối đi; quầy bên trong là các khối quay_hang đặt theo QUAY
add('dark', [(-E, -N, 4.3), (E, -N, 4.3), (E, N, 4.3), (-E, N, 4.3)], [(3, 2, 1, 0)])
for i in range(-5, 6):
    box('beam', i*4.4, 0, 3.95, .22, N*2 - 1, .35)
    for j in range(-3, 4):
        if abs(i*4.4) < E - 2 and abs(j*5.6) < N - 2: box('col', i*4.4, j*5.6, 0, .34, .34, 4.1); box('plinth', i*4.4, j*5.6, 0, .4, .4, .55)
for j in range(-3, 4): box('beam', 0, j*5.6, 3.8, E*2 - 1, .22, .3)
for i in range(-4, 5):
    for j in (-2, -1, 1, 2): box('lamp', i*4.4 + 2.2, j*5.6, 3.62, 1.2, .07, .06, True)
QUAY = []
for i in range(-9, 10):
    for j, a in ((-16.2, 0), (-13.4, math.pi), (-7, 0), (-4.2, math.pi), (4.2, 0), (7, math.pi), (13.4, 0), (16.2, math.pi)):
        if abs(i*2.5) < E - 2.2 and abs((i*2.5) % 4.4) > .2 and random.random() < .8: QUAY.append((i*2.5 + .4, j, a, random.randrange(3)))
box('floor', 0, 0, 0, E*2 + 1, N*2 + 1, .22)
def bat(mat, f, w):
    """mái bạt một ô: võng giữa hai thanh đỡ, mép trước gập xuống lượn nhẹ, có khung sắt và tay chống"""
    nx, ny = 8, 5; v = []
    for i in range(nx + 1):
        q = i/nx; t = (q - .5)*w
        for j in range(ny + 1): r = j/ny; v.append((*f(t, r), 3.75 - .7*r - .09*math.sin(math.pi*q)*math.sin(math.pi*r) + .012*math.sin(q*23 + r*5)))
        v.append((*f(t, 1.012), 2.8 - .025*math.sin(q*math.pi*6)))
    m = ny + 2; add(mat, v, [(i*m + j, i*m + j + 1, i*m + m + j + 1, i*m + m + j) for i in range(nx) for j in range(ny + 1)])
    for q in (-.5, .5):
        t = q*(w - .1); bar('steel', Vector((*f(t, 0), 3.71)), Vector((*f(t, 1), 3.01)), .022); bar('steel', Vector((*f(t, 0), 2.75)), Vector((*f(t, .72), 3.2)), .018)
    bar('steel', Vector((*f(-w/2, .98), 3.02)), Vector((*f(w/2, .98), 3.02)), .022)
def side(fn, L, skip):
    k = round(L * 2 / 4.4); w = L * 2 / k
    for i in range(k + 1):
        if abs(-L + i*w) > skip - 2: fn('wall', -L + i*w, .5, .55, 0, 4.4)
    for i in range(k):
        m = -L + (i + .5) * w
        if abs(m) < skip: continue
        z = random.random()
        if z < .45:
            fn('shutter' + str(random.randrange(3)), m, w - .55, .1, .22, 3.0, -.72)
            for q in (-1, 1): fn('frame', m + q*(w/2 - .3), .09, .2, .2, 3.2, -.68)
            fn('frame', m, w - .5, .34, 3.1, .42, -.72); fn('steel', m, w - .6, .14, .2, .09, -.69); fn('steel', m, .16, .05, .62, .05, -.64)
        else: fn('quay', m, 0, 1, 0, 0)
        fn('awn' + str(random.randrange(4)), m, w - .1, None, 0, 0)
def ns(s):
    def fn(mat, at, w, d, u, h, off=0):
        if d is None:
            y0, y1 = s*(N + .25), s*(N + 2.5)
            bat(mat, lambda t, q: (at + t, y0 + (y1 - y0)*q), w)
        elif mat == 'quay': QUAY.append((at, s*(N + .1), math.pi if s > 0 else 0, random.randrange(3)))
        else: box(mat, at, s*(N + off), u, w, d, h)
    return fn
def ew(s):
    def fn(mat, at, w, d, u, h, off=0):
        if d is None:
            x0, x1 = s*(E + .25), s*(E + 2.3)
            bat(mat, lambda t, q: (x0 + (x1 - x0)*q, at + t), w)
        elif mat == 'quay': QUAY.append((s*(E + .1), at, math.pi/2 if s > 0 else -math.pi/2, random.randrange(3)))
        else: box(mat, s*(E + off), at, u, d, w, h)
    return fn
for s in (-1, 1):
    side(ns(s), E, 3.2)
    side(ew(s), N, 4.6)
    box('wall', 0, s*N, 4.3, E*2 + .7, .6, 1.75); box('trim', 0, s*N, 6.0, E*2 + 1, .85, .16)
    box('wall', s*E, 0, 4.3, .6, N*2 - .6, 1.75); box('trim', s*E, 0, 6.0, .85, N*2 - .85, .16)
    box('band', 0, s*(N + .32), 4.55, E*2, .06, .32); box('band', s*(E + .32), 0, 4.55, .06, N*2, .32)
    # cửa phụ mặt bắc, nam
    box('wall', 0, s*(N + .8), 4.0, 7.2, 2.2, 3.1); box('trim', 0, s*(N + .8), 7.1, 7.6, 2.6, .18)
    for x in (-3.3, 3.3): box('wall', x, s*(N + 1.6), 0, .6, .6, 4.1)
    for x in (-1.9, 0, 1.9): box('glass', x, s*(N + 1.93), 5.0, 1.2, .06, 1.3)

# máng xối, ống thoát nước, chân tường quét sơn sẫm, bậc nền
for s in (-1, 1):
    box('steel', 0, s*(N + .5), 5.86, E*2 + 1, .16, .13, True); box('steel', s*(E + .5), 0, 5.86, .16, N*2 + 1, .13, True)
    for x in (-E + .1, -9, 9, E - .1): box('steel', x, s*(N + .36), .3, .1, .1, 5.6)
    for y in (-N + .4, -11.4, 11.4, N - .4): box('steel', s*(E + .36), y, .3, .1, .1, 5.6)
    k = round(E*2/4.4)
    for i in range(k + 1): box('plinth', -E + i*E*2/k, s*N, 0, .56, .61, .6)
    k = round(N*2/4.4)
    for i in range(k + 1):
        if abs(-N + i*N*2/k) > 2.6: box('plinth', s*E, -N + i*N*2/k, 0, .61, .56, .6)
    pass
# ---- mái chính, tầng thông gió giữa chợ
hip('tile', 0, 0, 5.7, E*2 - 1.4, N*2 - 1.4, 3.7, 'e', 19)
box('louvre', 0, 0, 7.6, 27, 11.5, 2.5)
for i in range(13):
    for s in (-1, 1): box('wall', -13.2 + i*2.2, s*5.8, 8.2, .28, .14, 1.9)
for i in range(6):
    for s in (-1, 1): box('wall', s*13.55, -5.5 + i*2.2, 8.2, .14, .28, 1.9)
hip('tile', 0, 0, 10.1, 30, 14.2, 1.7, 'e', 6.4)

# ---- pin mặt trời trên mái dốc phía nam
k = 3.7 / 19
for i in range(15):
    for j in range(5):
        x, y = -16.4 + i*2.34, -(N - .7) + 3.0 + j*2.15
        if abs(x) > (E - .7) - (y + N - .7) - 1.6: continue
        z = lambda q: 5.7 + (q + N - .7) * k + .16
        add('solar', [(x-1.1, y-1.0, z(y-1.0)), (x+1.1, y-1.0, z(y-1.0)), (x+1.1, y+1.0, z(y+1.0)), (x-1.1, y+1.0, z(y+1.0))], [(0, 1, 2, 3)])

# ---- cổng tây (cuối đường nhìn vào chợ): tháp hẹp mái bốn dốc ngói đỏ, chữ sát dưới diềm mái, cửa sổ vòm giữa hai ô nhỏ; biển dài che trên cửa.
# Xem ảnh người dùng Google Maps 2/2026 và một ảnh ngày mưa (chỉ để nhìn, không chép ảnh). Kích thước ước bằng mắt, chưa đo.
def vom(mat, e, n0, w, z0, z1, cao, s, day=.08, k=12):
    """ô phẳng đầu cong, mặt quay về s theo trục đông tây"""
    v = [(e, n0 - w/2, z0), (e, n0 + w/2, z0)] + [(e, n0 + w/2 - w*i/k, z1 + cao*math.sin(math.pi*i/k)) for i in range(k + 1)]
    add(mat, v, [tuple(range(len(v)))])
W = -(E + .9)
box('wall', W, 0, 4.85, 4.6, 5.2, 3.15)
# bệ tháp rộng hơn thân, vòm lớn bên dưới, diềm mái loe: học từ ảnh cổng trên trang Facebook Chợ Mỹ Tho (đăng 2022, ảnh cũ hơn)
def khung(mat, e0, e1, r, b, hv, hz, tren, k=20):
    p = [(b, 0), (b, tren), (-b, tren), (-b, 0), (-r, 0)] + [(-r*math.cos(math.pi*i/k), hv + hz*math.sin(math.pi*i/k)) for i in range(k + 1)] + [(r, 0)]
    m = len(p); add(mat, [(e0, n, z) for n, z in p] + [(e1, n, z) for n, z in p], [tuple(range(m)), tuple(range(2*m - 1, m - 1, -1))] + [(i, m + i, m + (i + 1) % m, (i + 1) % m) for i in range(m)])
khung('wall', W - 2.5, W - 2.0, 2.4, 3.1, 3.2, .95, 4.85); box('trim', W, 0, 4.85, 5.1, 6.3, .14)
for s in (-1, 1): box('wall', W + .1, s*2.95, 0, 4.2, .3, 4.85)
add('trim', [(W + p*a_, q*b_, z) for a_, b_, z in ((2.3, 2.6, 7.95), (3.2, 3.5, 8.3)) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(3, 2, 1, 0), (4, 5, 6, 7)])
box('trim', W, 0, 7.72, 4.75, 5.35, .12)
hip('tile', W, 0, 8.45, 6.7, 7.3, 1.75, 'e', 3.35)
bar('steel', Vector((W, 0, 10.1)), Vector((W, 0, 11.3)), .03)
F = W - 2.3
for n, w, z1, c in ((0, 1.75, 6.15, .28), (-1.75, .55, 6.3, 0), (1.75, .55, 6.3, 0)):
    vom('frame', F - .03, n, w + .24, 4.85, z1 + .1, c + .04 if c else 0, -1); vom('glass', F - .06, n, w, 4.95, z1, c, -1)
    for q in ((-.3, .3) if w > 1 else ()): box('frame', F - .08, n + q, 4.95, .04, .06, 1.3)
    if w > 1: box('frame', F - .08, n, 5.55, .04, w, .06)
for s in (-1, 1):  # cửa sổ hông tháp
    box('frame', W, s*2.64, 4.9, 1.6, .06, 1.5); box('glass', W, s*2.68, 5.0, 1.35, .06, 1.3)
box('sign', -(E + 3.8), 0, 3.35, .5, 8.0, 1.5); box('band', -(E + 4.07), 0, 3.45, .05, 7.7, .16); box('steel', -(E + 3.8), 0, 4.85, .5, 8.0, .07)
for n in (-3.75, -1.9, 1.9, 3.75): box('steel', -(E + 3.75), n, 0, .2, .2, 3.4)
box('dark', -(E + 1.9), 0, 3.25, 3.4, 7.6, .1, True)
# dải bạt quảng cáo nhiều màu suốt mặt tây (không chép nhãn hiệu)
for s in (-1, 1):
    for i in range(5): n = s*(4.35 + i*3.35 + 1.6); box('bat' + str(i % 3), -(E + .62), n, 4.15, .05, 3.25, 1.35); box('steel', -(E + .58), n + 1.63, 4.1, .05, .05, 1.45)
# ---- cửa đông (đường Trưng Trắc): tường phẳng đầu ngang, cửa vòm thấp, hai trụ rãnh dọc, chữ hai dòng. Xem ảnh đêm 1/2026.
G = E + 1.5; r, hv, hz = 2.9, 2.75, 1.15
pts = [(r*math.cos(math.pi*i/20), hv + hz*math.sin(math.pi*i/20)) for i in range(21)]
ring = [(r, 5.9)] + pts + [(-r, 5.9)]; m_ = len(ring)  # một khối kín, để mặt ngoài không bị lật
add('kem', [(G - .25, n, z) for n, z in ring] + [(G + .25, n, z) for n, z in ring], [tuple(range(m_)), tuple(range(2*m_ - 1, m_ - 1, -1))] + [(i, m_ + i, m_ + (i + 1) % m_, (i + 1) % m_) for i in range(m_)])
for s in (-1, 1):
    box('kem', G, s*3.75, 0, .55, 1.7, 5.9); box('plinth', G, s*3.75, 0, .62, 1.76, .5)
    for i in range(5): box('ranh', G + .29, s*(3.15 + i*.3), .6, .03, .1, 4.1)
    box('trim', G + .3, s*3.75, 4.75, .12, 1.8, .14); box('kem', E + .6, s*4.4, 0, 1.6, .3, 5.6)
box('trim', G, 0, 5.9, .9, 9.5, .16); box('kem', G, 0, 6.06, .6, 9.1, .42); box('trim', G, 0, 6.48, .8, 9.3, .1)
add('kem', [(E, -4.5, 5.6), (G, -4.5, 5.6), (G, 4.5, 5.6), (E, 4.5, 5.6)], [(0, 1, 2, 3)])
box('steel', G - .1, 0, 3.3, .3, 5.4, .45)  # hộp cửa cuốn kéo lên
# ---- chữ nổi CHỢ MỸ THO
def text(chu, co, e, n, z, s):
    c = bpy.data.curves.new('chu', 'FONT'); c.body = chu; c.size = co; c.extrude = .04; c.align_x = 'CENTER'; c.space_character = 1.1; c.resolution_u = 2
    o = bpy.data.objects.new('chu', c); bpy.context.collection.objects.link(o)
    o.location = P(e, n, z); o.rotation_euler = (math.pi/2, 0, 0 if s > 0 else math.pi)
    return o
objs = [text('CHỢ MỸ THO', .7, F - .06, 0, 7.12, -1), text('CÔNG TY CỔ PHẦN THƯƠNG MẠI MỸ THO', .3, -(E + 4.0), 0, 4.99, -1), text('CHỢ MỸ THO', .74, G + .3, 0, 4.95, 1), text('CỬA ĐÔNG', .42, G + .3, 0, 4.28, 1)]

# ---- vật liệu: màu vẽ bằng nút, nhân bóng khuất AO rồi nướng vào một ảnh
def rgb(h): return [((int(h[i:i+2], 16)/255 + .055)/1.055)**2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16)/255/12.92 for i in (1, 3, 5)] + [1]
COL = {'wall': '#ece3cd', 'trim': '#f6f1e3', 'dark': '#8b8578', 'floor': '#a29b8d', 'band': '#a9362a', 'ridge': '#9c4a35', 'louvre': '#4a443d', 'glass': '#5b7582', 'frame': '#f3eee0',
       'sign': '#f8f3e4', 'solar': '#26374f', 'tile': '#b0573d', 'text': '#c32222', 'textx': '#4a4338', 'stall': '#8b6a47', 'shutter0': '#7fa08f', 'shutter1': '#8c9aa3', 'shutter2': '#b9ad93',
       'kem': '#dcc996', 'ranh': '#b9a676', 'bat0': '#8fa562', 'bat1': '#cdb56a', 'bat2': '#7fa3ab', 'ton': '#b4c6b8', 'tont': '#6f7d76', 'cotx': '#46584f', 'beam': '#8e8a80', 'col': '#cfcabb', 'plinth': '#8c8f8b', 'steel': '#9aa1a3', 'lamp': '#f4f6f2', 'awn0': '#3f7f6d', 'awn1': '#3a6ea0', 'awn2': '#b9b4a6', 'awn3': '#c2623c', 'goods0': '#d99a2b', 'goods1': '#5f9440', 'goods2': '#c8452f', 'goods3': '#e3d4a4', 'goods4': '#8f4a86'}
img = bpy.data.images.new('choMyTho', SIZE, SIZE)
def material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n = t.nodes; n.clear(); L = t.links.new
    def N_(k, **kw):
        q = n.new(k)
        for a, b in kw.items(): setattr(q, a, b)
        return q
    def ma(op, a, b=None):
        q = N_('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L(v, q.inputs[i])
        return q.outputs[0]
    geo = N_('ShaderNodeNewGeometry'); xyz = N_('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], xyz.inputs[0])
    noi = N_('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value = .7; noi.inputs['Detail'].default_value = 6; L(geo.outputs['Position'], noi.inputs['Vector'])
    k = ma('ADD', .84, ma('MULTIPLY', noi.outputs[0], .32))  # loang nhẹ do mưa nắng
    if name == 'tile':
        nr = N_('ShaderNodeSeparateXYZ'); L(geo.outputs['True Normal'], nr.inputs[0])
        g = ma('GREATER_THAN', ma('ABSOLUTE', nr.outputs[0]), ma('ABSOLUTE', nr.outputs[1]))
        ax = ma('ADD', ma('MULTIPLY', g, xyz.outputs[1]), ma('MULTIPLY', ma('SUBTRACT', 1, g), xyz.outputs[0]))
        wave = ma('ABSOLUTE', ma('SINE', ma('MULTIPLY', ax, math.pi/.42)))
        row = ma('FRACT', ma('MULTIPLY', xyz.outputs[2], 1/.14))
        k = ma('MULTIPLY', k, ma('ADD', .6, ma('ADD', ma('MULTIPLY', wave, .34), ma('MULTIPLY', row, .16))))
    if name in ('louvre',) or name.startswith('shutter'):
        k = ma('MULTIPLY', k, ma('ADD', .7, ma('MULTIPLY', ma('FRACT', ma('MULTIPLY', xyz.outputs[2], 4.5)), .4)))
    if name in ('ton', 'tont'): k = ma('MULTIPLY', k, ma('ADD', .84, ma('MULTIPLY', ma('GREATER_THAN', ma('SINE', ma('MULTIPLY', xyz.outputs[0], 14)), .2), .16)))
    if name.startswith('awn'):
        k = ma('MULTIPLY', k, ma('ADD', .82, ma('MULTIPLY', ma('GREATER_THAN', ma('SINE', ma('MULTIPLY', ma('ADD', xyz.outputs[0], xyz.outputs[1]), 9)), 0), .22)))
    if name == 'solar':
        gx = ma('GREATER_THAN', ma('FRACT', ma('MULTIPLY', xyz.outputs[1], 1.35)), .08)
        k = ma('MULTIPLY', k, ma('ADD', .85, ma('MULTIPLY', gx, .2)))
    if name in ('wall', 'sign'):  # vệt ố chân tường
        k = ma('MULTIPLY', k, ma('ADD', .86, ma('MULTIPLY', ma('MINIMUM', 1, ma('MULTIPLY', xyz.outputs[2], .8)), .14)))
    if name in ('wall', 'sign', 'trim', 'band', 'col', 'plinth', 'kem', 'ton'):  # vệt nước chảy dọc và ố loang, mảng sơn bong nhỏ sát chân
        mp = N_('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.6, 2.6, .16); L(geo.outputs['Position'], mp.inputs[0])
        ve = N_('ShaderNodeTexNoise'); ve.inputs['Scale'].default_value = 1; ve.inputs['Detail'].default_value = 5; L(mp.outputs[0], ve.inputs['Vector'])
        k = ma('MULTIPLY', k, ma('SUBTRACT', 1, ma('MULTIPLY', ma('MAXIMUM', ma('SUBTRACT', ve.outputs[0], .53), 0), 1.5)))
        bo = N_('ShaderNodeTexNoise'); bo.inputs['Scale'].default_value = 5; bo.inputs['Detail'].default_value = 8; L(geo.outputs['Position'], bo.inputs['Vector'])
        k = ma('MULTIPLY', k, ma('SUBTRACT', 1, ma('MULTIPLY', ma('GREATER_THAN', ma('SUBTRACT', bo.outputs[0], ma('MULTIPLY', xyz.outputs[2], .05)), .6), .2)))
    if name == 'floor':
        k = ma('MULTIPLY', k, ma('SUBTRACT', 1, ma('MULTIPLY', ma('GREATER_THAN', ma('MAXIMUM', ma('FRACT', ma('MULTIPLY', xyz.outputs[0], 2.5)), ma('FRACT', ma('MULTIPLY', xyz.outputs[1], 2.5))), .97), .25)))
    ao = N_('ShaderNodeAmbientOcclusion', samples=8); trong_ = name in ('dark', 'beam', 'col', 'floor'); ao.inputs['Distance'].default_value = 9 if trong_ else 2.4
    k = ma('MULTIPLY', k, ma('ADD', .16 if trong_ else .4, ma('MULTIPLY', ao.outputs['AO'], 1.0 if trong_ else .6)))
    if name == 'lamp': k = ma('ADD', 1, 0)
    mx = N_('ShaderNodeVectorMath', operation='SCALE'); mx.inputs[0].default_value = rgb(COL[name])[:3]; L(k, mx.inputs['Scale'])
    em = N_('ShaderNodeEmission'); L(mx.outputs[0], em.inputs[0]); out = N_('ShaderNodeOutputMaterial'); L(em.outputs[0], out.inputs[0])
    im = N_('ShaderNodeTexImage', image=img); n.active = im; im.select = True
    return m

for name, (v, f) in parts.items():
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.materials.append(material(name))
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); objs.append(o)
tm = material('text')
tx = material('textx')
for i, o in enumerate(objs[:4]): o.data.materials.append(tm if i == 0 else tx)
bpy.context.view_layer.update()
for o in bpy.data.objects: o.select_set(True)
bpy.context.view_layer.objects.active = objs[-1]
bpy.ops.object.convert(target='MESH'); bpy.ops.object.join()
o = bpy.context.view_layer.objects.active; o.name = 'choMyTho'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0012, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT')

sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.device = 'CPU'
sc.world = bpy.data.worlds.new('w')
bpy.ops.object.bake(type='EMIT', margin=6)
o.data.materials.clear()
m = bpy.data.materials.new('choMyTho'); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
ti = m.node_tree.nodes.new('ShaderNodeTexImage'); ti.image = img; m.node_tree.links.new(ti.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .85
o.data.materials.append(m)
for p in o.data.polygons: p.material_index = 0; p.use_smooth = False
img.filepath_raw = os.path.join(ROOT, 'unity', 'Assets', 'Anh', 'choMyTho.png'); img.file_format = 'PNG'; img.save(); img.scale(2048, 2048)
import json
c_, s_ = math.cos(-.06), math.sin(-.06)
json.dump([[round(869 + e*c_ - n*s_, 2), round(253 + e*s_ + n*c_, 2), round(a - .06, 3), t, -1, .22] for e, n, a, t in QUAY], open(os.path.join(ROOT, 'public', 'data', 'quay_cho.json'), 'w'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP', export_image_quality=82, use_selection=True, export_apply=True)
print('TRI', sum(len(p.vertices) - 2 for p in o.data.polygons), 'KB', os.path.getsize(OUT)//1024)

# ---- ảnh xem thử
shot = os.environ.get('XEM_THU')
if shot:
    sc.world.use_nodes = True; bg = sc.world.node_tree.nodes.get('Background') or sc.world.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.55, .7, .9, 1); bg.inputs[1].default_value = .8
    ld = bpy.data.lights.new('s', 'SUN'); ld.energy = 3.2; lo = bpy.data.objects.new('s', ld); lo.rotation_euler = (math.radians(48), 0, math.radians(35)); bpy.context.collection.objects.link(lo)
    cd = bpy.data.cameras.new('c'); cd.lens = 32; co = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = 1200, 750; sc.view_settings.view_transform = 'Standard'
    for i, (a, t) in enumerate([((62, -48, 34), (0, 0, 4)), ((-52, 2, 2.2), (-20, 0, 5)), ((40, -7, 1.8), (28, 0, 3.6))]):
        co.location = P(*a); co.rotation_euler = (P(*t) - P(*a)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{shot}{i}.png'; bpy.ops.render.render(write_still=True)
