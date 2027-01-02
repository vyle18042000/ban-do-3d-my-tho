# Sân Nhà thờ Chánh tòa: đài Đức Mẹ, hang đá Lòng Chúa thương xót, tượng Chúa. Học hình từ ảnh Wikimedia Commons curid 157918186, 157918293 (CC0, 2020-2022); không dán ảnh.
# Đài Đức Mẹ gắn mặt tây dãy Tòa Giám mục (phần nhô ở 560,749 trong dữ liệu bản đồ). Cùng gốc và hướng với nhaTho: (544.5, 718), 3.077.
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from cong_cu_pho import *
def L(X, Y, a=3.077): dx, dy = X-544.5, Y-718; return dx*cos(a)+dy*sin(a), -dx*sin(a)+dy*cos(a)
T = 'vang'
# ---- đài Đức Mẹ, mặt nhìn ra +x (tây)
sx, sy = L(560.6, 752.3)
with khung(sx, sy):
    W, E, A, D = 8.9, 4.7, 12.4, 6.6   # nửa rộng mái, cao diềm, cao đỉnh, độ nhô
    for s in (-1, 1):
        P = [(-.5, 0, A), (D, 0, A+.5), (D, s*W, E), (-.5, s*W, E)]; t = .38
        add('trang', P+[(x, y, z-t) for x, y, z in P], [(0, 1, 2, 3), (7, 6, 5, 4), (1, 5, 6, 2), (2, 6, 7, 3), (0, 3, 7, 4)])
        for k in range(1, 5): u = D*k/5; add('trang', [(u, 0, A-t-.05), (u, s*W*.93, E-t+.5), (u, s*W*.93, E-t+.15), (u, 0, A-t-.5), (u+.12, 0, A-t-.05), (u+.12, s*W*.93, E-t+.5), (u+.12, s*W*.93, E-t+.15), (u+.12, 0, A-t-.5)], [(0, 1, 2, 3), (7, 6, 5, 4), (3, 2, 6, 7)])
        cot(T, D-1.6, s*5.7, 0, 7.1, .34, T, 14)
        tam(T, truoc(.9), [(s*5.2, 0), (s*8.2, 0), (s*8.2, 4.5), (s*5.2, 6.9)][::s], [tron(s*6.9, 4.2, .0, 3)] if 0 else (), .5); m2 = truoc(.95)
        box(T, .6, s*6.5, 2.9, 2.6, 2.5, 2.25); ro = tron(s*6.5, 4.05, .85, 24); tam('trang', truoc(1.95), ro, [tron(s*6.5+.5*cos(q*pi/4), 4.05+.5*sin(q*pi/4), .17, 8) for q in range(8)]+[tron(s*6.5, 4.05, .18, 8)], .08); vien('trang', truoc(1.95), ro, .14, .1, .1); hop(truoc(1.55), 'nau', s*6.5, .9, 1.4, 2.0, .05, 0)
        for z in (3.2, 3.5, 3.8, 6.2, 6.5, 6.8): hop(truoc(.42), 'toi', s*4.0, z, .9, .1, .03, 0)
        for k in range(24): hop(truoc(.4), 'vangke', s*4.05, 2.0+k*.3, 2.6, .025, .02, 0) if 2.0+k*.3 < 8.3 else None
        hop(truoc(D-1.9), 'toi', s*4.9, 6.5, .55, .7, .45, 0)
    add(T, [(.3, -W*.97, 0), (.3, W*.97, 0), (.3, W*.97, E), (.3, 0, A-.2), (.3, -W*.97, E)], [(0, 1, 2, 3, 4)])
    N = [(-2.9, 2.0), (2.9, 2.0), (2.9, 8.6), (0, 11.1), (-2.9, 8.6)]; m = truoc(.45); tam('dadam', m, N, (), .12); vien('godo', truoc(.6), N, .0, .28, .25)
    for y in (-2.75, -1.75, -.85, .85, 1.75, 2.75): hop(truoc(.62), 'godo', y, 2.0, .2, 6.6+(2.75-abs(y))*.85, .22, .12)
    for s in (-1, 1):
        for y0, z0, y1, z1 in ((.85, 7.4, 0, 8.4), (.85, 10.1, 0, 9.3), (.85, 7.9, 2.7, 5.2), (1.75, 5.4, 2.7, 4.0), (1.75, 5.4, .85, 4.2), (1.75, 2.6, 2.7, 3.9), (2.7, 7.9, 1.75, 6.6)): ong('godo', (.8, s*y0, z0), (.8, s*y1, z1), .07, 4)
    thanh_gia('godo', .85, 0, 9.0, 1.5, .1); nguoi('kem', .95, 0, 9.05, 1.05, 0, 'dang')
    box('dabong', 1.3, 0, 2.0, 1.3, 1.5, 1.4); tien('dabong', 1.2, 0, [(.62, 3.4), (.55, 3.6), (.5, 3.7)], 12); nguoi('tuong', 1.2, 0, 3.7, 3.1, 0, 'cau'); box('dabong', 2.1, 0, 2.0, 1.0, 4.2, .95)
    # bục lát gạch, bậc hai bên
    box('gachhong', 1.9, 0, 0, 4.4, 10.5, 2.0); box('dadam', 1.9, 0, 2.0, 4.6, 10.7, .1, True); hop(truoc(4.1), 'trang', 0, .45, 2.9, 1.3, .08, .02)
    for i in range(7):
        for j in range(3): hop(truoc(4.16), 'dadam', -1.2+i*.4, .6+j*.38, .2, .2, .03, 0)
    for s in (-1, 1):
        for i in range(7): box('gachhong', 4.45, s*(1.7+i*.42), 0, .8, .44, 1.85-i*.27)
        for y in (3.1, 3.9, 4.7): chau(3.6, s*y, 2.05, .5, 'hoavang')
        co_quat(4.6, s*6.3, .5, 'la', 7+s); den_san(6.4, s*6.9)
        for r in range(5): ghe_da(8.2+r*1.6, s*(5.2+r*.25), pi, 3.0)
    for i in range(7): la('hoavang' if i % 3 else 'hoahong', 2.5, -1.5+i*.5, 3.15, .24, None, 6, i)
    add('san', [(4, -8.5, .04), (16.5, -8.5, .04), (16.5, 8.5, .04), (4, 8.5, .04)], [(0, 1, 2, 3)])
