# Tượng chính, nặn khối theo ảnh giấy phép tự do trên Wikimedia Commons (xem docs/doi-chieu-my-tho.md). Dáng, tỉ lệ suy ra từ ảnh; kích thước theo số đã công bố, chưa đo.
#   Blender -b -P tools/blender/tuong.py -- public/models [xem=thư-mục-ảnh] [ten…]
# Hệ trục: mét, mặt tượng nhìn về -Y, tay phải của tượng ở -X, gốc ở mặt bệ.
import bpy,bmesh,math,sys,os
import numpy as np
from mathutils import Vector,Matrix,Euler,noise
A=sys.argv[sys.argv.index('--')+1:];RA=A[0];XEM=next((a[4:] for a in A if a.startswith('xem=')),None);CHON=[a for a in A[1:] if '=' not in a]
V=Vector
def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for n,c in dict(da='F4EDDF',sen='A9C9CF',xanh='B9E0CE',toi='2B2320',trang='FFFFFF',granit='8A4B38',vang='D9A93E',xam='6F6F6C',dat='D9B184').items():
        m=bpy.data.materials.new(n);r=[(int(c[i:i+2],16)/255) for i in(0,2,4)];lin=[x/12.92 if x<.04 else((x+.055)/1.055)**2.4 for x in r];m.diffuse_color=(*lin,1);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin,1);b.inputs['Roughness'].default_value=.8
