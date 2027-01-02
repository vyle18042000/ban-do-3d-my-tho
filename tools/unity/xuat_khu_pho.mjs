// Cắt khu chợ Mỹ Tho, kênh Bảo Định, Cầu Quay từ dữ liệu bản đồ thành khối 3D cho game Unity.
// Chạy: node tools/unity/xuat_khu_pho.mjs  (ghi vào unity/Assets/DuLieu và public/game/khu.json)
import * as esbuild from 'esbuild';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
import {canhDuong,PHO} from './pho_that.mjs';import {dungPho} from './dung_pho.mjs';import {dungHe} from './via_he.mjs';
const cdt2d=createRequire(import.meta.url)('cdt2d');
const CHOI=[490,1170,-300,450],XEM=[CHOI[0]-170,CHOI[1]+170,CHOI[2]-170,CHOI[3]+170],O=130;
const trong=(x,y,b=XEM)=>x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3];
// dùng lại đúng mã dựng hình của bản đồ
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'khu-'));
fs.writeFileSync('web/.xuat-tam.js',`export * as M from './models.js';export {LANDMARKS,fences} from './landmarks.js';export {rail} from './shore.js';import './life-worker.js';`);
try{await esbuild.build({entryPoints:['web/.xuat-tam.js'],bundle:true,format:'esm',platform:'node',outfile:tmp+'/k.mjs',plugins:[{name:'ex',setup(b){b.onLoad({filter:/life-worker\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+'\nglobalThis.BO_NHA=EX;',loader:'js'}))}}],define:{__V__:'"x"'},logLevel:'error'})}finally{fs.rmSync('web/.xuat-tam.js')}
globalThis.fetch=async u=>{if(u.includes('pho_that'))return{ok:true,json:async()=>({n:{},e:{},b:[]})};const b=fs.readFileSync('public'+u.split('?')[0]);return{ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
globalThis.onmessage=null;const cho=new Map;let so=0;globalThis.postMessage=m=>{const[a,b]=cho.get(m.id);m.error?b(Error(m.error)):a(m.r)};
const {M,LANDMARKS,fences,rail}=await import(pathToFileURL(tmp+'/k.mjs'));
const hoi=(op,n)=>new Promise((a,b)=>{cho.set(++so,[a,b]);globalThis.onmessage({data:{id:so,op,n}})});
const idx=await hoi('idx'),g=await hoi('graph');

// Cầu Quay trong game: hạ 1,3 m và dốc ngắn 13 m để không đè lên ngã tư ven kênh. Giữ khớp với KhuPho.Cao trong Unity.
const HA=1.3,DC=2.4,DOC=13,uv=(x,y)=>{const a=x-942.5,b=y-93.5,c=Math.cos(-.08),s=Math.sin(-.08);return[a*c+b*s,b*c-a*s]},cz=u=>{u=Math.abs(u);return u<32?DC:u<32+DOC?DC*(.5+.5*Math.cos((u-32)/DOC*Math.PI)):0};
for(let i=0;i<g.P.length;i+=4){const[u,v]=uv(g.P[i],g.P[i+1]);if(Math.abs(u)<60&&Math.abs(v)<14)g.P[i+2]=Math.abs(v)<5.5?cz(u):Math.abs(u)>39?cz(u)*Math.max(0,1-(Math.abs(v)-5.5)/3):0}
const nuoc=JSON.parse(fs.readFileSync('public/data/water.json')).water.map(p=>p.map(r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push([r[i]/10,r[i+1]/10]);return o}));
const trongVong=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>y)!==(r[j][1]>y)&&x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c};
const laNuoc=(x,y)=>nuoc.some(p=>trongVong(p[0],x,y)&&!p.slice(1).some(r=>trongVong(r,x,y)));
// ---- canh tim đường và bề rộng theo Street View
const nhaDs=[];for(let n=0;n<idx.length;n++){const ox=idx[n][0]*1e3,oy=idx[n][1]*1e3;if(ox+1000<XEM[0]||ox>XEM[1]||oy+1000<XEM[2]||oy>XEM[3])continue;const w=await hoi('wall',n);for(let i=0;i<w.length;){const m=w[i++];i++;const p=[];for(let k=0;k<m;k++,i+=2)p.push([w[i],w[i+1]]);if(p.some(q=>trong(...q)))nhaDs.push(p)}}
const CHO=(()=>{const C=Math.cos(-.06),S=Math.sin(-.06);return[[-26.5,-21.5],[26.5,-21.5],[26.5,21.5],[-26.5,21.5]].map(([u,v])=>[869+u*C-v*S,253+u*S+v*C])})();
const that=canhDuong(g,[...nhaDs,CHO],laNuoc,(x,y)=>trong(x,y));
if(process.env.SO){fs.writeFileSync(process.env.SO,JSON.stringify({nha:nhaDs,cho:CHO,nuoc:nuoc.map(p=>p[0]).filter(r=>r.some(q=>trong(...q))),c:that.C.filter(d=>d.K).map(d=>({t:d.ten,c:d.c,w:d.w,he:d.he,p:d.p,cu:d.cu})),bo:[...that.bo]}));process.exit(0)}
const boNha=new Set([...that.bo].filter(a=>a[1]>3).map(a=>a[0]));for(const i of boNha)if(nhaDs[i]){const p=nhaDs[i],x=p.reduce((s,q)=>s+q[0],0)/p.length,y=p.reduce((s,q)=>s+q[1],0)/p.length;BO_NHA.push([x-.06,x+.06,y-.06,y+.06])}
// số liệu đường thật cho bản đồ web: tim đường đã canh, bề rộng, vỉa hè, chất liệu (đơn vị như graph.json)
{const CV=40075016.686*Math.cos(10.355*Math.PI/180),my=la=>(1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2,lo=x=>Math.round((.36+x/CV*360)*1e6),la=y=>Math.round((Math.atan(Math.sinh(Math.PI*(1-2*(my(10.355)-y/CV))))*180/Math.PI-10)*1e6),n={},e={},GA=.06;
  const gon=p=>{const r=[p[0]];for(let i=1;i<p.length-1;i++){const a=r[r.length-1],b=p[i],c=p[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/l>GA||l>45)r.push(b)}r.push(p[p.length-1]);return r};
  for(const d of that.C){if(!d.p.length||!d.cu.some(q=>trong(...q,[480,1340,-240,620])))continue; /* ngoài khu chợ chưa đối chiếu từng phố: bản đồ web giữ dáng đường chung */ const doi=d.p.length!==d.cu.length||d.p.some((q,k)=>Math.hypot(q[0]-d.cu[k][0],q[1]-d.cu[k][1])>.05);if(!d.K&&!doi)continue;const p=gon(d.p);for(const[v,q]of[[d.a,d.p[0]],[d.b,d.p[d.p.length-1]]])n[v]=[lo(q[0]),la(q[1])];e[d.e]=[d.K?Math.round(d.w*10):0,Math.round(d.he*10),d.K?d.K.mat+(d.K.bt?4:0)+(d.K.vach?8:0):0,...p.slice(1,-1).flatMap(q=>[lo(q[0]),la(q[1])])]}
  const b=[...boNha].map(i=>nhaDs[i]).filter(Boolean).map(p=>['0','1'].map(k=>Math.round(p.reduce((s,q)=>s+q[+k],0)/p.length*10)/10));
  fs.writeFileSync('public/data/pho_that.json',JSON.stringify({n,e,b}));console.log('đường thật cho bản đồ',Object.keys(e).length,'nhà bỏ',b.length)}
const denCu=g.lamps.slice(),RW=e=>that.C[e].w,RH=e=>that.C[e].K?that.C[e].he:0;
for(let i=0;i<g.lamps.length;i+=4){const m=that.doi(g.lamps[i],g.lamps[i+1]);if(m.q>14||m.d.K.giu)continue;const n=that.phap(m.d.p,m.k),c=m.d.cu[m.k],s=(g.lamps[i]-c[0])*n[0]+(g.lamps[i+1]-c[1])*n[1]>0?1:-1,t=(g.lamps[i]-c[0])*n[1]-(g.lamps[i+1]-c[1])*n[0],o=m.d.w/2+.45;g.lamps[i]=m.d.p[m.k][0]+n[0]*o*s+n[1]*t;g.lamps[i+1]=m.d.p[m.k][1]+n[1]*o*s-n[0]*t}
for(let i=0;i<g.sig.length;i+=7){const m=that.doi(g.sig[i],g.sig[i+1]);if(m.q<20){g.sig[i]+=m.dx;g.sig[i+1]+=m.dy;if((m.d.c<6))g.sig[i+4]=m.d.w}}
g.E=that.E;g.P=that.P;g.N=that.N;
// ---- gom tam giác theo ô O mét để Unity bỏ bớt phần khuất
const ra=[];
const lo=(ten)=>{const T=new Map;return{them(v,tri){const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3;if(!trong(cx,cy))return;const k=Math.floor(cx/O)+'_'+Math.floor(cy/O);let t=T.get(k);if(!t)T.set(k,t={m:new Map,v:[],i:[]});for(let a=0;a<3;a++){const q=v[a],s=q.map(z=>z.toFixed(3)).join();let j=t.m.get(s);if(j===undefined){j=t.v.length;t.m.set(s,j);t.v.push(q)}t.i.push(j)}},xong(){for(const[k,t]of T)ra.push({ten:ten+'_'+k,v:t.v,i:t.i})}}};
// đỉnh: x,y,z | uv0 (4) | uv1 (4) | màu (4)
const nha=lo('nha');
for(let n=0;n<idx.length;n++){const ox=idx[n][0]*1e3,oy=idx[n][1]*1e3;if(ox+1000<XEM[0]-50||ox>XEM[1]+50||oy+1000<XEM[2]-50||oy>XEM[3]+50)continue;const c=await hoi('cell',n);
  const d=j=>[ox+c.P[j*3],oy+c.P[j*3+1],c.P[j*3+2],c.T[j*2]/20,c.T[j*2+1]/20,c.K[j*4+3],0,0,0,0,0,c.K[j*4]/255,c.K[j*4+1]/255,c.K[j*4+2]/255,1];
  for(let i=0;i<c.I.length;i+=3){const t=[d(c.I[i]),d(c.I[i+1]),d(c.I[i+2])];nha.them(t,t)}}
nha.xong();

// ---- vật thể dựng bằng kit()
const vat=lo('vat'),cay=lo('cay');
const dat=(l,geo,x,y,z,a,s=1)=>{const p=geo.attributes.position.array,c=geo.attributes.aCol.array,u=geo.attributes.aUv.array,nn=geo.attributes.aN.array,C=Math.cos(a),S=Math.sin(a);
  for(let i=0;i<p.length/3;i+=3){const t=[0,1,2].map(k=>{const j=i+k,X=p[j*3]*s,Y=p[j*3+1]*s,nx=nn[j*3],ny=nn[j*3+1];return[x+X*C-Y*S,y+X*S+Y*C,z+p[j*3+2]*s,u[j*2],u[j*2+1],c[j*4+3],0,nx*C-ny*S,ny*C+nx*S,nn[j*3+2],0,c[j*4],c[j*4+1],c[j*4+2],1]});l.them(t,t)}};
for(const[ten,f,x,y,a]of LANDMARKS)if(ten!=='choMyTho'&&ten!=='cauQuay'&&trong(x,y)){const o=f();if(ten==='cauQuay'){const p=o.attributes.position.array;for(let i=0;i<p.length;i+=9)if(Math.abs(p[i])>32.3)for(let j=0;j<9;j++)p[i+j]=0}dat(vat,o,x,y,ten==='cauQuay'?-HA:0,a)}
{const k=M.kit();for(const q of g.rail)rail(k,q);fences(k,g.fen);dat(vat,k.done(),0,0,0,0)}
{const den=M.lamp();for(let i=0;i<g.lamps.length;i+=4){const[u,v]=uv(g.lamps[i],g.lamps[i+1]);if(Math.abs(u)<50&&Math.abs(v)<7.5)continue;dat(vat,den,g.lamps[i],g.lamps[i+1],0,g.lamps[i+3])}}
{const k=M.kit(),w=[.95,.95,.93],q=g.sig;for(let i=0;i<q.length;i+=7){const a=q[i+2],c=Math.cos(a),s=Math.sin(a),hw=q[i+4]/2,o=q[i+6],bx=q[i]+s*o,by=q[i+1]-c*o,p=(u,v)=>[bx+c*u-s*v,by+s*u+c*v,.055];for(let v=-hw+.35;v<hw-.55;v+=1)k.quad(p(-3.5,v),p(-.55,v),p(-.55,v+.52),p(-3.5,v+.52),w)}dat(vat,k.done(),0,0,0,0)}
// dốc Cầu Quay phủ mặt phẳng trơn lên các bậc của mô hình
{const k=M.kit(),h=u=>cz(u)-.06,c=[.52,.52,.51],b=[.72,.71,.67];for(const s of[-1,1])for(let i=0;i<DOC;i++){const a=32+i,d=a+1;k.quad([s*a,-5,h(a)],[s*d,-5,h(d)],[s*d,5,h(d)],[s*a,5,h(a)],c,18);for(const o of[-5,5]){k.quad([s*a,o,0],[s*d,o,0],[s*d,o,h(d)],[s*a,o,h(a)],b,18);if(i<8)for(const q of[-.12,.12])k.quad([s*a,o+q,h(a)],[s*d,o+q,h(d)],[s*d,o+q,h(d)+.7],[s*a,o+q,h(a)+.7],b,12);if(i<8)k.quad([s*a,o-.12,h(a)+.7],[s*d,o-.12,h(d)+.7],[s*d,o+.12,h(d)+.7],[s*a,o+.12,h(a)+.7],b,12)}}
  // trụ đầu lan can sọc chéo đỏ trắng (ảnh khách đăng Facebook 9/2026, chỉ xem)
  for(const s of[-1,1])for(const o of[-5,5]){const z0=h(40),z1=z0+1.15,e=.2,x0=s*39.9,x1=s*40.5,zc=(z,q)=>Math.min(z1,Math.max(z0,z+q*.26)),V=[[x0,o-e,0],[x1,o-e,1],[x1,o+e,1],[x0,o+e,0]];for(let j=-1;j<6;j++){const a=z0+j*.23,d=a+.23,c=j%2?[.72,.13,.1]:[.94,.93,.9];V.forEach((A,n)=>{const B=V[(n+1)%4];k.quad([A[0],A[1],zc(a,A[2]+(A[1]>o?.6:0))],[B[0],B[1],zc(a,B[2]+(B[1]>o?.6:0))],[B[0],B[1],zc(d,B[2]+(B[1]>o?.6:0))],[A[0],A[1],zc(d,A[2]+(A[1]>o?.6:0))],c)})}k.quad([x0,o-e,z1],[x1,o-e,z1],[x1,o+e,z1],[x0,o+e,z1],[.94,.93,.9])}
  dat(vat,k.done(),942.5,93.5,0,-.08)}
// rào chắn nơi đường đi ra khỏi khu chơi
const rao=[];{const k=M.kit();for(let e=0;e<g.E.length/7;e++){if(g.E[e*7+2]>8)continue;const st=g.E[e*7+4],ct=g.E[e*7+5],w=RW(e)/2+.6;for(let j=0;j<ct-1;j++){const A=(st+j)*4,a=[g.P[A],g.P[A+1]],b=[g.P[A+4],g.P[A+5]];if(trong(...a,CHOI)===trong(...b,CHOI))continue;let t0=0,t1=1;for(let n=0;n<20;n++){const t=(t0+t1)/2,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;trong(x,y,CHOI)===trong(...a,CHOI)?t0=t:t1=t}const x=a[0]+(b[0]-a[0])*t0,y=a[1]+(b[1]-a[1])*t0,l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/l,v=(b[0]-a[0])/l,n=Math.max(2,Math.round(w*2/.8));
  for(let i=0;i<n;i++)for(const z of[.55,1]){const s0=-w+i/n*2*w,s1=s0+2*w/n,c=i%2?[.95,.94,.9]:[.86,.2,.16];for(const o of[-.05,.05])k.quad([x+u*s0+v*o,y+v*s0-u*o,z-.14],[x+u*s1+v*o,y+v*s1-u*o,z-.14],[x+u*s1+v*o,y+v*s1-u*o,z+.14],[x+u*s0+v*o,y+v*s0-u*o,z+.14],c)}
  for(const s of[-w,w])k.box(x+u*s,y+v*s,.6,.14,.14,1.2,'#5b6468');rao.push([x+u*-w,y+v*-w,x+u*w,y+v*w])}}dat(vat,k.done(),0,0,0,0)}
// ---- vỉa hè nhô cao, cắt theo lòng đường để có bó vỉa thật
const he=dungHe({M,that,g,RW,RH,trong,CHOI,laNuoc});dat(vat,he.da,0,0,0,0);he.mat(lo('viahe'));console.log('vỉa hè',he.so);
const pho=dungPho({M,caoHe:he.cao,that,nhaDs,boNha,g,laNuoc,trong,CHOI,nha:lo('nha_moi'),bien:lo('bien'),day:lo('day'),dat,vat});
{const bon=(x,y)=>{const X=x-942.5,Y=y-93.5,u=X*.9968-Y*.0799,v=Math.abs(X*.0799+Y*.9968);return u>-41.2&&u<-35&&v>6.5&&v<13.4};// chừa lối ra vào cửa đông và cổng tây chợ
  const cua=(x,y)=>{const X=x-869,Y=y-253,u=X*.9982-Y*.06,v=X*.06+Y*.9982;return Math.abs(v)<4.4&&Math.abs(u)>24&&Math.abs(u)<36},bo=q=>bon(q[0],q[1])||cua(q[0],q[1]);
  const mat=pho.quay.filter(q=>cua(q[0],q[1]));pho.do=pho.do.filter(q=>!bo(q));pho.quay=pho.quay.filter(q=>!bo(q));pho.thanh=pho.thanh.filter(t=>!mat.some(q=>Math.hypot(q[0]-t[0],q[1]-t[1])<.05));console.log('bỏ sạp chắn cửa chợ',mat.length)}
vat.xong();
const tb=fs.readFileSync('public/data/trees.bin'),nt=tb.length/6,thanh=[];for(let i=0;i<nt;i++){const x=tb.readInt16LE(i*4)/2,y=tb.readInt16LE(i*4+2)/2,t=tb[nt*4+i*2],s=tb[nt*4+i*2+1]/100;if(!s||!trong(x,y)||pho.trenDuong(x,y,.3)||[[505,606,-242,-165],[630,704,-256,-172],[708,762,-256,-222]].some(r=>x>r[0]&&x<r[1]&&y>r[2]&&y<r[3]))continue;dat(cay,M.tree(t,!trong(x,y,CHOI)),x,y,0,i*1.7%6.28,s);thanh.push([x,y,.25*s])}
pho.cay(cay,thanh);
cay.xong();

// ---- mặt đường và vỉa hè (theo web/roads.js)
const {E,P,W,N,own}=g,ne=E.length/7,div=new Set(own),deg=new Uint8Array(N.length/2),wid=new Float32Array(N.length/2),wa=new Float32Array(N.length/2),hn=new Float32Array(N.length/2).fill(9),mn=new Float32Array(N.length/2),bn=new Uint8Array(N.length/2).fill(1),zz=new Float32Array(N.length/2);
for(let e=0;e<ne;e++){const c=E[e*7+2],st=E[e*7+4],ct=E[e*7+5];for(const[v,z]of[[E[e*7],P[st*4+2]],[E[e*7+1],P[(st+ct-1)*4+2]]]){const w=RW(e)/2,he=RH(e),K=that.C[e].K;if(c<8)deg[v]++;if(w>wid[v]&&c<10)wid[v]=w;if(c<8&&w>wa[v])wa[v]=w;if(he>0){hn[v]=Math.min(hn[v],he);mn[v]=K.mat}else if(c<7)hn[v]=Math.min(hn[v],.01);if(c<8&&!K?.bt)bn[v]=0;zz[v]=z}}
{const walk=false,l=lo('duong');
  const cao=(z,c)=>z+(z>.3?.07:walk?.02:.035+(8-Math.min(8,c))*.0025),D=(x,y,z,c,r,q)=>[x,y,cao(z,c),...r,...q,1,1,1,1];
  for(let d=0;d<deg.length;d++){if(!(walk?wa[d]&&hn[d]<9&&hn[d]>.1:wid[d])||zz[d]>.05||!trong(N[d*2],N[d*2+1]))continue;const h=walk?wa[d]:wid[d],o=walk?h+hn[d]:h,cl=wa[d]?(bn[d]?8:4):8,x=N[d*2],y=N[d*2+1],q=[cl+.2,walk?mn[d]:1,0,0],m=D(x,y,zz[d],cl-.5,[0,0,walk?h:h+2,0],q),R=k=>{const a=k/16*6.28319;return D(x+Math.cos(a)*o,y+Math.sin(a)*o,zz[d],cl-.5,walk?[o,a*o,h,0]:[0,0,h+2,0],q)};for(let k=0;k<16;k++){const t=[m,R(k),R(k+1)];l.them(t,t)}}
  for(let e=0;e<ne;e++){if(E[e*7+5]<2)continue;const c=E[e*7+2],f=E[e*7+3],st=E[e*7+4],ct=E[e*7+5],h=RW(e)/2,K=that.C[e].K,he=RH(e),L=P[(st+ct-1)*4+3];let hi=false,gan=false;for(let k=0;k<ct;k++){if(P[(st+k)*4+2]>.3)hi=true;if(trong(P[(st+k)*4],P[(st+k)*4+1]))gan=true}if(!gan||walk&&(hi||!he))continue;
    const one=(f&24)!==24&&c<6,half=one&&div.has(e),out=f&8?1:-1,j=k=>{const w=E[e*7+k];return deg[w]>2?wa[w]+1.6:0},cv=!K?c:K.bt?8:K.vach?Math.min(c,4):6,rn=e*.6180339%1,q=[cv+rn*(cv===6?.42:.98),walk?K.mat:one&&!PHO[that.C[e].ten]?1:0,j(0),j(1)],hl=walk?h+(half&&out>0?.3:he):h,hr=walk?h+(half&&out<0?.3:he):h;let tr=null;
    for(let k=0;k<ct;k++){const p=(st+k)*4,A=(st+Math.max(0,k-1))*4,B=(st+Math.min(ct-1,k+1))*4;let dx=P[B]-P[A],dy=P[B+1]-P[A+1];const s=Math.hypot(dx,dy)||1;dx/=s;dy/=s;let mt=1;if(k&&k<ct-1){const ux=P[B]-P[p],uy=P[B+1]-P[p+1],ul=Math.hypot(ux,uy)||1;mt=Math.min(1.6,1/Math.max(.5,(ux*dx+uy*dy)/ul))}
      const a=D(P[p]-dy*hl*mt,P[p+1]+dx*hl*mt,P[p+2],c,[hl,P[p+3],h,L],q),b=D(P[p]+dy*hr*mt,P[p+1]-dx*hr*mt,P[p+2],c,[-hr,P[p+3],h,L],q);if(tr){let t=[tr[0],tr[1],a];l.them(t,t);t=[tr[1],b,a];l.them(t,t)}tr=[a,b]}}
  l.xong()}

// ---- đất, bờ kè, mặt nước: chia tam giác theo bờ nước thật
const cat=(a,b)=>{let t0=0,t1=1;const d=[b[0]-a[0],b[1]-a[1]];for(const[p,q]of[[-d[0],a[0]-XEM[0]],[d[0],XEM[1]-a[0]],[-d[1],a[1]-XEM[2]],[d[1],XEM[3]-a[1]]]){if(!p){if(q<0)return null;continue}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r)}return t0<t1?[[a[0]+d[0]*t0,a[1]+d[1]*t0],[a[0]+d[0]*t1,a[1]+d[1]*t1]]:null};
const pt=[],ma=new Map,them=p=>{const k=p[0].toFixed(2)+','+p[1].toFixed(2);if(!ma.has(k)){ma.set(k,pt.length);pt.push([+p[0].toFixed(2),+p[1].toFixed(2)])}return ma.get(k)},canh=[],bo=[];
for(const p of nuoc)for(const r of p)for(let i=0;i<r.length;i++){const s=cat(r[i],r[(i+1)%r.length]);if(!s||Math.hypot(s[0][0]-s[1][0],s[0][1]-s[1][1])<.02)continue;const a=them(s[0]),b=them(s[1]);if(a!==b){canh.push([a,b]);bo.push(s)}}
for(const p of[[XEM[0],XEM[2]],[XEM[1],XEM[2]],[XEM[1],XEM[3]],[XEM[0],XEM[3]]])them(p);
for(const[ax,v]of[[0,XEM[0]],[0,XEM[1]],[1,XEM[2]],[1,XEM[3]]]){const l=pt.map((p,i)=>i).filter(i=>Math.abs(pt[i][ax]-v)<.02).sort((a,b)=>pt[a][1-ax]-pt[b][1-ax]);for(let i=1;i<l.length;i++)canh.push([l[i-1],l[i]])}
const tam=cdt2d(pt,canh,{exterior:false}),dd=lo('dat'),nn=lo('nuoc'),ke=lo('vat_ke');
const chia=(l,t,z,uv)=>{const s=Math.max(...[0,1,2].map(i=>Math.hypot(t[i][0]-t[(i+1)%3][0],t[i][1]-t[(i+1)%3][1])));if(s>O){const k=[0,1,2].reduce((m,i)=>Math.hypot(t[i][0]-t[(i+1)%3][0],t[i][1]-t[(i+1)%3][1])>=s?i:m,0),a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];chia(l,[a,m,c],z);chia(l,[m,b,c],z);return}const v=t.map(p=>[p[0],p[1],z,0,0,0,0,0,0,0,0,1,1,1,1]);l.them(v,v)};
for(const t of tam){const q=t.map(i=>pt[i]),x=(q[0][0]+q[1][0]+q[2][0])/3,y=(q[0][1]+q[1][1]+q[2][1])/3;laNuoc(x,y)?chia(nn,q,-1.5):chia(dd,q,0)}
{const k=M.kit(),c=[.66,.64,.59];for(const[a,b]of bo)k.quad([...a,-2.2],[...b,-2.2],[...b,.03],[...a,.03],c,18);dat(ke,k.done(),0,0,0,0)}
dd.xong();nn.xong();ke.xong();

