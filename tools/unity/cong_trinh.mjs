// Chuyển công trình Blender ở khu 30/4 và Trưng Trắc (.glb của bản đồ web) thành khối + ảnh cho game.
// Cần thư viện như tools/nen_cong_trinh.mjs. Chạy: node tools/unity/cong_trinh.mjs
import fs from 'node:fs';import sharp from 'sharp';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize,weld} from '@gltf-transform/functions';import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder}),D='unity/Assets/';
const mf=JSON.parse(fs.readFileSync('public/models/manifest.json')),M=mf.models||mf,ra=[],so=n=>{const b=Buffer.alloc(4);b.writeInt32LE(n);return b};
for(const ten of['tinhUy','nganHang','buuDien','nhaCo304','rapDinhTuong']){
  const d=await io.read('public/models/'+ten+'.glb');await d.transform(dequantize(),weld());const e=M[ten],C=Math.cos(e.rotZ),S=Math.sin(e.rotZ),v=[],t=[];
  for(const nut of d.getRoot().listNodes())for(const p of nut.getMesh()?.listPrimitives()||[]){const W=nut.getWorldMatrix(),P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),g=v.length/15,q=[],n=[],u=[];
    for(let i=0;i<P.getCount();i++){P.getElement(i,q);N.getElement(i,n);U.getElement(i,u);
      const w=[0,1,2].map(k=>W[k]*q[0]+W[4+k]*q[1]+W[8+k]*q[2]+W[12+k]),h=[0,1,2].map(k=>W[k]*n[0]+W[4+k]*n[1]+W[8+k]*n[2]),l=Math.hypot(...h)||1;
      // glTF (x phải, y lên, z trước) -> bản đồ (x trước, y phải, z lên), rồi xoay và đặt như manifest
      v.push(e.x+w[2]*C-w[0]*S,e.y+w[2]*S+w[0]*C,(e.z||0)+w[1],u[0],1-u[1],0,0,(h[2]*C-h[0]*S)/l,(h[2]*S+h[0]*C)/l,h[1]/l,0,1,1,1,1)}
    for(const i of p.getIndices().getArray())t.push(g+i)}
  const a=Buffer.from(new Float32Array(v).buffer),b=Buffer.from(new Int32Array(t).buffer),c=Buffer.from(ten);ra.push(so(c.length),c,so(v.length/15),so(t.length),a,b);
  await sharp(d.getRoot().listTextures()[0].getImage()).resize(1024,1024).png().toFile(D+'Anh/'+ten+'.png');console.log(ten,v.length/15,t.length/3)}
fs.writeFileSync(D+'DuLieu/cong_trinh.bytes',Buffer.concat([so(5),...ra]));
