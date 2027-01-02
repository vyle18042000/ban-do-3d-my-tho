# Trụ sở Tỉnh ủy trên đường 30/4. Học hình từ ảnh Wikimedia Commons curid 59085164, 60576718 (CC BY 3.0, 2015-2016); không dán ảnh.
# Mặt bằng hai sân trong theo dữ liệu bản đồ và ảnh vệ tinh (chỉ xem). Cao độ ước theo ảnh. x = phía đường 30/4 (nam), y = đông. Gốc (556.5, -189).
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from cong_cu_pho import *
T, F = 'tuong', 14.0; Z = [0, 2.1, 5.8, 9.4, 13.0, 16.6]
def mat_tien(fx, a, b, n, giua=None):
    """một đoạn mặt tiền: tầng đế, ba tầng ban công dải đặc, tầng trên cùng là hiên khung"""
    L = b-a; m = (a+b)/2; w = L/n; lui = fx-1.7; mw = truoc(lui)
    box(T, lui-.2, m, 0, .4, L, Z[5])
    for i in range(n+1): y = a+i*w; box(T, fx-.55, min(max(y, a+.2), b-.2), 0, .5, .4, Z[2]); box(T, fx-.5, min(max(y, a+.2), b-.2), Z[4]+1.2, .45, .38, 2.3)
    for i in range(n):
        c = a+(i+.5)*w; hop(mw, 'kinh', c, .55, w-.9, 1.0, .06, .02); hop(mw, 'nau', c, Z[1]+.25, w-.5, 2.9, .05, .02)
        for z in (Z[2], Z[3]): dai_kinh(mw, c-w/2+.3, c+w/2-.3, z+1.25, 1.75, 4, dot=(.68,))
        hop(mw, 'nau2', c, Z[4]+.2, w-.6, 2.9, .05, .02)
    box(T, fx-.8, m, Z[1]-.25, 1.8, L, .3, True)
    for z, nho in ((Z[2], .2), (Z[3], .2), (Z[4], .9)): box(T, fx-.85+nho/2, m, z-.3, 1.9+nho, L, .25, True); box(T, fx+nho, m, z-.3, .22, L, 1.45, True)
    for i in range(int(L/.95)): box(T, fx+.45, a+(i+.5)*L/int(L/.95), Z[4]-.72, .85, .3, .42, True)   # hàng con sơn dưới ban công tầng trên
    box(T, fx-.6, m, Z[5]-.35, 2.6, L+.1, .9, True)
mat_tien(F, -17.3, 23.3, 9); mat_tien(F-3.5, -34.3, -21.7, 3); mat_tien(F-3.5, 27.7, 34.6, 2)
for c in (-19.5, 25.5):  # hai tháp thang: hai trụ đặc kẹp khe kính
    box(T, F-1.6, c, 0, 7.6, 3.9, 18.3)
    for s in (-1, 1): box(T, F+2.4, c+s*1.45, 0, .8, 1.1, 18.3)
    for k in range(11): hop(truoc(F+2.25), 'kinh', c, 1.2+k*1.45, 1.6, 1.05, .05, .02); hop(truoc(F+2.3), T, c, 2.25+k*1.45, 1.7, .32, .3, 0)
    box(T, F-1.4, c, 18.3, 8.4, 4.3, .3, True)
# thân các cánh quanh hai sân trong
def canh(x, y, sx, sy, h, *mats):
    box(T, x, y, 0, sx, sy, h)
    for mp, L in mats:
        for z in (2.9, 6.9, 10.5, 13.9): dai_kinh(mp, -L/2+.8, L/2-.8, z, 1.6, max(3, round(L/2.6)))
canh(8, 3, 9, 44.5, Z[5], (truoc(3.45, -1), 42)); canh(6.1, .15, 5.2, 68.9, Z[5]); canh(-14.6, .15, 9.4, 68.9, Z[5], (truoc(-19.35, -1), 66), (truoc(-9.85, 1), 60))
for y in (-29.5, 2, 30.2): canh(-3, y, 15, 9.2, Z[5])
for s, y in ((-1, -34.4), (1, 34.7)):
    for z in (2.9, 6.9, 10.5, 13.9): dai_kinh((lambda a, z_, d, y=y, s=s: (a-5.5, y+s*d, z_)), -12.5, 13, z, 1.6, 10)
hip('mai', 7.4, .15, Z[5]+.55, 13.2, 69.5, 1.5, T); hip('mai', -14.6, .15, Z[5]+.5, 10.6, 69.5, 1.4, T)
for y in (-29.5, 2, 30.2): hip('mai', -3, y, Z[5]+.45, 20, 10.2, 1.4, T)
hip('mai', 8.5, 1, Z[5]+1.6, 9, 12, 2.1)
for y in (-13.5, 15.5): add('co', [(-9.8, y-10.5, .1), (3.4, y-10.5, .1), (3.4, y+10.5, .1), (-9.8, y+10.5, .1)], [(0, 1, 2, 3)])
# sảnh đón xe và bậc thềm
py = 1.0
box(T, F+6.0, py, 4.6, 12.0, 9.6, .95, True); box(T, F+6.0, py, 5.5, 11.4, 9.0, .12, True)
for x in (F+4.2, F+11.1):
    for s in (-1, 1): box(T, x, py+s*3.9, 0, .8, .8, 4.7)
