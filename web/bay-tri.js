// Đồ bày trên phố: quầy chợ, dù, ghe, ghế đá, xe hủ tiếu… vẽ gộp theo loại, cùng chỗ đặt với game Unity (public/data/bay_tri.json).
// Chỗ đặt là giả lập theo thói quen của từng món, không phải vị trí khảo sát. Đồ ở chùa và bảo tàng là "đặt minh họa".
import {kit,maiCho} from './models.js';
import {InstancedMesh,Matrix4,Quaternion,Vector3,Euler,MeshLambertMaterial,Box3,TextureLoader,SRGBColorSpace,DynamicDrawUsage,NoColorSpace,FrontSide,DoubleSide} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
// món Meshy: [chiều cao m, xoay thêm]; khối của mình để cỡ thật
const CAO={'xe-hu-tieu':[2.1],'ghe-do':[.44],'chau-cay':[.95],'gio-hang':[.5],'sap-xanh':[2.6],'ba-gac':[1.5],'lu-huong':[1.9],'gom-co':[.55],'than-cong':[1.15],'tu-kinh':[1.9],'chieng':[1.9],'bon-cay':[1.5]};
const ANH=k=>/^(quay|du|bat)\d/.test(k)?'quay':/^(san|ghe)\d/.test(k)?'ben':'do_pho';
// sân chùa Vĩnh Tràng và sân bảo tàng: minh họa, không có vị trí khảo sát
const SAN={'lu-huong':[1432,833,.05,-1.57, 1459.2,750,.15,-1.6, 1470.2,934,.2,-1.6],
  'bon-cay':[1420,832,.05,0, 1444,832,.05,0, 1452,748,.15,0, 1466.5,748,.15,0],
  'ghe-da':[1414,829,.05,1.57, 1450,829,.05,1.57, 1448,752,.15,1.57, 1471,752,.15,1.57, 1458,930,.1,1.57, 1484,930,.1,1.57],
  'than-cong':[664,884,.05,-1.57],'gom-co':[668,896,.95,0],'tu-kinh':[668,892,.5,-1.57],'chieng':[671.5,889,.5,-2.4]};
