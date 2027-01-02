// Dựng hình khối nhà và mạng đường ở luồng riêng, trả về mảng gọn cho card đồ họa.
import earcut from 'earcut';
import {rails} from './shore.js';
const Q='?v='+__V__,C=40075016.686*Math.cos(10.355*Math.PI/180),my=la=>(1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2,Y0=my(10.355);
const X=lng=>(lng-106.36)/360*C,Y=lat=>(Y0-my(lat))*C;
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const WALL=['#fff3d2','#fffaf0','#ffe9cf','#e4f3ea','#e1eff8','#ffe2d6','#ffeab0','#ffffff','#f6f0e4','#e6f0d6','#fbdccb','#eef1f4','#fff6e6','#ffd999','#cfe9ef'].map(hex),ROOF=[['#c3ced6','#d5d8d6','#b4c2cc'],['#e2734a','#ea8455','#d4623f'],['#4f9fdc','#68b2e6','#3d8ccb'],['#eef2f3','#e2eaee','#f6f2e8'],['#cdd6da','#dbdcd6','#bccad1'],['#cc8a62','#bd7852','#dc9c72'],['#74bf9b','#8bcdab','#5fae8b']].map(a=>a.map(hex)),FLAT=['#efe9dc','#e2e6e6','#f4e7d2','#d9e2e6','#e9e4ee','#e6ece0'].map(hex);
// Màu mái trên ảnh vệ tinh được quy về bảng màu tươi, giữ đúng nhóm: ngói đỏ, tôn xanh, xanh lá, nâu, xám sáng
const clean=(t,s)=>{const[r,g,b]=t,M=Math.max(r,g,b),m=Math.min(r,g,b),c=(M-m)/(M||1);if(c<.17)return null;const i=b>=M?2:r>=M?(g-b>(r-b)*.62?5:1):6;return ROOF[i][s%3]};
// Đường quanh chợ canh theo ảnh thật (tools/unity/xuat_khu_pho.mjs): tim đường, bề rộng, vỉa hè, nhà đè lên đường phải bỏ
let TH;const that=(TH=fetch('/data/pho_that.json'+Q).then(r=>r.ok?r.json():null).catch(()=>null).then(t=>t||{n:{},e:{},b:[]})).then(t=>{for(const[x,y]of t.b)EX.push([x-.15,x+.15,y-.15,y+.15]);return t});
let bin,idx;const ready=(async()=>{const[b,i]=await Promise.all([fetch('/data/bld.bin'+Q).then(r=>r.arrayBuffer()),fetch('/data/bld.json'+Q).then(r=>r.json())]);bin=new DataView(b);idx=i;await that})();
// Vùng loại trừ các khối nhà chung chung đã được thay bằng mô hình kiến trúc 3D chi tiết theo ảnh vệ tinh
const EX=[
  [510,662,362,512],   // Trường THPT Nguyễn Đình Chiểu
  [826,902,224,280],   // Chợ Mỹ Tho
  [838,846.5,-253,-247], // Nhà cổ góc 30/4 - Huyện Toại
  [854,861,-118,-112],   // Rạp Định Tường xưa
  [722,752,-241,-230],   // Ngân hàng Nhà nước và Bảo Việt, góc Lê Lợi - 30/4
  [662,671,-216,-208],   // Bưu điện thành phố Mỹ Tho
  [1289,1317,70,95],   // Nhà Bạch Công Tử
  [622,692,824,934],   // Bảo tàng Tiền Giang / Đồng Tháp
  [520,583,738,813],   // Tòa Giám mục Mỹ Tho
  [310,595,-214,-88],  // UBND + Trung tâm Hội nghị + Nhà khách + Tỉnh Ủy
  [345,530,-320,-270], // Bến tàu du lịch Mỹ Tho (30/4)
  [1088,1116,-195,-152],// Đình Điều Hòa
  [171,187,-305,-290], // Tháp nước Mỹ Tho
  [26,52,-4,22],       // Nhà bia Tưởng Niệm Giếng Nước
  [590,750,2750,2930], // Quảng trường Hùng Vương (Đạo Thạnh)
  [1448,1496,944,968], // Khu tượng Phật Nhập Niết Bàn (Chùa Vĩnh Tràng)
];
function cell(n){
  const[gx0,gy0,st,len]=idx[n],ox=gx0*1000,oy=gy0*1000;let cap=65536,nv=0,ni=0,P=new Float32Array(cap*3),T=new Int16Array(cap*2),K=new Uint8Array(cap*4),I=new Uint32Array(cap*2);const LN=[],ln3=(a,za,b,zb)=>LN.push(a[0],a[1],za,b[0],b[1],zb);
  const room=()=>{if(nv+800>cap){const g=(a,f)=>{const b=new a.constructor(f);b.set(a);return b};cap*=2;P=g(P,cap*3);T=g(T,cap*2);K=g(K,cap*4);I=g(I,cap*2)}};
  const v=(x,y,z,u,w,c,k)=>{P[nv*3]=x;P[nv*3+1]=y;P[nv*3+2]=z;T[nv*2]=u*20;T[nv*2+1]=w*20;K[nv*4]=c[0];K[nv*4+1]=c[1];K[nv*4+2]=c[2];K[nv*4+3]=k;return nv++},q=(a,b,c,d)=>{I[ni++]=a;I[ni++]=b;I[ni++]=c;I[ni++]=a;I[ni++]=c;I[ni++]=d};
  for(let o=st;o<st+len;){
    room();const m=bin.getUint8(o),h=bin.getUint8(o+1)/2,rf0=bin.getUint8(o+2),rf=rf0&15,pub=rf0>15,c5=bin.getUint16(o+3,true),tn=[(c5>>11)*8.2,(c5>>5&63)*4.05,(c5&31)*8.2];o+=5;const p=[];for(let i=0;i<m;i++,o+=4)p.push([bin.getInt16(o,true)/10,bin.getInt16(o+2,true)/10]);
    let area=0,cx=0,cy=0;for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%m];area+=a[0]*b[1]-b[0]*a[1];cx+=a[0]/m;cy+=a[1]/m}area/=2;
    if(area<0){p.reverse();area=-area}
    const wx=ox+cx,wy=oy+cy;if(EX.some(e=>wx>=e[0]&&wx<=e[1]&&wy>=e[2]&&wy<=e[3]))continue;
    let r=((p[0][0]*73.13+p[0][1]*37.7+area*11.3)*43.17)%1;r=Math.abs(r);const s=Math.floor(r*32),L=p.map((a,i)=>Math.hypot(p[(i+1)%m][0]-a[0],p[(i+1)%m][1]-a[1])),big=area>420,ind=area>1000&&h<11,c=ind?[232,230,222]:WALL[Math.floor(r*997)%WALL.length];
    const cl=clean(tn,s),mixc=p=>cl||p,tem=rf===7&&m===4;
    const quad=m===4&&!ind,gable=!tem&&m===4&&h<7.8&&(big||rf===1||rf===2||r<.68),mn=Math.min(...L),par=!gable&&!tem&&h>5?.8:0;
    for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%m],l=L[i],front=pub?false:quad?l<mn*1.25&&l>2.4:l>2.4,k=(ind?64:front?32:0)+s,j=v(a[0],a[1],0,0,0,c,k);v(b[0],b[1],0,l,0,c,k);v(b[0],b[1],h+par,l,h+par,c,k);v(a[0],a[1],h+par,0,h+par,c,k);q(j,j+1,j+2,j+3);if(l>1.2){ln3(a,0,a,h+(gable?0:par));if(!gable&&!tem)ln3(a,h+par,b,h+par)}}
    if(tem){const e=[p[0],p[1],p[2],p[3]],lg=L[0]>=L[1],mx=(p[0][0]+p[2][0])/2,my=(p[0][1]+p[2][1])/2,ln=lg?L[0]:L[1],w=lg?L[1]:L[0],u=lg?[(p[1][0]-p[0][0])/ln,(p[1][1]-p[0][1])/ln]:[(p[2][0]-p[1][0])/ln,(p[2][1]-p[1][1])/ln],n=[-u[1],u[0]],R=(a,b)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[mx+u[0]*i*a+n[0]*j*b,my+u[1]*i*a+n[1]*j*b]),t=[178,84,56],k=128+s;
      const rows=[[R(ln/2+1.1,w/2+1.1),h-.2],[R(ln/2-w*.1,w/2-w*.1),h+w*.1],[R(ln/2-w*.1,w/2-w*.1),h+w*.1+.9],[R(ln/2-w*.02,w/2-w*.02),h+w*.1+.7],[R(Math.max(.4,ln/2-w*.3),.15),h+w*.42+.9]];
      for(let a=1;a<rows.length;a++){if(a===3)continue;const[A,z0]=rows[a-1],[B,z1]=rows[a],wl=a===2;for(let i=0;i<4;i++){const f=(i+1)%4,l=Math.hypot(A[f][0]-A[i][0],A[f][1]-A[i][1]),j=v(...A[i],z0,0,0,wl?[240,222,178]:t,wl?s:k);v(...A[f],z0,l,0,wl?[240,222,178]:t,wl?s:k);v(...B[f],z1,l,3,wl?[240,222,178]:t,wl?s:k);v(...B[i],z1,0,3,wl?[240,222,178]:t,wl?s:k);q(j,j+1,j+2,j+3)}}
    }else if(gable){let[a,b,d,e]=p;if(L[0]<L[1])[a,b,d,e]=[b,d,e,a];
      const sh=Math.min(L[0],L[1]),rh=Math.min(big?3.6:2.3,sh*.27),z=h+rh,ln=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/ln*.45,uy=(b[1]-a[1])/ln*.45,M=(p,q,s)=>[(p[0]+q[0])/2+ux*s,(p[1]+q[1])/2+uy*s],r0=M(a,e,-1),r1=M(b,d,1),t=mixc(ROOF[rf][s%3]),k=128+s;
      const out=(p,q,f)=>[p[0]+(p[0]-q[0])/sh*.5+ux*f,p[1]+(p[1]-q[1])/sh*.5+uy*f],A=out(a,e,-1),B=out(b,d,1),D=out(d,b,1),F=out(e,a,-1),zz=h-.25;ln3(A,zz,B,zz);ln3(D,zz,F,zz);ln3(r0,z,r1,z);ln3(A,zz,r0,z);ln3(F,zz,r0,z);ln3(B,zz,r1,z);ln3(D,zz,r1,z);
      let j=v(...A,zz,0,0,t,k);v(...B,zz,ln,0,t,k);v(...r1,z,ln,sh/2,t,k);v(...r0,z,0,sh/2,t,k);q(j,j+1,j+2,j+3);
      j=v(...D,zz,ln,0,t,k);v(...F,zz,0,0,t,k);v(...r0,z,0,sh/2,t,k);v(...r1,z,ln,sh/2,t,k);q(j,j+1,j+2,j+3);
      for(const[g,w,o]of[[e,a,r0],[b,d,r1]]){j=v(g[0],g[1],h,0,h,c,s);v(w[0],w[1],h,sh,h,c,s);v((g[0]+w[0])/2,(g[1]+w[1])/2,z,sh/2,z,c,s);I[ni++]=j;I[ni++]=j+1;I[ni++]=j+2}
    }else{const t=mixc(rf===1||rf===2||rf===5?ROOF[rf][s%3]:FLAT[Math.floor(r*613)%FLAT.length]),j=nv;for(const a of p)v(a[0],a[1],h,a[0]%800,a[1]%800,t,96+s);for(const i of m===3?[0,1,2]:earcut(p.flat()))I[ni++]=j+i;
      if(par&&!big&&r>.55){const w=.55,g=[190,200,206],z0=h,z1=h+1.7,b=[[cx-w,cy-w],[cx+w,cy-w],[cx+w,cy+w],[cx-w,cy+w]];for(let i=0;i<4;i++){const e=b[(i+1)%4],k=160+s,j=v(...b[i],z0,0,0,g,k);v(...e,z0,1,0,g,k);v(...e,z1,1,1,g,k);v(...b[i],z1,0,1,g,k);q(j,j+1,j+2,j+3)}const j=v(...b[0],z1,0,0,g,160+s);v(...b[1],z1,0,0,g,160+s);v(...b[2],z1,0,0,g,160+s);v(...b[3],z1,0,0,g,160+s);q(j,j+1,j+2,j+3)}}
  }
  return{P:P.slice(0,nv*3),T:T.slice(0,nv*2),K:K.slice(0,nv*4),I:I.slice(0,ni),L:new Float32Array(LN)};
}
// Chân nhà (tọa độ thế giới) để người chơi không đi xuyên tường: [số đỉnh, chiều cao, x, y, ...]
function wall(n){const[gx,gy,st,len]=idx[n],r=[];for(let o=st;o<st+len;){const m=bin.getUint8(o),h=bin.getUint8(o+1)/2;o+=5;const p=[];let cx=0,cy=0;for(let i=0;i<m;i++,o+=4){const x=gx*1000+bin.getInt16(o,true)/10,y=gy*1000+bin.getInt16(o+2,true)/10;p.push(x,y);cx+=x/m;cy+=y/m}if(!EX.some(e=>cx>=e[0]&&cx<=e[1]&&cy>=e[2]&&cy<=e[3]))r.push(m,h,...p)}return new Float32Array(r)}
async function graph(){
  const[wd,d,br,md,fen]=await Promise.all([fetch('/data/water.json'+Q).then(r=>r.json()),fetch('/data/graph.json'+Q).then(r=>r.json()),fetch('/data/bridges.json'+Q).then(r=>r.json()),fetch('/data/medians.json'+Q).then(r=>r.json()),fetch('/data/fences.json'+Q).then(r=>r.json())]);const own=new Set(md.e),sua=await that;for(const k in sua.n)[d.nodes[k*2],d.nodes[k*2+1]]=sua.n[k];for(const k in sua.e)d.edges[k]=[...d.edges[k].slice(0,6),...sua.e[k].slice(3)];
  const deck=new Map;for(const f of br.features)if(f.properties.k==='deck'){const c=f.geometry.coordinates[0],x=(X(c[0][0])+X(c[2][0]))/2,y=(Y(c[0][1])+Y(c[2][1]))/2;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=(Math.floor(x/20)+i)*1e5+Math.floor(y/20)+j;(deck.get(k)??deck.set(k,[]).get(k)).push([x,y,f.properties.t])}}
  // Cầu Quay: mặt cầu của mô hình cao 3,7 m, dài 64 m, hai đầu dốc 20 m
  const cq=(x,y)=>{const X=x-942.5,Y=y-93.5,c=Math.cos(-.08),s=Math.sin(-.08),u=Math.abs(X*c+Y*s),v=Math.abs(Y*c-X*s);return v<8&&u<52?u<32?3.7:3.7*(.5+.5*Math.cos((u-32)/20*Math.PI)):0};
  const up=(x,y)=>{const h=cq(x,y);if(h)return h;let a=0,w=0;for(const e of deck.get(Math.floor(x/20)*1e5+Math.floor(y/20))||[]){const q=Math.hypot(e[0]-x,e[1]-y);if(q<13){const g=1/(q*q+.5);a+=e[2]*g;w+=g}}return w?Math.max(0,a/w):0};
  const n=d.nodes.length/2,N=new Float32Array(n*2);for(let i=0;i<n;i++){N[i*2]=X(106+d.nodes[i*2]/1e6);N[i*2+1]=Y(10+d.nodes[i*2+1]/1e6)}
  const E=new Int32Array(d.edges.length*7),pts=[],W=[9.6,9.6,9.6,8.2,6.4,4,4,4,3.2,2.4,2.4,2.4,2.4,2.4,2.4,3.2],lamps=[],RW=Float32Array.from(d.edges,(e,i)=>sua.e[i]?.[0]/10||W[e[3]]),RH=Float32Array.from(d.edges,(e,i)=>sua.e[i]?.[0]?sua.e[i][1]/10:e[3]<6?2.2:0),RM=Uint8Array.from(d.edges,(e,i)=>sua.e[i]?.[0]?sua.e[i][2]+16:3);
  d.edges.forEach((e,i)=>{const st=pts.length/4,p=[[N[e[0]*2],N[e[0]*2+1]]];for(let j=6;j<e.length;j+=2)p.push([X(106+e[j]/1e6),Y(10+e[j+1]/1e6)]);p.push([N[e[1]*2],N[e[1]*2+1]]);
    let s=0;const add=(x,y)=>pts.push(x,y,e[3]<5?up(x,y):0,s);add(...p[0]);let nx=16+(i%7)*4;
    for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const m=e[3]<5?Math.ceil(l/(Math.hypot(a[0]-942,a[1]-93)<130||Math.hypot(b[0]-942,b[1]-93)<130?3:14)):1;
      if(e[3]<5&&!own.has(i))while(nx<s+l){const t=(nx-s)/l,o=RW[i]/2+1,sd=e[3]<3&&Math.floor(nx/34)%2?-1:1,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;lamps.push(x+(b[1]-a[1])/l*o*sd,y-(b[0]-a[0])/l*o*sd,up(x,y),Math.atan2(b[0]-a[0],-(b[1]-a[1]))+(sd<0?Math.PI:0));nx+=34}
      for(let j=1;j<=m;j++){const t=j/m;const S=s;s+=l/m;add(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)}}
    E.set([e[0],e[1],e[3],e[4],st,pts.length/4-st,e[5]],i*7)});
  for(let i=0;i<md.lamps.length;i+=3)for(const f of[0,Math.PI])lamps.push(md.lamps[i]/10,md.lamps[i+1]/10,0,md.lamps[i+2]/100+f);
  // Đèn giao thông: nút có trong OpenStreetMap, cộng các nút giao lớn suy ra từ cấp đường
  const adj=Array.from({length:n},()=>[]);for(let i=0;i<d.edges.length;i++){adj[E[i*7]].push(i);if(E[i*7]!==E[i*7+1])adj[E[i*7+1]].push(i)}
  const J=[[106.36560,10.37655,45],[106.36554,10.37437,45],[106.36447,10.36108,46],[106.34386,10.37659,45],[106.30525,10.39194,45]].map(([a,b,r])=>[X(a),Y(b),r]);
  for(const lim of[3,4])for(let i=0;i<n;i++){const c=adj[i].filter(e=>E[e*7+2]&&E[e*7+2]<=4),big=c.filter(e=>E[e*7+2]<=lim);if(c.length<3||big.length<(lim===3?2:3))continue;const x=N[i*2],y=N[i*2+1];if(Math.hypot(x-600,y-900)>4200||J.some(j=>Math.hypot(j[0]-x,j[1]-y)<(lim===3?260:330))||up(x,y)>.5)continue;J.push([x,y,24])}
  const sig=[],sigE=[],zb=[];J.forEach(([x,y,r],ji)=>{const inn=new Set;for(let i=0;i<n;i++)if(Math.abs(N[i*2]-x)<r&&Math.abs(N[i*2+1]-y)<r)inn.add(i);let ax=null;const off=(ji*13)%40;
    for(const i of inn)for(const e of adj[i]){const c=E[e*7+2],f=E[e*7+3];if(!c||c>5||!(f&2))continue;for(const dir of[1,-1]){const a=E[e*7+(dir>0?0:1)],b=E[e*7+(dir>0?1:0)];if(b!==i||inn.has(a)||!(f&(dir>0?8:16)))continue;
      const st=E[e*7+4],ct=E[e*7+5],len=pts[(st+ct-1)*4+3],back=Math.min(9,len*.6),s=dir>0?len-back:back;let k=0;while(k<ct-2&&pts[(st+k+1)*4+3]<s)k++;const A=(st+k)*4,B=A+4,l=pts[B+3]-pts[A+3]||1,t=(s-pts[A+3])/l,px=pts[A]+(pts[B]-pts[A])*t,py=pts[A+1]+(pts[B+1]-pts[A+1])*t,dx=(pts[B]-pts[A])/l*dir,dy=(pts[B+1]-pts[A+1])/l*dir,an=Math.atan2(dy,dx);
      ax??=an;let q=Math.abs(Math.atan2(Math.sin(an-ax),Math.cos(an-ax)));if(q>Math.PI/2)q=Math.PI-q;const g=q>Math.PI/4?1:0,ph=off+g*20,w=RW[e],two=(f&24)===24;sigE.push(e*2+(dir>0?1:0),back,ph);
      const o=w/2+1.1,X0=px+dy*o,Y0_=py-dx*o;let near=false;for(let m=0;m<sig.length;m+=7)if(Math.hypot(sig[m]-X0,sig[m+1]-Y0_)<6)near=true;if(!near){sig.push(X0,Y0_,Math.atan2(-dy,-dx),ph,w,two?1:0,o);zb.push(px+dx*2,py+dy*2,dy*dir,-dx*dir,w,e,s,ph,two?1:0,0)}}}
    for(const i of inn)for(const e of adj[i]){const c=E[e*7+2],f=E[e*7+3];if(!c||c>5||!(f&2)||(f&24)===24)continue;const dir=f&8?1:-1,a=E[e*7+(dir>0?0:1)],b=E[e*7+(dir>0?1:0)];if(a!==i||inn.has(b))continue;const st=E[e*7+4],ct=E[e*7+5],len=pts[(st+ct-1)*4+3],back=Math.min(9,len*.6),s=dir>0?back:len-back;let k=0;while(k<ct-2&&pts[(st+k+1)*4+3]<s)k++;const A=(st+k)*4,B=A+4,l=pts[B+3]-pts[A+3]||1,t=(s-pts[A+3])/l,dx=(pts[B]-pts[A])/l*dir,dy=(pts[B+1]-pts[A+1])/l*dir,x=pts[A]+(pts[B]-pts[A])*t-dx*2,y=pts[A+1]+(pts[B+1]-pts[A+1])*t-dy*2;let q=null,m=34;for(let j=0;j<zb.length;j+=10){const d=Math.hypot(zb[j]-x,zb[j+1]-y);if(!zb[j+9]&&d<m){m=d;q=j}}if(q!==null&&!zb.some((v,j)=>j%10===0&&Math.hypot(v-x,zb[j+1]-y)<5))zb.push(x,y,dy*dir,-dx*dir,RW[e],e,s,zb[q+7],0,1)}});
  return{med:md.lines,fen,...rails(wd.water,{E,P:pts,RW}),own:md.e,sig:new Float32Array(sig),sigE,zb,N,E,P:new Float32Array(pts),W,RW,RH,RM,lamps:new Float32Array(lamps),names:d.names.map(n=>/^(ngã|vòng xoay)/i.test(n)?'':n)};
}
onmessage=async e=>{const{id,op,n}=e.data;try{if(op==='graph'){const r=await graph();postMessage({id,r},[r.N.buffer,r.E.buffer,r.P.buffer,r.lamps.buffer])}else if(op==='idx'){await ready;postMessage({id,r:idx})}else if(op==='wall'){await ready;postMessage({id,r:wall(n)})}else{await ready;const r=cell(n);postMessage({id,r},[r.P.buffer,r.T.buffer,r.K.buffer,r.I.buffer,r.L.buffer])}}catch(x){postMessage({id,error:x.message})}};