# ---- hang đá Lòng Chúa thương xót ở góc Hùng Vương - Nguyễn Trãi, lưng quay ra đường
hx, hy = L(518.6, 702.6)
with khung(hx, hy, 0, -pi/2-.35):
    for i, (x, y, rx, ry, h) in enumerate(((-1.9, -1.9, .8, .85, 5.9), (-1.7, -.9, .7, .75, 5.4), (-2.2, -3.0, .85, .9, 4.4), (-2.3, .3, .9, .8, 3.0), (-2.1, 1.5, .9, .9, 2.8), (-1.7, 2.9, .8, .75, 4.1), (-1.5, 3.8, .9, .8, 2.9), (-.9, -3.9, .9, .9, 2.2), (-.5, 4.4, .8, .8, 1.5), (-1.2, .2, 1.2, 1.6, 1.7), (0, -4.6, .7, .7, 1.1))): da_nui('danui', x, y, 0, rx, ry, h, i+1)
    box('dadam', -.7, .5, .2, 1.0, 1.0, 2.05); nguoi('tuong', -.7, .5, 2.25, 2.35, 0, 'ban')
    V = []; n = 20   # hồ nhỏ viền đá
    for i in range(n): q = i/n*2*pi; V.append((1.0+1.3*cos(q), 2.9*sin(q), .22))
    add('nuoc', V, [tuple(range(n))]); [da_nui('danui2', 1.0+1.45*cos(i/18*2*pi), 3.05*sin(i/18*2*pi), 0, .3, .32, .34, i+40, .7) for i in range(18)]
    with khung(.1, 2.3, .55, -.2):   # Đức Mẹ bồng Chúa (khối ngồi)
        da_nui('danui', 0, 0, -.5, .7, .7, .75, 77, .8); tien('tuong', 0, 0, [(.62, .2), (.55, .6), (.34, .95), (.27, 1.3), (.1, 1.45)], 12); tien('tuong', .03, 0, [(0, 1.4), (.13, 1.5), (.14, 1.66), (0, 1.8)], 8); ong('tuong', (.38, -.62, .78), (.42, .5, .92), .1, 7); ong('tuong', (.4, -.6, .8), (.52, -.8, .35), .07, 6); tien('tuong', .42, .66, [(0, .85), (.1, .95), (0, 1.1)], 7)
    with khung(.2, -3.2, .3): thanh_gia('danui', 0, 0, 0, 1.9, .22)
    for i, (x, y, r) in enumerate(((2.4, -3.4, .8), (1.9, 3.7, .55), (.3, 3.5, .5), (2.9, 3.9, .5))): la('la', x, y, r*.6, r, None, 9, i+3)
    co_quat(1.2, 4.6, .45, 'la', 3); [da_nui('granit', 3.3+.55*i, -1.2+1.05*(i % 4)-.25*i, 0, .42, .36, .09, i+70, .95) for i in range(6)]
    add('co', [(1.6, -5, .05), (6.4, -5, .05), (6.4, 4.8, .05), (1.6, 4.8, .05)], [(0, 1, 2, 3)])
# ---- tượng Chúa trên bệ đá đỏ trước tháp chuông
with khung(25.5, -12.2):
    box('granit', 0, 0, 0, 4.2, 4.2, .4); box('dobe', 0, 0, .4, 2.1, 2.1, 2.3); box('dobe', 0, 0, 2.7, 2.4, 2.4, .25, True); nguoi('tuong', 0, 0, 2.95, 3.3, 0, 'dang')
    for s in (-1, 1): chau(1.6, s*1.6, .4, .6, 'hoahong')
xuat('nhaThoSan', {**CAY, 'vang': '#efe2b2', 'vangke': '#d6c793', 'trang': '#f5f4ee', 'kem': '#e3c78d', 'tuong': '#f1ead9', 'godo': '#4c2620', 'dadam': '#6b6c62', 'dabong': '#87929a', 'gachhong': '#c3a08c', 'danui': '#cfc8ba', 'danui2': '#a79f92', 'nuoc': '#36423f', 'nau': '#4b3a2f', 'dobe': '#7a2b2b', 'san': '#8f8d88', 'hoavang': '#eab82c', 'hoahong': '#c9437f'}, 1536,
     {'vang': 'tuong', 'gachhong': 'gach', 'san': 'gach', 'co': 'la', 'hoavang': 'la', 'hoahong': 'la', 'danui': 'la0', 'dadam': 'da'}, nhin=[((sx+19, sy, 1.7), (sx, sy, 5.4)), ((hx+1.5, hy-10, 1.8), (hx, hy, 2.4)), ((sx+16, sy-13, 9), (sx, sy, 4))])
