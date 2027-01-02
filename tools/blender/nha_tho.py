# Nhà thờ Chánh tòa Mỹ Tho. Đối chiếu: Street View 9/2025, mục Ảnh Google Maps 12/2023, ảnh vệ tinh.
# Mặt tiền đo theo ảnh: rộng khoảng 27,5 m, lan can mái 13,5 m, đỉnh trán tường 16,7 m, thánh giá 18,4 m. Tháp chuông bên trái (phía bắc, y âm).
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from thu_vien import *
T = 'vang'; F = 20.5; mp = truoc(F); hv = 8.35
box('san', 2, 0, 0, 52, 33, .25); box('chan', -1, 0, 0, 44, 22.5, .95)
# ---- thân: gian giữa cao, hai gian bên thấp, cửa sổ vòm nhọn có gờ
L0, L1 = -22.5, 17.5; M = (L0+L1)/2; L = L1-L0
xs = [L0+3.2+i*4.25 for i in range(9)]
for s in (-1, 1):
    m = ben(s*10.4, s); c = lambda x: -s*x
    lo = [vom(c(x), 2.6, 1.7, 4.4, True, 6) for x in xs]; tam(T, m, o(c(M), .9, L, 7.7), lo, .4)
    for x, d in zip(xs, lo):
        vien('trang', m, d, .2, .12, .1); cua(m, d, 'kinhmau', -.2, (2, 4)); hop(m, 'trang', c(x), 2.4, 2.3, .16, .25, .16)
        box(T, x+2.12, s*10.75, .9, .75, .8, 6.1); box('trang', x+2.12, s*10.8, 7, .85, .95, .18, True); box(T, x+2.12, s*10.65, 7.18, .7, .55, .9, tx=.9, ty=.3)
    hop(m, 'trang', c(M), 8.35, L, .3, .4, .25); hop(m, 'trang', c(M), 7.9, L, .14, .3, .1)
    doc('ngoi', (L0-.3, s*10.95, 8.55), (L1, s*10.95, 8.55), (L1, s*5.6, 10.6), (L0-.3, s*5.6, 10.6))
    m = ben(s*5.7, s); lo = [vom(c(x), 11.0, 1.3, 1.9, True, 5) for x in xs]; tam(T, m, o(c(M), 10.2, L, 3.4), lo, .35)
    for d in lo: vien('trang', m, d, .15, .1, .08); cua(m, d, 'kinhmau', -.18, (2, 2))
    hop(m, 'trang', c(M), 13.3, L, .25, .4, .22)
box('toi', M, 0, .9, L-1, 20, 7.4); box('toi', M, 0, 8.3, L-1, 10.6, 5)
hoi('ngoi', T, M-.3, 0, 13.5, L+1, 12.3, 4.6)
# cung thánh bán bát giác phía sau
tien(T, L0, 0, [(6.3, .9), (6.3, 10.3)], 8, pi/8); tien('trang', L0, 0, [(6.5, 10.1), (6.7, 10.45), (6.4, 10.5)], 8, pi/8)
for i in range(8):
    a, b = (i+.5)*pi/4, (i+1.5)*pi/4; doc('ngoi', (L0+6.8*cos(a), 6.8*sin(a), 10.45), (L0+6.8*cos(b), 6.8*sin(b), 10.45), (L0, 0, 14), (L0, 0, 14))
    if 1 < i < 6: box(T, L0+6.4*cos(a), 6.4*sin(a), .9, .8, .8, 8.6)
# ---- mặt tiền: cổng vòm nhọn lớn nhiều lớp, hai cổng bên, hoa hồng đá
def hong(y, z, r, x=mp):  # cửa hoa hồng: viền kép, hoa văn đục thủng
    vien('trang', x, tron(y, z, r, 28), .16, .18, .16); vien('trang', x, tron(y, z, r+.42, 28), .14, .1, .1)
    lo = [tron(y+cos(i*pi/4)*r*.66, z+sin(i*pi/4)*r*.66, r*.235, 10) for i in range(8)] + [tron(y+cos(i*pi/4+pi/8)*r*.86, z+sin(i*pi/4+pi/8)*r*.86, r*.1, 6) for i in range(8)] + [tron(y+cos(i*pi/2)*r*.25, z+sin(i*pi/2)*r*.25, r*.14, 8) for i in range(4)]
    tam('trang', x, tron(y, z, r, 28), lo, .1, -.12); tam('toi', x, tron(y, z, r, 20), (), .02, -.3)