// ---- va chạm: đoạn thẳng 2D [x1,y1,x2,y2,loại]; 0 nhà, 1 bờ nước (bỏ khi đang trên cầu), 2 thành cầu, 3 rào
const va=[],f1=x=>Math.round(x*100)/100;let soNha=0;
for(let n=0;n<idx.length;n++){const ox=idx[n][0]*1e3,oy=idx[n][1]*1e3;if(ox+1000<CHOI[0]||ox>CHOI[1]||oy+1000<CHOI[2]||oy>CHOI[3])continue;const w=await hoi('wall',n);for(let i=0;i<w.length;){const m=w[i++];i++;const p=[];for(let k=0;k<m;k++,i+=2)p.push([w[i],w[i+1]]);if(!p.some(q=>trong(...q,CHOI)))continue;soNha++;p.forEach((a,k)=>{const b=p[(k+1)%m];va.push([...a,...b,0])})}}
for(const[a,b]of bo)if(trong(...a,CHOI)||trong(...b,CHOI))va.push([...a,...b,1]);
{const C=Math.cos(-.08),S=Math.sin(-.08),q=(u,v)=>[942.5+u*C-v*S,93.5+u*S+v*C];for(const s of[-1,1]){va.push([...q(-32,s*6.4),...q(32,s*6.4),2]);for(const e of[-1,1])va.push([...q(e*32,s*5),...q(e*40,s*5),4],[...q(e*32,s*5),...q(e*32,s*6.6),2])}}
{const C=Math.cos(-.06),S=Math.sin(-.06),q=(u,v)=>[869+u*C-v*S,253+u*S+v*C],c=[[-26.5,-21.5],[26.5,-21.5],[26.5,21.5],[-26.5,21.5]];c.forEach((a,i)=>va.push([...q(...a),...q(...c[(i+1)%4]),0]))}
// công trình Blender (tools/unity/cong_trinh.mjs): khối va chạm như KB trong web/life.js, [dọc, ngang, dài, rộng, 0 nhà | 3 rào]
const KHOI=[[556.5,-189,-Math.PI/2,[[-2.5,.2,33,69,0],[20,1,12,9.6,0],[51,-28.8,.5,34.5,3],[51,28.2,.5,35.5,3],[51,-.5,.3,20,3]]],[727,-235,-1.651,[[-3,0,23,25,0],[8.5,3,5,18,0],[1.4,20.3,21.6,13.6,0],[18.2,7.8,.7,37.5,3]]],[649.5,-230.8,-1.651,[[-1,0,30,38.6,0],[-36,-.6,42,36,0],[-34.5,33.5,40,30,0],[17.8,-12.6,.8,12.6,3],[17.8,-2.5,.6,8,3],[17.8,14,.8,9.8,3]]],[845.9,-250.4,-1.671,[[3.3,-2.5,14,14.4,0],[1.6,7.3,16,5.4,0],[-7,-2.4,7,13.6,0]]],[857.7,-115.3,-.079,[[0,0,26,28,0]]]];
for(const[x,y,a,ds]of KHOI)for(const[u,v,l,w,loai]of ds){const C=Math.cos(a),S=Math.sin(a),q=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]].map(([i,j])=>[x+(u+i)*C-(v+j)*S,y+(u+i)*S+(v+j)*C]);q.forEach((A,k)=>va.push([...A,...q[(k+1)%4],loai]))}
for(const r of rao)va.push([...r,3]);
va.push(...pho.va);thanh.push(...pho.thanh);
for(const[t,...q]of g.fen.f)for(let i=0;i+3<q.length;i+=2)if(trong(q[i]/10,q[i+1]/10,CHOI))va.push([q[i]/10,q[i+1]/10,q[i+2]/10,q[i+3]/10,3]);
for(const q of g.rail)for(let i=0;i+3<q.length;i+=2)if(trong(q[i]/10,q[i+1]/10,CHOI))va.push([q[i]/10,q[i+1]/10,q[i+2]/10,q[i+3]/10,1]);
{const[a,b,c,d]=CHOI;va.push([a,c,b,c,3],[b,c,b,d,3],[b,d,a,d,3],[a,d,a,c,3])}

