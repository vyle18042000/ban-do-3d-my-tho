"""Chuyển người, xe, ô tô và chợ (.glb) thành khối + ảnh cho game Unity. Người được tạo dáng lái, ngồi sau, đứng, đi.
Chạy: /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender/mau_unity.py"""
import bpy, os, struct, numpy as np
from mathutils import Vector
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
M, D = G + '/public/models/', G + '/unity/Assets/'
NGUOI = {'trai-hoodie': 1.76, 'co-bui-toc': 1.68, 'co-california': 1.7, 'trai-mu-len': 1.7,
         'co-cargo': 1.67, 'co-la': 1.66, 'co-newyork': 1.68, 'co-piano': 1.65, 'trai-phao': 1.74}
DANG_DU = ('trai-hoodie', 'co-bui-toc', 'co-california', 'trai-mu-len')  # có thêm dáng lái và ngồi sau
XE = ['click', 'vision', 'sh', 'mode', 'tim', 'co-xanh', 'nvx', 'cub', 'dap']
BANH = {'click': (.688, .267, -.59, .28), 'vision': (.71, .25, -.59, .26), 'sh': (.69, .265, -.56, .275)}  # đo trên khối: tâm trước x, bán kính, tâm sau x, bán kính
NGUOI_TINH = {'anh-polo': 1.72, 'cau-ba-lo': 1.72, 'co-ao-thun': 1.62}  # mẫu không có xương: bước chân được xoay từ khối
CANH = {'xe-hu-tieu': 2.1, 'ghe-do': .44, 'chau-cay': .95, 'chuoi': 3.3, 'dua': 8.2, 'nha-ong': 0, 'nha-betong': 0, 'nha-trang': 0, 'gio-hang': .5, 'sap-xanh': 2.6}  # chiều cao m; 0: khối đưa về hộp 1x1x1, game kéo theo lô đất
OTO = {'corolla': 4.6, 'hrv': 4.4, 'tai-ngan': 5.6, 'hatchback-xanh': 3.6, 'suv-bac': 4.7, 'tai-dai': 7.0, 'buyt-trang': 9.0, 'buyt-xanh': 8.5,
       'hiace': 4.84, 'innova': 4.74, 'ban-tai': 5.3, 'tai-isuzu': 6.2, 'ba-gac': 3.3}
DI = 8
ra = []

def nap(tep):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=M + tep)
    return [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.vertices) > 50][0]

def anh(ob, ten, c):
    for n in ob.data.materials[0].node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and any(l.to_socket.name == 'Base Color' for l in n.outputs[0].links):
            i = n.image
            if max(i.size) > c: i.scale(c, c)
            i.filepath_raw = D + 'Anh/' + ten + '.png'; i.file_format = 'PNG'; i.save(); return
    raise SystemExit('thiếu ảnh ' + ten)

def lay(ob):
    """đỉnh theo góc mặt: vị trí, pháp tuyến (thế giới), uv, tam giác"""
    bpy.context.view_layer.update()
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); m.calc_loop_triangles()
    W = np.array(e.matrix_world); R = np.linalg.inv(W[:3, :3]).T
    co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]
    li = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', li)
    no = np.empty(len(m.loops) * 3); m.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3) @ R.T
    no /= np.linalg.norm(no, axis=1)[:, None] + 1e-9
    uv = np.empty(len(m.loops) * 2); m.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    t = np.empty(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('loops', t)
    e.to_mesh_clear(); return co[li], no, uv, t

def them(ten, p, n, uv, t, muot=True):
    if muot:  # gộp đỉnh trùng chỗ để bóng mượt qua đường cắt ảnh
        _, k = np.unique(np.round(p, 3), axis=0, return_inverse=True); k = np.asarray(k).reshape(-1); T = t.reshape(-1, 3)
        f = np.cross(p[T[:, 1]] - p[T[:, 0]], p[T[:, 2]] - p[T[:, 0]]); S = np.zeros((k.max() + 1, 3))
        for a in range(3): np.add.at(S, k[T[:, a]], f)
        n = S[k]; n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)
    k = np.unique(t, return_inverse=True); p, n, uv, t = p[k[0]], n[k[0]], uv[k[0]], np.asarray(k[1]).reshape(-1)
    v = np.zeros((len(p), 15), np.float32); v[:, :3] = p; v[:, 3:5] = uv; v[:, 7:10] = n; v[:, 11:] = 1
    u, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True)
    ra.append((ten, u.astype(np.float32), np.asarray(inv).reshape(-1)[t].astype(np.int32)))

