// Số liệu đường quanh chợ Mỹ Tho, ước lượng bằng mắt từ Street View (ảnh 2019–2025; CẦN THAY bằng số đo thực địa, xem docs/doi-chieu-my-tho.md) và phép canh tim đường vào đúng khe giữa hai dãy nhà.
// w: bề rộng mặt đường (m), he: vỉa hè mỗi bên, mat: 0 gạch đỏ | 1 gạch sáng | 2 bê tông, bt: mặt đường bê tông,
// vach: có vạch tim, cay: hàng cây, che: tỉ lệ nhà có mái che, hang: mật độ dù và sạp, day: cột điện và dây
export const PHO={
  'Trưng Trắc':{w:8,he:2,mat:1,vach:1,che:.85,hang:.5,day:1},
  'Nguyễn Huệ':{w:8,he:2.2,mat:0,che:.8,hang:.45,day:1},
  'Võ Tánh':{w:8.5,he:1.4,mat:2,che:.95,hang:.9,day:1},
  'Lê Văn Duyệt':{w:8.5,he:2.6,mat:0,che:.6,hang:.15,day:1},
  'Lý Công Uẩn':{w:8.5,he:2.2,mat:1,che:.85,hang:.2,day:1},
  'Lê Thị Phỉ':{w:8.5,he:2.6,mat:1,che:.6,hang:.45,day:1},
  'Lê Lợi':{w:11,he:4,mat:1,vach:1,cay:1,che:.45,hang:.05},
  'Thủ Khoa Huân':{w:11.5,he:3.2,mat:0,vach:1,cay:1,che:.7,hang:.03,day:1},
  'Lê Đại Hành':{w:8,he:3,mat:1,vach:1,che:.4},
  '30 Tháng 4':{w:9,he:2.6,mat:0,vach:1,che:.1,day:1}, // mỗi chiều; chưa đối chiếu ảnh, lấy như bản đồ web
  'Phan Thanh Giản':{w:4,he:0,mat:2,che:.25,hem:1,day:1},
  'Cầu Quay':{w:7.5,he:0,mat:2,vach:1,giu:1},
};
const CHUNG={3:{w:9,he:2.6,mat:1,vach:1,che:.4,day:1},4:{w:7,he:2.2,mat:1,vach:1,che:.45,day:1},6:{w:5,he:1,mat:2,che:.45,day:1},8:{w:3.4,he:0,mat:2,bt:1,che:.12,hem:1}};
const HEM={w:3.6,he:0,mat:2,bt:1,che:.15,hem:1};
export const kieu=(ten,c,y)=>{const k=PHO[ten]||(c===6&&!ten?HEM:CHUNG[c])||null;if(!k)return null;
  // đoạn Trưng Trắc trước chợ: nhựa cũ (suy theo ảnh Commons 59085021, 59085075, 60611008 chụp các đường kề bên), không kẻ vạch, sạp hai bên
  return ten==='Trưng Trắc'&&y>205&&y<440?{...k,w:y<345?8.5:7,he:1.4,mat:2,vach:0,che:1,hang:.95}:k};
