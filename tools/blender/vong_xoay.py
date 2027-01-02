# Quả cầu xanh giữa vòng xoay Hùng Vương - Nguyễn Trãi. Học hình từ ảnh Wikimedia Commons curid 157887532 (CC0, 12/2022); không dán ảnh, bỏ dòng khẩu hiệu thời điểm chụp.
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from cong_cu_pho import *
def vanh(mat, r0, r1, z, h, n=28): tien(mat, 0, 0, [(r1, z), (r1, z+h), (r0, z+h), (r0, z)], n)
for k in range(3): vanh('granit', 3.1, 3.75-k*.2, k*.25, .25)
tien('dat', 0, 0, [(3.1, .68), (0, .72)], 24)
for i in range(16):
    if i % 4 == 0: continue
    q = i/16*2*pi
    for r, c in ((2.55, .62), (1.95, .5)): la('la', r*cos(q+r), r*sin(q+r), .95, c, None, 7, i)
n = 8; P = [((2.1 if i % 2 else 1.55)*cos(i*pi/n), (2.1 if i % 2 else 1.55)*sin(i*pi/n)) for i in range(2*n)]; m = len(P)
add('gachxanh', [(x, y, .7) for x, y in P]+[(x, y, 1.05) for x, y in P], [(i, (i+1) % m, (i+1) % m+m, i+m) for i in range(m)]+[tuple(range(m, 2*m))])
tien('gachxanh', 0, 0, [(1.15, 1.05), (1.15, 1.5), (.85, 1.52), (.85, 2.0), (0, 2.02)], 20)
tien('xanhdam', 0, 0, [(.42, 2.0), (.3, 2.2), (.27, 2.4), (.27, 7.2), (.4, 7.45), (.45, 7.5)], 14)
for i in range(4):
    q = i*pi/2+.4; x, y = cos(q), sin(q); ong('xanhdam', (.2*x, .2*y, 3.5), (.85*x, .85*y, 3.9), .07, 5); ong('xanhdam', (.2*x, .2*y, 4.2), (.85*x, .85*y, 3.95), .05, 5); tien('xanhdam', x, y, [(.1, 3.85), (.42, 4.05), (.45, 4.15)], 10); tien('kem', x, y, [(.4, 4.15), (.36, 4.4), (.18, 4.62), (0, 4.68)], 10)
R = 1.5; c = 8.85
tien('xanh', 0, 0, [(R*sin(t/16*pi), c-R*cos(t/16*pi)) for t in range(17)], 32)
for i in range(8):
    q = i*pi/4; v = [(R*1.008*sin(t/14*pi), c-R*1.008*cos(t/14*pi)) for t in range(15)]
    for (a, z0), (b, z1) in zip(v, v[1:]): ong('xanhdam', (a*cos(q), a*sin(q), z0), (b*cos(q), b*sin(q), z1), .022, 3)
tien('dobang', 0, 0, [(R*1.0, c-.32), (R*1.06, c-.3), (R*1.06, c+.12), (R*1.0, c+.14)], 32)
xuat('vongXoayCau', {**CAY, 'dat': '#6e5a41', 'gachxanh': '#a9b98a', 'xanhdam': '#1f4fae', 'xanh': '#3f9ad6', 'kem': '#eef2f2', 'dobang': '#9c2f2a', 'granit': '#b9b6ae'}, 512, {'gachxanh': 'gach'}, nhin=[((11, 3, 2.4), (0, 0, 5))])