doi = lambda a: np.stack([-a[:, 1], a[:, 0], a[:, 2]], 1)  # người: mặt nhìn -Y của Blender -> +x bản đồ

for ten, cao in NGUOI.items():
    ob = nap('pho/nguoi/' + ten + '.glb'); anh(ob, ten, 512)
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; sc = bpy.context.scene
    B = lambda n: arm.pose.bones[n]
    at = lambda b: arm.matrix_world @ b.head
    act = {a.name.split('_')[0].split('.')[0]: a for a in bpy.data.actions}
    def dang(k, f=0.):
        ad = arm.animation_data or arm.animation_data_create()
        for tr in ad.nla_tracks: tr.mute = True
        a = act[k]; ad.action = a
        if getattr(ad, 'action_slot', 1) is None and a.slots: ad.action_slot = a.slots[0]
        r = a.frame_range; x = r[0] + (r[1] - r[0]) * f; sc.frame_set(int(x), subframe=x - int(x)); bpy.context.view_layer.update()
    def nham(b, c, x, y, z):  # hướng theo trục glTF (x trái, y lên, z trước)
        bpy.context.view_layer.update(); R = arm.matrix_world.to_3x3()
        d = (at(c) - at(b)).normalized(); q = d.rotation_difference(Vector((x, -z, y)).normalized()).to_matrix()
        m = b.matrix.copy(); h = m.translation.copy(); r = (R.inverted() @ q @ R) @ m.to_3x3(); m = r.to_4x4(); m.translation = h; b.matrix = m
        bpy.context.view_layer.update()
    dang('dung'); p, *_ = lay(ob); s = cao / (p[:, 2].max() - p[:, 2].min())
    def luu(ten2, ngoi=False):
        p, n, uv, t = lay(ob); h = at(B('Hips')); z0 = h.z if ngoi else p[:, 2].min()
        p = (doi(p) - np.array([-h.y, h.x, z0])) * s; n = doi(n)
        if ngoi:
            m = (abs(p[:, 0]) < .1) & (abs(p[:, 1]) < .14); p[:, 2] += min(.2, -.75 * min(0, p[m, 2].min()))
        them(ten2, p, n, uv, t)
    luu(ten + '_dung')
    # dáng đi chỉ thấy từ xa vài mét trở lên: giảm còn 40% tam giác, giảm ở tư thế gốc để mọi khung cùng lưới
    gi = ob.modifiers.new('giam', 'DECIMATE'); gi.ratio = .4; ob.modifiers.move(len(ob.modifiers) - 1, 0)
    for i in range(DI): dang('di', i / DI); luu(f'{ten}_di{i}')
    ob.modifiers.remove(gi)
    if ten not in DANG_DU: continue
    for lai in ((True, False) if ten == 'trai-hoodie' else (True, False)):
        dang('dung'); ad = arm.animation_data
        bpy.context.view_layer.update(); ghi = {b.name: b.matrix_basis.copy() for b in arm.pose.bones}; ad.action = None
        for b in arm.pose.bones: b.matrix_basis = ghi[b.name]
        for S, k in (('Left', 1), ('Right', -1)):
            nham(B(S + 'UpLeg'), B(S + 'Leg'), k * .3, -.3, 1); nham(B(S + 'Leg'), B(S + 'Foot'), 0, -1, -.05); nham(B(S + 'Foot'), B(S + 'ToeBase'), k * .1, -.15, 1)
            if lai: nham(B(S + 'Arm'), B(S + 'ForeArm'), k * .35, -1, .55); nham(B(S + 'ForeArm'), B(S + 'Hand'), k * .02, -.12, 1)
            else: nham(B(S + 'Arm'), B(S + 'ForeArm'), k * .2, -1, .2); nham(B(S + 'ForeArm'), B(S + 'Hand'), -k * .1, -.35, 1)
        luu(ten + ('_lai' if lai else '_sau'), True)
