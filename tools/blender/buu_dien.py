# Bưu điện thành phố Mỹ Tho, đường 30/4. Học hình từ ảnh Wikimedia Commons curid 59085197 (CC BY 3.0, 1/2015); không dán ảnh.
# Mặt bằng theo dữ liệu bản đồ; các khối phía sau không có ảnh nên chỉ dựng khối đơn giản. x = phía 30/4 (nam), y = đông. Gốc (649.5, -230.8).
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from cong_cu_pho import *
T = 'kem'; X = 14.0; Y = 19.3
box(T, -1, 0, 0, 28, 2*Y, 11.0); mp = truoc(X-.9)
def tang(mp, a, b, n, truoc_=True):
    L = b-a; m = (a+b)/2; w = L/n
    hop(mp, 'kinhtoi', m, .1, L-.3, 3.3, .05, .02); hop(mp, 'nau', m, 3.5, L, .9, 1.0, .5)
    for i in range(n): c = a+(i+.5)*w; dai_kinh(mp, c-w/2+.35, c+w/2-.35, 4.7, 1.7, 3); hop(mp, 'nau', c, 6.4, w, .55, .5, .3)
    hop(mp, T, m, 6.95, L, .55, 1.1, .55); dai_kinh(mp, a+.1, b-.1, 7.5, 2.6, n*4, 'kinhxanh', 'khunglam', (.5,)); hop(mp, T, m, 10.1, L+.1, 2.3, .8, .55)
    for i in range(n*2): hop(mp, 'rang', a+(i+.5)*w/2+w/4, 10.1, .03, 2.3, .03, .97)
    for i in range(n+1): hop(mp, T, min(max(a+i*w, a+.3), b-.3), 0, .55, 7.0, 1.0, .5)
tang(mp, -Y, 8.6, 6); tang(mp, 13.2, Y, 1); tang(ben(-Y-.0, -1), -15, 13, 5)
box('mai', -1, 0, 11.0, 27, 2*Y-1, .3, True)
chu('do', 'BƯU ĐIỆN THÀNH PHỐ MỸ THO', X+.35, -5.4, 12.5, 1.95, 1, .2, 1.02); [hop(truoc(X+.1), 'khung', -17+i*2.1, 12.2, .06, 1.6, .06, 0) for i in range(12)]
# khối giật cấp có biểu trưng
for i, (w, h) in enumerate(((4.6, 12.6), (3.6, 13.8), (2.6, 15.0))): box('tan', X-2.2, 10.9, 0, 5.2-i*.3, w, h)
for k in range(5): hop(truoc(X+.42), 'kinhxanh', 10.9, 1.6+k*2.0, 1.3, 1.5, .05, .02)
tam('xanhduong', truoc(X+.45), tron(10.9, 12.9, .62, 18), (), .08); box('trang', X-3, 16.4, 12.3, .25, 5.4, 3.6, True); [box('xam', X-3.3, 16.4+s*2.2, 11, .15, .15, 1.4) for s in (-1, 1)]
box('xanhbien', X+1.2, 16.3, 3.3, 3.2, 6.4, .7, True); [cot('trang', X+2.4, 16.3+s*2.9, 0, 3.3, .14, 'trang', 8) for s in (-1, 1)]
# khối sau (không có ảnh): khối thấp, dải cửa sổ
def sau(x, y, sx, sy, h, mat='kemxam'):
    box(mat, x, y, 0, sx, sy, h); box(mat, x, y, h, sx+.3, sy+.3, .5); box('mai', x, y, h+.3, sx-.4, sy-.4, .25, True)
    for z in (1.0, 4.7):
        for s in (-1, 1): dai_kinh((lambda a, q, d, s=s: (x-s*a, y+s*(sy/2+d), q)), -sx/2+1, sx/2-1, z, 1.7, max(3, round(sx/2.4)))
        dai_kinh((lambda a, q, d: (x-sx/2-d, y-a, q)), -sy/2+1, sy/2-1, z, 1.7, max(3, round(sy/2.4)))