// ---- nhà sàn và ghe dọc bờ đông kênh Bảo Định (tools/blender/ben_kenh.py). Vị trí từng căn là SUY RA theo mép nước, không phải đo.
const ben=[];{let sd=41;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const dong=y=>{let x=null;for(let t=900;t<1010;t+=.25)if(laNuoc(t,y))x=t;else if(x!==null&&t-x>6)break;return x},rao=(x,y)=>g.rail.some(q=>{for(let i=0;i+3<q.length;i+=2){const ax=q[i]/10,ay=q[i+1]/10,vx=q[i+2]/10-ax,vy=q[i+3]/10-ay,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1)));if(Math.hypot(ax+vx*t-x,ay+vy*t-y)<2.2)return true}return false});
  let bo1=0;const dat1=(y,o,loai,z)=>{const x=dong(y),a=dong(y-2.4),b=dong(y+2.4);if(x===null||a===null||b===null||Math.abs(a-b)>4)return;let nx=-4.8,ny=b-a;const l=Math.hypot(nx,ny);nx/=l;ny/=l;if(loai<4&&(rao(x,y)||pho.trenDuong(x,y,1))){bo1++;return}ben.push([x+nx*o,y+ny*o,Math.atan2(nx,-ny)+(loai>3?(R()-.5)*.14+(R()<.5?3.1416:0):0),loai,z])};
  for(const[y0,y1]of[[-150,76],[112,520]]){for(let y=y0;y<y1;y+=4.75+R()*.5)if(R()<.84)dat1(y,.1,Math.floor(R()*4),0);for(let y=y0+4;y<y1-4;y+=12.5+R()*9)if(R()<(y<80?.95:.55)){dat1(y,5.9,4+Math.floor(R()*3),-1.5);if(y<76&&R()<.5)dat1(y+2,9.3,4+Math.floor(R()*3),-1.5)}}
  console.log('bến kênh',ben.length,'bỏ vì vướng lan can hoặc đường',bo1)}

