# Chuyển quầy hàng, ghe, ghế đá (khối đã nướng cho game) sang .glb cho bản đồ web. Chạy: python3 tools/unity/sang_web.py
import struct,json,numpy as np,cv2,os
RA='public/models/pho/bay';os.makedirs(RA,exist_ok=True)
def doc(t):
    b=open(f'unity/Assets/DuLieu/{t}.bytes','rb').read();o=4;r={}
    for _ in range(struct.unpack_from('<i',b)[0]):
        l=struct.unpack_from('<i',b,o)[0];n=b[o+4:o+4+l].decode();o+=4+l;v,i=struct.unpack_from('<ii',b,o);o+=8
        r[n]=(np.frombuffer(b,np.float32,v*15,o).reshape(-1,15),np.frombuffer(b,np.int32,i,o+v*60));o+=v*60+i*4
    return r
def glb(ten,V,I,anh):
    P=np.stack([V[:,0],V[:,2],-V[:,1]],1).astype('<f4');N=np.stack([V[:,7],V[:,9],-V[:,8]],1);N=np.clip(np.round(N*127),-127,127).astype(np.int8);N=np.hstack([N,np.zeros((len(N),1),np.int8)])
    U=np.round(np.clip(np.stack([V[:,3],1-V[:,4]],1),0,1)*65535).astype('<u2');I=I.astype('<u2' if len(V)<65536 else '<u4');bl=[P.tobytes(),N.tobytes(),U.tobytes(),I.tobytes()]
    if anh:bl.append(anh)
    bv=[];o=0;B=b''
    for k,x in enumerate(bl):
        d={'buffer':0,'byteOffset':len(B),'byteLength':len(x)}
        if k<3:d['target']=34962;d['byteStride']=(12,4,4)[k]
        elif k==3:d['target']=34963
        bv.append(d);B+=x+b'\0'*(-len(x)%4)
    G={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],'materials':[{'pbrMetallicRoughness':{'metallicFactor':0,**({'baseColorTexture':{'index':0}} if anh else {})}}],
       'accessors':[{'bufferView':0,'componentType':5126,'count':len(P),'type':'VEC3','min':P.min(0).tolist(),'max':P.max(0).tolist()},{'bufferView':1,'componentType':5120,'normalized':True,'count':len(P),'type':'VEC3'},{'bufferView':2,'componentType':5123,'normalized':True,'count':len(P),'type':'VEC2'},{'bufferView':3,'componentType':5123 if len(V)<65536 else 5125,'count':len(I),'type':'SCALAR'}],'bufferViews':bv,'buffers':[{'byteLength':len(B)}]}
    if anh:G['images']=[{'bufferView':4,'mimeType':'image/jpeg'}];G['textures']=[{'source':0}]
    j=json.dumps(G,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(f'{RA}/{ten}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B)
T=0
for t,co in(('quay',1536),('ben',1024),('do_pho',512)):
    a=cv2.imread(f'unity/Assets/Anh/{t}.png');cv2.imwrite(f'{RA}/{t}.jpg',cv2.resize(a,(co,co),interpolation=cv2.INTER_AREA),[1,86]);T+=os.path.getsize(f'{RA}/{t}.jpg')
    for n,(V,I) in doc(t).items():
        if '_L2' in n and t=='ben':continue
        if '_L' not in n and t=='quay' and n.startswith('quay'):continue   # bản gần nhất của web dùng mức 1
        glb(n,V,I,None);T+=os.path.getsize(f'{RA}/{n}.glb')
print('tổng',T//1024,'KB')
