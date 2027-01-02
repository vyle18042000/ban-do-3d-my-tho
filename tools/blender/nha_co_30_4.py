# Nhà cổ góc 30/4 - Huyện Toại. Học hình từ ảnh Wikimedia Commons curid 59085174, 59085153, 60611012 (CC BY 3.0, 2015-2016); không dán ảnh.
# Mặt bằng theo dữ liệu bản đồ (19 x 21 m). Cao độ, số ô cửa là ước theo ảnh, chưa đo.
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from thu_vien import *
K, H1, H2 = 'kem', 4.5, 8.3   # tường kem, sàn lầu, đỉnh tường
def mat(mp, a, b, n, goc=()):
    """một mặt tường từ a tới b chia n ô: dưới vòm, trên cửa lá sách; goc = ô sát góc thì cửa lầu cũng vòm"""
    w = (b-a)/n; lo, D = [], []
    for i in range(n):
        c = a + (i+.5)*w; r = min(2.0, w*.56); v = vom(c, .35, r, 3.35); g = i in goc; u = vom(c, H1+.75, r*.72, 2.35) if g else o(c, H1+.75, min(2.3, w*.62), 2.1); lo += [v, u]; D.append((c, r, v, u, g, i))
    tam(K, mp, o((a+b)/2, 0, b-a-.06, H2), lo, .3)
    for c, r, v, u, g, i in D:
        vien('hong', mp, v, .2, .1, .07, True); vien('hong', mp, u, .14, .09, .06)
        if i % 3 == 1: cua(mp, v, 'kinh', -.2, (2, 3))
        else: cua(mp, v, 'cuon', -.16); [hop(mp, 'xam', c, .5+k*.3, r*.96, .05, .05, -.12) for k in range(8)]
        W_ = min(2.3, w*.62) if not g else r*.72
        if g: [chop(mp, 'chop', c+s*W_*.25, H1+.8, W_*.46, 1.75, -.1, 12) for s in (-1, 1)]; cua(mp, u, 'chop', -.17)
        else: cua(mp, u, 'kinh', -.18, (4, 3))
        hop(mp, 'hong', c, H1+.55, W_+.4, .14, .2, .14); hop(mp, K, c, H1+.1, W_+.1, .38, .1, .06)
        hop(mp, 'hong', c, 3.72, .3, .42, .16, .14)
    for i in range(n+1):  # trụ hồng đất chạy hai tầng, đầu trụ nhiều cấp
        s = a + i*w; cap = (-.3, .3) if 0 < i < n else (.3,) if i == 0 else (-.3,)
        for q in cap:
            hop(mp, 'hong', s+q, 0, .42, H1-.3, .26, .2); hop(mp, 'hongdam', s+q, 0, .56, .5, .34, .27); hop(mp, 'hong', s+q, H1+.2, .36, H2-H1-1.0, .22, .17)
            for z, t, d in ((H1-.5, .54, .3), (H2-.85, .5, .27), (H2-.62, .58, .33)): hop(mp, K, s+q, z, t, .14, d, d-.05)
    for z, h, d in PH: hop(mp, 'hong', (a+b)/2, z, b-a, h, d+.1, d)
    for i in range(int((b-a)/.42)): hop(mp, K, a+(i+.5)*.42, H2-.56, .2, .16, .2, .15)  # hàng răng
PH = ((H1-.28, .16, .2), (H1-.12, .14, .32), (H1+.02, .1, .22), (H2-.4, .14, .2), (H2-.26, .26, .34))
def goc(x, y):  # bọc góc để các phào không chồng mặt
    box('hong', x, y, 0, .2, .2, H2-.3)
    for z, h, d in PH: box('hong', x, y, z-.012, 2*d+.03, 2*d+.03, h+.024, True)
# khối chính góc tây nam, khối phụ phía đông, nhà sau phía bắc
X0, X1, Y0, Y1, Y2 = -3.6, 10.2, -9.6, 4.6, 9.9
with khung(0, 0): 
    mat(truoc(X1), Y0, Y1, 4, (0,)); mat(ben(Y0, -1), X0, X1, 4, (3,)); mat(truoc(X1-.5), Y1, Y2, 2)
    mat(ben(Y2, 1), -(X1-.5), 6.4, 4); mat(ben(Y0+.4, -1), -10.4, X0, 2)
for q in ((X1, Y0), (X1, Y1), (X1-.5, Y2), (X0, Y0), (-6.4, Y2), (-10.4, Y0+.4)): goc(*q)
for mp, a, b in ((truoc(-10.4, -1), -4.6, 9.2), (truoc(-6.4, -1), -Y2, -Y1)): tam(K, mp, o((a+b)/2, 0, b-a, H2-.3), (), .3)
tam(K, ben(Y1, 1), o(-9.2, 0, 2, H2-.3), (), .3)
box('toi', 3, -2.5, 0, 13, 13.6, H2-.2); box('toi', 1.6, 7.2, 0, 15, 4.6, H2-.2); box('toi', -7, -2.4, 0, 6, 13, H2-.4)
def rui(x, y, sx, sy):
    for i in range(int(sx/1.1)+1):
        for s in (-1, 1): box('go', x-sx/2+i*1.1, y+s*sy/2, H2-.12, .1, 1.3, .14)
    for i in range(int(sy/1.1)+1):
        for s in (-1, 1): box('go', x+s*sx/2, y-sy/2+i*1.1, H2-.12, 1.3, .1, .14)
rui(3.3, -2.5, 13.8, 14.2); rui(1.65, 7.3, 16, 5.3)
mai('ngoi', 3.3, -2.5, H2+.02, 15.6, 16.0, 4.0, 0, .3, bo='ngoi', diem='go', song=.34)
mai('ngoi', 1.65, 7.4, H2+.02, 17.8, 7.0, 3.0, 5.2, 0, bo='ngoi', diem='go', song=.34)
mai('ngoi', -7.2, -2.4, H2-.3, 8.0, 15.2, 2.5, 0, 4.0, bo='ngoi', diem='go', song=.34)
box('da', .2, 0, 0, 22.4, 21, .16); hop(truoc(X1+.35), 'bien', 2.1, 3.75, 3.2, .85, .08); ong('xam', (X1+.35, 2.1, 4.1), (X1, 2.1, 4.1), .04)
xuat('nhaCo304', {'kem': '#efe3c8', 'hong': '#cf9478', 'hongdam': '#a8705a', 'cuon': '#a9aeb0', 'xam': '#8d9294', 'chop': '#8f9a96', 'ngoi': '#8a5140', 'go': '#4b382e', 'bien': '#2b5fa8'}, 1536, {'kem': 'tuong', 'hong': 'tuong', 'ngoi': 'ngoi'},
     nhin=[((27, -24, 2.2), (2, 0, 4.6)), ((30, 6, 3), (0, 0, 4.5)), ((26, 24, 19), (0, 0, 3))])
