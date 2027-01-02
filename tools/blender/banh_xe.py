"""Bánh xe tay ga rời để quay được: lốp có gai, vành đúc 5 chấu kép, đĩa phanh trước. Tâm ở gốc, trục quay là y, bán kính 0,27 m (đo từ khối xe trong mau.bytes).
Chạy: Blender -b -P tools/blender/banh_xe.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_nuong import *
X = Matrix.Rotation(pi/2, 3, 'X')
def banh(dia, mau):
    k = Khoi(); r = .27; lop = vl('#1b1c1e', 'nhua'); va = vl(mau, 'thep'); th = vl('#a9adb0', 'thep')
    k.xoay([(r-.062, -.036), (r-.03, -.048), (r-.008, -.036), (r, -.016), (r, .016), (r-.008, .036), (r-.03, .048), (r-.062, .036)], 40, lop, (0, 0, 0), X)
    for i in range(32):  # gai lốp
        a = 2*pi*i/32
        for s in (-1, 1): k.hop((math.cos(a+s*.04)*(r-.004), s*.021, math.sin(a+s*.04)*(r-.004)), (.012, .022, .012), vl('#121315', 'nhua'))
    k.xoay([(r-.064, -.036), (r-.078, -.034), (r-.084, -.01), (r-.084, .01), (r-.078, .034), (r-.064, .036)], 36, va, (0, 0, 0), X)
    for i in range(5):
        for s in (-.13, .13):
            a = 2*pi*i/5; p = Vector((math.cos(a)*.035, 0, math.sin(a)*.035)); q = Vector((math.cos(a+s)*(r-.08), 0, math.sin(a+s)*(r-.08))); k.thanh(p, q, .0115, va, 6)
    k.xoay([(.001, -.05), (.036, -.048), (.04, -.03), (.04, .03), (.036, .048), (.001, .05)], 18, va, (0, 0, 0), X)
    if dia: k.xoay([(.055, .037), (.108, .037), (.108, .041), (.055, .041)], 28, th, (0, 0, 0), X)
    return k
DS = {'banhT': banh(1, '#3a3d41'), 'banhS': banh(0, '#3a3d41')}
xuat(DS, 'banh', 'banh', 512, 1, .5, ((0, 1),))
