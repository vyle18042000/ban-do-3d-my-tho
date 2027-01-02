# Rạp hát Định Tường xưa, góc Trưng Trắc - Rạch Gầm. Học hình từ ảnh Wikimedia Commons curid 60611008 (CC BY 3.0, 4/2016); không dán ảnh, không chép bảng quảng cáo.
# Mặt bằng theo dữ liệu bản đồ (26 x 28 m). Cao độ ước theo ảnh. x = phía Trưng Trắc, +y = phía Rạch Gầm.
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from thu_vien import *
T, X, Y = 'vang', 12.9, 13.9
F = 3.9   # cao một tầng
def cuon(mp, c, z, w, h):
    cua(mp, o(c, z, w, h), 'xanh', -.18); [hop(mp, 'xanhdam', c, z+k*.24, w*.98, .05, .05, -.14) for k in range(1, int(h/.24))]; hop(mp, 'xam', c, z+h-.05, w+.2, .3, .25, .12)
# ---- khối góc ba tầng
ya = 5.0; mp = truoc(X); mb = ben(Y, 1)
def tang3(mp, a, b, n, cot_):
    w = (b-a)/n; lo = [o(a+(i+.5)*w, .1, w-.9, 3.0) for i in range(n)]; cs = []
    for t in (1, 2):
        for i in range(n): cs.append((a+(i+.5)*w, F*t+.95, w*.62, 1.75, t))
    tam(T, mp, o((a+b)/2, 0, b-a-.06, 3*F), lo+[o(c, z, r, h) for c, z, r, h, t in cs], .35)
    for i, l in enumerate(lo):
        c = a+(i+.5)*w
        if i % 2 == 0: cuon(mp, c, .1, w-.9, 3.0)
        else: cua(mp, l, 'kinh', -.2, (3, 2))
        for s in (-1, 1): hop(mp, 'vangdam', c+s*(w/2-.2), 0, .5, 3.35, .9, .55)   # hàng cột vuông đỡ lầu
    for c, z, r, h, t in cs:
        if t == 2: [chop(mp, 'nau', c+(k-1.5)*r/4, z, r/4-.03, h, -.1, 12) for k in range(4)]
        else: cua(mp, o(c, z, r, h), 'kinh', -.2, (4, 2))
        vien('trang', mp, o(c, z, r, h), .1, .09, .06); hop(mp, 'trang', c, z+h+.28, r+.9, .12, .75, .7)   # ô văng
    for t in (1, 2): hop(mp, 'trang', (a+b)/2, F*t-.2, b-a+.2, .3, .25, .2)
for x, y, h in ((X, Y, 3*F), (X, -Y, 8.1), (-X, -Y, 8.1), (-X, Y-.3, 8.1), (-2.2-.3, Y, 3*F)): box(T, x, y, 0, .3, .3, h)
tang3(mp, ya, Y, 2, 1); tang3(mb, -X, 2.2, 4, 1)
# ban công lượn cong ở góc, hai tầng lầu
for t in (1, 2):
    z = F*t; n = 9; P = [(X+1.25, 8.4), (X+1.3, 12.6)] + [(X-.1+1.45*cos(i/n*pi/2), Y-.1+1.45*sin(i/n*pi/2)) for i in range(n+1)] + [(X-1.6, Y+1.3), (X-5.2, Y+1.25)]
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        add(T, [(x0, y0, z-.15), (x1, y1, z-.15), (x1, y1, z+.85), (x0, y0, z+.85), (x0*.985, y0*.985, z-.15), (x1*.985, y1*.985, z-.15), (x1*.985, y1*.985, z+.85), (x0*.985, y0*.985, z+.85)], [(0, 1, 2, 3), (7, 6, 5, 4), (3, 2, 6, 7), (0, 4, 5, 1)])
        add('trang', [(x0, y0, z-.1), (x1, y1, z-.1), (X-1.5, Y-1.5, z-.1)], [(0, 1, 2), (2, 1, 0)])
box(T, 3.9, 9.45, 0, 17.3, 8.2, 3*F-.1); box('trang', 4.0, 9.45, 3*F, 20.4, 11.2, .22, True); box(T, 4.0, 9.45, 3*F+.22, 19.6, 10.4, .3, True); box('mai', 4, 9.45, 3*F+.5, 18.8, 9.6, .06, True)
# ---- tháp gạch thông gió, mặt trên gắn biển tròn
yt = 4.0; box(T, X-.6, yt, 0, 2.6, 2.5, 13.9); phao('trang', X-.6, yt, 13.9, 2.6, 2.5, [(.1, .12), (.2, .14)])
for i in range(6):
    for j in range(24): hop(truoc(X+.7), 'trang', yt-.72+i*.29, 4.4+j*.3, .2, .2, .07, .05)