class Khoi:
    def __init__(s):s.bm=bmesh.new()
    def cau(s,c,r,q=(0,0,0),n=3):
        r=(r,)*3 if not hasattr(r,'__len__') else r
        bmesh.ops.create_icosphere(s.bm,subdivisions=n,radius=1,matrix=Matrix.Translation(c)@Euler(q).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)))
    def ong(s,P,R):  # chuỗi khối tròn thuôn
        for i in range(len(P)-1):
            a,b=V(P[i]),V(P[i+1]);ra,rb=R[i],R[i+1];n=max(2,int((b-a).length/(min(ra,rb)*.28))+1)
            for k in range(n+1):t=k/n;s.cau(a.lerp(b,t),ra+(rb-ra)*t,n=2)
    def hop(s,c,d,q=(0,0,0)):
        bmesh.ops.create_cube(s.bm,size=1,matrix=Matrix.Translation(c)@Euler(q).to_matrix().to_4x4()@Matrix.Diagonal((*d,1)))
    def xong(s,ten,vo,tron=8,nep=None,tam=30000,vl='da'):
        me=bpy.data.meshes.new(ten);s.bm.to_mesh(me);o=bpy.data.objects.new(ten,me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
        m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vo
        m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=tron
        bpy.ops.object.modifier_apply(modifier='r');bpy.ops.object.modifier_apply(modifier='s')
        if nep:
            me=o.data;me.update();d=[v.normal*nep(v.co,v.normal) for v in me.vertices]
            for v,x in zip(me.vertices,d):v.co+=x
            m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=2;bpy.ops.object.modifier_apply(modifier='s')
        t=len(o.data.polygons)*2
        if t>tam:m=o.modifiers.new('d','DECIMATE');m.ratio=tam/t;bpy.ops.object.modifier_apply(modifier='d')
        o.data.materials.append(bpy.data.materials[vl]);o.data.shade_smooth();o.select_set(False);return o
def cham(o,x,z,huong=(0,1,0),xa=60,y=None):
    """điểm trên mặt tượng khi nhìn thẳng từ trước"""
    bpy.context.view_layer.update();h=V(huong).normalized();ok,p,n,_=o.ray_cast(V((x,0,z))-h*xa,h);return (p,n) if ok else (None,None)
def hat(P,r,vl='da',n=2):
    bm=bmesh.new()
    for p in P:bmesh.ops.create_icosphere(bm,subdivisions=n,radius=r,matrix=Matrix.Translation(p))
    me=bpy.data.meshes.new('hat');bm.to_mesh(me);o=bpy.data.objects.new('hat',me);bpy.context.scene.collection.objects.link(o);me.materials.append(bpy.data.materials[vl]);me.shade_smooth();return o
def day(P,r,vl='da',R=None):
    c=bpy.data.curves.new('day','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(P)-1)
    for i,p in enumerate(P):s.points[i].co=(*p,1);s.points[i].radius=R[i] if R else 1
    o=bpy.data.objects.new('day',c);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    o=bpy.data.objects.new('day',me);bpy.context.scene.collection.objects.link(o);me.materials.clear();me.materials.append(bpy.data.materials[vl]);me.shade_smooth();return o
def cong(P,n=40,kin=False):
    P=[V(p) for p in P];m=len(P);R=[]
    for i in range(n):
        t=i/(n if kin else n-1)*(m if kin else m-1);k=min(int(t),m-1 if kin else m-2);f=t-k;g=lambda j:P[j%m] if kin else P[max(0,min(m-1,j))]
        a,b,c,d=g(k-1),g(k),g(k+1),g(k+2);R.append(.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
    return R
def deu(P,buoc,kin=False):
    R=[P[0]];d=0;Q=P+([P[0]] if kin else [])
    for a,b in zip(Q,Q[1:]):
        l=(b-a).length;t=buoc-d
        while t<=l:R.append(a.lerp(b,t/l));t+=buoc
        d=(d+l)%buoc
    return R
def ve(o,pts,r,vl,noi=0,huong=(0,1,0),n=24,M=None,R=None):
    """vẽ nét nổi bám mặt tượng; M đổi từ toạ độ khuôn mặt sang không gian"""
    Q=[]
    for p in cong([(x,0,z) for x,z in pts],n):
        q=M@p if M else p;h=(M.to_3x3()@V(huong) if M else V(huong)).normalized();ok,a,_,_=o.ray_cast(q-h*6,h)
        if ok:Q.append(a-h*noi)
    return day(Q,r,vl,R and [np.interp(i/(len(Q)-1),np.linspace(0,1,len(R)),R) for i in range(len(Q))]) if len(Q)>2 else None
def mat(k,M,s,cuoi=False,beo=False,goc=(0,0,0)):
    """đầu tượng: M đưa hệ khuôn mặt (mặt nhìn -Y, tâm đầu ở gốc, nửa cao = 1) ra không gian"""
    def c(p,r):
        q=M@V(p);r=(r,)*3 if not hasattr(r,'__len__') else r
        bmesh.ops.create_icosphere(k.bm,subdivisions=3,radius=1,matrix=M@Matrix.Translation(p)@Matrix.Diagonal((*r,1)))
    c((0,.06,.25),(.72,.8,.75))
    if beo:c((0,-.04,-.3),(.86,.78,.66));c((0,-.3,-.62),(.58,.45,.34))
    else:c((0,-.08,-.25),(.64,.68,.7));c((0,-.5,-.72),(.26,.2,.18))
    for i in(-1,1):
        c((i*(.42 if beo else .33),-.52,-.2),(.3,.26,.26) if beo else (.24,.22,.26))           # gò má
        c((i*.3,-.60,.18),(.25,.15,.07))                              # mí mắt
        c((i*.3,-.60,.37),(.27,.13,.055))                             # gờ mày
        c((i*(.88 if beo else .72),.08,-.1),(.10,.2,.42));c((i*(.95 if beo else .74),.02,-.56),(.15,.15,.2))  # tai dài
        c((i*.13,-.84,-.08),(.1,.1,.08))
    for t in range(7):c((0,-.72-.032*t,.3-.06*t),(.075+.007*t,.1,.08))  # sống mũi
    if not cuoi:c((0,-.76,-.33),(.2,.1,.045));c((0,-.74,-.43),(.16,.1,.05))
def net_mat(o,M,s,cuoi=False):
    f=lambda P,r,vl='toi',noi=0,R=None:ve(o,P,r*s,vl,noi,M=M,R=R)
    for i in(-1,1):
        f([(i*.12,.13),(i*.3,.20 if cuoi else .10),(i*.5,.12)],.022,'toi',0,[.4,1,1,.5])
        f([(i*.1,.40),(i*.3,.50),(i*.55,.40)],.016,'da',0,[.4,1,.5])
    if cuoi:f([(-.36,-.27),(-.18,-.40),(0,-.44),(.18,-.40),(.36,-.27)],.062,'toi',-.01*s,[.25,1,1.15,1,.25]);f([(-.28,-.29),(0,-.385),(.28,-.29)],.032,'trang',.03*s,[.4,1,.4])
    else:f([(-.2,-.35),(0,-.385),(.2,-.35)],.014,'toi',0,[.3,1,.3])
def toc(o,M,s):
    """tóc xoắn ốc: hạt nhỏ xếp đều trên nửa trên sau của đầu"""
    P=[];n=420
    for i in range(n):
        z=1-2*(i+.5)/n;a=i*2.399963;d=V((math.cos(a)*math.sqrt(1-z*z),math.sin(a)*math.sqrt(1-z*z),z))
        if d.z<(.60 if d.y<-.3 else .60-(d.y+.3)*1.15):continue
        ok,p,nn,_=o.ray_cast(M@(d*3),-(M.to_3x3()@d).normalized())
        if ok and ((M.inverted()@p).length<1.6):P.append(p)
    return hat(P,.078*s,'da',1)
def dau(c,s,q=(0,0,0)):return Matrix.Translation(c)@Euler(q).to_matrix().to_4x4()@Matrix.Scale(s,4)
def nep_song(x,k,b):return b*(abs(math.sin(x*k))**.6-.55)

def di_lac():
    k=Khoi();P=lambda px,pz:((px-475)*.0341,(495-pz)*.0341)   # quy theo ảnh 66629787, cao 14 m
    def c(px,pz,y,r,q=(0,0,0)):x,z=P(px,pz);k.cau((x,y,z),r,q)
    M=dau((.15,-1.0,11.7),1.95,(.06,0,0));mat(k,M,1.95,True,True)
    c(480,196,-.6,(1.5,1.4,.9));c(480,240,-.1,(3.9,2.5,1.9))                      # cổ, ngực
    c(393,236,.1,(1.6,1.6,1.5));c(573,236,.1,(1.6,1.6,1.5))
    c(428,262,-1.9,(1.55,1.0,1.2));c(532,262,-1.9,(1.55,1.0,1.2))                   # ngực xệ
    c(478,300,.2,(4.1,3.0,3.1));c(445,343,-1.5,(3.35,2.7,2.7));c(475,400,0,(4.2,3.1,2.9))   # bụng
    k.ong([(-2.9,0,8.6),(-4.4,-.9,6.1),(-6.2,-2.6,6.0),(-7.0,-3.2,6.0)],[1.35,1.15,.8,.5]);k.cau((-7.1,-3.35,6.05),(.95,.9,.42)) # tay phải gác gối
    k.ong([(3.3,0,8.6),(5.4,-.6,6.2),(4.3,-2.9,4.4)],[1.4,1.3,.75]);k.cau((3.75,-3.5,4.15),(.95,.9,.5),(0,.3,0))
    for i in range(4):
        k.ong([(-7.6+i*.36,-3.9,6.1),(-7.65+i*.37,-4.35,5.75),(-7.6+i*.36,-4.4,5.25)],[.2,.19,.15])
        k.ong([(3.1+i*.36,-4.05,4.2),(3.05+i*.37,-4.45,3.8),(3.1+i*.36,-4.4,3.35)],[.2,.19,.15])
    k.ong([(-3.3,-.5,2.2),(-6.9,-2.6,5.0),(-6.6,-2.9,2.6),(-6.5,-3.1,.7)],[1.7,1.35,1.45,1.25]);k.cau((-7.2,-2.2,1.1),(2.1,1.9,1.1)) # gối phải dựng
    k.cau((-6.3,-4.3,.5),(.95,1.5,.5));[k.cau((-7.0+.34*i,-5.75,.4),(.19,.34,.24)) for i in range(5)]
    k.ong([(2.3,-.2,1.9),(6.4,-1.2,2.5),(5.2,-3.1,1.5),(1.2,-4.0,1.1)],[2.0,2.1,1.55,.85]);k.cau((-2.1,-4.4,.95),(1.9,.8,.78),(0,-.1,0)) # chân trái khoanh
    for i in range(5):k.cau((-3.85+.05*i,-4.75,.42+.33*i),(.42,.34,.19+.03*(i==4)))
    k.cau((7.6,.6,1.4),(2.6,2.7,1.5));k.cau((1,1.6,1.6),(7.4,2.6,1.7));k.cau((0,2,5),(3.9,2.3,4.4))
    k.hop((.6,.4,.18),(17.2,9.0,.36))
    k.ong([(-4.3,-1.4,7.7),(-5.2,-.6,7.3),(-4.6,.9,7.4)],[.42,.5,.42]);k.ong([(4.3,-1.4,7.9),(5.7,-.6,7.3),(4.9,.9,7.5)],[.42,.5,.42]) # viền tay áo
    def nep(p,n):
        x,y,z=p;a=0
        if z<4.2 and (x<-4.6 or x>2.4) and n.z<.8:
            r=math.hypot(x+6.8 if x<0 else x-6.6,z-5.4);a=nep_song(r+.25*noise.noise(p*.35),2.6,.14)
        if 4.3<abs(x)<6.6 and 5.2<z<8:a=nep_song(z*1.1+x*.5,3.2,.1)
        return a if z>.45 else 0
    o=k.xong('diLac',.13,5,nep,42000)
    net_mat(o,M,1.95,True)
    F=lambda L:[cham(o,*P(px,pz))[0] for px,pz in L]
    L=[(434,198),(437,235),(428,268),(408,295),(378,318),(362,345),(360,372),(372,384),(405,383),(445,378),(485,368),(515,350),(530,325),(527,305),(512,285),(512,255),(518,225),(524,198)]
    Q=[]
    for p in cong([(*P(*a),0) for a in L],160):
        h=cham(o,p.x,p.y)[0]
        if h:Q.append(h+V((0,-.12,0)))
    for _ in range(3):Q=[Q[0]]+[(a+b*2+c)/4 for a,b,c in zip(Q,Q[1:],Q[2:])]+[Q[-1]]
    hat(deu(Q,.36),.185)
    hat(deu([V((-7.05+1.15*math.cos(t),-4.75-.12*math.sin(t),4.55+1.55*math.sin(t))) for t in np.linspace(0,2*math.pi,90)][:-1],.46,True),.235)
    day([cham(o,*P(446+9*math.cos(t),400+9*math.sin(t)))[0] for t in np.linspace(0,6.28,16)],.05)
    for l,(r,h) in enumerate([(.2,0),(.17,.42),(.15,.78)]):  # dải áo lượn sóng vắt từ tay xuống gối trái
        day(cong([(.9+i*.34,-4.55-.28*math.sin(i*1.7+l)-.1*l,1.95+.13*i+h+.16*math.cos(i*1.7+l)) for i in range(14)],90),r)
    return o
def a_di_da():
    k=Khoi();H=18.;S=18/423;P=lambda px,pz:((px-1030)*S*.95,(505-pz)*S)     # ảnh 56247692 chụp chếch, thân quy về chính diện
    M=dau((0,-.35,16.1),1.55,(.16,0,0));mat(k,M,1.55);k.cau(M@V((0,.1,1.0)),(.62,.62,.5))
    k.cau((0,0,14.3),(.85,.85,.9));k.cau((0,.1,12.75),(2.15,1.25,1.25));k.cau((0,.1,13.5),(1.35,.95,.75));k.cau((0,-.25,11.6),(1.9,1.25,1.7));k.cau((0,-.1,9.2),(1.95,1.35,2.6))
    k.ong([(0,0,9),(0,0,5),(0,.05,1.0)],[1.8,1.75,1.85])
    for i in(-1,1):k.ong([(i*.75,-.25,8),(i*.8,-.3,1)],[1.35,1.35]);k.cau((i*.7,-1.55,.35),(.5,.95,.35))
    # tay trái giơ trước ngực (ấn giáo hoá), tay phải buông xuống
    k.ong([(2.1,.1,12.9),(2.75,-.2,10.6),(1.5,-1.9,11.8)],[1.0,.95,.6]);k.ong([(1.5,-1.9,11.8),(1.15,-2.1,12.9)],[.42,.36])
    k.cau((1.05,-2.15,13.35),(.42,.2,.5))
    for i,(x,z) in enumerate([(.78,14.35),(1.0,14.5),(1.22,14.45),(1.42,14.2)]):k.ong([(.8+i*.17,-2.15,13.6),(x,-2.25-.12*(i==1),z)],[.13,.1])
    k.ong([(-2.1,.1,12.9),(-2.55,-.1,10.2),(-2.45,-.7,7.9),(-2.4,-.9,7.0)],[1.0,.85,.6,.38]);k.cau((-2.4,-1.0,6.4),(.42,.22,.55))
    for i in range(4):k.ong([(-2.7+i*.2,-1.05,6.1),(-2.72+i*.2,-1.15,5.2+abs(i-1.5)*.1)],[.12,.09])
    k.ong([(2.35,-.5,11.2),(2.5,-.5,8),(2.55,-.35,4.2)],[.85,.95,.55]);k.ong([(2.0,-1.3,11.3),(2.1,-1.0,8),(2.2,-.7,4.6)],[.6,.6,.4]);k.ong([(-2.3,0,9.8),(-2.4,.15,6.5),(-2.4,.2,3.6)],[.95,.9,.5])   # tà tay áo
    def nep(p,n):
        x,y,z=p
        if z>13.2 or z<.5:return 0
        if abs(x)>1.95:return nep_song(x*1.6+y*1.2+.3*noise.noise(p*.5),3.6,.09)
        if n.y>.4:return nep_song(x+.2*noise.noise(p*.4),3,.07)
        if z>6.2:r=z+.34*x*x*.9+.15*x;return nep_song(r+.25*noise.noise(p*.5),2.5,.13)   # nếp võng trước thân
        c=(x-.75) if x>0 else (x+.75);return nep_song(z*.8+.9*c*c+.3*noise.noise(p*.6),3.1,.11)+(.06 if abs(x)<.12 else 0)
    o=k.xong('aDiDa',.10,4,nep,40000);net_mat(o,M,1.55);toc(o,M,1.55)
    for X in(-2.28,2.42):hat([V((X+.05*math.sin(i),-.98 if X>0 else -.55,4.6+i*.34)) for i in range(15)],.075)
    bm=bmesh.new()  # đài sen ba lớp cánh
    for l,(r,z,t,n,h) in enumerate([(3.0,-1.35,.95,16,1.5),(2.75,-.8,.55,16,1.35),(2.3,-.35,.3,14,1.0)]):
        for i in range(n):
            a=(i+.5*(l%2))*6.28318/n;m=Matrix.Rotation(a,4,'Z')@Matrix.Translation((0,-r,z+.5))@Matrix.Rotation(t,4,'X')@Matrix.Diagonal((.72,.2,h*.75,1));bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1,matrix=m)
    bmesh.ops.create_cone(bm,cap_ends=True,segments=32,radius1=2.3,radius2=2.9,depth=1.7,matrix=Matrix.Translation((0,0,-.9)))
    me=bpy.data.meshes.new('sen');bm.to_mesh(me);s=bpy.data.objects.new('sen',me);bpy.context.scene.collection.objects.link(s);me.materials.append(bpy.data.materials['sen']);me.shade_smooth();return o
def niet_ban():
    k=Khoi()  # dài 32 m, đầu ở -X (bên trái khi nhìn từ trước), ảnh 56247684
    M=Matrix.Translation((-12.7,-.5,4.0))@Euler((.12,0,0)).to_matrix().to_4x4()@Matrix.Rotation(-math.radians(66),4,'Y')@Matrix.Scale(2.2,4);mat(k,M,2.2);k.cau(M@V((0,.15,1.0)),(.85,.85,.7))
    k.ong([(-10.6,.1,3.6),(-9.2,.2,3.6)],[1.35,1.7])
    k.cau((-7.4,.5,3.9),(2.6,2.1,3.6),(0,.12,0));k.cau((-4.6,.5,4.0),(4.2,2.2,3.2));k.cau((-.5,.5,3.6),(4.6,2.1,2.9));k.cau((3.2,.5,3.1),(4.6,2.0,2.55))
    k.ong([(2,.4,3.0),(8,.3,2.1),(13,.1,1.5)],[2.3,1.75,1.15]);k.ong([(2,.6,1.9),(8,.5,1.3),(13,.3,1.0)],[1.8,1.25,.95])
    k.cau((14.3,-.1,1.85),(1.5,.85,.72));k.cau((14.3,-.1,.8),(1.5,.85,.72))
    for i in range(5):
        for z in(.75,1.85):k.cau((15.6,-.72+.3*i,z+.03*i),(.42,.17,.2+.05*(i==0)))
    k.ong([(-8.3,-1.0,2.0),(-6.1,-2.1,.85),(-10.2,-1.9,.75),(-12.2,-1.3,1.45)],[1.1,.95,.7,.5]);k.cau((-12.9,-1.0,1.75),(1.2,.75,.3),(0,.25,0))   # tay phải kê đầu
    k.ong([(-7.0,-.4,7.0),(-3.2,-.9,6.5),(.9,-.7,6.35),(3.4,-.5,6.0)],[1.0,.85,.55,.4]);k.cau((4.2,-.5,5.85),(1.0,.5,.25),(0,.08,0))
    for i in range(4):k.ong([(4.7,-.85+.22*i,5.85),(6.3,-.8+.2*i,5.55)],[.14,.1])
    k.hop((-.2,.3,.1),(30,3.6,.5))
    def nep(p,n):
        x,y,z=p
        if x<-8.6 or x>13.2 or z<.3 or(y<-1.1 and z<2.1 and x<-4.5):return 0
        if x<-.5:r=math.hypot(x+9.5,(z-7.5)*1.25)          # nếp toả từ vai
        else:r=x*.5+(z*1.0)+.02*x*x
        return nep_song(r+.25*noise.noise(p*.3),2.0,.17)
    o=k.xong('nietBan',.14,4,nep,45000);net_mat(o,M,2.2);toc(o,M,2.2)
    def h(c,d,vl):
        bpy.ops.mesh.primitive_cube_add(size=1,location=c);b=bpy.context.object;b.scale=d;b.data.materials.append(bpy.data.materials[vl]);m=b.modifiers.new('b','BEVEL');m.width=.12;bpy.ops.object.modifier_apply(modifier='b')
    h((-12.9,.6,.55),(5.4,3.4,1.3),'sen')
    for l in range(3):  # gối thêu gợn sóng
        day([V((-15.5+i*.1,-1.12-.03*l,1.15-.35*l-.12*abs(math.sin(i*.42)))) for i in range(53)],.07,'xanh')
    hat([V((-15.5+i*.62,-2.05,.02+.1*(i%2))) for i in range(51)],.2,'xanh',1);return o
def huan():
    """ảnh 60709896 (đêm, chụp từ dưới lên): đứng khoanh tay, đầu quay sang trái tượng, thắt lưng, áo dài xoè tới gót; cao ~7 m (suy ra). Nét mặt không thấy rõ trong ảnh nên chỉ nặn chung."""
    k=Khoi();M=dau((0,-.1,6.42),.47,(-.03,0,.5))
    def c(p,r):bmesh.ops.create_icosphere(k.bm,subdivisions=3,radius=1,matrix=M@Matrix.Translation(p)@Matrix.Diagonal((*r,1)))
    c((0,.08,.28),(.66,.8,.72));c((0,-.08,-.3),(.55,.62,.68));c((0,-.52,-.78),(.27,.2,.18));c((0,-.68,-.42),(.2,.12,.07));c((0,.35,-.1),(.6,.62,.75))
    for i in(-1,1):c((i*.27,-.56,-.16),(.2,.17,.2));c((i*.27,-.62,.3),(.25,.12,.06));c((i*.27,-.6,.14),(.17,.1,.07));c((i*.62,.0,-.02),(.09,.17,.24))
    for t in range(7):c((0,-.68-.035*t,.24-.06*t),(.07+.008*t,.1,.08))
    c((0,.05,.5),(.7,.84,.2))   # vành khăn
    k.ong([(0,.03,6.05),(0,.05,5.5)],[.22,.27]);k.cau((0,.06,5.28),(.86,.42,.4));k.cau((0,-.02,4.75),(.72,.47,.75));k.cau((0,0,4.05),(.6,.43,.6))
    for i in(-1,1):k.cau((i*.78,.05,5.15),(.34,.36,.36))
    k.ong([(-.85,.05,5.1),(-1.05,-.1,4.42),(-.35,-.70,4.42),(.5,-.72,4.58)],[.32,.29,.23,.16]);k.ong([(.85,.05,5.1),(1.05,-.1,4.42),(.35,-.6,4.66),(-.5,-.62,4.7)],[.32,.29,.22,.15])
    k.cau((.72,-.66,4.65),(.22,.12,.15));k.cau((-.72,-.55,4.7),(.2,.13,.16))
    n=26
    for i in range(n+1):   # áo dài: eo thon, xoè dần, gấu hơi bay về bên trái tượng
        t=i/n;r=.55+.1*t+.5*t**2.2;k.cau((.16*t*t,.05,3.85-3.35*t),(r,r*.74,.2))
    for x in(-.34,.52):k.cau((x,-.55,.2),(.24,.52,.18))
    k.ong([(-.6,-.1,3.7),(0,-.48,3.64),(.6,-.1,3.7),(0,.45,3.68),(-.6,-.1,3.7)],[.11]*5);k.ong([(.3,-.42,3.6),(.42,-.55,2.7)],[.12,.1]);k.hop((.1,0,.05),(2.3,1.9,.2))
    def nep(p,n):
        x,y,z=p
        if z>5.5 or z<.42:return 0
        if z>3.75:return nep_song(z*1.2+x*.6+.15*noise.noise(p*1.2),6,.02)
        return nep_song(math.atan2(y,x-.1)*1.5+.5*noise.noise(V((x,y,z*.35))*1.1),3.6,.03+.05*(3.6-z)/3.2)
    return k.xong('thuKhoaHuan',.042,3,nep,26000)
def boi(o):
    """tối nhẹ ở khe nếp: màu đỉnh tính theo độ lõm, tự tính, không lấy từ ảnh"""
    me=o.data;n=len(me.vertices);P=np.empty(n*3);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);N=np.empty(n*3);me.vertices.foreach_get('normal',N);N=N.reshape(-1,3);E=np.empty(len(me.edges)*2,int);me.edges.foreach_get('vertices',E);E=E.reshape(-1,2)
    L=np.zeros((n,3));C=np.zeros(n);D=np.zeros(n)
    for a,b in((0,1),(1,0)):np.add.at(L,E[:,a],P[E[:,b]]-P[E[:,a]]);np.add.at(C,E[:,a],1);np.add.at(D,E[:,a],np.linalg.norm(P[E[:,b]]-P[E[:,a]],axis=1))
    c=(L*N).sum(1)/np.maximum(D,1e-9)
    for _ in range(3):
        s=np.zeros(n)
        for a,b in((0,1),(1,0)):np.add.at(s,E[:,a],c[E[:,b]])
        c=(c+s/np.maximum(C,1))/2
    g=np.clip(1-np.clip(c,0,1)*3.2+np.clip(-c,0,1)*.4,.5,1)*(.93+.07*np.clip(N[:,2]+1,0,1));K=np.ones((n,4),np.float32);K[:,0]=g;K[:,1]=g**1.08;K[:,2]=g**1.2
    a=me.color_attributes.new('Color','FLOAT_COLOR','POINT');a.data.foreach_set('color',K.ravel());me.color_attributes.active_color=a
def chup(ten):
    sc=bpy.context.scene;P=[o.matrix_world@V(c) for o in sc.objects if o.type=='MESH' for c in o.bound_box];lo=V(map(min,*P));hi=V(map(max,*P));c=(lo+hi)/2;r=max(hi-lo)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.6,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
    s=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));s.data.energy=3.2;s.rotation_euler=(.85,.1,-.7);sc.collection.objects.link(s);cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));cam.data.type='ORTHO';cam.data.ortho_scale=r*1.1;cam.data.clip_end=900;sc.collection.objects.link(cam);sc.camera=cam
    sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=sc.render.resolution_y=620;sc.view_settings.view_transform='Standard'
    for i,az in enumerate((0,35)):v=V((math.sin(math.radians(az)),-math.cos(math.radians(az)),.02)).normalized();cam.location=c+v*200;cam.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'{XEM}/{ten}{i}.png';bpy.ops.render.render(write_still=True)
for ten,f in dict(diLac=di_lac,aDiDa=a_di_da,nietBan=niet_ban,thuKhoaHuan=huan).items():
    if CHON and ten not in CHON:continue
    moi();f();O=[o for o in bpy.context.scene.objects if o.type=='MESH']
    for o in O:boi(o)
    if XEM:chup(ten)
    for o in list(bpy.context.scene.objects):o.select_set(o.type=='MESH')
    bpy.context.view_layer.objects.active=O[0];bpy.ops.object.join()
    bpy.ops.export_scene.gltf(filepath=f'{RA}/{ten}.glb',use_selection=True,export_apply=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_animations=False,export_texcoords=False)
    print('KETQUA',ten,sum(len(p.vertices)-2 for p in O[0].data.polygons),os.path.getsize(f'{RA}/{ten}.glb')//1024,'KB')
