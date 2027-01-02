# Đồ dùng chung cho các công trình trên đường 30/4 và sân nhà thờ: mái dốc nhẹ, dải kính, cây, tượng, ghế, hàng rào, chữ.
from thu_vien import *
import random
def hip(mat, x, y, z, sx, sy, h, bo=None):
    """mái bốn dốc trơn, nóc theo cạnh dài"""
    a, b = sx/2, sy/2; r = min(a, b); nx, ny = a-r, b-r
    if bo: box(bo, x, y, z-.3, sx, sy, .3, True)
    add(mat, [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x-nx, y-ny, z+h), (x+nx, y-ny, z+h), (x+nx, y+ny, z+h), (x-nx, y+ny, z+h)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)])
def dai_kinh(mp, a, b, z, h, n, mat='kinh', khung_='khung', dot=(), nhip=None):
    """dải kính liền a..b có đố đứng và đố ngang"""
    hop(mp, mat, (a+b)/2, z, b-a, h, .06, .02)
    for i in range(n+1): hop(mp, khung_, a+(b-a)*i/n, z, .09, h, .1, .05)
    for k in (0, *dot, 1): hop(mp, khung_, (a+b)/2, z+h*k-.04, b-a, .08, .1, .05)
def co_quat(x, y, s=1, mau='co_bac', hat=1):
    """cọ quạt lá bạc (Bismarckia) như trước cổng trụ sở"""
    R = random.Random(hat); h = 3.6*s; tien('go', x, y, [(.34*s, 0), (.25*s, .4*s), (.21*s, h*.8), (.3*s, h)], 7); n = 20
    for i in range(n):
        a = i*2.399+R.random()*.3; t = i/n; nghieng = 1.25-1.75*t; L = (1.1+.5*t)*s; d = Vector((cos(a)*cos(nghieng), sin(a)*cos(nghieng), sin(nghieng))); g = Vector((x, y, h)); c = g+d*L; u = Vector((-sin(a), cos(a), 0)); w = d.cross(u); r = 1.15*s
        v = [c-d*.1]; m = 8
        for k in range(m+1): q = -1.9+3.8*k/m; rr = r*(1 if k % 2 == 0 else .74); v.append(c+(d*cos(q)+u*sin(q))*rr+w*(-.16 if k % 2 else .1)*s)
        add(mau, v, [(0, k, k+1) for k in range(1, m+1)]+[(0, k+1, k) for k in range(1, m+1)]); ong('co_cuong', g, c, .035*s, 3)
def cay(x, y, h, r, mat='la', hat=1):
    R = random.Random(hat); tien('go', x, y, [(.2, 0), (.13, h*.45), (.1, h*.7)], 6)
    for i in range(5): a = i*1.9; q = 0 if i == 4 else r*.45; la(mat, x+cos(a)*q, y+sin(a)*q, h*(.72+.06*(i % 3)), r*(.62+.12*R.random()), None, 7, hat+i)
def thong(x, y, h, r, mat='la'):
    for k in range(4): z = h*(.12+k*.2); tien(mat, x, y, [(r*(1-k*.2), z), (r*(.62-k*.13), z+h*.2), (0 if k == 3 else r*(.5-k*.12), z+h*.27)], 8)
    tien('go', x, y, [(.07, 0), (.07, h*.15)], 5)