// ---- đồ vật và nhà mẫu: [x,y,hướng,loại,z,rộng,sâu,cao]. Chỗ đặt là GIẢ LẬP theo thói quen của từng món, không phải vị trí khảo sát.
// loại: 0 xe hủ tiếu, 1 ghế nhựa đỏ, 2 chậu cây, 3 chuối, 4 dừa, 5 giỏ hàng, 6 sạp bạt xanh, 7 ghế đá, 8 thùng rác, 9 bồn hoa, 10–12 nhà, 13 ba gác đậu, 14 xe tải đậu, 15 cô đi chợ
const doVat=[...pho.nhaMau];{let sd=97;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},quay=[...pho.quay,...JSON.parse(fs.readFileSync('public/data/quay_cho.json'))],dem={};
  const LV=new Map;va.forEach((q,i)=>{for(let a=Math.floor((Math.min(q[0],q[2])-4)/10);a<=Math.floor((Math.max(q[0],q[2])+4)/10);a++)for(let b=Math.floor((Math.min(q[1],q[3])-4)/10);b<=Math.floor((Math.max(q[1],q[3])+4)/10);b++){const k=a+'_'+b;(LV.get(k)??LV.set(k,[]).get(k)).push(i)}});
  const trongCho=(x,y,r,duong=.2)=>{{const X=x-942.5,Y=y-93.5;if(Math.abs(X*.9968-Y*.0799)<46&&Math.abs(X*.0799+Y*.9968)<7.1+r)return false}if(!trong(x,y,CHOI)||laNuoc(x,y)||that.chan(x,y)||pho.trenDuong(x,y,duong))return false;for(const i of LV.get(Math.floor(x/10)+'_'+Math.floor(y/10))||[]){const[a,b,c,d]=va[i],vx=c-a,vy=d-b,t=Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy||1)));if(Math.hypot(a+vx*t-x,b+vy*t-y)<r)return false}return!thanh.some(q=>Math.hypot(q[0]-x,q[1]-y)<r+q[2]*.9)&&!pho.do.some(q=>Math.hypot(q[0]-x,q[1]-y)<r+.5)};
  const dat2=(x,y,a,l,r,du=.2,z)=>{if(!trongCho(x,y,r,du))return false;doVat.push([x,y,a,l,z??he.cao(x,y),1,1,1]);if(r>.2)thanh.push([x,y,r*.8]);dem[l]=(dem[l]||0)+1;return true};
  // giỏ hàng cạnh quầy, cô đi chợ trước quầy, xe hủ tiếu kèm ghế đỏ ở đầu dãy quầy
  quay.forEach(([x,y,a],i)=>{const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+c*u-s*v,y+s*u+c*v],h=(i*7919)%97;
    if(h<26)dat2(...P(h%2?1.65:-1.65,-.25),a+(R()-.5)*.5,5,.62,-.3);
    if(h>40&&h<62&&(dem[15]||0)<34)dat2(...P((R()-.5)*.7,-1.15),a+Math.PI/2+(R()-.5)*.5,15,.3,-.9);
    if(h===70&&(dem[0]||0)<6&&dat2(...P(2.3,0),a,0,.85,0)){for(const[u,v]of[[1.7,-1.3],[2.3,-1.45],[2.9,-1.3],[2.6,-1.9]])dat2(...P(u,v),R()*6,1,.22,-.6)}});
  for(const[x,y]of pho.chau)if(R()<.22)doVat.push([x,y,R()*6,2,he.cao(x,y),.8,.8,.8]);
  // bờ kênh: ghế đá nhìn ra nước, bồn hoa vàng, thùng rác
  let n=0;for(const q of g.pave||[])for(let i=0;i+3<q.length;i+=4){const[x,y,nx,ny]=q.slice(i,i+4);if(!trong(x,y,CHOI))continue;if(++n%6)continue;const l=n/6%4,P=o=>[x+nx*o,y+ny*o],a=Math.atan2(nx,-ny)+Math.PI;if(l===1||l===3)dat2(...P(1.6),a,7,.7,.15);else if(l===2)dat2(...P(1.5),Math.atan2(ny,nx)+Math.PI/2,9,.95,.15);else dat2(...P(1.1),a,8,.35,.1)}
  // chậu kiểng dọc lan can bờ kênh hai phía Cầu Quay: người dùng cho biết ngoài thực tế là chậu kiểng (2/1/2027); khoảng cách 4 m là ước
  {let c=null;for(const q of g.pave||[])for(let i=0;i+3<q.length;i+=4){const[x,y,nx,ny]=q.slice(i,i+4);if(x<860||x>1010||y<20||y>190||c&&Math.hypot(c[0]-x,c[1]-y)<3.8)continue;if(dat2(x+nx*.62,y+ny*.62,R()*6.28,2,.26,0))c=[x,y]}}
  // không đặt dừa, chuối dọc kênh và quanh Cầu Quay: ngoài thực tế không có (người dùng xác nhận về Cầu Quay, 2/1/2027)
  // xe hủ tiếu trên lề gần chợ và dọc phố, quay mặt khách ra đường
  for(let i=0;i<9000&&(dem[0]||0)<6;i++){const x=720+R()*380,y=-20+R()*440;if(!pho.trenDuong(x,y,3))continue;const a=Math.round(R()*4)*1.5708-.06,c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+c*u-s*v,y+s*u+c*v];if(!trongCho(...P(0,-1.2),.9,-.3)||!dat2(x,y,a,0,.95,.1))continue;for(const[u,v]of[[-.7,-1.35],[0,-1.5],[.7,-1.35],[.4,-2]])dat2(...P(u,v),R()*6,1,.2,-.6)}
  // xe ba gác đậu quanh chợ, sạp bạt xanh ở chỗ trống đủ rộng
  for(let i=0;i<4000&&(dem[13]||0)<4;i++)dat2(840+R()*75,205+R()*110,Math.round(R()*4)*1.5708,13,1.3,.1);
  for(let i=0;i<6000&&(dem[6]||0)<4;i++)dat2(700+R()*420,-20+R()*440,Math.round(R()*4)*1.5708-.06,6,2.5,.6);
  console.log('đồ vật',doVat.length,JSON.stringify(dem))}