for j in range(24): hop(truoc(X+.7), 'nau', yt, 4.33+j*.3, 1.75, .05, .04, .03)
hop(truoc(X+.72), 'trang', yt, 12.0, 1.9, 1.6, .2, .16); tien('xanhbien', 0, 0, [(0, -50), (0, -50)], 3); tam('xanhbien', truoc(X+.9), tron(yt, 12.8, .55, 18), (), .05)
# ---- nhà khán phòng hai tầng, mặt tiền sườn bê tông nghiêng
b = yt-1.25; L = b+Y; mid = (b-Y)/2; lo = []
for i in range(5): lo.append(o(-Y+(i+.5)*L/5, .1, L/5-.7, 3.0))
win = [o(-Y+(i+.5)*L/8, F+.9, L/8-.55, 1.3) for i in range(8)]
tam(T, mp, o(mid, 0, L-.06, 8.1), lo+win, .35)
for i, l in enumerate(lo): cuon(mp, -Y+(i+.5)*L/5, .1, L/5-.7, 3.0) if i != 3 else cua(mp, l, 'kem', -.2, (3, 2))
for w in win: cua(mp, w, 'kinh', -.18, (2, 2)); vien('trang', mp, w, .08, .08, .05)
n = 7
for i in range(n):  # mái hắt gấp khúc trên cửa
    y0, y1 = -Y+i*L/n, -Y+(i+1)*L/n; ym = (y0+y1)/2; v = [(X, y0, 3.55), (X, ym, 3.95), (X, y1, 3.55), (X+2.1, y0, 3.75), (X+2.1, ym, 4.15), (X+2.1, y1, 3.75)]
    add('trang', v+[(x, y, z-.12) for x, y, z in v], [(0, 1, 4, 3), (1, 2, 5, 4), (6, 9, 10, 7), (7, 10, 11, 8), (3, 4, 10, 9), (4, 5, 11, 10)])
for i in range(15):  # sườn đứng xiên đỡ diềm mái, cao dần về phía tháp
    y = -Y+.35+i*(L-.7)/14; z = 6.5; h = 1.5+i*.075; add('trang', [(X, y-.09, z), (X, y+.09, z), (X+1.1, y+.09, z+h), (X+1.1, y-.09, z+h), (X, y-.09, z+h), (X, y+.09, z+h)], [(0, 1, 2, 3), (0, 3, 4), (1, 5, 2), (3, 2, 5, 4)])
add(T, [(X-.3, -Y, 8.0), (X+1.15, -Y, 8.0), (X+1.15, b, 9.1), (X-.3, b, 9.1), (X-.3, -Y, 8.35), (X+1.15, -Y, 8.35), (X+1.15, b, 9.45), (X-.3, b, 9.45)], [(0, 3, 2, 1), (4, 5, 6, 7), (1, 2, 6, 5), (0, 1, 5, 4)])
chu('do', 'ĐỊNH TƯỜNG', X+.75, mid-.6, 6.4, 1.2, 1, .12)
hop(truoc(X+.35), 'trang', mid, 6.24, L*.86, .1, .8, .72)
for mp2, a, c, h in ((ben(-Y, -1), -X, X, 8.1), (truoc(-X, -1), -Y, Y, 8.1), (ben(Y-.3, 1), 2.2, X, 8.1)): tam(T, mp2, o((a+c)/2, 0, c-a-.06, h), [o(a+(i+.5)*(c-a)/5, 5.2, 1.6, 1.2) for i in range(5)], .3); [cua(mp2, o(a+(i+.5)*(c-a)/5, 5.2, 1.6, 1.2), 'nau', -.15) for i in range(5)]
box('toi', 0, -1, 0, 2*X-1.5, 2*Y-3, 7.9); box('mai', 0, -4.6, 7.9, 2*X-.5, 18, .12, True); hoi('mai', T, -1, -4.6, 8.1, 23.4, 18.4, 2.4, bo='mai')
box('da', .6, 0, 0, 2*X+3.4, 2*Y+2.6, .14)
xuat('rapDinhTuong', {'vang': '#edc985', 'vangdam': '#dca75c', 'kem': '#f0e3c4', 'trang': '#f3ead2', 'xanh': '#7fa98a', 'xanhdam': '#5f8a6e', 'nau': '#8a5a3c', 'mai': '#8f8a80', 'do': '#b3261e', 'xam': '#8d9294', 'xanhbien': '#2f78b5'}, 1536, {'vang': 'tuong', 'kem': 'tuong', 'vangdam': 'tuong'},
     nhin=[((30, 27, 2), (4, 0, 6)), ((34, -6, 3), (3, 0, 5)), ((28, 26, 24), (0, 0, 4))])
