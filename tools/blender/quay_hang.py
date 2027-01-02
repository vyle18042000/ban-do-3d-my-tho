"""Quầy hàng chợ Mỹ Tho: khung thép hộp, mặt inox gấp mép, sọt nhựa có gờ và khe, thau tròn, trái cây rau củ từng trái, dù và bạt sọc có nếp võng.
Tham khảo hình dáng: ảnh Wikimedia Commons của trungydang (CC BY 3.0), mã trang 59085021, 59085075, 57145478. Kích thước là ước lượng theo đồ thông dụng.
Chạy: /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender/quay_hang.py
Ghi: unity/Assets/DuLieu/quay.bytes, unity/Assets/Anh/quay.png, public/models/pho/quay/*.glb. XEM_THU=đường/dẫn/ để chụp thử."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_nuong import *
def trai(k, r, loai, c, M):
    """một trái: cầu méo theo loại"""
    n, m = (10, 6); q = {'cam': (1, .94), 'xoai': (.78, 1.28), 'ca': (1, .8), 'dua': (1, 1.05), 'chom': (1, 1), 'thanhlong': (.86, 1.2), 'khoai': (.62, 1.5), 'buoi': (1, 1.06), 'chanh': (.9, 1.05)}[loai]
    dg = []
    for j in range(m+1):
        t = pi*j/m; rr = math.sin(t)*r*q[0]; z = -math.cos(t)*r*q[1]
        if loai == 'buoi': rr *= 1 - .22*max(0, (z/r))
        if loai == 'xoai': rr *= 1 + .12*math.cos(t*1.5)
        dg.append((max(rr, r*.03), z))
    nh = {'ca': lambda t, v: 1+.05*math.cos(5*t), 'khoai': lambda t, v: 1+.12*math.sin(3*t+v*7), 'thanhlong': lambda t, v: 1+.05*math.cos(4*t+v*9)}.get(loai)
    k.xoay(dg, n, {'cam': vl('#e07f1e', 'qua'), 'xoai': vl('#d9a93a', 'qua'), 'ca': vl('#c53a25', 'qua'), 'dua': vl('#5d8a33', 'qua'), 'chom': vl('#b3262b', 'qua'), 'thanhlong': vl('#c52f5e', 'qua'), 'khoai': vl('#9b6b45', 'qua'), 'buoi': vl('#9fae4a', 'qua'), 'chanh': vl('#6f9a35', 'qua')}[loai], c, M, nh)
    if loai == 'thanhlong':
        for i in range(7):
            t = i*2.4; z = (-.6+i*.2)*r; d = Vector((math.cos(t), math.sin(t), .5)); a = Vector((math.cos(t)*r*.8, math.sin(t)*r*.8, z)); w = Vector((-math.sin(t), math.cos(t), 0))*r*.2
            k.them([M @ (a-w)+Vector(c), M @ (a+w)+Vector(c), M @ (a+d*r*.42)+Vector(c)], [(0, 1, 2)], vl('#7c9a3a', 'la'))
R = random.Random(11)
def quay_(a=.5): return Matrix.Rotation(R.uniform(0, 6.28), 3, 'Z') @ Matrix.Rotation(R.uniform(-a, a)*pi, 3, 'X')
def dong(k, loai, r, c, T, day, hinh):
    """chất trái thành đống trong miệng sọt hoặc thau: xếp so le nhiều lớp, lớp trên thu lại"""
    for lop in range(day):
        b = r*1.84; L = .0
        nx = int(hinh[0]/b)+2
        for i in range(-nx, nx+1):
            for j in range(-nx, nx+1):
                x = (i+(j % 2)*.5)*b+(lop % 2)*b*.5; y = j*b*.87+(lop % 2)*b*.3; th = 1-lop*.27
                ok = (x*x+y*y)**.5 < hinh[0]*th-r*.5 if hinh[1] is None else abs(x) < hinh[0]/2*th-r*.7 and abs(y) < hinh[1]/2*th-r*.7
                if not ok or R.random() < .05: continue
                p = Vector((x+R.uniform(-.1, .1)*r, y+R.uniform(-.1, .1)*r, r*.55+lop*r*1.35+R.uniform(-.1, .14)*r))
                trai(k, r*R.uniform(.88, 1.1), loai, T @ p+Vector(c), T @ quay_(.5))
def sot(k, c, T, d, mau):
    """sọt nhựa: đáy, bốn thành có khe, gờ miệng, gân góc, hai tay cầm"""
    w, l, h = d; m = vl(mau, 'nhua'); e = .012; H = lambda p, q: k.hop(T @ Vector(p)+Vector(c), q, m, T)
    H((0, 0, e/2), (w, l, e))
    for s in (-1, 1):
        for z, hh in ((.035, .05), (h*.5, .028), (h-.03, .04)):
            H((0, s*(l/2-e/2), z), (w, e, hh)); H((s*(w/2-e/2), 0, z), (e, l-2*e, hh))
        for i in range(7): H((-w/2+w*(i+.5)/7, s*(l/2-e/2), h/2), (.022, e*.8, h-.04))
        for i in range(5): H((s*(w/2-e/2), -l/2+l*(i+.5)/5, h/2), (e*.8, .022, h-.04))
        H((0, s*(l/2+.004), h-.006), (w+.035, .03, .014)); H((s*(w/2+.004), 0, h-.006), (.03, l, .014))
        for t in (-1, 1): H((s*(w/2-.008), t*(l/2-.008), h/2), (.03, .03, h-.008))
def thau(k, c, r, h, mau):
    k.xoay([(.01, .006), (r*.74, .006), (r*.8, .012), (r*.97, h-.012), (r*1.06, h), (r*1.07, h-.012), (r*.985, h-.02), (r*.79, .0), (.01, 0)], 20, vl(mau, 'nhua'), c)
def la(k, c, M, dai, rong, mau, cong=.5):
    n = 4; v = []
    for i in range(n+1):
        t = i/n; w = rong*math.sin(pi*min(1, t*.86+.12))*.5; x = dai*t; z = dai*(math.sin(t*pi*.5)*.3-cong*t*t)
        for s, zz in ((-1, .18*w), (0, 0), (1, .18*w)): v.append(M @ Vector((x, s*w, z+zz+(.05*w if (i % 2) and s else 0)))+Vector(c))
    k.them(v, [(i*3+j, i*3+j+1, i*3+j+4, i*3+j+3) for i in range(n) for j in range(2)], vl(mau, 'la'), True)
def bo_rau(k, c, M, mau, dai=.3):  # bó rau: cuống trắng buộc dây, lá xòe
    for i in range(9):
        t = R.uniform(-.5, .5); Q = M @ Matrix.Rotation(t, 3, 'Z') @ Matrix.Rotation(R.uniform(-.35, .1), 3, 'Y'); la(k, Vector(c)+M @ Vector((.09, t*.04, R.uniform(0, .05))), Q, dai*R.uniform(.7, 1), .1, mau, .25)
    for i in range(5): k.thanh(Vector(c)+M @ Vector((-.05, (i-2)*.014, .012+abs(i-2)*.004)), Vector(c)+M @ Vector((.13, (i-2)*.02, .02)), .007, vl('#d8dcb8', 'la'), 5)
    k.thanh(Vector(c)+M @ Vector((.03, -.045, .018)), Vector(c)+M @ Vector((.03, .045, .018)), .012, vl('#c43d38', 'nhua'), 5)
def bap_cai(k, c, r):
    trai(k, r*.93, 'chanh', c, Matrix.Identity(3))
    for i in range(9): t = i*2.4; M = Matrix.Rotation(t, 3, 'Z') @ Matrix.Rotation(-.5-(i % 3)*.3, 3, 'Y'); la(k, Vector(c)+M @ Vector((r*.15, 0, -r*.5)), M, r*1.9, r*1.7, '#9dbb70', .55)
def chuoi(k, c, M):
    for h in range(2):
        for i in range(7):
            a = (i-3)*.2; v = []; n = 7; f = []
            for s in range(6):
                t = s/5; p = Vector((math.sin(a)*(.05+t*.13), .02+h*.045+.055*math.sin(t*pi)*(1+h*.3), -t*.17*math.cos(a*.5))); rr = .019*(math.sin(pi*min(1, .12+t*.82))**.5)
                for j in range(6): w = 2*pi*j/6; v.append(M @ (p+Vector((math.cos(w)*rr, math.sin(w)*rr, 0)))+Vector(c))
            f = [(s*6+j, s*6+(j+1) % 6, s*6+6+(j+1) % 6, s*6+6+j) for s in range(5) for j in range(6)]; k.them(v, f, vl('#d8b233', 'qua'), True)
    k.thanh(Vector(c)+M @ Vector((0, .03, -.01)), Vector(c)+M @ Vector((0, .05, .06)), .02, vl('#8d9a4c', 'go'), 6)
def khung(k, w, l, h, duoi=True):
    """bàn khung sắt hộp 30 mm, mặt inox dày gấp mép, giằng chân"""
    t = vl('#8f9596', 'thep'); i = vl('#b9bfc0', 'inox'); a, b = w/2-.04, l/2-.04
    for x in (-a, a):
        for y in (-b, b): k.thanh((x, y, .012), (x, y, h-.03), .015, t); k.hop((x, y, .008), (.05, .05, .016), vl('#25272a', 'nhua'))
        k.thanh((x, -b, h-.045), (x, b, h-.045), .014, t); k.thanh((x, -b, .17), (x, b, .17), .012, t)
    for y in (-b, b): k.thanh((-a, y, h-.045), (a, y, h-.045), .014, t)
    k.thanh((-a, b, .17), (a, b, .17), .012, t)
    k.hop((0, 0, h-.01), (w, l, .018), i)
    for s in (-1, 1): k.hop((0, s*(l/2-.004), h-.018), (w, .01, .05), i); k.hop((s*(w/2-.004), 0, h-.018), (.01, l, .05), i)
    if duoi: k.hop((0, 0, .185), (w-.1, l-.1, .012), vl('#8a7250', 'go'))
NG = lambda g: Matrix.Rotation(g, 3, 'X')
def quay0():  # trái cây: bốn sọt nghiêng về phía khách (-y)
    k = Khoi(); khung(k, 1.5, .82, .68); T = NG(.3); I = Matrix.Identity(3)
    k.thanh((-.74, .3, .78), (.74, .3, .78), .014, vl('#8f9596', 'thep'))
    for x in (-.74, .74): k.thanh((x, .3, .68), (x, .3, .78), .014, vl('#8f9596', 'thep'))
    for i, (m, q, r) in enumerate([('#2f7f55', 'cam', .038), ('#b9402f', 'xoai', .048), ('#3b67a5', 'thanhlong', .062), ('#cdb24a', 'chom', .024)]):
        c = (-.555+i*.37, .02, .74); sot(k, c, T, (.34, .5, .15), m); dong(k, q, r, Vector(c)+T @ Vector((0, 0, .07)), T, 3 if r < .05 else 2, (.33, .48))
    for i, m in enumerate(('#b9402f', '#2f7f55')): c = (-.3+i*.56, .04, .2); sot(k, c, I, (.46, .34, .24), m); dong(k, ('buoi', 'dua')[i], .078, Vector(c)+Vector((0, 0, .1)), I, 2, (.44, .32))
    sot(k, (.35, -.62, 0), Matrix.Rotation(.2, 3, 'Z'), (.46, .34, .26), '#c9a53a'); dong(k, 'dua', .095, (.35, -.62, .14), Matrix.Rotation(.2, 3, 'Z'), 2, (.44, .33))
    chuoi(k, (-.5, .29, .8+.02), Matrix.Rotation(pi, 3, 'Z')); chuoi(k, (-.1, .29, .82), Matrix.Rotation(pi+.3, 3, 'Z'))
    return k
def quay1():  # rau: thau tròn và sọt thấp
    k = Khoi(); khung(k, 1.5, .82, .56); I = Matrix.Identity(3)
    for x, y, r, m, q, s in ((-.5, -.17, .22, '#2b8f86', 'ca', .034), (.0, -.18, .22, '#2b8f86', 'chanh', .024), (.5, -.16, .22, '#3f74b5', 'khoai', .045)):
        thau(k, (x, y, .56), r, .12, m); dong(k, q, s, (x, y, .6), I, 3, (r*.92, None))
    for i in range(7): bo_rau(k, (-.62+i*.2, .2, .57+(i % 2)*.02), Matrix.Rotation(pi/2+R.uniform(-.2, .2), 3, 'Z') @ Matrix.Rotation(-.12, 3, 'Y'), ('#4f7f2e', '#6c9a3c', '#3d6b33')[i % 3])
    for i in range(6): bo_rau(k, (-.55+i*.22, .17, .65), Matrix.Rotation(-pi/2+R.uniform(-.25, .25), 3, 'Z'), ('#6c9a3c', '#4f7f2e')[i % 2], .26)
    for i, x in enumerate((-.42, .1, .5)): thau(k, (x, -.66-.05*(i % 2), 0), .21, .13, ('#2b8f86', '#b9402f', '#2b8f86')[i])
    for x, y, z in ((-.5, -.62, .1), (-.35, -.73, .1), (-.4, -.64, .24), (-.52, -.76, .12)): bap_cai(k, (x, y-.02, z+.04), .085)
    dong(k, 'cam', .036, (.1, -.71, .05), I, 3, (.19, None)); dong(k, 'xoai', .05, (.5, -.66, .05), I, 2, (.19, None))
    sot(k, (-.35, .08, .2), I, (.5, .36, .22), '#cfcabb'); sot(k, (.3, .08, .2), I, (.5, .36, .22), '#2f7f55'); dong(k, 'khoai', .05, (.3, .08, .3), I, 2, (.48, .34)); dong(k, 'dua', .07, (-.35, .08, .3), I, 2, (.48, .34))
    return k
def quay2():  # kệ bậc: sọt xếp hai tầng
    k = Khoi(); khung(k, 1.5, .82, .5, False); I = Matrix.Identity(3); g = vl('#8a7250', 'go'); T = NG(.16)
    for x in (-.72, 0, .72): k.hop((x, .2, .6), (.03, .38, .2), g)
    k.hop((0, .2, .71), (1.5, .4, .022), g)
    for i, (m, q, r) in enumerate([('#cdb24a', 'ca', .032), ('#2f7f55', 'chanh', .025), ('#b9402f', 'chom', .025)]): c = (-.49+i*.49, .2, .73); sot(k, c, T, (.45, .34, .13), m); dong(k, q, r, Vector(c)+Vector((0, 0, .06)), T, 3, (.43, .32))
    for i, (m, q, r) in enumerate([('#3b67a5', 'xoai', .046), ('#cfcabb', 'buoi', .08), ('#2f7f55', 'cam', .036)]): c = (-.49+i*.49, -.2, .51); sot(k, c, T, (.45, .34, .14), m); dong(k, q, r, Vector(c)+Vector((0, 0, .06)), T, 2, (.43, .32))
    k.xoay([(.01, 0), (.2, 0), (.23, .05), (.24, .24), (.2, .36), (.17, .37), (.19, .3), (.01, .28)], 16, vl('#a98a58', 'go'), (-.95, .1, 0)); dong(k, 'khoai', .05, (-.95, .1, .26), I, 2, (.19, None))
    return k
def du(mau, mau2, cao=2.35, r=1.28):
    k = Khoi(); t = vl('#c5c9c8', 'thep'); k.thanh((0, 0, .03), (0, 0, cao+.42), .019, t, 8); k.xoay([(.01, 0), (.24, 0), (.25, .05), (.1, .09), (.04, .2), (.01, .2)], 14, vl('#77787a', 'nhua'))
    n = 8; P = lambda t, a: Vector((math.cos(a)*r*t, math.sin(a)*r*t, cao+.46*(1-t**1.7)))
    for i in range(n):
        a0, a1 = 2*pi*i/n, 2*pi*(i+1)/n; v = []; m = vl(mau2 if i % 2 else mau, 'vai')
        for s in range(6):
            t_ = s/5
            for j in range(5):
                u = j/4; p = P(t_, a0).lerp(P(t_, a1), u); p.z -= .085*t_*t_*math.sin(pi*u); v.append(p)
        for j in range(5): p = P(1, a0).lerp(P(1, a1), j/4); p.z -= .085*math.sin(pi*j/4)+.15+.018*math.cos(j*pi); p.x *= 1.006; p.y *= 1.006; v.append(p)  # diềm
        k.them(v, [(s*5+j, s*5+j+1, s*5+j+6, s*5+j+5) for s in range(6) for j in range(4)], m, True)
        k.thanh(P(.02, a0)-Vector((0, 0, .02)), P(.55, a0)-Vector((0, 0, .02)), .006, t); k.thanh(P(.55, a0)-Vector((0, 0, .02)), P(.99, a0)-Vector((0, 0, .02)), .005, t); k.thanh((0, 0, cao+.02), P(.5, a0)-Vector((0, 0, .025)), .005, t)
    k.xoay([(.01, cao+.53), (.02, cao+.5), (.035, cao+.45), (.05, cao+.43)], 8, t)
    return k
def bat(mau, mau2, w=2.5, l=2.1):  # bạt sọc trên bốn chân sắt, võng giữa, mép gấp may chỉ
    k = Khoi(); t = vl('#8f9596', 'thep'); zs, zt = 2.55, 2.2; yt, ys = -l/2, l/2
    for x in (-w/2+.05, 0, w/2-.05):
        for y, z in ((yt+.1, zt), (ys-.05, zs)):
            if x: k.thanh((x, y, .01), (x, y, z-.03), .019, t); k.hop((x, y, .01), (.1, .1, .02), t)
        k.thanh((x, yt, zt-.03), (x, ys, zs-.03), .014, t)
    for y, z in ((yt+.1, zt), (ys-.05, zs)): k.thanh((-w/2, y, z-.05), (w/2, y, z-.05), .016, t)
    for x in (-w/2+.05, w/2-.05): k.thanh((x, yt+.5, zt-.0), (x, yt+.1, zt-.42), .01, t)
    nx, ny = 20, 8
    for i in range(nx):
        v = []
        for q in (i/nx, (i+1)/nx):
            x = -w/2+w*q; nhip = abs(math.sin(2*pi*q))
            for j in range(ny+1):
                u = j/ny; y = yt-.1+(l+.15)*u; v.append((x, y, zt+(zs-zt)*u-.075*nhip*math.sin(pi*min(1, u*1.02))-.012*math.sin(q*41)*u))
            v.append((x, yt-.108, zt-.03-.03*nhip)); v.append((x, yt-.112+.014*math.sin(q*30), zt-.2-.022*math.sin(q*w*16)))
        m = ny+3; f = [(j, j+1, m+j+1, m+j) for j in range(ny)]+[(0, m, 2*m-2, m-2), (m-2, 2*m-2, 2*m-1, m-1)]
        k.them(v, f, vl(mau if i % 2 else mau2, 'vai'), True)
    return k
DS = {'quay0': quay0(), 'quay1': quay1(), 'quay2': quay2(), 'du0': du('#2b5fa8', '#ddd9cb'), 'du1': du('#a93b32', '#a93b32'), 'du2': du('#2f7f6a', '#d6b148'), 'bat0': bat('#2f7c86', '#dedacd'), 'bat1': bat('#8f4038', '#d9d2c2')}
xuat(DS, 'quay', 'quay')
