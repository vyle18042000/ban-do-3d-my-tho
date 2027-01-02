"""Ghế đá mài, thùng rác, bồn hoa ven kênh cho phố. Chạy: blender -b -P tools/blender/do_pho.py
Bồn hoa vàng theo ảnh Commons 157879366 (CC0). Ghế đá, thùng rác là kiểu phổ biến trong nước, kích thước ước lượng, không phải món cụ thể ở Mỹ Tho."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_nuong import *
random.seed(5); U = random.uniform
def ghe():
    k = Khoi(); d = vl('#b4aa98', 'da'); d2 = vl('#8d5a48', 'da')
    k.hop((0, -.02, .43), (1.5, .42, .06), d); k.hop((0, -.02, .395), (1.42, .36, .02), d2)
    for s in (-1, 1):
        k.hop((s*.55, 0, .2), (.09, .36, .4), d); k.hop((s*.55, 0, .025), (.15, .44, .05), d); k.hop((s*.55, .2, .52), (.08, .07, .2), d)
    M = Matrix.Rotation(-.2, 3, 'X'); n = 14; v = []  # lưng tựa: cạnh trên cong
    for y in (-.03, .03):
        for i in range(n+1): x = -.75+1.5*i/n; v += [M @ Vector((x, y, 0)) + Vector((0, .2, .5)), M @ Vector((x, y, .33+.09*math.cos(x/.75*pi/2))) + Vector((0, .2, .5))]
    o = 2*(n+1); f = []
    for i in range(n): a = i*2; f += [(a, a+2, a+3, a+1), (o+a+1, o+a+3, o+a+2, o+a), (a+1, a+3, o+a+3, o+a+1), (a, o+a, o+a+2, a+2)]
    f += [(0, 1, o+1, o), (2*n, o+2*n, o+2*n+1, 2*n+1)]; k.them(v, f, d)
    k.hop((0, .158, .69), (1.1, .012, .15), d2, M); return k
def rac():
    k = Khoi(); x = vl('#2f7d4f', 'nhua'); t = vl('#1f2123', 'nhua')
    a = [(-.24, -.25, .1), (.24, -.25, .1), (.24, .22, .1), (-.24, .22, .1)]; b = [(-.29, -.33, .95), (.29, -.33, .95), (.29, .3, .95), (-.29, .3, .95)]
    k.them(a+b, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0)], x); k.hop((0, -.01, .97), (.63, .68, .04), x); k.hop((0, -.03, 1.02), (.55, .58, .06), x); k.thanh((-.25, .36, .97), (.25, .36, .97), .018, t, 6)
    for s in (-1, 1): k.xoay([(0, -.03), (.1, -.03), (.1, .03), (0, .03)], 12, t, (s*.27, .24, .1), Matrix.Rotation(pi/2, 3, 'Y'))
    k.hop((0, -.3, .6), (.26, .02, .2), vl('#dfe3dc', 'nhua'), Matrix.Rotation(-.09, 3, 'X')); return k
def bon():
    k = Khoi(); g = vl('#d0a04a', 'da'); n = 10; L, W = 2.1, .85
    vien = lambda r: [(sx*(L/2-W/2)+math.cos(t)*(W/2-r), math.sin(t)*(W/2-r)) for sx, t0 in ((1, -pi/2), (-1, pi/2)) for t in [t0+pi*i/n for i in range(n+1)]]
    A, B = vien(0), vien(.12); m = len(A); v = [(x, y, 0) for x, y in A]+[(x, y, .36) for x, y in A]+[(x, y, .36) for x, y in B]+[(x, y, .30) for x, y in B]
    k.them(v, [(j*m+i, j*m+(i+1) % m, (j+1)*m+(i+1) % m, (j+1)*m+i) for j in range(3) for i in range(m)], g); k.them([(x, y, .3) for x, y in B], [tuple(range(m))], vl('#4b3b2a'))
    for i in range(430):
        a = U(0, 2*pi); q = math.sqrt(U(0, 1)); x, y = math.cos(a)*q*(L/2-.2), math.sin(a)*q*(W/2-.14); z = .3+U(.02, .5)*(1-.6*q*q); s = U(.05, .1); R = Matrix.Rotation(U(0, 6), 3, 'Z') @ Matrix.Rotation(U(.2, 1.2), 3, 'X')
        k.them([R @ Vector(p)*s+Vector((x, y, z)) for p in ((0, -1, 0), (.5, 0, .1), (0, 1, 0), (-.5, 0, .1))], [(0, 1, 2, 3)], vl(random.choice(['#4f7a2e', '#3f6a2a', '#66903a', '#5b8534']) if U(0, 1) < .9 else random.choice(['#d8463c', '#e7c23e', '#d9679a']), 'la'))
    return k
xuat({'ghe-da': ghe(), 'thung-rac': rac(), 'bon-hoa': bon()}, 'do_pho', 'do_pho', 1024, 4, .75, ((0, 1), (1, .35)))