sau(-36, -.6, 42, 36, 8.2); sau(-34.5, 33.5, 40, 30, 8.6)
# tháp viễn thông đỏ trắng
tx, ty, H = -9.5, -12.5, 46
def nua(z): return 2.7*(1-z/H)+.55
with khung(tx, ty, 11):
    n = 15
    for i in range(n):
        z0, z1 = H*i/n, H*(i+1)/n; a, b = nua(z0), nua(z1); m = 'do' if (i//2) % 2 == 0 else 'trang'; C = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
        for k in range(4):
            p, q = C[k], C[(k+1) % 4]; ong(m, (p[0]*a, p[1]*a, z0), (p[0]*b, p[1]*b, z1), .09, 4); ong(m, (p[0]*a, p[1]*a, z0), (q[0]*b, q[1]*b, z1), .045, 3); ong(m, (q[0]*a, q[1]*a, z0), (p[0]*b, p[1]*b, z1), .045, 3); ong(m, (p[0]*b, p[1]*b, z1), (q[0]*b, q[1]*b, z1), .045, 3)
    for z, a in ((12, .4), (15, 2.2), (19, 3.6), (22, 1.2), (30, 5.0)): r = nua(z)+.45; tien('trang', cos(a)*r, sin(a)*r, [(0, z-.5), (.55, z-.2), (.6, z), (.55, z+.2), (0, z+.5)], 9)
    ong('do', (0, 0, H), (0, 0, H+4), .05, 4)
# hàng rào trụ gạch nâu đội đèn cầu, bảng tên đá, quán cà phê trước sân
R = 17.8  # mép bó vỉa 30/4 cách mặt tiền khoảng 6 m, chừa vỉa hè ngoài rào
add('san', [(X-1, -Y-1, .04), (R+.6, -Y-1, .04), (R+.6, Y+1, .04), (X-1, Y+1, .04)], [(0, 1, 2, 3)])
for i, y in enumerate((-18.5, -14.6, -10.7, -6.8, 1.8, 5.7, 9.6, 13.5, 18.5)):
    box('gachnau', R, y, 0, .8, .8, 1.9); box('da', R, y, 1.9, .95, .95, .12, True); tien('kem', R, y, [(.1, 2.0), (.27, 2.2), (.27, 2.35), (0, 2.6)], 8)
for a, b in ((-18.5, -14.6), (-14.6, -10.7), (9.6, 13.5), (13.5, 18.5)):
    box('gachnau', R, (a+b)/2, 0, .35, b-a-.8, .6); [box('xam', R, (a+b)/2, z, .05, b-a-.8, .05, True) for z in (.8, 1.1, 1.4)]
box('dadam', R, -2.5, 0, .5, 8.0, 2.2); box('da', R, -2.5, 2.2, .65, 8.2, .14, True)
box('toi', R-1.9, -14.5, 3.0, 3.2, 8.4, .25, True); [box('do', R-.8, y, 0, .3, .3, 4.6) for y in (-12.6, -9.8)]; box('do', R-.8, -11.2, 4.3, .3, 3.1, .35, True); [cot('xam', x, y, 0, 3.0, .08, 'xam', 6) for x in (R-3.1, R-.7) for y in (-18.4, -13.2)]
for x, y in ((R-1.9, 4.5), (R-1.9, 8)): tien('vangdu', x, y, [(1.5, 2.2), (.1, 2.9), (0, 2.95)], 8); ong('xam', (x, y, 0), (x, y, 2.3), .04, 5)
for y in (11.5, 15.5): ghe_da(R+.9, y, 0, 1.6)
for i, y in enumerate((-16.5, 0, 12)): chau(R-1.6, y, 0, 1.0)
xuat('buuDien', {**CAY, 'kem': '#efe6d0', 'kemxam': '#dcd6c8', 'tan': '#d9bd86', 'nau': '#a98a72', 'rang': '#cfc6b0', 'kinhxanh': '#5fae8d', 'khunglam': '#3e8468', 'kinhtoi': '#3a3f42', 'mai': '#9a968d', 'do': '#c4322c', 'xanhduong': '#1e4c94', 'xanhbien': '#1f78c8', 'trang': '#f2efe6', 'xam': '#a7abad', 'gachnau': '#8a5b48', 'dadam': '#5b544c', 'da': '#c9c2b4', 'san': '#aea69b', 'vangdu': '#ecc35c'}, 1536,
     {'kem': 'tuong', 'kemxam': 'tuong', 'tan': 'tuong', 'gachnau': 'gach', 'san': 'gach'}, nhin=[((48, -36, 2.2), (4, -2, 8)), ((46, 10, 2.2), (8, 0, 6)), ((52, -40, 40), (-10, 5, 6))])
