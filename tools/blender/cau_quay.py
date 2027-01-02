# Cầu Quay Mỹ Tho: cầu treo nhỏ. Đối chiếu: mục Ảnh Google Maps 7/2022 (ban ngày), 3/2023 (ban đêm), ảnh vệ tinh (rộng khoảng 13 m).
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from thu_vien import *
PX, Z, Y = 14.5, 3.675, 6.85
H = lambda u: 3.6*(.5+.5*cos(min(1, max(0, (abs(u)-32)/20))*pi)) - .1   # dốc hai đầu, thấp hơn mặt đường một chút
box('bt', 0, 0, Z-.35, 64, 13.6, .35, True)
for y in (-4.8, -1.6, 1.6, 4.8): box('bt', 0, y, Z-1.25, 64, .55, .9, True)
for x in (-23, -8.5, 8.5, 23):  # xà mũ vát và trụ tròn
    for s in (-1, 1): add('bt2', [(x-.7, 0, Z-2.2), (x+.7, 0, Z-2.2), (x+.7, s*6, Z-1.6), (x-.7, s*6, Z-1.6), (x-.7, 0, Z-1.25), (x+.7, 0, Z-1.25), (x+.7, s*6, Z-1.25), (x-.7, s*6, Z-1.25)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    for y in (-4, 0, 4): tien('bt2', x, y, [(.62, -3), (.62, Z-2)], 12)
    box('bt2', x, 0, -1.2, 2.6, 11, 1.1)
for s in (-1, 1):
    y = s*5.3; box('le', 0, y, Z, 64, 2.5, .24)
    for i in range(64): box('do' if i % 2 else 'trangbv', -31.5+i, s*4.02, Z, 1, .2, .3)
    lan = lambda x0, x1, zf: [(x0+(x1-x0)*i/max(1, round((x1-x0)/2)), zf(x0+(x1-x0)*i/max(1, round((x1-x0)/2)))) for i in range(round((x1-x0)/2)+1)]
    ds = lan(-42, 42, lambda u: Z+.0 if abs(u) <= 32 else H(u)+.1)
    for u, z in ds: box('lancan', u, s*6.55, z, .26, .3, 1.1); box('lancan', u, s*6.55, z+1.1, .32, .36, .08)
    for (a, za), (b, zb) in zip(ds, ds[1:]):
        for dz, h in ((.42, .17), (.84, .2)):
            for q, w in ((s*6.55-.1, 1), (s*6.55+.1, 1)): add('lancan', [(a, q, za+dz), (b, q, zb+dz), (b, q, zb+dz+h), (a, q, za+dz+h)], [(0, 1, 2, 3)])
            add('lancan', [(a, s*6.55-.1, za+dz+h), (b, s*6.55-.1, zb+dz+h), (b, s*6.55+.1, zb+dz+h), (a, s*6.55+.1, za+dz+h)], [(0, 1, 2, 3)])
    for e in (-1, 1):  # thành dốc và lề hai đầu cầu
        for i in range(20):
            a, b = e*(32+i), e*(33+i); za, zb = H(a), H(b)
            add('bt', [(a, s*6.8, -.1), (b, s*6.8, -.1), (b, s*6.8, zb), (a, s*6.8, za)], [(0, 1, 2, 3)])
            if i < 9: add('le', [(a, s*4.05, za+.34), (b, s*4.05, zb+.34), (b, s*6.8, zb+.34), (a, s*6.8, za+.34)], [(0, 1, 2, 3)]); add('do' if i % 2 else 'trangbv', [(a, s*3.95, za), (b, s*3.95, zb), (b, s*3.95, zb+.38), (a, s*3.95, za+.38), (b, s*4.15, zb+.38), (a, s*4.15, za+.38)], [(0, 1, 2, 3), (3, 2, 4, 5)])
            add('bt', [(a, -4.05*s*0, za-.02), (b, 0, zb-.02), (b, s*6.8, zb-.02), (a, s*6.8, za-.02)], [(0, 1, 2, 3)])
# cáp chủ võng, dây treo, cột cổng dạng giàn ba thanh
def cap(x):
    a = abs(x)
    if a <= PX: return Z+2.7+7.1*(a/PX)**2
    t = (a-PX)/(32-PX); return Z+9.8-9*t + 1.9*4*t*(t-1)*.5
for s in (-1, 1):
    y = s*(Y-.05); xs = [-32+i for i in range(65)]
    for a, b in zip(xs, xs[1:]): ong('cap', (a, y, cap(a)), (b, y, cap(b)), .085, 6); ong('den_vang', (a, y+s*.1, cap(a)+.05), (b, y+s*.1, cap(b)+.05), .05, 3)
    i = -31.0
    while i < 31.5:
        z = cap(i)
        if abs(abs(i)-PX) > .5 and z > Z+1.3:
            ong('day', (i, y, z), (i, s*(Y+.12), Z-.2), .032, 4); k = int((z-Z)/.55)
            for j in range(k): box('den_xanh', i, s*(Y+.06), Z+.1+j*.55, .1, .1, .3)
        i += .95
    for px in (-PX, PX):
        L = [(px-.32, s*Y), (px+.32, s*Y), (px, s*(Y+.5))]
        for a, b in L: ong('thep', (a, b, Z-.3), (px+(a-px)*.35, s*Y+(b-s*Y)*.35, Z+10.3), .085, 6)
        for k in range(14):
            z = Z+k*.72; t = lambda z: 1-.65*(z-Z)/10.3; P = [(px+(a-px)*t(z), s*Y+(b-s*Y)*t(z), z) for a, b in L]; Q = [(px+(a-px)*t(z+.72), s*Y+(b-s*Y)*t(z+.72), z+.72) for a, b in L]
            for j in range(3): ong('thep', P[j], P[(j+1) % 3], .035, 4); ong('thep', P[j], Q[(j+1+k % 2) % 3], .03, 4)
        tien('thep', px, s*Y, [(.25, Z+10.2), (.3, Z+10.35), (.06, Z+10.8), (0, Z+11.3)], 8); ong('den_vang', (px, s*(Y+.55), Z), (px, s*(Y+.25), Z+10.2), .07, 4)
for px in (-PX, PX):  # giàn cong nối hai cột
    n = 16; tr = [(-Y+i/n*2*Y) for i in range(n+1)]; lo = [(px, y, Z+9.0+.25*(1-abs(y)/Y)) for y in tr]; hi = [(px, y, Z+9.5+.75*(1-abs(y)/Y)**.8) for y in tr]
    for i in range(n):
        ong('thep', lo[i], lo[i+1], .05); ong('thep', hi[i], hi[i+1], .06); ong('thep', lo[i], hi[i], .035, 4); ong('thep', (lo if i % 2 else hi)[i], (hi if i % 2 else lo)[i+1], .035, 4); ong('den_vang', tuple(Vector(hi[i])+Vector((0, 0, .08))), tuple(Vector(hi[i+1])+Vector((0, 0, .08))), .05, 3)
# trụ đầu lan can sơn sọc chéo đỏ trắng, bồn cây bụi hai bên chân cầu phía Trưng Trắc: học từ ảnh khách chụp đăng Facebook 9/2026 (chỉ xem, không chép). Cỡ và chỗ trồng ước bằng mắt.
import random; random.seed(5)
for s in (-1, 1):
    for e in (-1, 1):
        y = s*6.55; z0 = H(42)+.05; lech = .28
        for k in range(6):  # từng khoanh xiên
            a, b = z0+k*.24, z0+(k+1)*.24; d = lambda z, q: min(z0+1.44, max(z0, z+q*lech))
            v = [(e*42.05+p*.62*e, y+q*.17, d(z, p-.5)) for z in (a, b) for p, q in ((0, -1), (1, -1), (1, 1), (0, 1))]
            add('do' if k % 2 else 'trangbv', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)])
    # bồn: thành thấp và bụi cắt tỉa, mặt gồ ghề
    x0, x1, y0, y1 = -40.2, -35.9, 7.5, 12.5
    for a, b, c, d in ((x0, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)): box('le', (a+c)/2, s*(b+d)/2, -.3, abs(c-a)+.16, abs(d-b)+(.16 if a != c else -.16), .5)
    nx, ny = 18, 21; g = lambda p: min(1, p/.12, (1-p)/.12); V = []
    for i in range(nx+1):
        for j in range(ny+1):
            p, q = i/nx, j/ny; m = max(0, min(g(p), g(q)))**.5
            V.append((x0+.1+p*(x1-x0-.2)+random.uniform(-.07, .07), s*(y0+.1+q*(y1-y0-.2)+random.uniform(-.07, .07)), .1+m*(.62+.1*sin(i*.9)*cos(j*.7))+random.uniform(-.09, .09)))
    F = [(i*(ny+1)+j, (i+1)*(ny+1)+j, (i+1)*(ny+1)+j+1, i*(ny+1)+j+1) for i in range(nx) for j in range(ny)]
    for c in range(3): add('bui'+str(c), V, [f for n, f in enumerate(F) if (n*7919 >> 3) % 3 == c])
    for _ in range(2600):  # lá nhọn lởm chởm trên mặt bụi
        i = random.randrange(len(V)); x, y, z = V[i]; a = random.random()*6.283; l = random.uniform(.1, .2); w = .055; u_, v_ = cos(a), sin(a)
        add('bui'+str(random.randrange(3)), [(x-v_*w, y+u_*w, z), (x+v_*w, y-u_*w, z), (x+u_*l*.6, y+v_*l*.6, z+l)], [(0, 1, 2)])
xuat('cauQuay', {'bt': '#a9a79f', 'bt2': '#98968d', 'le': '#a8a398', 'do': '#a9402f', 'trangbv': '#e6e1d6', 'lancan': '#e9e9e4', 'cap': '#b9694a', 'day': '#9cc5c4', 'thep': '#7fa79d', 'bui0': '#72862f', 'bui1': '#5d7529', 'bui2': '#8b9a3c'}, 1024, {'bt': 'tuong', 'bt2': 'tuong', 'le': 'gach'}, nhin=[((-44, 1, 5.3), (0, 0, 7)), ((-30, -48, 7), (0, 0, 5)), ((-50, -15, 3), (-36, -4, 2.5))])
