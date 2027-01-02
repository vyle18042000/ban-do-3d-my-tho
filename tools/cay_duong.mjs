// Hàng cây dọc các đường chính. Đường nào có cây, dáng cây và độ rậm: xem ảnh Wikimedia Commons (panoramio, CC BY 3.0, 2014-2016) từng đường.
// Từng vị trí gốc cây là giả lập theo khoảng cách ước lượng, không phải số đo. Ghi public/data/cay_duong.bin (cùng dạng trees.bin).
// Chạy: node tools/cay_duong.mjs
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';import esbuild from 'esbuild';
// tên: [loại (0 tán tròn, 2 thân cao), cách nhau m, cỡ nhỏ nhất, cỡ lớn nhất, tỉ lệ còn cây]
const DUONG={'Hùng Vương':[2,13,.85,1.1,.8],'Đường Hùng Vương':[2,13,.85,1.1,.8],'Nguyễn Trãi':[2,11,.8,1.05,.75],'Lê Lợi':[0,11,.9,1.3,.8],'Lê Đại Hành':[0,12,1.15,1.5,.8],'Đường Nam Kỳ Khởi Nghĩa':[0,11,1.05,1.4,.8],'Đinh Bộ Lĩnh':[0,16,1.05,1.45,.65],'Đường Ấp Bắc':[0,15,.75,1.05,.65],'Ấp Bắc':[0,15,.75,1.05,.65],'30 Tháng 4':[0,14,.95,1.3,.75]};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cay-'));await esbuild.build({entryPoints:['web/life-worker.js'],bundle:true,format:'esm',platform:'node',outfile:tmp+'/k.mjs',define:{__V__:'"x"'},logLevel:'error'});
globalThis.fetch=async u=>{const b=fs.readFileSync('public'+u.split('?')[0]);return{ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
globalThis.onmessage=null;const cho=new Map;let so=0;globalThis.postMessage=m=>{const[a,b]=cho.get(m.id);m.error?b(Error(m.error)):a(m.r)};await import(pathToFileURL(tmp+'/k.mjs'));
const hoi=(op,n)=>new Promise((a,b)=>{cho.set(++so,[a,b]);globalThis.onmessage({data:{id:so,op,n}})});
const idx=await hoi('idx'),g=await hoi('graph'),{E,P,RW,RH,N}=g;let hat=2027;const R=()=>{hat=hat*1664525+1013904223>>>0;return hat/4294967296};
const o=(x,y,l)=>Math.floor(x/l)*1e5+Math.floor(y/l),luoi=new Map,nga=new Map;
for(let e=0;e<E.length/7;e++){if(E[e*7+2]>9)continue;const st=E[e*7+4],ct=E[e*7+5];for(let j=0;j<ct-1;j++){const a=(st+j)*4,l=Math.hypot(P[a+4]-P[a],P[a+5]-P[a+1]);for(let t=0;t<=l;t+=10){const k=o(P[a]+(P[a+4]-P[a])*t/(l||1),P[a+1]+(P[a+5]-P[a+1])*t/(l||1),20);const L=luoi.get(k)??luoi.set(k,[]).get(k);if(!L.some(q=>q[1]===a))L.push([e,a])}}for(const n of[E[e*7],E[e*7+1]])nga.set(n,(nga.get(n)||0)+1)}
const nut=[...nga].filter(q=>q[1]>2).map(q=>[N[q[0]*2],N[q[0]*2+1]]),nutL=new Map;for(const q of nut){const k=o(...q,20);(nutL.get(k)??nutL.set(k,[]).get(k)).push(q)}
const quanh=(m,x,y)=>{const r=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)r.push(...m.get((Math.floor(x/20)+i)*1e5+Math.floor(y/20)+j)||[]);return r};
const den=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));return Math.hypot(a+u*t-x,b+v*t-y)};
const trenDuong=(x,y,l)=>quanh(luoi,x,y).some(([e,a])=>den(x,y,P[a],P[a+1],P[a+4],P[a+5])<RW[e]/2+l);
const nha=new Map,cells=new Map;idx.forEach((c,i)=>cells.set(c[0]+'_'+c[1],i));
const trongNha=async(x,y,l)=>{for(const[i,j]of new Set([[-2,0],[2,0],[0,-2],[0,2]].map(([i,j])=>Math.floor((x+i)/1e3)+'_'+Math.floor((y+j)/1e3))).values().map(s=>s.split('_').map(Number))){const n=cells.get(i+'_'+j);if(n===undefined)continue;if(!nha.has(n)){const w=await hoi('wall',n),L=new Map;for(let q=0;q<w.length;){const m=w[q++];q++;const p=[];for(let k=0;k<m;k++,q+=2)p.push([w[q],w[q+1]]);const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);for(let a=Math.floor((Math.min(...xs)-3)/20);a<=Math.floor((Math.max(...xs)+3)/20);a++)for(let b=Math.floor((Math.min(...ys)-3)/20);b<=Math.floor((Math.max(...ys)+3)/20);b++){const k=a*1e5+b;(L.get(k)??L.set(k,[]).get(k)).push(p)}}nha.set(n,L)}
  for(const p of nha.get(n).get(o(x,y,20))||[]){let c=false;for(let a=0,b=p.length-1;a<p.length;b=a++){if(den(x,y,...p[a],...p[b])<l)return true;if((p[a][1]>y)!==(p[b][1]>y)&&x<(p[b][0]-p[a][0])*(y-p[a][1])/(p[b][1]-p[a][1])+p[a][0])c=!c}if(c)return true}}return false};