export function createBayTri(scene,compileObj,redraw,nhe,veKhoi){
  const gl=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),tl=new TextureLoader,tex={},loai=new Map,cho=[];let data=null,ban=0,lx=1e9,ly=1e9,lm=-1;
  const rx=new Quaternion().setFromEuler(new Euler(Math.PI/2,0,0)),Q=new Quaternion,Z=new Vector3(0,0,1),P=new Vector3,S=new Vector3(1,1,1),MT=new Matrix4;
  fetch('/data/bay_tri.json?v='+__V__).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;const h=d.maiCho;delete d.maiCho;if(h)veMai(h);for(const k in SAN)d[k]=[...(d[k]||[]),...SAN[k]];data=d;lx=1e9;redraw()}).catch(()=>{});
  let chanMai=[];function veMai(h){const k=kit(),q=[];for(let i=0;i<h.length;i+=4)q.push(h.slice(i,i+4));chanMai=maiCho(k,q,true);veKhoi(k.done());redraw()}
  const anh=k=>tex[k]??=(t=>{t.colorSpace=SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t})(tl.load(`/models/pho/bay/${k}.jpg?v=${__V__}`,redraw));
  const url=k=>CAO[k]?`/models/pho/${k==='ba-gac'?'oto':'canh'}/${k}.glb`:`/models/pho/bay/${k}.glb`;
  function nap(ten,goc,so){const o={m:null,cho:true};loai.set(ten,o);cho.push(()=>new Promise(xong=>gl.load(url(ten.replace('~chay','_L1'))+'?v='+__V__,g=>{let n0;g.scene.updateMatrixWorld(true);g.scene.traverse(n=>{if(n.isMesh)n0??=n});const q=n0.geometry;
      const M=new Matrix4().makeRotationFromQuaternion(rx).multiply(n0.matrixWorld),b=new Box3().setFromBufferAttribute(q.attributes.position).applyMatrix4(M);
      if(CAO[goc]){const s=CAO[goc][0]/(b.max.z-b.min.z),c=b.getCenter(new Vector3);M.premultiply(new Matrix4().makeTranslation(-c.x,-c.y,-b.min.z)).premultiply(new Matrix4().makeScale(s,s,s))}
      const map=CAO[goc]?n0.material.map:anh(ANH(goc));if(map&&CAO[goc]){map.colorSpace=NoColorSpace;map.anisotropy=2;map.needsUpdate=true}
      const m=new InstancedMesh(q,new MeshLambertMaterial({map,toneMapped:false,side:CAO[goc]?FrontSide:DoubleSide}),so);m.instanceMatrix.setUsage(DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.visible=false;o.goc=M;
      compileObj(m).then(()=>{},()=>{}).finally(()=>{o.m=m;scene.add(m);lx=1e9;redraw();xong()})},undefined,()=>xong())))}
  function chay(){if(ban||!cho.length)return;ban=1;cho.shift()().finally(()=>{ban=0;setTimeout(chay,60)})}
  // gần: bản chi tiết; xa: bản rút gọn; quá xa: không vẽ
  function ve(x,y,zoom,bat=true){if(!data)return;const hien=bat&&zoom>15.6;if(!hien){for(const[t,o]of loai)if(o.m&&!t.endsWith('~chay'))o.m.visible=false;lm=0;return}
    if(lm&&Math.hypot(x-lx,y-ly)<6)return;lx=x;ly=y;lm=1;const G=nhe?14:30,X=nhe?110:230;
    for(const k in data){const a=data[k],bay=!CAO[k],xa=/^(quay|du|bat|san|ghe)\d/.test(k)?X:X*.62,mu=bay?(/^(quay|du|bat)\d/.test(k)?['_L1','_L2']:['','_L1']):[''],ds=mu.map(()=>[]);
      for(let i=0;i<a.length;i+=4){const d=Math.hypot(a[i]-x,a[i+1]-y);if(d<xa)ds[mu.length>1&&d>G?1:0].push(i)}
      mu.forEach((h,j)=>{const t=k+h;if(!ds[j].length){const o=loai.get(t);if(o?.m)o.m.visible=false;return}const o=loai.get(t);if(!o){nap(t,k,a.length/4);chay();return}if(!o.m)return;
        ds[j].forEach((i,n)=>{Q.setFromAxisAngle(Z,a[i+3]);o.m.setMatrixAt(n,MT.compose(P.set(a[i],a[i+1],a[i+2]),Q,S).multiply(o.goc))});o.m.count=ds[j].length;o.m.visible=true;o.m.instanceMatrix.needsUpdate=true})}}
  // vòng tròn cản xe quanh một điểm, dùng chung với gốc cây
  const CAN={'ghe-do':0,'gio-hang':.25,'sap-xanh':1.2,'ba-gac':.8,'bon-hoa':.6,'lu-huong':.7,'than-cong':.9,'tu-kinh':.6,'bon-cay':.6};
  let o=null;const can=(x,y)=>{if(!data)return[];if(!o){o=new Map;for(const k in data){if(/^(du|bat|san|ghe)\d/.test(k))continue;const r=CAN[k]??(k.startsWith('quay')?.72:.4);if(!r)continue;const a=data[k];for(let i=0;i<a.length;i+=4){const g=Math.floor(a[i]/8)*1e4+Math.floor(a[i+1]/8);(o.get(g)??o.set(g,[]).get(g)).push([a[i],a[i+1],r])}}for(const[x,y]of chanMai){const g=Math.floor(x/8)*1e4+Math.floor(y/8);(o.get(g)??o.set(g,[]).get(g)).push([x,y,.2])}}
    const r=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)r.push(...o.get((Math.floor(x/8)+i)*1e4+Math.floor(y/8)+j)||[]);return r};
  // ghe đang chạy trên sông: dùng đúng mẫu ghe gỗ đang neo ở bến (mũi hướng +x)
  const so=[0,0,0];const ghe={moi(){so.fill(0)},them(i,x,y,z,h,c,v){if(!data)return false;const t='ghe'+i+'~chay',o=loai.get(t);if(!o){nap(t,t,60);chay();return false}if(!o.m)return false;if(so[i]>=60)return true;Q.setFromAxisAngle(Z,h);const k=c*(.3+.7*v);o.m.setMatrixAt(so[i]++,MT.compose(P.set(x,y,z),Q,S.set(k,k,k)).multiply(o.goc));S.set(1,1,1);return true},xong(){so.forEach((n,i)=>{const m=loai.get('ghe'+i+'~chay')?.m;if(m){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}})}};
  return{ve,can,ghe,dem:()=>[...loai.values()].reduce((s,o)=>s+(o.m?.visible?o.m.count:0),0)};
}