V = vom(0, .9, 6.0, 7.3, True, 12); ben2 = [vom(s*6.3, .9, 2.9, 5.2, True, 9) for s in (-1, 1)]
tam(T, mp, o(0, .9, 2*hv, 11.6), [V, *ben2, *[tron(s*6.3, 9.2, 1.25, 28) for s in (-1, 1)]], 1.5)
mm = truoc(F+.0)
tam('trang', truoc(F+.06), [(-3.95, 5.2), (3.95, 5.2), (3.95, 9.35), (-3.95, 9.35)], [[(a, max(b, 5.2)) for a, b in no_(vom(0, .9, 6.0, 7.3, True, 12), .55)]], .08)
for t, d in ((.0, .22), (.5, .34)): vien('trang' if t else T, mp, no_(V, t) if t else V, .26, .3, d, True)
vien('trang', truoc(F-1.1), vom(0, .9, 5.1, 6.9, True, 12), .3, .2, .1, True)
# hốc cổng chính sâu, cửa gỗ đỏ có kính màu hoa
tam(T, truoc(F-1.3), o(0, .9, 7, 8), [vom(0, .9, 3.0, 4.7, True, 10)], .4); vien('trang', truoc(F-1.3), vom(0, .9, 3.0, 4.7, True, 10), .28, .2, .12, True)
d = truoc(F-1.55); tam('godo', d, o(0, .9, 2.9, 3.0), (), .1); tam('kinhhoa', d, [(a, max(b, 3.95)) for a, b in vom(0, .9, 2.9, 4.6, True, 10)], (), .08)
for s in (-1, 1):
    for z, h in ((1.15, 1.1), (2.45, 1.2)): hop(d, 'godo', s*.72, z, 1.05, h, .08, .06)
    hop(d, 'khung', s*.72, 1.5, .08, 1.9, .05, .1); hop(d, 'khung', s*.72, 2.6, .5, .08, .05, .1)
    for i in range(3): ong('khung', (F-1.5, 0, 3.95), (F-1.5, s*(.45+i*.42), 5.0-i*.22), .035)
