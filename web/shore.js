// Lan can bờ sông: đi theo đường bờ nước thật, chỉ dựng nơi có đường chạy gần, chừa chỗ cầu và đường băng qua.
// rails() chạy ở luồng riêng, trả về [x,y,...] theo dm (cùng kiểu với hàng rào), rail() dựng hình một đoạn.
const STEP=2,OFF=.55;
export function rails(water,{E,P,RW}){
  const C=20,H=new Map;
  for(let e=0;e<E.length/7;e++){const c=E[e*7+2],st=E[e*7+4];if(c>12)continue;for(let k=0;k<E[e*7+5]-1;k++){const a=(st+k)*4,b=a+4;for(let i=Math.floor((Math.min(P[a],P[b])-18)/C);i<=Math.floor((Math.max(P[a],P[b])+18)/C);i++)for(let j=Math.floor((Math.min(P[a+1],P[b+1])-18)/C);j<=Math.floor((Math.max(P[a+1],P[b+1])+18)/C);j++){const q=i*1e5+j;(H.get(q)??H.set(q,[]).get(q)).push(a,c,RW[e]/2)}}}
  // cách mép đường gần nhất; đường phố tính trong 16 m, lối nhỏ trong 7 m
  const need=(x,y)=>{let near=0;const l=H.get(Math.floor(x/C)*1e5+Math.floor(y/C));if(!l)return 0;for(let i=0;i<l.length;i+=3){const a=l[i],c=l[i+1],ax=P[a],ay=P[a+1],vx=P[a+4]-ax,vy=P[a+5]-ay,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1))),d=Math.hypot(ax+vx*t-x,ay+vy*t-y)-l[i+2];if(d<.45)return 0;if(P[a+2]<1.5){if(c<6&&d<9)near=2;else if(d<(c<8?16:7))near=near||1}}return near};
  const out=[],pave=[];
  for(const poly of water)poly.forEach((r,ri)=>{const n=r.length/2,p=[];for(let i=0;i<n;i++)p.push([r[i*2]/10,r[i*2+1]/10]);
    if(Math.hypot(p[0][0]-p[n-1][0],p[0][1]-p[n-1][1])>.05)p.push(p[0]);
    let A=0;for(let i=1;i<p.length;i++)A+=p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1];
    const sd=(A>0?1:-1)*(ri?-1:1); // phía đất: bên phải chiều đi nếu là vòng ngoài ngược chiều kim đồng hồ
    let run=[],pv=[];const endP=()=>{if(pv.length>3)pave.push(pv.flat());pv=[]},end=()=>{if(run.length>3)out.push(run);run=[];endP()};
    for(let i=1;i<p.length;i++){const[ax,ay]=p[i-1],[bx,by]=p[i],l=Math.hypot(bx-ax,by-ay);if(l<.05)continue;const u=(bx-ax)/l,v=(by-ay)/l,m=Math.max(1,Math.round(l/STEP));
      for(let k=0;k<m;k++){const t=(k+.5)/m*l,x=ax+u*t+v*OFF*sd,y=ay+v*t-u*OFF*sd;const w=need(x,y);if(w)run.push([x,y]);else end();if(w>1)pv.push([x,y,v*sd,-u*sd]);else endP()}}
    end()});
  // bỏ điểm thẳng hàng cho gọn
  // pave: [x,y,hướng vào đất] mỗi 2 m, để lát gạch từ lan can tới đường
  return{pave,rail:out.map(q=>{const o=[q[0]];for(let i=1;i<q.length-1;i++){const a=o[o.length-1],b=q[i],c=q[i+1],d=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(Math.hypot(c[0]-a[0],c[1]-a[1])||1);if(d>.12||Math.hypot(c[0]-a[0],c[1]-a[1])>40)o.push(b)}o.push(q[q.length-1]);return o.flatMap(([x,y])=>[Math.round(x*10),Math.round(y*10)])})};
}
const TR=[.90,.90,.87],DA=[.66,.66,.65],INOX=[.70,.73,.75],XANH=[.36,.66,.83],BE=[.60,.60,.58];
// Hai kiểu lan can theo ảnh tự do trên Wikimedia Commons (kích thước là ước lượng từ ảnh, chưa đo tại chỗ):
// - bờ kè Bảo Định (157879366, CC0, 2024): bệ đá thấp, trụ bê tông trắng vuông có mũ chóp và hai khối vai, giữa là ống inox bốn thanh ngang, hai thanh đứng
// - hồ Giếng Nước (157876610, CC0, 2022): trụ đá xám to có mũ hai tầng, giữa là ống thép sơn xanh da trời hai thanh ngang
const GN=(x,y)=>x>-260&&x<220&&y>-60&&y<720;
export function rail(k,q){for(let i=0;i+3<q.length;i+=2){
  const x=q[i]/10,y=q[i+1]/10,X=q[i+2]/10-x,Y=q[i+3]/10-y,l=Math.hypot(X,Y);if(l<.2)continue;const u=X/l,v=Y/l,at=(s,z,o)=>[x+u*s-v*o,y+v*s+u*o,z],g=GN(x,y);
  const hop=(s,w,d,a,b,c,w1=w,d1=d)=>{const A=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([p,o])=>at(s+p/2,a,o/2)),B=[[-w1,-d1],[w1,-d1],[w1,d1],[-w1,d1]].map(([p,o])=>at(s+p/2,b,o/2));for(let j=0;j<4;j++){const n=(j+1)%4;k.quad(A[j],A[n],B[n],B[j],c)}if(w1>.02)k.quad(B[0],B[1],B[2],B[3],c)};
  const ngang=(a,b,z,r,c)=>{for(const[o,e]of[[-r,0],[0,r],[r,0],[0,-r]]){const f=o?0:e;k.quad(at(a,z-(o?r*.7:-f),o?o:-r*.7),at(b,z-(o?r*.7:-f),o?o:-r*.7),at(b,z+(o?r*.7:f),o?o:r*.7),at(a,z+(o?r*.7:f),o?o:r*.7),c)}},dung=(s,a,b,r,c)=>hop(s,r*2,r*2,a,b,c);
  const be=g?.12:.16;for(const o of[-.15,.15])k.quad(at(0,0,o),at(l,0,o),at(l,be,o),at(0,be,o),BE);k.quad(at(0,be,-.15),at(l,be,-.15),at(l,be,.15),at(0,be,.15),BE);
  const n=Math.max(1,Math.round(l/(g?3.4:2.9))),cuoi=i+5<q.length?n-1:n,b=l/n;
  for(let j=0;j<=cuoi;j++){const s=j*b;if(g){hop(s,.42,.42,be,.84,DA);hop(s,.50,.50,.84,.89,DA);hop(s,.62,.62,.89,1,DA);hop(s,.5,.5,1,1.05,DA,.34,.34)}else{hop(s,.24,.24,be,1.16,TR);hop(s,.29,.29,1.16,1.21,TR);hop(s,.29,.29,1.21,1.29,TR,.01,.01)}}
  for(let j=0;j<n;j++){const a=j*b+(g?.21:.12),c=(j+1)*b-(g?.21:.12),w=c-a;if(w<.3)continue;
    if(g){for(const z of[.42,.82])ngang(a,c,z,.03,XANH);for(const t of[.28,.72])dung(a+w*t,be,.95,.05,XANH)}
    else{for(const s of[a+.07,c-.07])hop(s,.14,.2,be,.40,TR);ngang(a+.1,c-.1,1.08,.028,INOX);for(const z of[.84,.60,.36])ngang(a+.1,c-.1,z,.02,INOX);for(const s of[a+.1,c-.1])dung(s,be,1.08,.026,INOX);for(const t of[.36,.64])dung(a+w*t,be,1.06,.02,INOX)}}
}}