for i in range(7): box('do_gach', F+1.2+i*.36, py, 0, .36 if i else 1.4, 6.6, 2.0-i*.28)
for s in (-1, 1): box(T, F+2.2, py+s*3.6, 0, 3.6, .5, 1.5)
hop(truoc(F-1.6), 'kinh', py, 2.1, 6, 3.0, .08, .05); dai_kinh(truoc(F-1.55), py-3, py+3, 2.1, 3.0, 6, dot=(.7,)); dai_kinh(truoc(F+.15), py-5.5, py+5.5, Z[2]+1.2, 2.0, 8, 'kinhsang')
hop(truoc(F+.35), 'do_gach', py, Z[3]-.05, 1.5, 1.35, .12, 0); hop(truoc(F+1.1), 'do', py, Z[4]+.05, 17, .95, .08, 0); hop(truoc(F+1.15), 'vangchu', py, Z[4]+.1, 16.6, .06, .05, 0); hop(truoc(F+1.15), 'vangchu', py, Z[4]+.88, 16.6, .06, .05, 0)
for s in (-1, 1): ong('xam', (F-1, py+s*1.5, Z[5]+.5), (F-1, py+s*1.5, Z[5]+5.3), .05, 5); add('do', [(F-1, py+s*1.5, Z[5]+5.2), (F-1, py+s*1.5+1.9, Z[5]+5.0), (F-1, py+s*1.5+1.9, Z[5]+3.8), (F-1, py+s*1.5, Z[5]+4.0)], [(0, 1, 2, 3), (3, 2, 1, 0)])
# sân trước: lối xe giữa, cỏ, hàng rào cắt tỉa, cọ quạt
G = 51.0
add('san', [(F, -46, .04), (G+3.7, -46, .04), (G+3.7, 12, .04), (G+4.6, 30, .04), (G+5.4, 46, .04), (F, 46, .04)], [(0, 1, 2, 3, 4, 5)])
for a, b in ((-44, -12), (12, 44)): co(F+7, a, G-9, b); box('la', G-9.5, (a+b)/2, .1, .7, b-a-1, .65, True); box('la', F+7.5, (a+b)/2, .1, .7, b-a-1, .55, True)
co(F+15.5, -8, G-13, 8); box('la', F+16, 0, .1, .6, 15, .5, True)
for i, (x, y, s) in enumerate(((G-5.5, -16, 1.5), (G-7.5, -21.5, 1.35), (G-5, -27, 1.45), (G-5.5, 15.5, 1.5), (G-8, 21, 1.4), (G-5.2, 27, 1.5), (F+12, -33, 1.25), (F+12, 33, 1.25))): co_quat(x, y, s, hat=i+3)
for y in (-10, 10, -15, 15): thong(F+9.5, y, 3.3, 1.0)
for i, (x, y) in enumerate(((F+12, 20), (F+13, -22))): cay(x, y, 4.2, 2.2, 'hoatrang' if i == 0 else 'la', i+5)
# cổng: hai trụ vuông lớn có ô đèn, cửa xếp, chòi gác trái, tường bảng tên phải, rào song trắng
for y in (-11.5, 10.5):
    box(T, G, y, 0, 1.9, 1.9, 5.3, False, .88, .88); box(T, G, y, 5.3, 1.45, 1.45, .3)
    for s in (-1, 1):
        for t in (-1, 1): box(T, G+s*.72, y+t*.72, 5.5, .42, .42, 1.75)
    box('kinhsang', G, y, 5.55, 1.4, 1.4, 1.65); box(T, G, y, 7.2, 1.95, 1.95, .55, True)
n = 52; y0, y1 = -10.4, 9.4
for i in range(n+1): y = y0+(y1-y0)*i/n; box('dong', G, y, .08, .05, .05, 1.55)
for i in range(n):
    a = y0+(y1-y0)*i/n; b = a+(y1-y0)/n
    for k in range(3): ong('dong', (G, a, .2+k*.45), (G, b, .65+k*.45), .018, 3); ong('dong', (G, b, .2+k*.45), (G, a, .65+k*.45), .018, 3)
box('do_gach', G, 18, .0, .5, 12.5, 2.0); box(T, G, 18, 2.0, .75, 13, .25, True); box(T, G, 18, 0, .7, 13, .4)
box(T, G-2, -17.3, 0, 3.0, 4.2, 2.6); box(T, G-2, -17.3, 2.6, 4.4, 6.6, .4, True); dai_kinh(truoc(G-.48), -19, -15.6, 1.0, 1.2, 4)
rao(T, 'trang', (G, -20.5), (G, -46), 2.0); rao(T, 'trang', (G, 25), (G, 46), 2.0)
xuat('tinhUy', {**CAY, 'tuong': '#e6e1d5', 'nau': '#5f4a3a', 'nau2': '#8d7a63', 'mai': '#55606a', 'do_gach': '#a8675a', 'do': '#c62a22', 'vangchu': '#f0c83c', 'kinhsang': '#a9c6cc', 'san': '#a9a59c', 'dong': '#6b5540', 'xam': '#b9bcbd', 'hoatrang': '#dfe3cf'}, 1536,
     {'tuong': 'tuong', 'san': 'gach', 'co': 'la', 'hoatrang': 'la', 'co_bac': 'la'}, nhin=[((66, -3, 1.8), (20, 1, 7)), ((62, -50, 24), (10, 0, 5)), ((64, 24, 2), (30, 0, 5))])