# người không có xương: chia hai chân theo đường hông - bàn chân, xoay đùi và gập gối theo nhịp đi
for ten, cao in NGUOI_TINH.items():
    ob = nap('pho/nguoi/' + ten + '.glb'); anh(ob, ten, 512); p, n, uv, t = lay(ob); p, n = doi(p), doi(n); p[:, 2] -= p[:, 2].min(); p *= cao / p[:, 2].max()
    m = p[:, 2] > cao * .5; p[:, :2] -= np.median(p[m, :2], 0); them(ten + '_dung', p, n, uv, t)
    ob.modifiers.new('giam', 'DECIMATE').ratio = .4; q, n, uv, t = lay(ob); q, n = doi(q), doi(n); q[:, 2] -= q[:, 2].min(); q *= cao / q[:, 2].max(); m = q[:, 2] > cao * .5; q[:, :2] -= np.median(q[m, :2], 0)
    H, G = cao * .5, cao * .27; ch = q[q[:, 2] < cao * .07, :2]; A, Z = ch[np.argmax(ch @ [1, .6])], ch[np.argmin(ch @ [1, .6])]
    for _ in range(12): k = ((ch - A) ** 2).sum(1) < ((ch - Z) ** 2).sum(1); A, Z = ch[k].mean(0), ch[~k].mean(0)
    def xa(f):
        a = np.array([0, np.sign(f[1] - (A[1] + Z[1]) / 2) * .08, H]); d = np.array([f[0], f[1], 0.]) - a; u = np.clip(((q - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(q - a - u[:, None] * d, axis=1)
    ben = xa(A) < xa(Z); w = np.clip((H + .06 - q[:, 2]) / .16, 0, 1); w = w * w * (3 - 2 * w); wg = np.clip((G + .04 - q[:, 2]) / .08, 0, 1)
    for i in range(DI):
        r = q.copy()
        for b, f, pha in ((ben, A, 0), (~ben, Z, np.pi)):
            x = i / DI * 2 * np.pi + pha; goc = .42 * np.sin(x) - np.arctan2(f[0], H); goi = -.85 * max(0, np.cos(x)) ** 1.5
            X, Y = r[b, 0], r[b, 2]; a = goi * wg[b]; X, Y = X * np.cos(a) - (Y - G) * np.sin(a), G + X * np.sin(a) + (Y - G) * np.cos(a)
            a = goc * w[b]; r[b, 0], r[b, 2] = X * np.cos(a) - (Y - H) * np.sin(a), H + X * np.sin(a) + (Y - H) * np.cos(a)
        r[:, 2] -= r[:, 2].min(); them(f'{ten}_di{i}', r, n, uv, t)
def tach(ten, p, n, uv, t, banh):
    """thân không bánh (ten_than) và từng bánh riêng (ten_b0..), tâm bánh ở gốc"""
    T = t.reshape(-1, 3); lay_ = np.zeros(len(T), bool)
    for i, (x, y, r, rong) in enumerate(banh):
        ok = ((p[:, 0] - x) ** 2 + (p[:, 2] - r) ** 2 < (r * 1.045) ** 2) & (abs(p[:, 1] - y) < rong); k = ok[T].all(1) & ~lay_; lay_ |= k
        them(f'{ten}_b{i}', p - np.array([x, y, r]), n, uv, T[k].reshape(-1)) if k.any() else print('KHONG BANH', ten, i)
    them(ten + '_than', p, n, uv, T[~lay_].reshape(-1)); banhxe[ten] = [round(float(v), 3) for b in banh for v in b[:3]]
banhxe = {}
HA = 1.3
ghe = {}
for ten in XE:
    ob = nap('pho/xe/' + ten + '.glb'); anh(ob, ten, 512); p, n, uv, t = lay(ob); lo, hi = p[:, 2].min(), p[:, 2].max()
    if p[p[:, 2] > hi - (hi - lo) * .12, 0].mean() < 0: p[:, :2] *= -1; n[:, :2] *= -1
    p[:, 2] -= lo; ghe[ten] = float(p[(p[:, 0] > -.45) & (p[:, 0] < -.12) & (abs(p[:, 1]) < .1), 2].max()); them(ten, p, n, uv, t)
    g = abs(p[:, 1]) < .08
    def do_banh(dau):  # tâm = chỗ chạm đất, bán kính = tới mép lốp xa nhất
        m = g & (p[:, 2] < .035) & (p[:, 0] * dau > .3); x = np.median(p[m, 0]) if m.any() else dau * .62; m = g & (p[:, 2] > .18) & (p[:, 2] < .36); return x, float(np.clip((p[m, 0] * dau).max() - x * dau, .24, .36))
    if ten in BANH: a = BANH[ten]
    else: a = (*do_banh(1), *do_banh(-1))
    print('BANH', ten, np.round(a, 3)); tach(ten, p, n, uv, t, [(a[0], 0, a[1], .07), (a[2], 0, a[3], .085)])
for ten, dai in OTO.items():
    ob = nap('pho/oto/' + ten + '.glb'); anh(ob, ten, 512); p, n, uv, t = lay(ob); q, w = doi(p), doi(n)
    if np.ptp(q[:, 1]) > np.ptp(q[:, 0]): q, w = np.stack([-q[:, 1], q[:, 0], q[:, 2]], 1), np.stack([-w[:, 1], w[:, 0], w[:, 2]], 1)
    else: q[:, :2] *= -1; w[:, :2] *= -1
    a, b = q.min(0), q.max(0); q -= np.array([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]); q *= dai / (b[0] - a[0]); them(ten, q, w, uv, t)
    R = .36 if dai < 6 else .42; R = .27 if ten == 'ba-gac' else R; nua = np.ptp(q[:, 1]) / 2 * (1 if ten == 'ba-gac' else .9); d = q[q[:, 2] < .05]; bx = []
    for dau in (1, -1):
        m = d[(d[:, 0] * dau > dai * .12)]
        if len(m): bx.append(float(np.median(m[:, 0])))
    ds = [(x, s2 * nua * .82, R, nua * .36) for x in bx for s2 in (1, -1)] if ten != 'ba-gac' else []
    print('OTO', ten, np.round(bx, 2), round(nua, 2))
    if ds: tach(ten, q, w, uv, t, ds)
for ten, cao in CANH.items():
    ob = nap('pho/canh/' + ten + '.glb'); anh(ob, ten, 1024 if ten.startswith('nha') else 512)
    for muc, ti in (('', .25 if ten == 'ghe-do' else 1), ('_L1', .07 if ten == 'ghe-do' else .3)):
        ob.modifiers.clear()
        if ti < 1: ob.modifiers.new('giam', 'DECIMATE').ratio = ti
        p, n, uv, t = lay(ob)
        if not muc: a, b = p.min(0), p.max(0)
        p = p - np.array([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]); p = p * (cao / (b[2] - a[2])) if cao else p / (b - a); them(ten + muc, p, n, uv, t)
# chợ đặt đúng chỗ như public/models/manifest.json
ob = nap('choMyTho.glb');  # ảnh 4096 do cho_my_tho.py ghi thẳng
p, n, uv, t = lay(ob)
c, s = np.cos(-.06), np.sin(-.06); R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
CHO = os.environ.get('CHO', 'doi'); q, w = (p, n) if CHO == 'xy' else (doi(p), doi(n)); them('choMyTho', q @ R.T + np.array([869, 253, 0]), w @ R.T, uv, t, False)
# Cầu Quay: bỏ phần dốc hai đầu (game có dốc riêng), giữ bồn cây và dây đèn; hạ HA như tools/unity/xuat_khu_pho.mjs
ob = [nap('cauQuay.glb'), bpy.data.objects.get('cauQuay')][1]; anh(ob, 'cauQuay', 1024); p, n, uv, t = lay(ob); q, w = doi(p), doi(n)
BON = (q[:, 0] < -35.5) & (abs(q[:, 1]) > 7.3) & (q[:, 2] < 1.2); q[BON, 2] += HA  # hai bồn cây bụi chân cầu giữ nguyên cao độ
T = t.reshape(-1, 3); t = T[(abs(q[T][:, :, 0]) < 32.4).all(1) | BON[T].all(1)].reshape(-1); c, s = np.cos(-.08), np.sin(-.08); R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
them('cauQuay', q @ R.T + np.array([942.5, 93.5, -HA]), w @ R.T, uv, t, False)
with open(D + 'DuLieu/mau.bytes', 'wb') as f:
    f.write(struct.pack('<i', len(ra)))
    for ten, v, i in ra: b = ten.encode(); f.write(struct.pack('<i', len(b)) + b + struct.pack('<ii', len(v), len(i)) + v.tobytes() + i.tobytes())
for ten, v, i in ra: print('MAU', ten, len(v), len(i) // 3, np.round(v[:, :3].min(0), 2), np.round(v[:, :3].max(0), 2))
import json; json.dump({'ten': list(ghe), 'ghe': [round(v, 3) for v in ghe.values()], 'xe': list(banhxe), 'so': [len(v) // 3 for v in banhxe.values()], 'banh': sum(banhxe.values(), [])}, open(D + 'DuLieu/xe.json', 'w')); print('GHE', ghe)
