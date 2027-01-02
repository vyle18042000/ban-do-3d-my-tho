# Ngân hàng Nhà nước và Bảo Việt, góc Lê Lợi - 30/4. Học hình từ ảnh Wikimedia Commons curid 59085184 (CC BY 3.0, 1/2015); không dán ảnh.
# Mặt bằng theo dữ liệu bản đồ. Cao độ ước theo ảnh. x = phía 30/4 (nam), y = đông. Gốc (727, -235).
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from cong_cu_pho import *
T = 'vang'
def cung(y, d=0): return 7.0+d+5.2*(1-((y-3.2)/10.2)**2)
Y0, Y1, n = -7.0, 12.6, 14; YS = [Y0+(Y1-Y0)*i/n for i in range(n+1)]
def bang(mat, z, h, d=0, lui=5.0):
    """khối đặc theo mặt cong"""
    V = []; F = []
    for y in YS: V += [(cung(y, d), y, z), (cung(y, d), y, z+h), (lui, y, z), (lui, y, z+h)]
    for i in range(n): a = i*4; F += [(a, a+4, a+5, a+1), (a+1, a+5, a+7, a+3), (a+4, a, a+2, a+6)]
    F += [(0, 1, 3, 2), (n*4, n*4+2, n*4+3, n*4+1)]; add(mat, V, F)
# khối phía Lê Lợi: góc bo tròn, mảng kính lớn nhìn ra đường Lê Lợi
def bo_goc(mat, z, h, d=0):
    P = [(-14.5, -12.6-d)]+[(4.5+(4+d)*sin(t/8*pi/2), -8.6-(4+d)*cos(t/8*pi/2)) for t in range(9)]+[(8.5+d, -4.5), (-14.5, -4.5)]; m = len(P)
    add(mat, [(x, y, z) for x, y in P]+[(x, y, z+h) for x, y in P], [(i, (i+1) % m, (i+1) % m+m, i+m) for i in range(m)]+[tuple(range(m, 2*m)), tuple(range(m-1, -1, -1))])