def nguoi(mat, x, y, z, h, a=0, tay='ban'):
    """tượng đứng áo choàng, mặt hướng +x sau khi xoay a; tay: ban (một tay giơ), cau (chắp tay), dang (dang tay)"""
    with khung(x, y, z, a):
        ds = [(.0, .2), (.05, .215), (.25, .17), (.48, .135), (.6, .15), (.72, .155), (.8, .12), (.835, .05), (.86, .045)]; m = 14; V = []; F = []
        for j, (t, r) in enumerate(ds):
            for i in range(m):
                q = i/m*2*pi; n = 1+(.1*cos(q*7) if t < .55 else .03*cos(q*5))*(1-t); V.append((r*h*.82*cos(q)*n, r*h*1.05*sin(q)*n, t*h))
        for j in range(len(ds)-1):
            for i in range(m): F.append((j*m+i, j*m+(i+1) % m, (j+1)*m+(i+1) % m, (j+1)*m+i))
        add(mat, V, F, True); tien(mat, .01*h, 0, [(.0, .845*h), (.05*h, .87*h), (.063*h, .92*h), (.055*h, .965*h), (.02*h, .995*h), (0, h)], 10)
        tien(mat, -.02*h, 0, [(.1*h, .79*h), (.075*h, .88*h), (.07*h, .95*h), (0, .985*h)], 9)
        def canh(s, khuyu, ban): ong(mat, (0, s*.14*h, .775*h), khuyu, .042*h, 6); ong(mat, khuyu, ban, .034*h, 6)
        if tay == 'cau': [canh(s, (.1*h, s*.15*h, .64*h), (.17*h, s*.012*h, .73*h)) for s in (-1, 1)]
        elif tay == 'dang': [canh(s, (.06*h, s*.22*h, .64*h), (.16*h, s*.3*h, .58*h)) for s in (-1, 1)]
        else: canh(-1, (.09*h, -.19*h, .68*h), (.17*h, -.2*h, .85*h)); canh(1, (.1*h, .17*h, .64*h), (.17*h, .03*h, .7*h))
def da_nui(mat, x, y, z, rx, ry, h, hat=1, nhon=.45):
    """khối đá giả sơn xù xì"""
    R = random.Random(hat); m, n = 9, 5; V = []; F = []
    for j in range(n+1):
        t = j/n; k = (1-(1-nhon)*t**1.4) if j < n else nhon*.55
        for i in range(m): q = i/m*2*pi; e = k*(.8+.4*R.random()); V.append((x+rx*cos(q)*e, y+ry*sin(q)*e, z+h*t*(1 if j < n else .97+.06*R.random())))
    for j in range(n):
        for i in range(m): F.append((j*m+i, j*m+(i+1) % m, (j+1)*m+(i+1) % m, (j+1)*m+i))
    F.append(tuple(n*m+i for i in range(m))); add(mat, V, F)
def ghe_da(x, y, a=0, w=1.5):
    with khung(x, y, 0, a): box('granit', 0, 0, .4, .42, w, .07, True); box('granit', -.24, 0, .47, .07, w, .42, True); [box('granit', -.02, s*w*.34, 0, .4, .1, .4) for s in (-1, 1)]
def den_san(x, y, h=3.2):
    tien('sat', x, y, [(.14, 0), (.1, .35), (.045, .45), (.04, h)], 7)
    for s in (-1, 1): ong('sat', (x, y, h-.15), (x, y+s*.42, h), .025, 4); tien('kem', x, y+s*.42, [(.05, h-.3), (.12, h-.02), (.09, h+.06), (0, h+.16)], 7)
def rao(mat, song, p, q, h=1.7, buoc=.17, chan=.45, nhip=3.2, tru='trang'):
    """hàng rào: bệ tường thấp, trụ vuông, song đứng"""
    (x0, y0), (x1, y1) = p, q; L = math.hypot(x1-x0, y1-y0); a = math.atan2(y1-y0, x1-x0); n = max(1, round(L/nhip))
    with khung(x0, y0, 0, a):
        box(mat, L/2, 0, 0, L, .22, chan)
        for i in range(n+1): box(tru, L*i/n, 0, 0, .36, .36, h+.1); box(tru, L*i/n, 0, h+.1, .48, .48, .1, True)
        for z in (chan+.12, h-.15): box(song, L/2, 0, z, L, .04, .05, True)
        for i in range(int(L/buoc)): box(song, (i+.5)*buoc, 0, chan, .035, .035, h-chan)
def co(x0, y0, x1, y1, z=.07, mat='co', bo='da_vien'):
    add(mat, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)])
    for a, b, c, d in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)): box(bo, (a+c)/2, (b+d)/2, 0, abs(c-a)+.16, abs(d-b)+.16, .14)
CAY = {'co': '#5c8a3c', 'co_bac': '#8fa79a', 'co_cuong': '#a3a78a', 'granit': '#b4b0a8', 'sat': '#2c2d2e', 'da_vien': '#d6d1c4', 'kinh': '#33424d', 'khung': '#eceae2'}