const vong=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>y)!==(r[j][1]>y)&&x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c};
/** nha: danh sách đa giác; nuoc(x,y); trả về g đã chia nhỏ và dời tim đường, kèm bề rộng từng cạnh */
export function canhDuong(g,nha,nuoc,trong){
  const O=20,L=new Map;nha.forEach((p,i)=>{const X=p.map(q=>q[0]),Y=p.map(q=>q[1]);for(let a=Math.floor(Math.min(...X)/O);a<=Math.floor(Math.max(...X)/O);a++)for(let b=Math.floor(Math.min(...Y)/O);b<=Math.floor(Math.max(...Y)/O);b++){const k=a+'_'+b;L.has(k)?L.get(k).push(i):L.set(k,[i])}});
  const o=(x,y)=>(L.get(Math.floor(x/O)+'_'+Math.floor(y/O))||[]).find(i=>vong(nha[i],x,y)),chan=(x,y)=>o(x,y)!==undefined||nuoc(x,y);
  const ne=g.E.length/7,C=[];
  for(let e=0;e<ne;e++){const c=g.E[e*7+2],st=g.E[e*7+4],ct=g.E[e*7+5],ten=g.names[g.E[e*7+6]]||'';let p=[];for(let k=0;k<ct;k++)p.push([...g.P.slice((st+k)*4,(st+k)*4+4)]);
    const gan=p.some(q=>trong(q[0],q[1])),my=p.reduce((s,q)=>s+q[1],0)/Math.max(1,ct),K=gan&&c<=8?kieu(ten,c,my):null;
    if(K&&!K.giu&&ct>1){const r=[p[0]];for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/5));for(let i=1;i<=n;i++)r.push(a.map((v,j)=>v+(b[j]-v)*i/n))}p=r}
    C.push({e,a:g.E[e*7],b:g.E[e*7+1],c,ten,K,p,cu:p.map(q=>[q[0],q[1]])})}
  const phap=(p,k)=>{const a=p[Math.max(0,k-1)],b=p[Math.min(p.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
  // khe trống tốt nhất theo phương ngang tại một điểm: [mép phải, mép trái]
  const khe=(q,n,can,T)=>{let m=null,s=null;for(let t=-T;t<=T+.01;t+=.4){const f=t<=T-.2&&!chan(q[0]+n[0]*t,q[1]+n[1]*t);if(f&&s===null)s=t;if(!f&&s!==null){const a=s,b=t-.4,d=b-a,cen=Math.max(a+can/2,Math.min(b-can/2,0)),tam=d<can?(a+b)/2:cen,diem=Math.min(d,can)*1.6-Math.abs(tam)*.75;if(d>2.4&&(!m||diem>m[3]))m=[a,b,tam,diem];s=null}}return m};
  const nutR=new Map,giu=new Set;for(const d of C){if(d.K?.giu){giu.add(d.a);giu.add(d.b)}}
  for(const d of C){if(!d.K||d.K.giu)continue;const can=d.K.w+2*Math.min(d.K.he,1.5),n=d.p.length;d.s=d.p.map((q,k)=>{const r=khe(q,phap(d.p,k),can,d.c>=8?6:16);return r?r[2]:null});
    // bỏ hai đầu (nằm trong ngã tư), lấp chỗ thiếu, làm mượt bằng trung vị rồi trung bình
    for(let k=0;k<n;k++)if(n>5&&(k<2||k>n-3))d.s[k]=null;const co=d.s.map((v,i)=>v===null?null:[i,v]).filter(Boolean);d.s=d.p.map((_,k)=>{if(!co.length)return 0;const g=co.slice().sort((a,b)=>Math.abs(a[0]-k)-Math.abs(b[0]-k)).slice(0,7).map(a=>a[1]).sort((a,b)=>a-b);return g[g.length>>1]});
    for(let i=0;i<3;i++)d.s=d.s.map((v,k)=>(d.s[Math.max(0,k-1)]+v*2+d.s[Math.min(n-1,k+1)])/4);
    for(const[v,k]of[[d.a,0],[d.b,n-1]]){const N=phap(d.p,k),w=(d.c<5?3:d.c<8?1.5:.3)*Math.min(1,n/6);(nutR.get(v)??nutR.set(v,[]).get(v)).push([N[0],N[1],d.s[k],w])}}
  const nut=v=>{const r=nutR.get(v);if(!r||giu.has(v))return[0,0];let a=.06,b=0,c=.06,x=0,y=0;for(const[u,w,s,k]of r){a+=u*u*k;b+=u*w*k;c+=w*w*k;x+=u*s*k;y+=w*s*k}const D=a*c-b*b;return[(x*c-y*b)/D,(a*y-b*x)/D]};
  for(const d of C){if(!d.K||d.K.giu){if(d.p.length>1)for(const[v,k]of[[d.a,0],[d.b,d.p.length-1]])if(!d.K?.giu){const q=nut(v);d.p[k][0]+=q[0];d.p[k][1]+=q[1]}continue}
    const A=nut(d.a),B=nut(d.b),n=d.p.length,l=5*(n-1);d.p=d.p.map((q,k)=>{const N=phap(d.p,k),t=Math.max(0,1-k*5/Math.min(14,l/2+.1)),u=Math.max(0,1-(n-1-k)*5/Math.min(14,l/2+.1)),m=Math.max(0,1-t-u);return[q[0]+N[0]*d.s[k]*m+A[0]*t+B[0]*u,q[1]+N[1]*d.s[k]*m+A[1]*t+B[1]*u,q[2],q[3]]});
    let s=0;d.p[0][3]=0;for(let k=1;k<n;k++){s+=Math.hypot(d.p[k][0]-d.p[k-1][0],d.p[k][1]-d.p[k-1][1]);d.p[k][3]=s}}
  // bề rộng theo khoảng trống thật, rồi tìm nhà còn lấn vào mặt đường
  const bo=new Map;for(const d of C){if(!d.K){d.w=g.W[d.c];d.he=0;continue}const K=d.K;let h=[];if(!K.giu)d.p.forEach((q,k)=>{if(d.p.length>5&&(k<2||k>d.p.length-3))return;const N=phap(d.p,k);for(const s of[-1,1]){let t=0;while(t<14&&!chan(q[0]+N[0]*t*s,q[1]+N[1]*t*s))t+=.3;h.push(t)}});
    h=h.filter(t=>t>1.2).sort((a,b)=>a-b);const r=h.length?h[Math.floor(h.length*.15)]:14;d.w=Math.min(K.w,Math.max(d.c>=8?2.4:4,2*(r-.25)));d.he=K.he?Math.max(0,Math.min(K.he,r-d.w/2+.3)):0;if(d.he<.7)d.he=0;
    if(!K.giu)d.p.forEach((q,k)=>{const N=phap(d.p,k);for(let t=-d.w/2+.5;t<=d.w/2-.5;t+=.5){const i=o(q[0]+N[0]*t,q[1]+N[1]*t);if(i!==undefined)bo.set(i,(bo.get(i)||0)+1)}})}
  const P=[],E=[...g.E];for(const d of C){E[d.e*7+4]=P.length/4;E[d.e*7+5]=d.p.length;for(const q of d.p)P.push(...q)}
  const N=[...g.N];const thay=new Set;for(const d of C)for(const[v,k]of[[d.a,0],[d.b,d.p.length-1]])if(d.p[k]&&!thay.has(v)){thay.add(v);N[v*2]=d.p[k][0];N[v*2+1]=d.p[k][1]}
  // điểm cũ -> cạnh gần nhất và độ dời
  const doi=(x,y)=>{let m={q:1e9};for(const d of C){if(!d.K)continue;for(let k=0;k<d.cu.length;k++){const q=Math.hypot(d.cu[k][0]-x,d.cu[k][1]-y);if(q<m.q)m={q,d,k,dx:d.p[k][0]-d.cu[k][0],dy:d.p[k][1]-d.cu[k][1]}}}return m};
  return{E,P,N,C,bo,doi,chan,o,phap}}