tam('khung', truoc(F-1.28), o(0, 6.35, 1.7, .95), (), .05); tam('xanhla', truoc(F-1.24), o(0, 6.45, 1.5, .75), (), .05)
for s in (-1, 1):  # cột đôi đỡ vòm, bảng đá đen
    cot(T, F+.25, s*3.35, .9, 4.35, .24); hop(mp, 'da_den', s*3.9, 2.4, .95, 1.5, .08, .08); hop(mp, 'khung', s*3.9, 2.3, 1.1, 1.7, .05, .04)
    y = s*6.3; V2 = ben2[(s+1)//2]; vien('trang', mp, V2, .25, .3, .22, True); vien('trang', mp, no_(V2, .5), .14, .15, .12, True)
    tam(T, truoc(F-1.5), o(y, .9, 4, 6), [vom(y, .9, 1.9, 3.5, True, 8)], .3); vien('trang', truoc(F-1.5), vom(y, .9, 1.9, 3.5, True, 8), .2, .15, .1, True); tam('godo', truoc(F-1.7), vom(y, .9, 1.9, 3.5, True, 8), (), .08)
    hong(y, 9.2, 1.25)
    for e in (-1, 1): cot(T, F+.1, y+e*1.6, .9, 2.9, .16)
    # trụ lớn áp tường, đầu cột hoa lá
    for yy in (4.15, 8.1): box(T, F+.25, s*yy, .9, .9, .62, 9.0); box('trang', F+.25, s*yy, .9, 1.05, .78, .8); tien('trang', F+.3, s*yy, [(.38, 9.5), (.44, 9.6), (.38, 9.75), (.55, 10.2), (.62, 10.35)], 10); box('trang', F+.25, s*yy, 10.35, 1.2, .95, .25, True)
# phào giữa, hàng vòm nhỏ chạy ngang, sân thượng
phao('trang', F-.5, 0, 10.6, 1.4, 2*hv, [(.12, .14), (.3, .14), (.42, .16)])
for i in range(19): y = -3.9+i*7.8/18; hop(mp, 'trang', y, 9.75, .12, .6, .25, .22); tien('trang', F+.15, y, [(0, 9.55), (.11, 9.68), (.08, 9.8)], 6)
hop(mp, 'trang', 0, 10.3, 8.1, .3, .3, .28)
for s in (-1, 1):
    for i in range(7): hop(mp, 'trang', s*(4.9+i*.46), 11.75, .2, .28, .2, .16)
    hop(mp, 'trang', s*6.25, 12.03, 3.9, .16, .3, .22)
phao('trang', F-.5, 0, 12.35, 1.4, 2*hv, [(.1, .12), (.25, .12), (.15, .08)])
for s in (-1, 1):
    lan_can('trang', (F+.05, s*4.9), (F+.05, s*7.6), 12.67, .95, .36, .1); lan_can('trang', (F+.05, s*8.2), (F-3.5, s*8.2), 12.67, .95, .36, .1)
    for y in (4.6, 8.05): box(T, F, s*y, 12.67, .8, .7, 1.05); box('trang', F, s*y, 13.72, .95, .85, .16, True)
# trán tường: mái dốc răng cưa, ba ô vòm lá sách
G = [(-4.5, 12.67), (4.5, 12.67), (4.5, 13.7), (0, 16.7), (-4.5, 13.7)]
w3 = [vom(-.55, 13.05, .8, 1.6, False, 6), vom(.55, 13.05, .8, 1.6, False, 6), tron(0, 15.2, .45, 16)]; tam(T, mp, G, w3, .7)
for q in w3: vien('trang', mp, q, .13, .12, .1); tam('chop', mp, q, (), .04, -.15)
for s in (-1, 1):
    for i in range(6): hop(truoc(F-.06), 'chop2', s*.55, 13.2+i*.22, .7, .06, .08, 0)
    a, b = (F+.15, s*4.75, 13.62), (F+.15, 0, 16.82)
    for off, r in ((0, .16), (-.3, .09)): ong('trang', (a[0], a[1], a[2]+off), (b[0], b[1], b[2]+off), r, 6)
    for i in range(12): t = (i+.5)/12; box('trang', F+.1, s*4.75*(1-t), 13.72+3.2*t, .45, .2, .24)
    tam('trang', truoc(F+.08), [(s*2.5-.38, 13.75), (s*2.5, 14.25), (s*2.5+.38, 13.75), (s*2.5+.38, 13.9), (s*2.5, 14.42), (s*2.5-.38, 13.9)], (), .1)
box('trang', F+.05, 0, 16.7, .5, .7, .45); thanh_gia('trang', F+.05, 0, 17.1, 1.6, .2)
# ---- cánh phải thấp hơn có cửa hoa hồng nhỏ
y0, wr = 10.35, 4.0; V3 = vom(y0, .9, 2.1, 4.3, True, 8)
box(T, F-3.2, y0, .9, 4, wr, 9.3); tam(T, truoc(F-.5), o(y0, .9, wr, 9.3), [V3, tron(y0, 7.5, .95, 24)], .7); vien('trang', truoc(F-.5), V3, .2, .2, .15, True); tam('toi', truoc(F-1.15), V3, (), .02); hong(y0, 7.5, .95, truoc(F-.5))
phao('trang', F-2.7, y0, 9.9, 4.6, wr, [(.1, .12), (.28, .15), (.15, .1)]); lan_can('trang', (F-.6, y0-1.6), (F-.6, y0+1.7), 10.27, .9, .36, .1)
for y in (y0-1.95, y0+1.85): box(T, F-.45, y, .9, .55, .5, 9); box(T, F-.7, y, 10.27, .55, .55, 1.0); box('trang', F-.7, y, 11.27, .7, .7, .14, True)
# ---- tháp chuông 26 m
tx, ty, w = F-3.1, -11.9, 6.6
with khung(tx, ty):
    def tang(z, h, w, lo, t=.5):
        for a in range(4):
            with khung(0, 0, 0, a*pi/2): tam(T, truoc(w/2), o(0, z, w, h), lo(0), t); yield truoc(w/2)
    f1 = lambda c: [vom(c, .9, 2.9, 5.0, True, 9), tron(c, 9.2, 1.2, 24)]
    for m in tang(.9, 11.2, w, f1):
        vien('trang', m, f1(0)[0], .25, .25, .2, True); vien('trang', m, no_(f1(0)[0], .5), .12, .12, .1, True); hong(0, 9.2, 1.2, m)
    box('toi', 0, 0, .9, w-2.2, w-2.2, 11)
    phao('trang', 0, 0, 12.1, w, w, [(.1, .12), (.3, .16), (.42, .14), (.2, .1)])
    w2 = 5.7; f2 = lambda c: [vom(c, 13.5, 1.5, 3.1, True, 8), tron(c, 17.45, .52, 18)]   # ô vòm đặt tượng thánh, ô tròn phía trên (ảnh curid 157918189)
    for m in tang(12.6, 7.0, w2, f2):
        for q in f2(0): vien('trang', m, q, .15, .14, .12)
        vien('trang', m, vom(0, 13.3, 2.9, 5.6, True, 10), .2, .16, .14, True); hop(m, 'trang', 0, 13.2, 3.4, .16, .25, .18); tam('chop', m, tron(0, 17.45, .5, 18), [tron(.22*cos(q*pi/3), 17.45+.22*sin(q*pi/3), .1, 6) for q in range(6)], .06, -.2)
        for i in range(14): hop(m, 'trang', -2.1+i*.323, 19.12, .15, .3, .14, .1)
    for a in range(4):
        with khung(0, 0, 0, a*pi/2): tien('da_tuong', w2/2-.35, 0, [(.34, 13.5), (.3, 14.1), (.2, 14.9), (.27, 15.45), (.1, 15.72), (.15, 15.85), (.14, 16.05), (0, 16.2)], 9)
    box('toi', 0, 0, 12.6, w2-1.7, w2-1.7, 7)
    phao('trang', 0, 0, 19.6, w2, w2, [(.1, .12), (.3, .16), (.4, .14), (.15, .1)]); w3_ = 4.9
    f3 = lambda c: [tron(c, 21.9, .95, 26)]
    mt_ = -1
    for m in tang(20.1, 3.5, w3_, f3):
        mt_ += 1; vien('trang', m, f3(0)[0], .18, .2, .16)
        if mt_ % 2: tam('chop', m, f3(0)[0], [tron(.55*cos(q*pi/4), 21.9+.55*sin(q*pi/4), .17, 7) for q in range(8)]+[tron(0, 21.9, .2, 8)], .07, -.08); continue   # mặt bên là hoa gió trắng
        tam('matdh', m, f3(0)[0], (), .05, -.08); hop(m, 'da_den', 0, 21.9, .07, .7, .03, -.02); hop(m, 'da_den', .25, 21.87, .55, .07, .03, -.02)
        for i in range(12): a = i*pi/6; hop(m, 'da_den', .78*cos(a), 21.84+.78*sin(a), .09, .11, .03, -.03)
    box('toi', 0, 0, 20.1, w3_-1.2, w3_-1.2, 3.4)
    phao('trang', 0, 0, 23.6, w3_, w3_, [(.1, .12), (.28, .15), (.12, .1)])
    for (z, h, ww, r) in ((.9, 11.2, w, .8), (12.6, 7, w2, .7), (20.1, 3.5, w3_, .6)):
        for i in (-1, 1):
            for j in (-1, 1): box('vangdam' if z > 1 else T, i*ww/2, j*ww/2, z, r, r, h); box('trang', i*ww/2, j*ww/2, z+h-.5, r+.16, r+.16, .22, True); box('trang', i*ww/2, j*ww/2, z, r+.14, r+.14, .4)
    tien('bac', 0, 0, [(2.05, 23.95), (2.05, 24.3), (1.9, 24.35), (1.9, 24.85), (0, 24.9)], 8, pi/8)   # bệ tám cạnh, vương miện bốn dải cong
    for i in range(4):
        with khung(0, 0, 0, i*pi/2+pi/4):
            q = [(1.5, 24.85), (1.95, 25.7), (2.05, 26.5), (1.8, 27.3), (1.2, 27.85), (.5, 28.1), (.1, 28.15)]
            for (r0, z0), (r1, z1) in zip(q, q[1:]): add('trang', [(r0, -.24, z0), (r0, .24, z0), (r1, .24, z1), (r1, -.24, z1), (r0*.93-.05, -.24, z0), (r0*.93-.05, .24, z0), (r1*.93-.05, .24, z1-.06), (r1*.93-.05, -.24, z1-.06)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2)])
    tien('trang', 0, 0, [(.12, 24.9), (.12, 28.0), (.3, 28.05), (.3, 28.3), (0, 28.4)], 8); thanh_gia('trang', 0, 0, 28.3, 1.9, .2); ong('sat', (0, 0, 30), (0, 0, 31.4), .03, 4)