// ---- mạng đường cho dòng xe, bản đồ nhỏ và chỉ đường
const duong=[];for(let e=0;e<ne;e++){const c=E[e*7+2],st=E[e*7+4],ct=E[e*7+5];if(c>8||ct<2)continue;const p=[];let gan=false;for(let k=0;k<ct;k++){const x=P[(st+k)*4],y=P[(st+k)*4+1];if(trong(x,y))gan=true;p.push(f1(x),f1(y))}if(gan)duong.push({a:E[e*7],b:E[e*7+1],c,f:E[e*7+3],w:Math.round(RW(e)*10)/10,t:g.names[E[e*7+6]]||'',p})}
// điểm đón/trả: hút vào mép phải đường gần nhất
const hut=(ten,x,y,ten2)=>{let m=null;for(const d of duong)if(d.c<7&&(!ten2||d.t===ten2))for(let i=0;i+3<d.p.length;i+=2){const ax=d.p[i],ay=d.p[i+1],vx=d.p[i+2]-ax,vy=d.p[i+3]-ay,l=Math.hypot(vx,vy)||1,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(l*l))),X=ax+vx*t,Y=ay+vy*t,q=Math.hypot(X-x,Y-y);if(!m||q<m.q){const o=d.w/2+1.1,s=(x-X)*vy-(y-Y)*vx>0?1:-1;m={q,x:f1(X),y:f1(Y),hx:f1(X+vy/l*o*s),hy:f1(Y-vx/l*o*s)}}}if(m.q>60||!trong(m.x,m.y,CHOI))throw Error('Điểm lệch đường: '+ten+' '+m.q);return{ten,x:m.x,y:m.y,hx:m.hx,hy:m.hy}};
{const t={};for(const d of duong)if(d.t)for(let i=0;i<d.p.length;i+=2)if(trong(d.p[i],d.p[i+1],CHOI))(t[d.t]??=[]).push(Math.round(d.p[i])+','+Math.round(d.p[i+1]));if(process.env.DS)for(const k in t)console.log(k,t[k].filter((x,i)=>i%Math.ceil(t[k].length/8)===0).join(' '))}
const diem=[hut('Cổng chợ Mỹ Tho',905,235,'Trưng Trắc'),hut('Chân Cầu Quay',884,97),hut('Bờ kênh Trưng Trắc',905,330,'Trưng Trắc'),hut('Đường Nguyễn Huệ',800,280,'Nguyễn Huệ'),hut('Đường Lê Lợi',744,300,'Lê Lợi'),hut('Bên kia Cầu Quay',1010,90),hut('Đường Đinh Bộ Lĩnh',1120,90,'Đinh Bộ Lĩnh'),hut('Đường Phan Thanh Giản',1000,290,'Phan Thanh Giản'),hut('Đường Trịnh Hoài Đức',1076,140,'Trịnh Hoài Đức'),hut('Đường Thủ Khoa Huân',800,102,'Thủ Khoa Huân'),hut('Trụ sở trên đường 30/4',585,-250,'30 Tháng 4'),hut('Bưu điện Mỹ Tho',648,-256,'30 Tháng 4'),hut('Rạp Định Tường',880,-115,'Trưng Trắc')];
const gon=a=>a.flat().map(f1);
fs.writeFileSync('unity/Assets/DuLieu/khu.json',JSON.stringify({va:gon(va),than:gon(thanh.filter(t=>trong(t[0],t[1],CHOI))),diem,duong,choi:CHOI,he:he.bit,quay:gon([...pho.quay,...JSON.parse(fs.readFileSync('public/data/quay_cho.json'))].map(q=>[q[0],q[1],q[2],q[3],q[4],q[5]??he.cao(q[0],q[1])])),ben:gon(ben),canh:gon(doVat),do:gon(pho.do.map(q=>[...q,he.cao(q[0],q[1])]))}));
// cùng chỗ đặt cho bản đồ web (web/bay-tri.js): mỗi loại là [x,y,z,hướng] nối tiếp
{const B={},them=(k,x,y,z,a)=>(B[k]??=[]).push(f1(x),f1(y),Math.round(z*100)/100,Math.round(a*100)/100),che=['du0','du1','du2','bat0','bat1'],tb=['san0','san1','san2','san3','ghe0','ghe1','ghe2'],tl={0:'xe-hu-tieu',1:'ghe-do',2:'chau-cay',5:'gio-hang',6:'sap-xanh',7:'ghe-da',8:'thung-rac',9:'bon-hoa',13:'ba-gac'};
for(const q of[...pho.quay,...JSON.parse(fs.readFileSync('public/data/quay_cho.json'))]){const z=q[5]??he.cao(q[0],q[1]);them('quay'+q[3],q[0],q[1],z,q[2]);if(q[4]>=0)them(che[q[4]],q[0],q[1],z+(q[4]<3?.55:.35),q[2])}
for(const q of ben)them(tb[q[3]],q[0],q[1],q[4],q[2]);for(const q of doVat)if(tl[q[3]])them(tl[q[3]],q[0],q[1],q[4],q[2]);B.maiCho=pho.maiCho.flat().map(f1);fs.writeFileSync('public/data/bay_tri.json',JSON.stringify(B))}
fs.mkdirSync('public/game',{recursive:true});
fs.writeFileSync('public/game/khu.json',JSON.stringify({choi:CHOI,diem:diem.map(({ten,x,y})=>({ten,x,y})),duong:duong.map(({a,b,w,p,t,c,f})=>({a,b,w,p:p.map(v=>Math.round(v*10)/10),t,c,f})),nuoc:nuoc.map(p=>p[0]).filter(r=>r.some(q=>trong(...q))).map(r=>r.filter((q,i)=>trong(q[0],q[1],[XEM[0]-900,XEM[1]+900,XEM[2]-900,XEM[3]+900])).flat().map(Math.round))}));
// ---- ghi tệp khối
export function ghi(tep,ds){const b=[],i32=n=>{const q=Buffer.alloc(4);q.writeInt32LE(n);b.push(q)};i32(ds.length);for(const m of ds){const t=Buffer.from(m.ten);i32(t.length);b.push(t);i32(m.v.length);i32(m.i.length);b.push(Buffer.from(new Float32Array(m.v.flat()).buffer),Buffer.from(new Int32Array(m.i).buffer))}fs.writeFileSync(tep,Buffer.concat(b))}
ghi('unity/Assets/DuLieu/khu.bytes',ra);
const tk={};for(const m of ra){const k=m.ten.replace(/_-?\d+_-?\d+$/,'');(tk[k]??=[0,0])[0]++;tk[k][1]+=m.i.length/3}
console.log(tk,'nhà va chạm',soNha,'đoạn',va.length,'đường',duong.length,'cây',thanh.length);console.log(diem.map(d=>[d.ten,d.x,d.y].join(' ')).join('\n'));
fs.rmSync(tmp,{recursive:true});process.exit(0);
