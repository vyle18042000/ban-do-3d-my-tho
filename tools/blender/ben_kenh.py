"""Nhà sàn và ghe gỗ bên kênh Bảo Định. Hình dáng theo ảnh Wikimedia Commons của trungydang (CC BY 3.0): 59165963, 59165995, 59166007, 60611000, và Kwozyn (CC0) 157875594.
Mô-đun: gốc ở mép bờ, +y vào đất liền, -y ra nước, cao 0 = mặt đường; mặt nước -1,5. Kích thước là ước lượng từ tỉ lệ cửa, người trong ảnh.
Chạy: Blender -b -P tools/blender/ben_kenh.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_nuong import *
R = random.Random(5); U = R.uniform
GO, TON, TON2 = '#6f6250', '#8d9294', '#8a5b40'
def ton(k, a, b, c, d, mau):  # tấm tôn lượn sóng, a b c d ngược kim
    a, b, c, d = map(Vector, (a, b, c, d)); n = max(6, int((b-a).length/.14)); z = (b-a).cross(d-a).normalized()*.022; m = vl(mau, 'thep'); v = []
    for i in range(n+1): t = i/n; s = z*(1 if i % 2 else -1); v += [a.lerp(b, t)+s, d.lerp(c, t)+s]
    k.them(v, [(i*2, i*2+2, i*2+3, i*2+1) for i in range(n)], m)
def vach(k, x0, x1, y, z0, z1, mau, kieu='go'):  # vách ván đứng
    n = max(2, int((x1-x0)/.19))
    for i in range(n): w = (x1-x0)/n; k.hop((x0+w*(i+.5), y+U(-.008, .008), (z0+z1)/2), (w-.012, .03, z1-z0), vl(mau, kieu))
def cua(k, x, y, z, w, h, mau, chan=0):
    k.hop((x, y-.02, z+h/2), (w+.12, .07, h+.1), vl('#c9c4b4', 'go')); k.hop((x, y-.05, z+h/2), (w, .04, h), vl('#1f2326'))
    if chan:
        for s in (-1, 1): k.hop((x+s*w/4, y-.075, z+h/2), (w/2-.02, .03, h-.03), vl(mau, 'go'))
        for i in range(int(h/.12)): k.hop((x, y-.095, z+.08+i*.12), (w-.08, .012, .03), vl(mau, 'go'))
    else:
        for i in range(5): k.thanh((x-w/2+w*(i+.5)/5, y-.08, z), (x-w/2+w*(i+.5)/5, y-.08, z+h), .008, vl('#9aa0a0', 'thep'))
def lan(k, x0, x1, y, z, h=.85, mau='#9fb7bd'):
    m = vl(mau, 'thep'); k.thanh((x0, y, z+h), (x1, y, z+h), .022, m); k.thanh((x0, y, z+.12), (x1, y, z+.12), .015, m); n = int((x1-x0)/.16)
    for i in range(n+1): k.thanh((x0+(x1-x0)*i/n, y, z+.1), (x0+(x1-x0)*i/n, y, z+h), .009, m)
def coc(k, w, y0, y1, z):
    m = vl('#5a5044', 'go')
    for x in [-w/2+.15+(w-.3)*i/3 for i in range(4)]:
        for y in (y0+.15, (y0+y1)/2, y1-.3):
            k.thanh((x+U(-.08, .08), y, -3.1), (x, y, z-.05), U(.06, .09), m, 7)
        k.thanh((x, y0, z-.1), (x, y1, z-.1), .06, m)
    for y in (y0+.15, (y0+y1)/2): k.thanh((-w/2, y, z-.2), (w/2, y, z-.2), .05, m); k.thanh((-w/2+.1, y, -1.6), (w/2-.1, y, z-.4), .035, m)
    n = int((y1-y0)/.16)
    for i in range(n): k.hop((0, y0+(i+.5)*(y1-y0)/n, z-.01), (w, (y1-y0)/n-.015, .035), vl(GO, 'go'))
def phoi(k, x0, x1, y, z):  # dây phơi đồ
    k.thanh((x0, y, z), (x1, y, z-.02), .006, vl('#cfd2d0'), 4); x = x0+.2
    while x < x1-.3:
        w = U(.28, .5); h = U(.4, .75); m = vl(['#b4473e', '#4a6f9f', '#d8d4c6', '#3f7f73', '#c99a44', '#77567f'][R.randrange(6)], 'vai'); v = []
        for i in range(5):
            for j in range(4): v.append((x+w*i/4, y+.03*math.sin(i*1.9+j), z-.02-h*j/3-.02*math.sin(i*2)*j))
        k.them(v, [(i*4+j, i*4+j+1, i*4+j+5, i*4+j+4) for i in range(4) for j in range(3)], m, True); x += w+U(.04, .2)
def cay_chau(k, x, y, z):
    k.xoay([(.01, 0), (.1, 0), (.14, .22), (.15, .24), (.12, .22), (.01, .2)], 10, vl('#9c5a3c', 'nhua'), (x, y, z))
    for i in range(14):
        t = i*2.4; M = Matrix.Rotation(t, 3, 'Z') @ Matrix.Rotation(-U(.5, 1.3), 3, 'Y'); n = 3; L = U(.25, .5); v = []
        for q in range(n+1): r = q/n; w = .07*math.sin(pi*min(1, r+.12)); v += [Vector((x, y, z+.2))+M @ Vector((L*r, s*w, -.2*r*r*L)) for s in (-1, 1)]
        k.them(v, [(q*2, q*2+1, q*2+3, q*2+2) for q in range(n)], vl(['#4f7a35', '#3d6b33'][i % 2], 'la'), True)
def san(kieu):
    k = Khoi(); w = 4.6; y0, y1 = -3.6, .5; coc(k, w, y0, y1, .1); hl = 2.7
    mau = ['#93a9a5', '#b9ab8c', '#7f9aa6', '#a7a89e'][kieu]; z = .1; yv = y0+1.15 if kieu != 2 else y0+.5
    for q in range(2 if kieu in (1, 3) else 1):
        zz = z+q*hl
        if kieu == 3: k.hop((0, (yv+y1)/2, zz+hl/2), (w-.1, y1-yv, hl), vl('#a9a595', 'vai')); k.hop((0, yv-.05, zz+hl-.1), (w, .2, .22), vl('#c5c0b0', 'vai'))
        else:
            vach(k, -w/2+.05, w/2-.05, yv, zz, zz+hl, mau)
            for s in (-1, 1):
                n = 14
                for i in range(n): k.hop((s*(w/2-.07), yv+(i+.5)*(y1-yv)/n, zz+hl/2), (.03, (y1-yv)/n-.012, hl), vl(mau, 'go'))
        cua(k, -.95, yv-.03, zz+.05, .85, 2.0, ['#3f6f86', '#547a55', '#8a4438', '#4d6a78'][kieu], 1); cua(k, .9, yv-.03, zz+.95, 1.25, 1.05, '#4f7f86', kieu % 2)
        if q: k.hop((0, y0+.6, zz-.06), (w, 1.2, .1), vl(GO, 'go') if kieu == 1 else vl('#a9a595', 'vai')); [k.thanh((x, y0+.08, .1), (x, y0+.08, zz), .05, vl('#5a5044', 'go'), 6) for x in (-w/2+.1, w/2-.1)]
        lan(k, -w/2+.08, w/2-.08, y0+.08, zz, .85, ['#8fa3a8', '#b7a98a', '#6f8f9f', '#c9c4b6'][kieu])
        phoi(k, -w/2+.3, w/2-.3, y0+.35, zz+2.15); cay_chau(k, w/2-.4, y0+.3, zz); cay_chau(k, -w/2+.35, y0+.32, zz+.01)
        if q == 0 and kieu in (0, 2): k.xoay([(.01, 0), (.26, 0), (.3, .1), (.3, .62), (.27, .7), (.01, .7)], 14, vl('#3b6aa5', 'nhua'), (.05, yv-.4, .1))
    zt = z+(2 if kieu in (1, 3) else 1)*hl; t = [TON, TON2, TON, TON2][kieu]
    if kieu == 3: k.hop((0, (yv+y1)/2, zt+.05), (w+.1, y1-yv+.3, .12), vl('#b5b1a2', 'vai')); lan(k, -w/2, w/2, yv, zt+.1, .7, '#b7b2a4'); ton(k, (-w/2-.1, y0-.15, zt-.35), (w/2+.1, y0-.15, zt-.35), (w/2+.1, yv+.05, zt-.05), (-w/2-.1, yv+.05, zt-.05), TON)
    else:
        for s in range(3): x0 = -w/2-.2+s*(w+.4)/3; ton(k, (x0, y0-.35, zt-.42+U(-.04, .04)), (x0+(w+.4)/3+.06, y0-.35, zt-.42), (x0+(w+.4)/3+.06, y1+.2, zt+.62), (x0, y1+.2, zt+.62), t if s != 1 else ['#9a9c9a', '#7d5038'][kieu % 2])
        for x in (-w/2+.1, w/2-.1): k.thanh((x, y0+.08, .1), (x, y0+.08, zt-.4), .05, vl('#5a5044', 'go'), 6)
        for s in (-1, 1): k.them([(s*(w/2-.07), yv, zt), (s*(w/2-.07), y1, zt), (s*(w/2-.07), y1, zt+.56), (s*(w/2-.07), yv, zt-.08)], [(0, 1, 2, 3)], vl(mau, 'go'))
    for i in range(9): k.hop((w/2-.5, y0-.05-.0*i, .0-i*.28), (.55, .06, .05), vl(GO, 'go'))  # thang xuống nước
    for s in (-1, 1): k.thanh((w/2-.5+s*.27, y0-.05, .2), (w/2-.5+s*.27, y0-.05, -2.6), .03, vl('#5a5044', 'go'), 5)
    return k
def ghe(dai, rong, mau, mui):
    """ghe gỗ: vỏ cong hai đầu, mắt ghe, mui vòm hoặc cabin, sào, lốp đệm; gốc ở mặt nước"""
    k = Khoi(); n = 16; m = 7; v = []; tr = []
    for i in range(n+1):
        t = i/n*2-1; b = rong/2*(1-abs(t)**3.2)**.75+.04; d = .62+.75*abs(t)**2.6
        for j in range(m): q = j/(m-1); g = q*pi/2; v.append((t*dai/2*(1+.03*q), -math.sin(g)*b, -.42*(1-abs(t)**4)*math.cos(g)+d*(1-math.cos(g))**.9))
    for s in (1, -1):
        vv = [(x, y*s, z) for x, y, z in v]; k.them(vv, [(i*m+j, (i+1)*m+j, (i+1)*m+j+1, i*m+j+1) for i in range(n) for j in range(m-3)], vl('#3b3330', 'go'), True); k.them(vv, [(i*m+j, (i+1)*m+j, (i+1)*m+j+1, i*m+j+1) for i in range(n) for j in range(m-3, m-1)], vl(mau, 'go'), True)
        for i in range(n): a = Vector(vv[i*m+m-1]); b = Vector(vv[(i+1)*m+m-1]); k.thanh(a, b, .035, vl('#b9ad92', 'go'))
        k.hop((dai*.4, -s*rong*.27, .78), (.02, .02, .02), vl('#1f2326'))
    for i in range(int(dai*.8/.22)):
        x = -dai*.4+i*.22; b = rong*(1-abs(x/dai*2)**3.2)**.75*.94; k.hop((x+.11, 0, .4), (.2, b, .03), vl(GO, 'go'))
    x0, x1 = -dai*.3, dai*.12; h = 1.95
    if mui == 0:  # cabin gỗ sơn xanh, mái tôn
        for s in (-1, 1):
            k.hop(((x0+x1)/2, s*rong*.36, .8), (x1-x0, .04, .8), vl(mau, 'go')); k.hop(((x0+x1)/2, s*rong*.37, .78), (x1-x0-.2, .04, .12), vl('#d5d0be', 'go'))
            for i in range(6): x = x0+(x1-x0)*i/5; k.thanh((x, s*rong*.36, .4), (x, s*rong*.36, h), .03, vl('#c9c4b4', 'go'))
        ton(k, (x0-.3, -rong*.47, h-.06), (x1+.3, -rong*.47, h-.06), (x1+.3, 0, h+.12), (x0-.3, 0, h+.12), TON); ton(k, (x0-.3, 0, h+.12), (x1+.3, 0, h+.12), (x1+.3, rong*.47, h-.06), (x0-.3, rong*.47, h-.06), TON2)
        phoi(k, x0, x1, -rong*.42, h-.12)
    else:  # bạt sọc trên vòm tre
        nx = 12
        for i in range(nx):
            vv = []
            for x in (x0+(x1-x0)*i/nx, x0+(x1-x0)*(i+1)/nx):
                for j in range(9): a = pi*j/8; vv.append((x, math.cos(a)*rong*.45, .75+math.sin(a)*1.15+.02*math.sin(x*9)))
            k.them(vv, [(j, j+1, j+10, j+9) for j in range(8)], vl('#3f6fae' if i % 2 else '#d9d5c6', 'vai'), True)
    for i in range(7): x = dai*.17+(i % 4)*.42; y = (i//4-.5)*.5; k.hop((x, y, .55), (.36, .4, .28), vl(['#b9402f', '#2f7f55', '#3b67a5', '#cdb24a'][i % 4], 'nhua'))
    for s in (-1, 1):
        for x in (-dai*.18, dai*.08): k.xoay([(.2+.085*math.cos(a), .085*math.sin(a)) for a in [2*pi*j/8 for j in range(9)]], 12, vl('#1e1f21', 'nhua'), (x, s*(rong*.5+.02), .42), Matrix.Rotation(pi/2, 3, 'X'))
    k.thanh((-dai*.45, .2, .8), (dai*.35, .35, 1.0), .03, vl('#a98a58', 'go'), 6); k.thanh((-dai*.46, 0, .75), (-dai*.62, .1, -.3), .035, vl('#6f7476', 'thep'), 6)
    return k
DS = {**{f'san{i}': san(i) for i in range(4)}, 'ghe0': ghe(10.5, 2.5, '#3f78a8', 0), 'ghe1': ghe(8.5, 2.1, '#3a8a86', 1), 'ghe2': ghe(12, 2.9, '#6f4a35', 0)}
xuat(DS, 'ben', 'ben', 2048, 9, .78, ((0, 1), (1, .35), (2, .08)))