bo_goc(T, 0, 15.6); bo_goc('vangdam', 15.6, .35, .3); bo_goc('mai', 15.95, .05, -.15)
mb = ben(-12.6, -1)   # a chạy theo -s*a = +x
dai_kinh(mb, -6.5, 3.2, 3.0, 11.4, 7, 'kinhden', 'khungxam', [k/8 for k in range(1, 8)]); dai_kinh(mb, 4.0, 5.0, 1.0, 13.6, 1, 'kinhden', 'khungxam', [k/10 for k in range(1, 10)])
box(T, -11.5, -14.2, 4.6, 6, 3.4, .9, True); box(T, -11.5, -14.2, 9.0, 6.6, 3.8, .35, True); [cot(T, x, -15.5, 5.5, 3.5, .16, T, 8) for x in (-14, -11.5, -9)]; box('kinhden', -11.5, -12.7, 5.6, 5.4, .1, 2.6)
box(T, -4.2, 4, 0, 20.6, 17.2, 13.4); box('vangdam', -4.2, 4, 13.4, 21, 17.6, .3, True)
# khối lầu cong trên hàng cột
bang(T, 5.9, 1.5, .35); bang('kinhden', 7.4, 2.5, -.15)
for k in range(5): bang('khung', 7.4+k*.6, .05, -.08)
bang(T, 9.9, 1.6, .2); bang('vangdam', 11.5, .14, .32); bang('vangdam', 5.78, .14, .45)
bang(T, 14.0, .55, .25, -1); bang('vangdam', 14.5, .12, .4, -1); bang('mai', 14.62, .05, .1, -1)   # mái hiên sân thượng
for y in (-6.3, -2.5, 1.3, 5.1, 8.9, 12.1): cot(T, cung(y, -.5), y, 11.5, 2.5, .17, T, 9)
for y in (-3.6, 1.6, 6.8, 11.9): cot('vangdam', cung(y, -.55), y, 0, 5.9, .42, T, 12)
for y in (-4, .5): hop(truoc(6.1), 'kinhden', y, 3.4, 3.2, 2.1, .06, .02)
for y in (6, 10): dai_kinh(truoc(6.15), y-1.7, y+1.7, 3.3, 2.0, 3)
box(T, 7.5, 3, 0, 3, 18, 2.9)
for i in range(11): box('bac', 9.2+i*.3, 1.6, 0, .32, 4.6, 2.9-i*.26)
for s in (-1, 1): add('trang', [(9, 1.6+s*2.4, 3.9), (12.4, 1.6+s*2.4, 1.0), (12.4, 1.6+s*2.4, .8), (9, 1.6+s*2.4, 3.7)], [(0, 1, 2, 3), (3, 2, 1, 0)]); [ong('trang', (9+k*.56, 1.6+s*2.4, 2.9-k*.49), (9+k*.56, 1.6+s*2.4, 3.9-k*.49), .03, 4) for k in range(7)]
# Bảo Việt: bốn tầng, dải kính tối, sân thượng cột trắng, lồng thang kính đầu vòm
bx, by = 1.4, 20.3
box('kemxam', bx-1, by, 0, 21.6, 13.6, 10.6)
for z in (3.3, 6.9): box('kemxam', bx+10.6, by-1.2, z, 2.6, 11.0, 1.35, True); dai_kinh(truoc(bx+9.85), by-6.4, by+4.0, z+1.35, 2.2, 7, 'kinhden', 'khungxam')
for z in (4.6, 8.2): dai_kinh(ben(by-6.8, -1), 5.5, 9.5, z, 2.0, 2, 'kinhden', 'khungxam')
box('kemxam', bx+10.4, by-1.2, 10.3, 2.4, 11, 1.3, True); [cot('trang', bx+10.9, by-6+i*2.3, 11.6, 1.9, .16, 'trang', 8) for i in range(5)]; [cot('trang', bx+5+i*2, by-6.3, 10.6, 2.9, .14, 'trang', 8) for i in range(3)]; box('kemxam', bx+6.5, by-1.0, 13.4, 11, 12.4, .5, True)
mt = truoc(bx+11.9); v = vom(by+5.4, 2.6, 2.3, 12.2, False, 10); box('kemxam', bx+10.9, by+5.4, 0, 1.9, 3.3, 13.2); tam('kemxam', truoc(bx+12.1), vom(by+5.4, 0, 3.3, 15.6, False, 12), [v], .7); tam('kinhden', mt, v, (), .05, -.3); [hop(mt, 'khungxam', by+5.4, 3+k*.95, 2.2, .07, .1, -.25) for k in range(12)]; hop(mt, 'khungxam', by+5.4, 2.6, .07, 12, .1, -.25)
hop(truoc(bx+11.95), 'trang', by+1.2, 7.2, 5.2, .95, .1, .05); chu('xanhduong', 'BAOVIET', bx+12.1, by+1.2, 7.4, .8, 1, .05)
hop(truoc(bx+9.85), 'toi', by-1, .2, 10, 2.9, .05, .02); hop(truoc(bx+10.4), 'do', by-2.4, 2.55, 6.2, .8, .12, .05); tam('kemxam', truoc(bx+12.3), vom(by+5.4, 0, 3.6, 3.4, False, 10), [vom(by+5.4, 0, 2.5, 2.8, False, 9)], .5)
# hàng rào thấp: trụ kem đội cầu, song xanh ngọc; buồng ATM; biển tên đá nâu
X = 18.2
def tru(y): box(T, X, y, 0, .62, .62, 1.75); box('vangdam', X, y, 1.75, .8, .8, .12, True); la('kem', X, y, 2.12, .25, None, 8, 1)
ys = [-10.8+i*3.1 for i in range(13)]
for i, y in enumerate(ys):
    tru(y)
    if i == len(ys)-1 or i == 7: continue
    m = y+1.55; box(T, X, m, 0, .3, 2.5, .6)
    if i in (4, 5): box('nau', X, m, .6, .28, 2.6, 1.0); continue
    for z in (.72, 1.45): box('xanhngoc', X, m, z, .05, 2.5, .05, True)
    for k in range(13): box('xanhngoc', X, y+.4+k*.19, .6, .03, .03, .95)
box('xanhngoc', X, ys[7]+1.55, .1, .06, 2.5, 1.35)
box('ngoc', 15.6, -7.5, 0, 2.2, 2.6, 2.7); hop(truoc(16.7), 'kinh', -7.5, .1, 2.0, 2.1, .05, .02); box('trang', 15.8, -7.5, 2.7, 2.8, 4.2, .75, True); hop(truoc(17.2), 'do', -8.6, 2.85, 1.2, .45, .04, .02)
add('san', [(6, -12, .04), (19, -12, .04), (19, 27, .04), (6, 27, .04)], [(0, 1, 2, 3)]); co(13.6, 4.8, 17, 11.5)
for i, y in enumerate((6.5, 9.5)): thong(15.2, y, 2.3, .7)
for i, y in enumerate((-4.5, 24)): chau(16, y, 0, 1.1)
xuat('nganHang', {**CAY, 'vang': '#f0d592', 'vangdam': '#d99a55', 'kem': '#f5e8c6', 'kemxam': '#e9e0c8', 'kinhden': '#262d36', 'khungxam': '#8b9298', 'bac': '#d8d0c0', 'trang': '#f3efe4', 'xanhngoc': '#3f8f95', 'ngoc': '#8fc2b4', 'mai': '#9b968c', 'nau': '#8c5a44', 'do': '#b9303a', 'xanhduong': '#1f4f9c', 'san': '#b5aa9c'}, 1536,
     {'vang': 'tuong', 'kemxam': 'tuong', 'san': 'gach', 'co': 'la'}, nhin=[((38, -26, 2), (3, 3, 6)), ((36, 18, 3), (4, 8, 6)), ((30, -30, 26), (0, 5, 5))])