# ---- bậc thềm, chậu kiểng, hàng rào và cổng ra Hùng Vương
for i in range(5): box('bac', F+.5+i*.42, 0, 0, .45 if i else 1.4, 9.2+i*.5, .9-i*.18)
for s in (-1, 1):
    chau(F+2.6, s*5.6, 0, 1.35); chau(F+3.1, s*3.9, 0, .8, 'hong'); chau(F+1.1, s*2.1, .9, .6, 'hong')
fx = F+11.5; add('san', [(F-4, -19, .04), (fx+1, -19, .04), (fx+1, 19, .04), (F-4, 19, .04)], [(0, 1, 2, 3)])
def tru(y, h=2.6, w=.75, mat='gachtrang'): box(mat, fx, y, 0, w, w, h); phao('trang', fx, y, h, w, w, [(.08, .12), (.16, .12), (.05, .08)]); box('trang', fx, y, h+.32, w, w, .25, tx=.3, ty=.3)
for s in (-1, 1):
    tru(s*1.95, 3.0, .85); tru(s*3.9, 2.9, .85)
    for a, b in ((.1, 1.5), (2.4, 3.45)):
        n = round((b-a)/.14)
        for i in range(n+1): y = s*(a+(b-a)*i/n); ong('sat', (fx, y, .15), (fx, y, 2.5+.3*sin(i/n*pi/2)), .022, 4)
        for z in (.2, 1.2, 2.35): ong('sat', (fx, s*a, z), (fx, s*b, z), .03, 4)
        for z in (.9, 1.5): box('dong', fx, s*(a+b)/2, z, .05, (b-a)*.6, .35)
    for k in range(5):
        y = s*(7.3+k*3.3); tru(y, 1.9, .5, T)
        y1, y2 = s*(7.3+k*3.3-3.05 if k else 4.35), y-s*.25; m = (y1+y2)/2; g = abs(y2-y1); box('da_den', fx, m, 0, .28, g, .35); box('trang', fx, m, .35, .25, g, .35); box('trang', fx, m, 1.0, .2, g, .18, True)
        for i in range(round(g/.2)): ong('sat', (fx, y1+(y2-y1)*(i+.5)/round(g/.2), .7), (fx, y1+(y2-y1)*(i+.5)/round(g/.2), 1.95), .018, 4)
        ong('sat', (fx, y1, 1.75), (fx, y2, 1.75), .025, 4)
xuat('nhaTho', {'vang': '#ecdbb0', 'vangdam': '#e0bd80', 'da_tuong': '#a98f72', 'trang': '#f7f1e2', 'chan': '#c9c1b2', 'san': '#c3bdb0', 'ngoi': '#8c5a4a', 'kinhmau': '#3f5f74', 'kinhhoa': '#7d6a86', 'godo': '#7c2f22', 'khung': '#eadfc2', 'xanhla': '#2f7854', 'da_den': '#2c2b2a', 'chop': '#d9d3c4', 'chop2': '#e9e3d4', 'matdh': '#f6f3ea', 'bac': '#ddd7ca', 'hong': '#d85aa0', 'gachtrang': '#ece5d6', 'sat': '#25262a', 'dong': '#b08a3c'},
     kieu={'vang': 'tuong', 'ngoi': 'ngoi', 'san': 'gach', 'hong': 'la'}, nhin=[((50, 9, 2.2), (18, -2.5, 10)), ((62, -38, 20), (4, 0, 8)), ((30, 3.5, 2.2), (20, -4, 8))])