const ra=[],dem={},co=(x,y,l)=>ra.some(q=>Math.hypot(q[0]-x,q[1]-y)<l);
for(let e=0;e<E.length/7;e++){const t=g.names[E[e*7+6]],K=DUONG[t];if(!K||E[e*7+2]>6)continue;const st=E[e*7+4],ct=E[e*7+5],len=P[(st+ct-1)*4+3];if(len<6)continue;
  for(const s of[-1,1])for(let d=K[1]*(.2+R()*.5);d<len;d+=K[1]*(.88+R()*.26)){let j=0;while(j<ct-2&&P[(st+j+1)*4+3]<d)j++;const a=(st+j)*4,l=P[a+7]-P[a+3]||1,u=(P[a+4]-P[a])/l,v=(P[a+5]-P[a+1])/l,w=RW[e]/2+Math.min(1.1,Math.max(.6,RH[e]*.4)),x=P[a]+u*(d-P[a+3])-v*w*s,y=P[a+1]+v*(d-P[a+3])+u*w*s;
    if(R()>K[4]||Math.hypot(x,y)>6500||P[a+2]>.4)continue;if(trenDuong(x,y,.45)||quanh(nutL,x,y).some(q=>Math.hypot(q[0]-x,q[1]-y)<11)||co(x,y,K[1]*.62)||await trongNha(x,y,.9))continue;
    // phía trong của đường đôi là dải phân cách, đã có cây riêng
    if([8,12,16,20].some(k=>quanh(luoi,x-v*k*s,y+u*k*s).some(([f,b])=>f!==e&&g.names[E[f*7+6]]===t&&den(x-v*k*s,y+u*k*s,P[b],P[b+1],P[b+4],P[b+5])<3)))continue;
    {const tron=/Hùng Vương/.test(t)&&R()<.45;ra.push([x,y,tron?0:K[0],(K[2]+R()*(K[3]-K[2]))*(tron?1.35:1)])};dem[t]=(dem[t]||0)+1}}
// quảng trường tượng Thủ Khoa Huân: cây tán tròn hai bên bệ (ảnh curid 60709896)
for(const[x,y,s]of[[847,-295,.62],[866,-294,.62],[870,-284,.55],[862,-300,.66],[846,-287,.5]])if(!trenDuong(x,y,.6))ra.push([x,y,0,s]);
// vườn chùa Vĩnh Tràng: ảnh Commons cho thấy sân nhiều cây tán tròn xen cau vua; vị trí từng cây là giả lập
const loiDi=(x,y)=>{for(let e=0;e<E.length/7;e++){const st=E[e*7+4],ct=E[e*7+5];for(let j=0;j<ct-1;j++){const a=(st+j)*4;if(Math.abs(P[a]-x)>120||Math.abs(P[a+1]-y)>120)continue;if(den(x,y,P[a],P[a+1],P[a+4],P[a+5])<RW[e]/2+.9)return true}}return false};
let vuon=0;for(let i=0;i<1500;i++){const x=1385+R()*100,y=728+R()*120;if(Math.hypot(x-1460,y-766)<21||Math.hypot(x-1432,y-858)<27||x>1458&&y>785||Math.hypot(x-1452,y-722)<18||co(x,y,8.5)||loiDi(x,y)||await trongNha(x,y,2.5))continue;const cau=R()<.16;ra.push([x,y,cau?1:0,cau?.8+R()*.2:.6+R()*.5]);if(++vuon>=70)break}
console.log('vườn chùa',vuon);
ra.sort((a,b)=>Math.floor(a[0]/250)*1e4+Math.floor(a[1]/250)-Math.floor(b[0]/250)*1e4-Math.floor(b[1]/250));
const n=ra.length,b=Buffer.alloc(n*6);ra.forEach((q,i)=>{b.writeInt16LE(Math.round(q[0]*2),i*4);b.writeInt16LE(Math.round(q[1]*2),i*4+2);b[n*4+i*2]=q[2];b[n*4+i*2+1]=Math.round(q[3]*100)});fs.writeFileSync('public/data/cay_duong.bin',b);console.log('cây đường',n,dem);process.exit(0);
