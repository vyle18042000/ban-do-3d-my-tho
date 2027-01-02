// Công trình kiến trúc tiêu biểu Mỹ Tho dựng chuẩn theo ảnh vệ tinh Google Maps, Street View & tư liệu kiến trúc thực tế.
// Trục +x của mỗi mô hình là mặt trước (xoay theo góc a của LANDMARKS), đơn vị mét.
import {kit,hex} from './models.js';

// Mã chất liệu PBR (khớp với shader OBJ_F trong life.js):
// 2 Đèn kiến trúc phát sáng về đêm, 4 Kính phản chiếu bầu trời, 10 Vữa vàng Chùa Vĩnh Tràng, 11 Vữa kem kiến trúc Pháp/Nhà thờ,
// 12 Đá trắng tân cổ điển, 13 Đá chẻ bazan xám đậm, 14 Đá granite đỏ bóng, 15 Ngói đất nung, 18 Bê tông/đá lát, 23 Màn hình LED
const W='#ffffff',CREAM='#f5ebda',WHITE='#f7f4ec',STONE='#c7c4ba',GOLD='#d8b04a',DARKTILE='#9e6250';

function tools(){
  const g=kit(),c=hex;
  // Mái dốc 2 bên, sống mái chạy theo x
  g.gable=(x,y,z,sx,sy,h,col=W,wall=CREAM,k=15,kw=11)=>{
    const a=sx/2,b=sy/2,C=c(col),W0=c(wall);
    g.quad([x-a,y-b,z],[x+a,y-b,z],[x+a,y,z+h],[x-a,y,z+h],C,k);
    g.quad([x-a,y+b,z],[x+a,y+b,z],[x+a,y,z+h],[x-a,y,z+h],C,k);
    for(const s of[-1,1])g.tri([x+s*a*.98,y-b*.96,z],[x+s*a*.98,y+b*.96,z],[x+s*a*.98,y,z+h*.96],W0,kw);
  };
  // Mái Nhật / mái Pháp 4 dốc (hipped roof), sống mái tự chạy theo cạnh dài
  g.hip=(x,y,z,sx,sy,h,col=W,k=15,ratio=.58)=>{
    const C=c(col),a=sx/2,b=sy/2,rx=sx>=sy?a*ratio:0,ry=sy>sx?b*ratio:0;
    const p0=[x-a,y-b,z],p1=[x+a,y-b,z],p2=[x+a,y+b,z],p3=[x-a,y+b,z];
    if(sx>=sy){
      const r0=[x-rx,y,z+h],r1=[x+rx,y,z+h];
      g.quad(p0,p1,r1,r0,C,k);g.quad(p2,p3,r0,r1,C,k);
      g.tri(p1,p2,r1,C,k);g.tri(p3,p0,r0,C,k);
    }else{
      const r0=[x,y-ry,z+h],r1=[x,y+ry,z+h];
      g.quad(p1,p2,r1,r0,C,k);g.quad(p3,p0,r0,r1,C,k);
      g.tri(p0,p1,r0,C,k);g.tri(p2,p3,r1,C,k);
    }
  };
  // Mái chóp tứ giác (pyramidal roof)
  g.pyr=(x,y,z,sx,sy,h,col=W,k=15)=>{
    const C=c(col),a=sx/2,b=sy/2,top=[x,y,z+h];
    const p=[[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]];
    for(let i=0;i<4;i++)g.tri(p[i],p[(i+1)%4],top,C,k);
  };
  // Mái đình chùa 2 tầng diềm hắt cong lợp ngói âm dương kèm đao góc
  g.temple=(x,y,z,sx,sy,h,col=W)=>{
    g.box(x,y,z+h*.14,sx+2.2,sy+2.2,h*.28,col,15,{tx:.84,ty:.84});
    g.box(x,y,z+h*.64,(sx+2.2)*.84,(sy+2.2)*.84,h*.74,col,15,sx>sy?{tx:.68,ty:.06}:{tx:.06,ty:.68});
    g.box(x,y,z+h+.12,sx>sy?sx*.66:.42,sx>sy?.42:sy*.66,.52,'#decb9e',0);
    for(const i of[-1,1])for(const j of[-1,1]){
      g.box(x+i*(sx/2+.95),y+j*(sy/2+.95),z+.45,.45,.45,1.05,'#e2c678',0,{tx:.18,ty:.18});
    }
  };
  // Khối tròn xoay
  g.lathe=(x,y,pr,col,n=12,kx=1,k=0)=>{
    const C=c(col);
    for(let m=1;m<pr.length;m++){
      const[r0,z0]=pr[m-1],[r1,z1]=pr[m];
      for(let i=0;i<n;i++){
        const a=i/n*6.283,b=(i+1)/n*6.283;
        const p=(t,r,z)=>[x+Math.cos(t)*r*kx,y+Math.sin(t)*r,z];
        const na=[Math.cos(a),Math.sin(a),0.1],nb=[Math.cos(b),Math.sin(b),0.1];
        g.quad(p(a,r0,z0),p(b,r0,z0),p(b,r1,z1),p(a,r1,z1),C,k,0,[na,nb,nb,na]);
      }
    }
  };
  // Vòm tròn trên mặt x = const (hoặc y = const khi side=true)
  g.arch=(x,y,z,w,h,col='#2c2724',side=false,k=0)=>{
    const C=c(col),p=(t,v)=>side?[t,y,v]:[x,t,v],o=side?x:y,r=w/2,zs=z+h-r;
    if(zs>z)g.quad(p(o-r,z),p(o+r,z),p(o+r,zs),p(o-r,zs),C,k);
    for(let i=0;i<8;i++){
      const a=i/8*Math.PI,b=(i+1)/8*Math.PI;
      g.tri(p(o+Math.cos(a)*r,zs+Math.sin(a)*r),p(o+Math.cos(b)*r,zs+Math.sin(b)*r),p(o,zs),C,k);
    }
  };
  // Vòm nhọn Gothic/Phục Hưng (chuẩn mặt tiền Nhà thờ Chánh tòa Mỹ Tho)
  g.pointedArch=(x,y,z,w,h,col='#2c2724',side=false,k=0)=>{
    const C=c(col),p=(t,v)=>side?[t,y,v]:[x,t,v],o=side?x:y,r=w/2,ah=Math.min(h*.48,w*.78),zs=z+h-ah;
    if(zs>z)g.quad(p(o-r,z),p(o+r,z),p(o+r,zs),p(o-r,zs),C,k);
    const seg=6;
    for(let s of[-1,1]){
      for(let i=0;i<seg;i++){
        const t0=i/seg,t1=(i+1)/seg;
        const u0=s*r*(1-Math.pow(t0,1.45)),v0=zs+ah*Math.sin(t0*Math.PI/2);
        const u1=s*r*(1-Math.pow(t1,1.45)),v1=zs+ah*Math.sin(t1*Math.PI/2);
        g.tri(p(o+u0,v0),p(o+u1,v1),p(o,zs),C,k);
      }
    }
  };
  // Thanh cáp / dầm nghiêng nối 2 điểm 3D (Cầu Quay Mỹ Tho)
  g.cable=(a,b,r,col,k=0)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1,C=c(col);
    const ux=-dy/Math.hypot(dx,dy||1e-4)*r,uy=dx/Math.hypot(dx,dy||1e-4)*r;
    g.quad([a[0]-ux,a[1]-uy,a[2]],[a[0]+ux,a[1]+uy,a[2]],[b[0]+ux,b[1]+uy,b[2]],[b[0]-ux,b[1]-uy,b[2]],C,k);
    g.quad([a[0],a[1],a[2]-r],[a[0],a[1],a[2]+r],[b[0],b[1],b[2]+r],[b[0],b[1],b[2]-r],C,k);
  };
  // Vòm lồng gân trắng mở trên đỉnh tháp chuông Nhà thờ Chánh tòa
  g.cupola=(x,y,z,r,h,ribs=8,col=WHITE)=>{
    const C=c(col);
    for(let i=0;i<ribs;i++){
      const ang=i/ribs*Math.PI*2,ca=Math.cos(ang),sa=Math.sin(ang);
      for(let s=0;s<6;s++){
        const t0=s/6*Math.PI/2,t1=(s+1)/6*Math.PI/2;
        const r0=r*Math.cos(t0),z0=z+h*Math.sin(t0),r1=r*Math.cos(t1),z1=z+h*Math.sin(t1);
        g.cable([x+ca*r0,y+sa*r0,z0],[x+ca*r1,y+sa*r1,z1],.14,col,12);
      }
    }
    g.lathe(x,y,[[r*1.04,z-.15],[r*1.04,z+.22],[r*.9,z+.22],[r*.9,z-.15]],col,16,1,12);
    g.lathe(x,y,[[r*.24,z+h-.1],[r*.24,z+h+.35],[0,z+h+.55]],col,12,1,12);
    // Quả cầu đồng/chuông treo bên trong vòm lồng
    g.lathe(x,y,[[.65,z+.35],[.52,z+1.1],[.25,z+1.55],[0,z+1.7]],'#8e7a52',10);
  };
  g.steps=(r,z,h,col=STONE,n=3,k=0)=>{for(let i=0;i<n;i++)g.lathe(0,0,[[r*(1-i*.1),z+i*h/n],[r*(1-i*.1),z+(i+1)*h/n],[0,z+(i+1)*h/n]],col,20,1,k)};
  g.cross=(x,y,z,h,col='#fffdf5')=>{g.box(x,y,z+h/2,h*.09,h*.11,h,col);g.box(x,y,z+h*.68,h*.09,h*.55,h*.1,col)};
  return g;
}

// Font chữ 3D nổi cho biển hiệu Vincom Plaza, WinMart, Chợ Mỹ Tho
const FONT={
  A:'01110100011000111111100011000110001',
  C:'01111100001000010000100001000001111',
  H:'10001100011000111111100011000110001',
  I:'11111001000010000100001000010011111',
  L:'10000100001000010000100001000011111',
  M:'10001110111010110001100011000110001',
  N:'10001110011010110011100011000110001',
  O:'01110100011000110001100011000101110',
  P:'11110100011000111110100001000010000',
  R:'11110100011000111110101001001010001',
  T:'11111001000010000100001000010000100',
  V:'10001100011000110001100010101000100',
  W:'10001100011000110101101011101110001',
  Y:'10001100010101000100001000010000100',
  Z:'11111000010001000100010001000011111',
};
function sign(g,t,x,y,z,s,col,dir=1){
  let o=y-dir*t.length*6*s/2;
  for(const ch of t){
    const f=FONT[ch];
    if(f)for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(f[r*5+c]==='1')g.box(x,o+dir*(c+.5)*s,z+(6.5-r)*s,.22,s*1.02,s*1.02,col);
    o+=dir*6*s;
  }
}

// 1. Tượng đài Thủ Khoa Nguyễn Hữu Huân (Công viên Lạc Hồng — giữ đế granite đỏ cho thuKhoaHuan.glb từ Meshy)
function thuKhoaHuanBase(){
  const g=tools();
  // Quảng trường tròn lát đá ven sông Tiền
  g.lathe(0,0,[[11.8,0],[11.8,.14],[0,.14]],'#d4d0c5',24,1,18);
  g.box(0,0,.18,8.8,8.8,.28,'#dedbd2',18);
  g.box(0,0,.42,6.8,6.8,.46,'#3f783b',0);
  g.box(0,0,.22,5.6,5.6,.44,W,14);
  g.box(0,0,.52,4.8,4.8,.32,W,14);
  g.box(0,0,.80,4.1,4.1,.28,W,14);
  g.box(0,0,2.95,3.4,3.4,4.05,W,14,{tx:.72,ty:.72});
  g.box(0,0,5.08,2.75,2.75,.28,W,14);
  g.box(1.52,0,3.85,.08,1.55,.55,GOLD,0);
  g.lathe(2.15,0,[[.26,.94],[.34,1.25],[.44,1.55],[.38,1.72],[.26,1.75],[0,1.72]],'#d4a842',10);
  return g.done();
}
function thuKhoaHuan(){
  const g=tools(),s='#c7c4ba';
  g.lathe(0,0,[[.96,5.22],[.86,5.7],[.78,6.8],[1.08,8.1],[1.02,8.25],[.88,9.25],[1.14,10.35],[1.22,10.8],[.88,11.2],[.35,11.35]],s,14,.78);
  g.box(.78,0,10.08,.56,2.28,.44,s);
  g.box(.96,.12,10.38,.50,1.88,.38,'#b9b6ac');
  for(const i of[-1,1])g.box(.36,i*1.16,10.3,.92,.50,1.18,s,0,{tx:.72});
  g.ball(.05,0,11.82,.45,.42,.56,s,0,1);
  g.ball(-.05,0,12.14,.51,.48,.30,'#aba89e',0,1);
  g.box(.12,0,8.12,1.28,1.48,.14,'#b0ada3');
  return g.done();
}

// 2. Tượng đài & Công viên Tết Mậu Thân (khớp ảnh vệ tinh: 2 vòng sân lát đá đồng tâm dọc trục Giếng Nước)
function mauThan(){
  const g=tools(),s='#989c95';
  g.lathe(0,0,[[15.5,0],[15.5,.12],[0,.12]],'#d7d2c6',28,1,18);
  g.lathe(0,0,[[10.5,.12],[10.5,.24],[0,.24]],'#ebe6da',24,1,18);
  g.steps(7.4,.24,.9,'#c2bfb6',3,18);
  g.box(0,0,2.14,3.5,5.3,2.0,'#a4a7a0',18,{tx:.9,ty:.9});
  {
    const R=[];
    for(let i=0;i<=10;i++){
      const t=i/10,w=5*(1-t)**1.25+.16,c=.9*t*t+.9*t,d=.62*(1-t)+.14;
      R.push([-.3-d,-.3+d,c-w/2+.4*t,c+w/2-1.1*Math.sin(t*3.1)*.6,3.04+t*11]);
    }
    const C=hex(s),D=hex('#b0b4ac');
    for(let i=1;i<R.length;i++){
      const[a,b,l,r,z]=R[i-1],[A,B,L,Q,Z]=R[i];
      g.quad([b,l,z],[b,r,z],[B,Q,Z],[B,L,Z],D,18);
      g.quad([a,l,z],[a,r,z],[A,Q,Z],[A,L,Z],C,18);
      g.quad([a,l,z],[b,l,z],[B,L,Z],[A,L,Z],C,18);
      g.quad([a,r,z],[b,r,z],[B,Q,Z],[A,Q,Z],C,18);
    }
  }
  const a='#828680';
  g.ball(1,-1.3,3.8,1,1.3,.9,a);g.ball(1.2,-.6,5.1,.7,.85,1.1,a);g.ball(1.35,-.4,6.4,.42,.4,.5,a);g.box(1.2,-1.7,5.5,.45,2,.42,a);
  g.ball(1.1,1,3.7,.9,1.2,.8,a);g.ball(1.2,1.3,4.8,.55,.6,.8,a);g.ball(1.25,1.4,5.7,.36,.34,.42,a);g.box(1.3,.3,4.4,.4,2.6,.35,a);
  return g.done();
}

// 3. Phật Di Lặc — nhà Văn Phòng ốp đá chẻ bazan (đế cho diLac.glb)
function diLacBase(){
  const g=tools();
  g.box(0,0,2.8,19.5,28,5.6,W,13);
  g.box(9.82,0,1.9,.18,7.4,3.4,'#5c3522');
  g.box(9.88,0,4.65,.16,10.5,1.15,'#2f6294');
  g.box(10.5,0,3.8,1.8,11,.36,W,15,{tx:.85});
  g.box(0,0,5.95,20.2,28.8,.65,'#e7cca0',10);
  for(const y of[-14.1,14.1])g.box(0,y,6.65,20.2,.45,.85,'#efe2c4');
  g.box(9.9,0,6.65,.45,28.4,.85,'#efe2c4');
  for(let i=0;i<7;i++)g.box(10.8+i*1.3,0,2.45-i*.35,1.35,16,4.9-i*.7,'#b9b5aa',18);
  return g.done();
}
function diLac(){
  const g=tools(),s='#f3eadb',d='#e3d6be';
  g.box(0,0,6.65,15.5,22,.85,d);
  g.ball(-1,0,9.0,6.0,8.8,2.6,s,0,2);
  g.ball(-1.3,0,12.3,4.4,5.6,4.4,s,0,2);
  g.ball(.5,0,11.3,3.9,4.6,3.2,'#f8f1e4',0,2);
  g.ball(-1.5,0,15.6,3.1,4.8,2.1,s,0,2);
  g.ball(3.2,-4.2,8.6,3.1,3.5,1.7,s,0,1);
  g.ball(2.5,5.0,9.7,2.5,2.3,3.0,s,0,1);
  for(const i of[-1,1]){g.ball(-.8,i*5.2,13.4,1.45,1.45,2.5,s,0,1);g.ball(1.3,i*4.9,11.0,2.2,1.2,1.1,s,0,1)}
  g.ball(-.6,0,18.4,2.05,2.1,2.25,'#f8f1e4',0,2);
  for(const i of[-1,1])g.ball(-.8,i*2.1,17.8,.48,.4,1.2,s);
  g.box(1.42,0,17.6,.12,1.45,.22,'#8f4a3a');
  g.ball(-2.8,8.2,8.6,2.5,2.5,2.3,d,0,1);
  return g.done();
}

// 4. Phật A Di Đà đứng (Công viên Vĩnh Tràng): tổng cao ~18.5m (bệ sen bát giác 6.5m + tượng 12m) + sân tròn đài nước phía Nam
function aDiDaBase(){
  const g=tools(),s='#faf6ec';
  g.lathe(0,0,[[15.0,0],[15.0,.14],[0,.14]],'#dcd7cb',24,1,18);
  g.steps(10.5,.14,.85,'#c8c4b8',3,18);
  g.lathe(0,0,[[5.4,.95],[5.4,1.6],[4.4,1.9],[4.2,5.6],[4.9,6.0],[0,6.0]],'#dfd9ca',8,1,12);
  // Sân tròn & đài phun nước nhỏ Công viên Vĩnh Tràng phía Nam (x=+36)
  g.lathe(36,0,[[11.5,0],[11.5,.14],[0,.14]],'#d8d3c6',24,1,18);
  g.lathe(36,0,[[6.5,.14],[6.5,.55],[6.0,.55],[6.0,.28],[0,.28]],'#ebe6da',20,1,12);
  g.lathe(36,0,[[5.9,.36],[0,.36]],'#4f97a8',20);
  return g.done();
}

// 5. Phật Thích Ca Nhập Niết Bàn dài 32m, cao 10m (Chùa Vĩnh Tràng) — chuẩn sắc nét không méo, kèm bệ đá bazan chữ vàng & Trai đường mái nâu sẫm
function nietBanBase(){
  const g=tools(),s='#f8f2e6',d='#e9dfc9';
  // Sân lát đá rộng phía trước
  g.box(5,0,.1,14,38,.2,'#d8d4c8',18);
  // Bệ đá chẻ bazan dài 34.4m kèm viền vàng & chữ vàng
  g.box(0,0,1.55,6.2,34.8,3.1,W,13);
  g.box(0,0,3.25,6.6,35.4,.36,'#e8dec8',12);
  g.box(3.16,0,1.75,.12,32.5,1.05,GOLD,0);
  for(let y=-14;y<=14;y+=4.6){
    g.ball(3.9,y,.95,.95,1.25,.95,y%2?'#c92e6f':'#3b7a38',0,1,.12);
  }
  return g.done();
}

// bản khối đơn giản hiện trước khi tải xong mô hình nặn (public/models/aDiDa.glb, nietBan.glb)
function aDiDa(){
  const g=tools(),s='#faf6ec';
  for(let i=0;i<14;i++){const a=i*.4488;g.ball(Math.cos(a)*3.1,Math.sin(a)*3.1,6.55,1.0,1.0,.82,'#f2cdc4',0,1)}
  g.lathe(0,0,[[2.35,6.7],[2.05,7.2],[1.75,10.2],[2.0,13.5],[2.15,15.6],[1.85,16.6],[.62,17.2],[.58,17.7]],s,14,.78);
  g.ball(0,0,18.45,.95,.92,1.18,s,0,2);
  g.ball(-.1,0,19.45,.56,.54,.54,'#323c52',0,1);
  g.ball(-.14,0,18.95,.92,.92,.78,'#323c52',0,1);
  g.box(.95,-1.7,14.8,.8,.8,2.8,s,0,{dx:.35});g.box(1.75,-1.7,16.3,.52,.5,1.45,s);
  g.box(.6,1.85,12.8,.88,.82,4.0,s);g.box(1.5,1.75,10.8,1.6,.55,.46,s);
  for(const i of[-.45,0,.45])g.box(1.58,i,9.2,.12,.14,6.4,'#e6e0d2');
  return g.done();
}
function nietBan(){
  const g=tools(),s='#f8f2e6',d='#e9dfc9';
  // Gối sen & tượng Phật nằm dài 32m, cao tổng 10m (đầu bên -Y, chân bên +Y)
  g.box(0,-13.8,4.05,4.2,5.0,1.5,'#c96248');
  g.ball(0,-13.5,6.7,2.05,2.35,2.15,s,0,2);
  g.ball(-.35,-15.1,7.0,1.8,1.7,1.85,'#353d50',0,1);
  g.ball(-.45,-16.1,7.2,.85,.85,.85,'#353d50',0,1);
  g.ball(0,-8.6,5.8,2.45,4.4,3.1,s,0,2);
  g.ball(0,-2.2,5.1,2.35,5.8,2.45,s,0,2);
  g.ball(0,5.2,4.55,2.15,6.8,2.0,s,0,2);
  g.ball(0,11.6,4.2,1.75,4.5,1.55,s,0,1);
  for(const z of[3.7,4.7])g.ball(.6,15.8,z,1.15,.65,.62,d);
  g.box(1.35,-11.6,4.35,1.4,3.4,2.2,d,0,{ty:.5});
  g.box(1.25,-1.6,6.95,.9,9.2,.8,d);
  return g.done();
}

// 6a. Chùa Vĩnh Tràng — chánh điện chữ Quốc 4 gian, 2 giếng trời, nhà hậu mái nâu sẫm, 2 hồ sen trước sân, vườn tháp phía Đông & 2 cổng Tam Quan
function vinhTrangRear(){
  const g=tools(),W0=24;
  // Gian Tiền đường & Chánh điện mái ngói âm dương nhiều tầng
  g.box(23,0,4.2,10,W0-1,7.2,W,10);g.temple(23,0,7.8,10,W0-1,4.2);
  g.box(9,0,4.5,16,W0-1,8.2,W,10);g.temple(9,0,8.5,16,W0-1,4.8);
  // 2 hành lang hông ôm 2 giếng trời hở (bố cục chữ Quốc khớp ảnh vệ tinh!)
  for(const i of[-1,1]){g.box(-7,i*8.8,3.6,16,5.4,6.2,W,10);g.gable(-7,i*8.8,6.7,17,6.6,2.3,W,CREAM,15,10)}
  g.box(-7,0,.35,16,12,.5,'#c7bba0',18);g.box(-7,0,1.4,5,3.4,1.6,'#6f8466');
  // Nhà hậu mái nâu sẫm đặc trưng trên ảnh vệ tinh
  g.box(-24,0,4.4,18,W0-1,8.2,W,10);g.temple(-24,0,8.5,18,W0-1,5.2,'#b89e92');
  for(let x=-30;x<28;x+=4)for(const i of[-1,1])g.arch(x,i*(W0/2-.44),1.4,1.5,3.3,'#3e4a47',true);
  // 2 Hồ sen đối xứng trước sân chính điện (x=+52, y=±9)
  for(const s of[-1,1]){
    g.box(52,s*9.5,.25,13.5,8.2,.5,'#d4ccb8',18);
    g.box(52,s*9.5,.38,11.8,6.6,.32,'#3f7f78',4);
    g.ball(52,s*9.5,.75,2.2,1.6,.55,'#4b8b46',0,1);
    g.ball(52,s*9.5,1.2,.45,.45,.45,'#ea7ca4',0,1);
  }
  // Vườn Tháp (4 bảo tháp nhiều tầng dọc hông Đông, y=+18..+24)
  for(let i=0;i<4;i++){
    const tx=-14+i*14,ty=20.5;
    g.box(tx,ty,.4,4.2,4.2,.8,'#d4cdb8',18);
    g.box(tx,ty,1.8,2.8,2.8,2.0,W,10);g.temple(tx,ty,2.8,2.6,2.6,1.1);
    g.box(tx,ty,4.6,2.0,2.0,1.5,W,10);g.temple(tx,ty,5.3,1.8,1.8,.95);
    g.cone(tx,ty,6.25,.35,1.2,GOLD,6);
  }
  // 2 Cổng Tam Quan cổ lầu khảm sành sứ (1933)
  for(const y of[-17,17]){
    const x=70;
    for(const i of[-1,1])g.box(x,y+i*2.6,3.4,3,2.4,6.8,W,10);
    g.box(x,y,6.2,3,7.6,1.6,W,10);
    g.arch(x+1.55,y,0,2.8,5,'#262320');
    g.temple(x,y,7,3.4,8,1.7);
    g.box(x,y,10.2,2.4,5.2,3.6,W,10);
    g.arch(x+1.25,y,8.7,1.7,2.8,'#efe6cf');
    g.temple(x,y,12,2.8,5.6,1.8);
    g.box(x,y,14.4,1.8,3.2,1.8,W,10);
    g.temple(x,y,15.2,2,3.6,1.6);
  }
  g.box(70,0,1.1,.5,25,2.2,W,10);
  for(let i=-11;i<12;i+=2.2)g.box(70,i,2.5,.7,.5,.7,GOLD);
  for(const s of[-1,1])g.box(70,s*27,1.1,.5,12,2.2,W,10);
  return g.done();
}
// 6b. Mặt tiền Chùa Vĩnh Tràng dự phòng (tự ẩn khi vinhTrang.glb nạp xong)
function vinhTrang(){
  const g=tools(),W0=24;
  g.box(33,0,.75,11,W0+2.4,1.5,W,13);
  g.box(40.2,0,.95,4.4,12.4,1.9,W,13);
  g.box(42.2,0,2.25,.5,12.4,.95,'#efe6d2');
  for(let y=-5.8;y<=5.8;y+=1.45)g.box(42.2,y,2.92,.26,.26,.42,GOLD);
  for(const s of[-1,1]){
    g.box(40.2,s*6.1,2.25,4.4,.42,.95,'#efe6d2');
    for(let i=0;i<4;i++)g.box(40.2,s*(7.2+i*.9),.95-i*.22,3.6,.95,1.9-i*.44,'#b6b1a5',18);
  }
  g.box(32,0,4.8,8,W0-7,6.8,W,10);
  for(const i of[-1,1])g.box(33,i*(W0/2-3),5.0,10,6.4,7.2,W,10);
  for(let i=-2;i<=2;i++)g.arch(36.06,i*2.9,1.5,2.1,4.8,'#262320');
  for(const i of[-1,1])for(const j of[-1.4,1.4])g.arch(38.06,i*(W0/2-3)+j,1.5,1.9,4.7,'#262320');
  for(let i=-3;i<=3;i++)g.box(36.3,i*2.9-1.45*(i>0?1:i<0?-1:0),4.0,.38,.38,5.1,'#d9ad52');
  g.box(36.2,0,7.7,.3,W0-6.4,.42,'#369a94');
  g.box(32.4,0,8.35,8.4,W0-6.4,.52,'#fbf3de');
  for(const i of[-1,1]){
    g.box(33.2,i*(W0/2-3),8.7,10.5,6.9,.52,'#fbf3de');
    g.box(37,i*(W0/2-3),9.9,1.6,4.6,2.1,W,10,{ty:.7});
    g.box(37,i*(W0/2-3),11.5,1.2,2.6,1.6,GOLD,0,{ty:.22});
    for(const j of[-2.7,2.7])g.ball(37.4,i*(W0/2-3)+j,9.8,.38,.38,.68,GOLD);
  }
  g.box(35.4,0,10.5,1.6,6.8,4.3,W,10);
  g.box(35.4,0,12.8,2.1,7.3,.45,'#fbf3de');
  g.box(35.4,0,14.1,1.2,5.2,2.5,GOLD,0,{ty:.14});
  for(const i of[-4.6,4.6])g.box(35.6,i,9.4,1,2.6,1.9,GOLD,0,{ty:.4});
  return g.done();
}

// 7. NHÀ THỜ CHÁNH TÒA MỸ THO (32 Hùng Vương, 1906) — Dựng lại 100% chuẩn xác từ ảnh vệ tinh & ảnh thực tế:
// - Thánh đường basilica 2 tầng mái ngói nâu đỏ sẫm dài ~48m, rộng ~21m, cao đỉnh mái ~19m, cung thánh bán bát giác phía Đông
// - Mặt tiền vàng kem Phục Hưng–Gothic: 3 cửa vòm nhọn (cổng giữa nhô cao cửa gỗ đỏ + kính màu bán nguyệt), 4 cột tròn đầu cột Corinth trắng, 2 hoa hồng tròn (rosettes), diềm răng cưa & trán tường tam giác + thánh giá trắng
// - Tháp chuông 1995 ĐỘC LẬP góc Tây-Bắc (3 tầng vuông thẳng tắp + đồng hồ tròn + VÒM LỒNG GÂN TRẮNG MỞ & thánh giá cao 30m)
// - Đầy đủ 3 công trình sân: Hang đá Đức Mẹ góc Tây-Nam, Tượng Chúa Giêsu trên bệ đá đỏ sân Tây-Bắc & Đài Đức Mẹ mái nhọn sân Nam
function nhaTho(){
  const g=tools(),YEL='#efe1ba',TR='#fbf8ef',WOOD='#43322a',ROOF='#c2aba0',C=hex(ROOF);
  // Nền thềm sân nhà thờ
  g.box(2,0,.22,52,25,.44,'#d9d4c7',18);

  // ---- Khối gian chính (Central Nave) cao 12.6m + mái ngói nâu đỏ sẫm 2 dốc lên 18.2m
  g.box(-1.5,0,6.5,39.5,11.6,12.6,YEL,11);
  g.gable(-1.5,0,12.8,40.4,12.8,5.4,ROOF,YEL,15,11);
  // 2 gian phụ hai bên (Side Aisles) cao 8.4m + mái dốc thấp áp thân chính (khớp ảnh vệ tinh!)
  for(const s of[-1,1]){
    g.box(-1.5,s*8.2,4.4,38.8,4.8,8.4,YEL,11);
    const y0=s*10.9,y1=s*5.7;
    g.quad([-21.2,y0,8.3],[18.2,y0,8.3],[18.2,y1,10.8],[-21.2,y1,10.8],C,15);
    // Phào ngang & hệ trụ bổ tường + cửa sổ vòm nhọn dọc thân nhà thờ
    g.box(-1.5,s*10.65,8.55,39.2,.38,.42,TR,12);
    for(let x=-18;x<=14;x+=4.4){
      g.pointedArch(x,s*10.64,2.1,2.0,4.8,'#354d5f',true,4);
      g.box(x+2.2,s*10.75,4.4,.68,.55,8.4,TR,12);
      // Cửa sổ tầng mái trên (clerestory)
      g.pointedArch(x,s*5.84,10.8,1.5,1.8,'#354d5f',true,4);
    }
  }
  // Cung thánh phía Đông (Apse bán bát giác + 2 phòng áo 2 bên cánh)
  g.lathe(-21.2,0,[[6.2,0],[6.2,10.2],[0,13.6]],YEL,8,.85,11);
  g.lathe(-21.2,0,[[6.7,10.1],[0,14.2]],ROOF,8,.85,15);
  for(const s of[-1,1]){
    g.box(-14.5,s*12.2,3.9,9.5,4.2,7.4,YEL,11);
    g.hip(-14.5,s*12.2,7.6,10.2,4.8,2.2,ROOF,15);
  }

  // ---- Mặt tiền Phục Hưng – Gothic phía Tây (x = +18.2 .. +21.6)
  g.box(19.0,0,6.8,2.4,21.8,13.2,YEL,11);
  // 4 cột tròn áp tường vàng kem với chân đế & đầu cột Corinth trắng
  for(const y of[-10.4,-4.2,4.2,10.4]){
    g.box(20.45,y,.95,1.15,1.15,1.5,TR,12);
    g.lathe(20.45,y,[[.44,1.65],[.38,12.2]],YEL,10,1,11);
    g.box(20.45,y,12.6,1.15,1.25,.85,TR,12);
  }
  // Khối cổng giữa nhô ra với vòm nhọn lớn & mái hồi nhọn + cửa gỗ đỏ + kính màu
  g.box(20.8,0,6.4,2.2,8.2,12.4,YEL,11);
  g.box(21.95,0,6.2,.28,8.4,12.0,TR,12);
  g.pointedArch(22.12,0,.85,6.2,10.6,'#dfd2ad',false,11);
  g.pointedArch(22.22,0,.85,5.3,9.6,'#f2e9cf',false,12);
  g.pointedArch(22.30,0,.85,3.8,6.6,WOOD,false,0);
  g.arch(22.36,0,5.2,3.4,1.9,'#3a729e',false,4);
  g.box(22.34,0,8.2,.14,2.2,1.3,'#efe6cb',0);
  g.box(22.38,0,8.2,.16,1.6,.85,'#2f7854',0);
  // Hai cổng phụ 2 bên có vòm nhọn & 2 hoa hồng tròn (rosettes) bên trên
  for(const s of[-1,1]){
    g.pointedArch(20.32,s*7.3,.85,3.9,7.6,TR,false,12);
    g.pointedArch(20.40,s*7.3,.85,3.2,6.8,'#4f2d22',false,0);
    // Hoa hồng tròn khắc nổi trắng
    g.ball(20.35,s*7.3,10.5,.35,1.35,1.35,TR,12,1);
    g.ball(20.58,s*7.3,10.5,.22,.82,.82,'#9c9484',0,1);
    // Chậu cây kiểng & hoa giấy hồng trước bậc thềm
    g.box(23.6,s*5.2,.45,.95,.95,.9,'#a8362a');
    g.ball(23.6,s*5.2,1.75,.82,.82,1.25,'#2d7033',0,1);
    g.ball(24.2,s*3.4,1.05,.72,.78,.7,'#d1337e',0,1);
  }
  // Diềm mái ngang có răng cưa (dentils) + trán tường tam giác cổ điển + thánh giá trắng
  g.box(20.4,0,13.5,3.4,22.8,.65,TR,12);
  for(let y=-10.6;y<=10.6;y+=.95)g.box(22.05,y,13.05,.38,.36,.42,TR,12);
  g.box(20.2,0,14.5,2.6,14.8,1.35,YEL,11);
  // Trán tường tam giác sắc nét (pediment)
  const py0=hex(YEL),pt0=hex(TR);
  g.tri([21.55,-7.6,15.1],[21.55,7.6,15.1],[21.55,0,18.4],py0,11);
  g.tri([19.0,-7.6,15.1],[19.0,7.6,15.1],[19.0,0,18.4],py0,11);
  g.quad([18.9,-8.0,15.05],[21.75,-8.0,15.05],[21.75,0,18.65],[18.9,0,18.65],pt0,12);
  g.quad([18.9,8.0,15.05],[21.75,8.0,15.05],[21.75,0,18.65],[18.9,0,18.65],pt0,12);
  for(const[y,h]of[[-1.5,1.5],[0,2.1],[1.5,1.5]]){g.pointedArch(21.58,y,15.35,1.15,h+.2,TR,false,12);g.pointedArch(21.62,y,15.4,.8,h,'#5d6f78',false,4)}
  for(let k=0;k<8;k++)for(const s of[-1,1])g.box(21.72,s*(7.5-k*.95),15.0+k*.44,.16,.34,.5,TR,12);
  for(const s of[-1,1])for(let y=8.2;y<=11;y+=.9)g.box(21.2,s*y,14.2,.5,.5,.7,TR,12);
  g.cross(21.4,0,18.55,2.6,TR);
  // 5 bậc tam cấp đá sáng rộng
  for(let i=0;i<5;i++)g.box(22.1+i*.48,0,.62-i*.12,.52,10.6,.22,'#e2ddd1',18);

  // ---- THÁP CHUÔNG ĐỘC LẬP 1995 (góc Tây-Bắc: tx=+16.2, ty=-17.2, khớp đúng ảnh vệ tinh & ảnh thực tế!)
  const tx=16.2,ty=-17.2;
  g.box(tx,ty,.45,7.4,7.4,.9,'#cfc9bc',18);
  // Tầng 1 (z=0.9..10.5)
  g.box(tx,ty,5.7,6.2,6.2,9.6,YEL,11);
  g.box(tx,ty,10.7,6.9,6.9,.58,TR,12);
  // Tầng 2 (z=11.0..17.6) với cửa vòm mở 4 mặt
  g.box(tx,ty,14.3,5.6,5.6,6.6,YEL,11);
  g.box(tx,ty,17.8,6.3,6.3,.56,TR,12);
  // Tầng 3 chuông & đồng hồ tròn (z=18.1..23.6)
  g.box(tx,ty,20.85,5.2,5.2,5.5,YEL,11);
  g.box(tx,ty,23.75,6.0,6.0,.62,TR,12);
  for(const i of[-1,1])for(const j of[-1,1]){
    g.box(tx+i*2.95,ty+j*2.95,5.7,.68,.68,9.6,TR,12);
    g.box(tx+i*2.68,ty+j*2.68,14.3,.60,.60,6.6,TR,12);
    g.box(tx+i*2.48,ty+j*2.48,20.85,.56,.56,5.5,TR,12);
    // 4 chóp nhỏ góc đỉnh tháp
    g.box(tx+i*2.45,ty+j*2.45,24.65,.62,.62,1.15,TR,12,{tx:.3,ty:.3});
  }
  for(const s of[-1,1]){
    g.pointedArch(tx+s*2.86,ty,12.2,2.1,3.8,'#35302c',false);
    g.pointedArch(tx,ty+s*2.86,12.2,2.1,3.8,'#35302c',true);
    g.pointedArch(tx+s*2.66,ty,18.4,1.8,2.9,'#35302c',false);
    g.pointedArch(tx,ty+s*2.66,18.4,1.8,2.9,'#35302c',true);
    // Đồng hồ tròn trắng 4 mặt gần đỉnh tháp
    g.ball(tx+s*2.64,ty,22.2,.18,.88,.88,TR,0,1);
    g.ball(tx,ty+s*2.64,22.2,.88,.18,.88,TR,0,1);
  }
  // VÒM LỒNG GÂN TRẮNG MỞ đặc trưng trên đỉnh tháp chuông + thánh giá (lên 30.2m!)
  g.cupola(tx,ty,24.1,2.25,3.4,8,TR);
  g.cross(tx,ty,27.85,2.45,TR);

  return g.done();
}

// Khuôn viên nhà thờ, vẽ kèm mô hình Blender public/models/nhaTho.glb
function nhaThoSan(){
  const g=tools(),YEL='#efe1ba',TR='#fbf8ef',ROOF='#c2aba0';
  // ---- 3 công trình sân khuôn viên Nhà thờ Chánh tòa (theo ảnh thực tế!)
  // (a) Hang đá Đức Mẹ đá vôi xám xanh góc Tây-Nam (Hùng Vương × Nguyễn Trãi)
  const gx=21.0,gy=14.6;
  g.box(gx,gy,.45,6.8,7.2,.9,'#b8c2c0',13,{tx:.9,ty:.9});
  g.box(gx-.3,gy,2.3,5.8,6.2,3.0,'#a6b6b5',13,{tx:.84,ty:.82});
  g.box(gx-.6,gy-1.4,4.5,4.4,3.2,2.8,'#b6c4c2',13,{tx:.7,ty:.75});
  g.box(gx-.5,gy+1.5,4.7,4.3,3.1,3.0,'#9fb0af',13,{tx:.72,ty:.7});
  g.box(gx-.7,gy+.1,6.8,3.6,3.9,2.4,'#bac7c5',13,{tx:.58,ty:.56});
  g.box(gx-.8,gy+.1,8.5,2.2,2.2,1.5,'#abbab9',13,{tx:.36,ty:.36});
  g.arch(gx+2.64,gy,1.2,2.3,3.6,'#252a2e',false,0);
  g.lathe(gx+2.35,gy,[[.44,1.25],[.32,2.4],[.38,3.1],[.18,3.4],[.26,3.7],[0,3.9]],'#f9f8f4',10);
  for(const s of[-1,1])g.ball(gx+2.8,gy+s*2.4,1.15,.8,.9,.8,'#2f6c32',0,1,.14);

  // (b) Tượng Chúa Giêsu trắng trên bệ đá đỏ bordeaux ở sân Tây-Bắc (trước tháp chuông)
  const jx=25.5,jy=-12.2;
  g.box(jx,jy,.25,4.2,4.2,.5,'#cfcabd',18);
  g.box(jx,jy,1.65,2.1,2.1,2.3,'#7a2b2b',14);
  g.box(jx,jy,2.92,2.4,2.4,.28,'#8c3838',14);
  g.lathe(jx,jy,[[.55,3.06],[.42,4.4],[.52,5.4],[.22,5.8],[.34,6.25],[0,6.55]],'#f8f7f2',10);
  for(const s of[-1,1])g.ball(jx+1.4,jy+s*1.5,.75,.55,.55,.55,s>0?'#d43a7a':'#377a38',0,1);

  // (c) Đài Đức Mẹ: gắn mặt tây dãy Tòa Giám mục, bản xa cho tới khi tải xong public/models/nhaThoSan.glb (tools/blender/san_nha_tho.py)
  const sx=-16.5,sy=-35.2;
  g.box(sx+1.9,sy,1,4.4,10.5,2,'#c3a08c',18);
  g.gable(sx+3,sy,4.7,7,17.6,7.6,TR,YEL,12,11);
  return g.done();
}

// 8. TÒA GIÁM MỤC MỸ THO (liền kề phía Bắc Nhà thờ Chánh tòa, khớp ảnh vệ tinh hình chữ L mái ngói đỏ)
function toaGiamMuc(){
  const g=tools(),YEL='#f0dfb0',TR='#faf6ec',RF='#e6d4c8';
  // Cánh Đông chạy Bắc-Nam (16m x 49m, 2 tầng)
  g.box(-14.5,7.0,4.2,15.5,48.5,8.4,YEL,11);
  g.box(-14.5,7.0,4.25,16.1,49.0,.35,TR,12);
  g.hip(-14.5,7.0,8.4,16.8,50.2,3.4,RF,15,.72);
  for(let y=-14;y<=26;y+=5.2){
    g.arch(-6.7,y,.5,2.2,3.4,'#384e5e',false,4);
    g.arch(-6.7,y,4.6,2.1,3.1,'#384e5e',false,4);
  }
  // Cánh Bắc chạy Đông-Tây (34m x 13.5m, 2 tầng)
  g.box(10.5,-24.0,4.2,34.5,13.5,8.4,YEL,11);
  g.box(10.5,-24.0,4.25,35.0,14.1,.35,TR,12);
  g.hip(10.5,-24.0,8.4,36.2,14.8,3.2,RF,15,.70);
  for(let x=-4;x<=24;x+=4.8){
    g.arch(x,-17.2,.5,2.0,3.3,'#384e5e',true,4);
    g.arch(x,-17.2,4.6,1.9,3.0,'#384e5e',true,4);
  }
  return g.done();
}

// 9. Tòa thánh, thánh thất Cao Đài
function caoDai(L,W0,H){
  const g=tools(),P='#d98a5a';
  g.box(0,0,.55,L+3,W0+3,1.1,'#bfb7a4',18);
  g.box(-1,0,1.1+H*.24,L-3,W0-1,H*.48,W,10);
  g.gable(-1,0,1.1+H*.48,L-2,W0+1.4,H*.17,W,CREAM,15,10);
  for(let x=-L/2+3;x<L/2-4;x+=3.6)for(const i of[-1,1]){
    g.arch(x,i*(W0/2-.44),1.2,1.7,H*.36,'#3d5f78',true,4);
    g.box(x+1.8,i*(W0/2-.3),1.1+H*.24,.45,.45,H*.48,'#5689ac');
  }
  for(const i of[-1,1]){
    const y=i*(W0/2-2),x=L/2-2.4;
    g.box(x,y,1.1+H*.36,4,4,H*.72,W,10);
    g.arch(x+2.05,y,1.4,1.8,H*.26,'#3d5f78',false,4);
    g.arch(x+2.05,y,H*.42,1.5,H*.16,'#3d5f78',false,4);
    g.temple(x,y,1.1+H*.4,4,4,H*.06);
    g.temple(x,y,1.1+H*.7,4,4,H*.08);
    g.box(x,y,1.1+H*.82,2.6,2.6,H*.12,P);
    g.temple(x,y,1.1+H*.87,2.6,2.6,H*.1);
    g.cone(x,y,H*1.02,.2,H*.08,GOLD,6);
  }
  g.box(L/2-2.6,0,1.1+H*.29,3.4,W0-7,H*.58,W,10);
  g.arch(L/2-.85,0,1.2,3,H*.34,'#5a3829');
  g.lathe(L/2-.8,0,[[1.5,H*.5],[0,H*.5]],'#fff7dc');
  g.ball(L/2-.8,0,H*.5,.12,1.2,.7,'#4b88b8');
  g.temple(L/2-2.6,0,1.1+H*.58,3.4,W0-7,H*.08);
  g.lathe(-L/2+5,0,[[4,H*.45],[4,H*.72],[4.8,H*.72],[2.6,H*.84],[2.4,H*.92],[0,H*1.02]],P,8);
  g.box(1,0,1.1+H*.66,4,4,H*.12,W,10);
  g.temple(1,0,1.1+H*.71,4,4,H*.1);
  return g.done();
}

// 10. Đài tưởng niệm Nghĩa trang Liệt sĩ
function daiLietSi(){
  const g=tools();
  g.steps(9,0,1.6,'#c9c6bc',4,18);
  g.box(0,0,2.4,3.8,3.8,1.8,W,13);
  g.box(0,0,8.3,2.2,2.2,10.4,W,12,{tx:.45,ty:.45});
  for(let i=0;i<5;i++){
    const a=i*1.2566+1.5708,b=a+.628,d=a-.628,p=(t,r)=>[0,Math.cos(t)*r,14.4+Math.sin(t)*r],C=hex('#e8b53a');
    g.tri(p(a,.95),p(b,.38),[0,0,14.4],C);g.tri(p(a,.95),p(d,.38),[0,0,14.4],C);
  }
  return g.done();
}

// 11. THÁP NƯỚC MỸ THO (Đài nước Cấp nước Tiền Giang — 2 Đường 30/4, vị trí chính xác trên ảnh vệ tinh!)
// Tháp bê tông cốt thép hình trụ có gân dọc nổi cao 26m, bồn tròn đường kính 10m đặt trên 8 trụ bê tông & 3 vòng giằng ngang
function thapNuoc(){
  const g=tools(),C1='#9da09a',C2='#888c86',C3='#b4b6b0';
  // Bệ móng bát giác + trục ống kỹ thuật trung tâm
  g.lathe(0,0,[[5.6,0],[5.6,.7],[4.9,.9],[0,.9]],C2,16,1,18);
  g.lathe(0,0,[[1.55,.9],[1.45,17.2]],C2,12,1,18);
  // 8 cột bê tông xung quanh & 3 vòng dầm giằng ngang
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2,x=Math.cos(a)*4.2,y=Math.sin(a)*4.2;
    g.box(x,y,9.1,.72,.72,16.6,C1,18);
  }
  for(const z of[5.2,10.2,15.2]){
    g.lathe(0,0,[[4.55,z-.35],[4.55,z+.35],[3.95,z+.35],[3.95,z-.35]],C3,16,1,18);
  }
  // Đáy côn loe + thân bồn tròn bê tông xám rêu (z=17.2..24.4) kèm 16 gân dọc đặc trưng ảnh Street View
  g.lathe(0,0,[[4.3,16.6],[5.2,18.0],[5.2,24.4],[5.45,24.6],[5.45,25.0],[0,26.6]],C1,20,1,18);
  for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2;
    g.box(Math.cos(a)*5.25,Math.sin(a)*5.25,21.2,.26,.26,6.4,C2,18);
  }
  // Nắp chóp thông hơi đỉnh bồn
  g.lathe(0,0,[[1.3,26.2],[1.3,27.0],[0,27.5]],C3,10,1,18);
  return g.done();
}

// Đèn giao thông
export function signal(){
  const g=tools(),P='#526068',K='#1d2428';
  const head=(y,z)=>{
    g.box(0,y,z,.3,.5,1.5,K);
    [[.46,'#ff3b2b',6],[0,'#ffc02e',7],[-.46,'#2fe07a',8]].forEach(([d,c,k])=>{
      const C=hex(c);
      for(let i=0;i<8;i++){const a=i*.7854,b=a+.7854;g.tri([.17,y+Math.cos(a)*.19,z+d+Math.sin(a)*.19],[.17,y+Math.cos(b)*.19,z+d+Math.sin(b)*.19],[.17,y,z+d],C,k)}
      g.box(.24,y,z+d+.22,.24,.42,.04,K);
    });
  };
  g.cone(0,0,0,.13,5.9,P,8,.09);g.box(0,-2.1,5.85,.11,4.3,.11,P);g.box(0,0,.25,.42,.42,.5,'#424f56');head(-4.1,5.35);head(0,3.2);
  return g.done();
}

// 12. VINCOM PLAZA MỸ THO (1A Hùng Vương) — Dựng lại sắc nét 100% chuẩn ảnh vệ tinh z19 & Street View:
// Góc Tây-Bắc & Tây-Nam bo cong lớn (R=12m), góc Đông giáp Hùng Vương bo gọn (R=6.8m) có Starbucks xanh đậm & màn hình LED cong,
// chữ nổi VINCOM PLAZA & WINMART sắc nét, VÀ hệ thống PIN NĂNG LƯỢNG MẶT TRỜI phủ toàn bộ nửa Tây mái (đúng ảnh vệ tinh!)
function vincom(){
  const g=tools(),W2='#eceae4',GL='#294358',A=28,B=32,H=22.4;
  // 4 góc bo bất đối xứng khớp ảnh vệ tinh: Đông (R=6.8m), Tây (R=12.2m)
  const ring=o=>{
    const p=[],a=A+o,b=B+o,re=6.8+o,rw=12.2+o;
    for(const[cx,cy,r,t]of[[a-re,-(b-re),re,-Math.PI/2],[a-re,b-re,re,0],[-(a-rw),b-rw,rw,Math.PI/2],[-(a-rw),-(b-rw),rw,Math.PI]])
      for(let i=0;i<=8;i++){const k=t+i/8*Math.PI/2;p.push([cx+Math.cos(k)*r,cy+Math.sin(k)*r])}
    return p;
  };
  const band=(o,z0,z1,col,k,top)=>{
    const p=ring(o),c=hex(col);
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length];
      g.quad([...a,z0],[...b,z0],[...b,z1],[...a,z1],c,k);
      if(top)g.tri([...a,z1],[...b,z1],[0,0,z1],c,k);
    }
  };
  band(.3,0,1.0,W,13);
  band(0,1.0,5.8,W,12);
  band(.55,5.8,6.7,W2,12,true);
  band(0,6.7,16.0,W,12);
  band(.55,16.0,16.6,W2,12,true);
  band(1.1,16.6,17.3,W,12,true);
  band(0,17.3,21.0,W,12);
  band(.65,21.0,21.5,W2,12,true);
  band(1.15,21.5,22.2,W,12,true);
  band(.12,22.2,H+.8,W,12);
  // Mái bê tông + dãy pin mặt trời nửa Tây (x ∈ [-22, -2]) + cụm kỹ thuật HVAC nửa Đông (đúng ảnh vệ tinh!)
  {const p=ring(-.4),c=hex('#d6d4cd');for(let i=0;i<p.length;i++)g.tri([...p[i],22.3],[...p[(i+1)%p.length],22.3],[0,0,22.3],c,18)}
  for(let y=-22;y<=22;y+=5.5){
    g.box(-12,y,22.65,18.5,4.2,.35,'#263b54',4);
    g.box(-12,y,22.86,18.7,.12,.08,'#cfd6dc',0);
  }
  g.box(10,10,23.5,14,18,2.4,'#dcdad3',18);
  g.box(11,-12,23.2,11,13,1.8,'#c6c8c5',18);

  // Từng mặt: trụ tân cổ điển, vòm kính phản chiếu, hộp đèn quảng cáo sáng
  const AD=['#d9584a','#3a82c2','#e8ae38','#429864','#b85592','#ebe7dc','#2d6896'];
  let n=0;
  const face=(ax,s,half,front)=>{
    const at=(o,t)=>ax?[s*(A+o),t]:[t,s*(B+o)];
    const bx=(o,t,z,d,w,h,c,k=12)=>{const[x,y]=at(o,t);ax?g.box(x,y,z,d,w,h,c,k):g.box(x,y,z,w,d,h,c,k)};
    const k=Math.round(half*2/7.2),w=half*2/k;
    for(let i=0;i<=k;i++){
      const t=-half+i*w;
      bx(.22,t,3.4,.85,1.75,4.8,W2,12);
      bx(.24,t,11.3,.75,1.2,9.4,W,12);
      bx(.35,t,15.5,.95,1.65,.75,W2,12);
      bx(.22,t,19.1,.65,1.15,3.7,W,12);
      bx(.45,t,22.6,1.0,1.7,1.4,W2,12);
    }
    for(let i=0;i<k;i++){
      const t=-half+(i+.5)*w,[x,y]=at(.14,t);
      g.arch(x,y,12.1,w*.52+.7,w*.26+.65,W2,!ax,12);
      const[x2,y2]=at(.22,t);
      const lung=ax&&s<0;g.arch(x2,y2,12.4,w*.52,w*.26+.02,lung?'#dedcd5':GL,!ax,lung?12:4);
      bx(.26,t,15.5,.5,.72,1.0,W2,12);
      bx(.12,t,3.0,.26,w-2.3,4.2,GL,4);
      bx(.14,t,9.4,.26,w*.60,4.9,front?AD[n++%AD.length]:W2,front?23:12);
      bx(.14,t,19.1,.2,w*.58,2.2,W2,12);
    }
    if(front)bx(1.6,0,5.2,3.6,w*1.35,.55,'#d4d8dc',18);
  };
  face(true,1,B-7.2,true);face(true,-1,B-12.5,false);face(false,1,A-12.5,false);face(false,-1,A-12.5,true);

  // Hai góc bo tròn phía Đông (giáp Hùng Vương): Starbucks xanh đậm tầng trệt & màn hình LED cong rực rỡ
  const RE=6.8;
  const arc=(cy,z0,z1,o,col,k=0)=>{
    const c=hex(col),q=i=>{const a=(cy<0?-Math.PI/2:0)+(.10+i/10*.80)*Math.PI/2;return[A-RE+Math.cos(a)*(RE+o),cy*(B-RE)+Math.sin(a)*(RE+o)]};
    for(let i=0;i<10;i++){const a=q(i),b=q(i+1);g.quad([...a,z0],[...b,z0],[...b,z1],[...a,z1],c,k)}
  };
  for(const s of[-1,1]){
    arc(s,1.0,4.8,.16,GL,4);
    arc(s,4.8,5.9,.38,'#214b3c',0);
    arc(s,7.0,15.6,.22,'#262c34',0);
    arc(s,7.5,15.2,.36,s<0?'#3b78b8':'#e26346',23);
  }
  g.box(A+.55,2,19.0,.2,24,2.8,W,12);
  sign(g,'VINCOM PLAZA',A+.78,2,17.9,.31,'#d42028');
  {
    const s=.26;let o=0;
    for(const ch of 'WINMART'){
      const f=FONT[ch];
      for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(f[r*5+c]==='1'){
        const k=-Math.PI/4+((o+c+.5)-20)*s/(RE+.35);
        g.box(A-RE+Math.cos(k)*(RE+.35),-(B-RE)+Math.sin(k)*(RE+.35),18.1+(6.5-r)*s,s,s,s,'#d42028');
      }
      o+=6;
    }
  }
  return g.done();
}

// 13. UBND tỉnh Đồng Tháp / Tiền Giang (23 Đường 30/4)
function ubnd(){
  const g=tools(),D='#2b3f4e',s=36,d=16;
  g.box(0,0,.35,d+3,s+3,.7,'#cfc9bc',18);
  g.box(-1,0,4.6,d-2,s,8.0,W,12);
  g.box(0,0,4.5,d+.7,s+1.2,.46,W,12);
  g.box(0,0,8.7,d+2.4,s+2.8,.55,W,12);
  g.hip(0,0,8.95,d+3.2,s+3.8,3.2,W,15,.62);
  for(let i=0;i<=10;i++){
    const y=-s/2+i*s/10;
    g.box(d/2-.1,y,4.6,.46,.46,8.0,W,12);
    if(i<10){
      g.box(d/2-2.05,y+s/20,2.55,.2,s/10-.85,2.9,D,4);
      g.box(d/2-2.05,y+s/20,6.55,.2,s/10-.85,2.7,D,4);
      g.box(d/2+.06,y+s/20,5.25,.1,s/10-.45,.92,'#e8e6de',12);
    }
  }
  g.box(d/2+2.4,0,4.7,4.8,9.2,.52,W,12);
  for(const y of[-4.1,4.1])g.box(d/2+4.4,y,2.4,.52,.52,4.4,W,12);
  g.box(d/2+4.92,0,4.9,.16,8.8,.85,'#c82c26');
  g.box(d/2+1.0,0,9.5,.4,5.4,1.2,W,12);
  g.ball(d/2+1.25,0,10.4,.28,1.15,1.15,GOLD,0,1);
  g.ball(d/2+1.38,0,10.4,.22,.78,.78,'#c82c26',0,1);
  for(let i=0;i<4;i++)g.box(d/2+5.4+i*.42,0,.55-i*.15,.44,8.6,.2,STONE,18);
  // Cánh Tây & cánh sau hình chữ L mái ngói đỏ (khớp ảnh vệ tinh UBND!)
  g.box(-4,-24.5,4.2,11,11,7.4,W,12);
  g.hip(-4,-24.5,8.0,12.6,12.6,2.6,W,15,.4);
  g.box(-26,-2,4.4,16,38,8.2,W,12);
  g.hip(-26,-2,8.5,17.4,39.5,3.0,W,15,.64);
  // Cột cờ sân trước + nhà bảo vệ
  g.box(d/2+14,0,5.2,.12,.12,10.4,'#cfd3d6');
  g.box(d/2+14,1.0,9.5,.06,1.9,1.25,'#d42228');
  g.box(d/2+18.5,-9.5,1.1,.45,10,2.2,'#b87c62');
  g.box(d/2+18.5,10.5,1.65,3.2,4.4,3.3,W,12);
  g.box(d/2+18.5,10.5,3.45,3.8,5.0,.35,'#dfe6ea');
  return g.done();
}

// =================================================================================================
// CÁC CÔNG TRÌNH KIẾN TRÚC BIỂU TƯỢNG MỸ THO MỚI BỔ SUNG (CHUẨN ẢNH VỆ TINH GOOGLE MAPS & THỰC TẾ)
// =================================================================================================

// 14. TRƯỜNG THPT NGUYỄN ĐÌNH CHIỂU (Collège de Mytho 1879 — 8 Bis Hùng Vương)
// Khối chữ C mái ngói đỏ đặc trưng: dãy Tây 3 tầng hành lang vòm & sảnh tam giác hướng ra Hùng Vương, 2 dãy Bắc–Nam 2 tầng 1918 có cửa thông gió mái & sân Hội quán phía Đông
function thptNguyenDinhChieu(){
  const g=tools(),YEL='#eed595',TR='#faf7ef',RF='#ebd9cd',GL='#354b5c';
  // Sân lát gạch trung tâm Hội quán Collège de Mytho
  g.box(-4,0,.08,108,108,.16,'#d8d2c3',18);

  // Dãy chính phía Tây (3 tầng, mặt tiền hướng Tây ra đường Hùng Vương, lx=+46)
  g.box(46,0,6.2,14.5,96,12.4,YEL,11);
  for(const z of[4.2,8.4,12.5])g.box(46,0,z,15.3,96.8,.36,TR,12);
  g.hip(46,0,12.6,16.6,98.6,4.2,RF,15,.82);
  // 3 tầng hành lang vòm cung dọc mặt tiền Hùng Vương & sân trong
  for(let y=-42;y<=42;y+=5.2){
    for(const sx of[53.35,38.65]){
      g.arch(sx,y,.35,3.4,3.6,GL,false,4);
      g.arch(sx,y,4.45,3.2,3.5,GL,false,4);
      g.arch(sx,y,8.65,3.2,3.4,GL,false,4);
    }
    if(Math.abs(y)%15.6<2.6)g.box(46,y,15.1,3.2,2.0,1.4,RF,15); // cửa chớp mái
  }
  // Khối sảnh chính nhô ra 3 tầng với trán tường tam giác cổ điển (ảnh thực tế!)
  g.box(54.2,0,6.5,4.2,17.5,13.0,YEL,11);
  g.box(54.4,0,13.1,4.6,18.2,.5,TR,12);
  g.gable(54.2,0,13.2,4.8,18.0,3.6,RF,YEL,15,11);
  for(const y of[-5.2,0,5.2]){
    g.arch(56.36,y,.35,3.6,3.7,'#2c3b46',false,4);
    g.arch(56.36,y,4.55,3.5,3.5,'#354c5e',false,4);
    g.arch(56.36,y,8.75,3.5,3.5,'#354c5e',false,4);
  }

  // Hai dãy lầu cổ 2 tầng Bắc (ly=-55) & Nam (ly=+55) chạy Đông-Tây dài 108m
  for(const s of[-1,1]){
    const wy=s*55;
    g.box(-6,wy,4.5,108,15.5,9.0,YEL,11);
    g.box(-6,wy,4.6,108.6,16.1,.35,TR,12);
    g.box(-6,wy,9.1,109.2,16.6,.42,TR,12);
    g.hip(-6,wy,9.2,111.0,17.8,4.0,RF,15,.85);
    // Tầng trệt hành lang vòm cong, tầng trên cửa sổ chữ nhật lá sách (đúng ảnh cổ!)
    for(let x=-54;x<=42;x+=6.0){
      for(const sy of[wy-7.82,wy+7.82]){
        g.arch(x,sy,.35,3.2,3.8,'#3a4c57',true,4);
        g.box(x,sy,6.7,2.4,.22,2.7,'#4b5a4d',0);
      }
      // 6 mái lồi thông gió đặc trưng dọc sống mái (thấy rõ trên ảnh vệ tinh!)
      if((x+54)%18===0)g.hip(x,wy,11.6,3.2,5.8,1.5,RF,15,.4);
    }
  }
  // Cổng trường & tượng đài Truyền thống Đỏ bên đường Hùng Vương
  g.box(61,-4,2.8,2.2,9.5,5.6,TR,12);
  g.hip(61,-4,5.6,3.4,10.6,1.6,RF,15,.5);
  g.box(61,-4,1.9,2.4,5.2,3.8,'#2a353c');
  g.box(59,12,2.6,1.2,4.2,4.6,'#b82628',0,{ty:.4});
  return g.done();
}

// 15. CHỢ MỸ THO (Võ Tánh – Nguyễn Huệ – Trưng Trắc, giáp Kênh Bảo Định)
// Nhà lồng chữ nhật 58m x 48m mái ngói đỏ có dàn pin mặt trời mái Đông + tháp thông gió chóp đỏ 4 mái ở trung tâm + bảng CHỢ MỸ THO
function choMyTho(){
  const g=tools(),W2='#f0ebe0',RF='#ecdbd0',BL='#426c88';
  // Thân nhà lồng 1 tầng cao thoáng & 4 sảnh cửa Đông-Tây-Nam-Bắc
  g.box(0,0,2.8,56,46,5.6,W2,12);
  for(const s of[-1,1]){
    g.box(s*28.6,0,2.2,2.6,18,4.4,'#ded9ce',12);
    g.box(s*29.95,0,1.7,.18,12,3.4,'#2d3338');
    g.box(s*29.8,0,4.5,3.2,22,.45,BL,16);
    g.box(0,s*23.6,2.2,20,2.6,4.4,'#ded9ce',12);
    g.box(0,s*24.95,1.7,12,.18,3.4,'#2d3338');
    g.box(0,s*24.8,4.5,24,3.2,.45,BL,16);
  }
  // Mái nhà lồng 4 dốc ngói đỏ + mảng pin mặt trời ốp sát mặt dốc mái Đông (đúng ảnh vệ tinh!)
  g.hip(0,0,5.6,58.6,48.6,5.0,RF,15,.56);
  {
    const SC=hex('#263d58');
    for(let y=-13;y<=13;y+=6.5){
      g.quad([16.8,y-2.5,9.72],[25.5,y-2.5,6.85],[25.5,y+2.5,6.85],[16.8,y+2.5,9.72],SC,4);
    }
  }
  // Lầu thông gió chóp tứ giác ngói đỏ đặc trưng ở đỉnh chợ + chữ đỏ CHO MY THO
  g.box(0,0,11.8,15.0,13.5,3.0,'#f6f2e8',12);
  g.box(0,0,11.9,15.2,13.7,1.4,'#2f414d',4);
  g.pyr(0,0,13.3,16.8,15.2,4.4,RF,15);
  g.box(7.65,0,12.5,.18,11.2,1.65,'#fbfaf5',12);
  sign(g,'CHO MY THO',7.82,0,11.92,.16,'#cf2027',1);
  g.box(-7.65,0,12.5,.18,11.2,1.65,'#fbfaf5',12);
  sign(g,'CHO MY THO',-7.82,0,11.92,.16,'#cf2027',-1);
  return g.done();
}

// 16. CẦU QUAY MỸ THO (Thủ Khoa Huân – Đinh Bộ Lĩnh bắc qua Kênh Bảo Định)
// 2 cặp trụ tháp thép tam giác nhọn + khung vòm nối trên cao + hệ dây văng trang trí hình đàn hạc phát sáng xanh-vàng về đêm (đúng ảnh thực tế!)
function cauQuay(){
  // Theo Street View 9/2025 và ảnh 11/2023: cầu treo nhỏ, hai cổng thép xanh rêu, cáp chủ võng màu gỉ sắt, dây treo đứng xanh nhạt,
  // lan can bê tông trắng, hai lề đi bộ nhô cao có bó vỉa sơn đỏ trắng
  const g=tools(),ST='#3b6b57',CAP='#b2573a',DAY='#a3c6d6',LC='#eceeec',LE='#a8a398',BLUE='#3a86ff',PX=14.5,Z=3.675,Y=6.85;
  g.box(0,0,3.2,64,13.6,.95,'#6a6d6c',18);
  for(const s of[-1,1])for(let i=0;i<20;i++){const h=3.6*(.5+.5*Math.cos((i+1)/20*Math.PI));if(h>.2)g.box(s*(32.5+i),0,h/2-.09,1,9.6,h-.18,'#a9aba6',18)}
  for(const x of[-22,-9,9,22])for(const y of[-4.5,4.5])g.box(x,y,1.4,1.6,1.6,3.2,'#9da2a6',18);
  const cap=x=>{const a=Math.abs(x);if(a<=PX)return Z+2.7+7.1*(a/PX)**2;const t=(a-PX)/(32-PX);return Z+9.8-9*t+1.9*4*t*(t-1)*.5};
  for(const s of[-1,1]){
    g.box(0,s*5.3,Z+.1,64,2.5,.24,LE,18);
    for(let i=0;i<64;i++)g.box(-31.5+i,s*4.0,Z+.13,1,.2,.3,i%2?'#b8402f':'#e9e5dc',0);
    // lan can: trụ 2 m, hai thanh ngang bê tông trắng
    for(let x=-32;x<=32;x+=2)g.box(x,s*6.55,Z+.55,.26,.3,1.1,LC,12);
    for(const z of[.55,.98])g.box(0,s*6.55,Z+z,64,.2,.2,LC,12);
    g.box(0,s*6.84,3.45,62,.1,.16,BLUE,2);
    // cáp chủ và dây treo đứng
    for(let x=-32;x<32;x+=2)g.cable([x,s*(Y-.05),cap(x)],[x+2,s*(Y-.05),cap(x+2)],.1,CAP,0);
    for(let x=-30.8;x<31.5;x+=1.4){const z=cap(x);if(Math.abs(Math.abs(x)-PX)>.5&&z>Z+1.3)g.cable([x,s*(Y-.05),z],[x,s*(Y+.12),Z-.2],.055,DAY,0)}
    for(const px of[-PX,PX])g.box(px,s*Y,Z+4.6,.34,.34,10.6,ST,0);
  }
  // giàn thép nối đầu cổng, mỏng, giữa hơi gồ lên
  for(const px of[-PX,PX]){const n=10,tr=i=>{const y=-Y+i/n*2*Y,u=Math.abs(y)/Y;return[[px,y,Z+9.05+.25*(1-u)],[px,y,Z+9.55+.7*(1-u)**.8]]};
    for(let i=0;i<n;i++){const[a,b]=tr(i),[c,d]=tr(i+1);g.cable(a,c,.055,ST);g.cable(b,d,.065,ST);g.cable(a,b,.045,ST);g.cable(i%2?a:b,i%2?d:c,.04,ST)}}
  return g.done();
}

// 17. KHU DI TÍCH NHÀ BẠCH CÔNG TỬ (62 Đinh Bộ Lĩnh, 1925)
// Biệt thự Đông Dương 1 tầng tường vàng kem, sảnh 3 vòm đắp nổi hoa văn, mái ngói vảy cá 8 bờ mái nâu đỏ + đình bát giác/bán nguyệt sân vườn
function nhaBachCongTu(){
  // Theo ảnh toàn cảnh 7/2019: nhà một tầng vàng kem, mái ngói nâu sẫm, tiền sảnh ba vòm, trán tường cuộn hoa, hai cánh cửa chớp trắng, hồ sen tròn trước sân
  const g=tools(),YEL='#efdcae',TR='#fbf6ea',RF='#7d5a4b',NG='#c8714a',SH='#eeebe2',TOI='#4a3d36',X=8.2;
  g.box(0,0,.45,17.6,22.4,.9,'#c9c0ae',18);
  g.box(-.6,0,3.1,15.2,20.6,4.5,YEL,11);
  // hiên trước lùi vào giữa hai cánh
  g.box(-.6,0,5.5,16.4,21.6,.38,TR,12);
  g.hip(-.6,0,5.7,18,23,4.4,RF,15,.52);
  // diềm hoa trắng trên nóc
  g.box(-.6,0,10.2,.14,11.6,.22,TR,12);for(let y=-5.6;y<=5.6;y+=.56)g.box(-.6,y,10.45,.1,.26,.42,TR,12,{tx:.3,ty:.3});
  for(const s of[-1,1])g.ball(-.6,s*5.9,10.5,.2,.2,.5,TR,0,1);
  // tiền sảnh: khối giữa nhô ra, vòm lớn, hai cặp cột
  g.box(X+.2,0,3.15,2.6,5.6,4.6,YEL,11);g.arch(X+1.53,0,.95,2.9,3.95,TR,false,12);g.arch(X+1.56,0,.95,2.5,3.7,TOI,false,0);
  g.box(X+1.6,0,2.2,.1,2.2,2.5,'#a8957a',0);
  for(const s of[-1,1]){for(const y of[1.72,2.62]){g.box(X+1.75,s*y,1.35,.6,.62,.9,TR,12);g.lathe(X+1.75,s*y,[[.25,1.8],[.21,4.75]],YEL,10,1,11);g.box(X+1.75,s*y,4.9,.6,.62,.32,TR,12)}
    g.box(X+1.58,s*2.17,1.55,.16,.5,.95,TR,12);g.arch(X+1.57,s*2.17,2.5,.42,1.5,TOI,false,0)}
  g.box(X+.5,0,5.3,3.4,6.6,.5,TR,12);g.box(X+.5,0,5.95,2.9,6.2,.85,YEL,11);g.box(X+.5,0,6.45,3.2,6.6,.2,TR,12);
  // trán tường cuộn và hai bình đá
  g.box(X+1.3,0,7.0,.5,3.6,.9,YEL,11,{ty:.72});g.box(X+1.45,0,7.55,.5,2.4,.45,TR,12,{ty:.5});for(const s of[-1,1]){g.ball(X+1.5,s*1.15,7.55,.25,.5,.42,TR,0,1);g.lathe(X+1.3,s*2.85,[[.22,6.55],[.1,6.8],[.3,7.15],[.2,7.45],[0,7.85]],TR,8)}
  for(let y=-1.2;y<=1.2;y+=.6)g.ball(X+2.0,y,5.95,.08,.24,.2,TR,0,1);
  // hai vòm bên của hiên, lan can con tiện
  for(const s of[-1,1]){const y=s*4.35;g.arch(X-1.16,y,1.2,2.7,3.7,TR,false,12);g.arch(X-1.12,y,1.2,2.35,3.5,TOI,false,0);g.box(X-.95,y,2.0,.24,2.7,.12,TR,12);for(let k=-1.1;k<=1.1;k+=.37)g.box(X-.95,y+k,1.55,.13,.14,.85,TR,12);
    for(const e of[-1.5,1.5])g.box(X-.95,y+e,3.1,.36,.4,4.4,TR,12);
    // hai cánh: cửa chớp trắng, mái hắt ngói đỏ nhỏ
    const w=s*8.2;g.box(X-.55,w,3.1,1.4,4.3,4.5,YEL,11);g.box(X-.5,w,5.5,1.8,4.8,.38,TR,12);for(const e of[-.85,.85]){g.box(X+.18,w+e,2.75,.1,1.3,2.5,TR,12);for(let k=0;k<9;k++)g.box(X+.25,w+e,1.75+k*.25,.06,1.08,.16,SH,0)}
    const q=hex(NG);g.quad([X+1.5,w-2.5,4.1],[X+1.5,w+2.5,4.1],[X+.1,w+2.1,5.1],[X+.1,w-2.1,5.1],q,15);for(const e of[-1,1])g.tri([X+1.5,w+e*2.5,4.1],[X+.1,w+e*2.5,4.1],[X+.1,w+e*2.1,5.1],q,15);
    for(const e of[-2.05,2.05])g.box(X+.2,w+e,3.1,.3,.34,4.5,TR,12);
    // hông nhà
    for(const x of[-6,-2.5,1,4.2]){g.box(x,s*10.34,2.75,1.4,.1,2.5,TR,12);g.box(x,s*10.4,2.75,1.15,.08,2.2,SH,0)}}
  // thềm gạch đỏ
  for(let i=0;i<5;i++)g.box(X+1.9+i*.42,0,.8-i*.17,.44,7.4+i*.5,.18,'#a9573c',18);
  // hồ sen tròn viền xanh
  g.lathe(X+11.5,0,[[5.6,0],[5.6,.55],[5.2,.55],[5.2,.3]],'#8fb9d6',24,1,18);g.lathe(X+11.5,0,[[5.2,.3],[0,.3]],'#3c4a3c',24,1,4);
  for(let i=0;i<46;i++){const a=i*2.4,r=.6+Math.sqrt(i/46)*4.3;g.lathe(X+11.5+Math.cos(a)*r,Math.sin(a)*r,[[.42,.36],[0,.34]],i%3?'#6f9a4c':'#86ad5a',7)}
  return g.done();
}

// 18. BẢO TÀNG TỈNH TIỀN GIANG / ĐỒNG THÁP (2A Trương Vĩnh Ký — 100 Nam Kỳ Khởi Nghĩa)
// Trục tọa độ thế giới (a=0): Dinh Đốc Phủ Sứ màu trắng cổ điển Tây-Bắc + nhà bát giác mái đỏ sân Đông + khối trưng bày hiện đại Tây-Nam
function baoTangTienGiang(){
  const g=tools(),TR='#faf8f2',RF='#f0dfd2',GL='#2e4454';
  // (a) Dinh Đốc Phủ Sứ cổ (1 tầng trắng trên bệ đá hộc cao, lan can mái con tiện & mái ngói cam chữ L sau lưng, tâm lx=-6, ly=+28)
  const dx=-6,dy=28;
  g.box(dx,dy,.7,32,26,1.4,W,13);
  g.box(dx,dy,3.8,30,24,4.8,TR,12);
  // Lan can sân thượng trắng đặc trưng mặt tiền (ảnh thực tế!)
  g.box(dx,dy,6.4,31,25,.42,'#e5e2d8',12);
  g.box(dx,dy,7.15,30.6,24.6,1.1,TR,12);
  // Mái ngói đỏ cam chữ L nổi phía sau lan can (khớp ảnh vệ tinh!)
  g.hip(dx-6,dy+3,6.6,17,28,3.6,RF,15,.55);
  g.hip(dx+5,dy-4,6.6,24,14,3.2,RF,15,.55);
  // Mặt tiền sảnh cột Doric & cầu thang đỏ-trắng phía Đông-Nam
  for(let x=dx-11;x<=dx+11;x+=4.4){
    g.box(x,dy-12.2,3.8,.55,.55,4.8,TR,12);
    g.arch(x+2.2,dy-12.05,1.6,2.2,3.6,GL,true,4);
  }
  for(let i=0;i<5;i++)g.box(dx+4,dy-12.6-i*.45,1.15-i*.22,6.8,.48,.24,'#b85442',18);

  // (b) Nhà bát giác mái ngói đỏ trong sân vườn phía Đông (lx=+14.5, ly=+8)
  g.lathe(14.5,8,[[4.6,0],[4.6,.45],[0,.45]],'#d6d1c6',8,1,18);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.box(14.5+Math.cos(a)*3.7,8+Math.sin(a)*3.7,2.1,.28,.28,3.3,'#8a4c32')}
  g.lathe(14.5,8,[[5.1,3.7],[0,6.6]],RF,8,1,15);

  // (c) Khối nhà trưng bày hiện đại phía Tây-Nam (tâm lx=-2, ly=-26, mái xám đậm giật cấp đúng ảnh vệ tinh!)
  g.box(-2,-26,5.5,48,26,11.0,'#dfe3e6',12);
  g.box(-2,-26,11.6,34,18,2.2,'#4f5a64',18);
  for(let x=-22;x<=18;x+=5.0){
    g.box(x,-12.9,3.5,3.4,.2,3.2,GL,4);
    g.box(x,-12.9,8.0,3.4,.2,3.2,GL,4);
    g.box(x,-39.1,3.5,3.4,.2,3.2,GL,4);
    g.box(x,-39.1,8.0,3.4,.2,3.2,GL,4);
  }
  return g.done();
}

// 19. CẢNG DU THUYỀN MỸ THO — MY THO MARINA (1 Hoàng Sa, nhô ra sông Tiền)
// Nhà ga 3 tầng trắng cong hiện đại kiểu bến du thuyền châu Âu, vòm kính parabol lớn trung tâm, ô cửa tròn tàu thủy & cầu cảng nổi vươn ra sông Tiền
function cangDuThuyen(){
  const g=tools(),TR='#fafaf7',GL='#23455e',DK='#cfc9bc';
  // Sân bờ kè & nhà ga cong 3 tầng (rộng 52m dọc bờ, sâu 22m, cao 13m)
  g.box(-2,0,.55,28,58,1.1,DK,18);
  // Thân nhà ga trắng vát cong kiểu du thuyền
  g.box(-2,0,6.2,18,44,10.6,TR,12);
  for(const s of[-1,1]){
    g.lathe(-2,s*22,[[9.2,1.0],[9.2,11.4],[0,11.4]],TR,14,1,12);
    // Dải cửa kính xanh phản chiếu & cửa sổ tròn mạn tàu
    g.lathe(-2,s*22,[[9.35,2.2],[9.35,4.8]],GL,14,1,4);
    g.lathe(-2,s*22,[[9.35,6.4],[9.35,9.6]],GL,14,1,4);
  }
  // 3 tầng mái đua trắng thanh mảnh
  for(const z of[5.4,9.8,11.8]){
    g.box(-1.5,0,z,21.5,56,.52,TR,12);
    for(const s of[-1,1])g.lathe(-1.5,s*28,[[10.8,z-.26],[10.8,z+.26],[0,z+.26]],TR,14,1,12);
  }
  // Vòm kính parabol khổng lồ trung tâm mặt hướng sông Tiền (+X) & mặt Hoàng Sa (-X)
  for(const sx of[-1,1]){
    g.arch(sx*7.2,0,1.0,16.5,11.8,GL,false,4);
    g.box(sx*7.5,0,12.6,1.4,18.2,.72,TR,12);
    for(const y of[-15,-10,10,15])g.ball(sx*7.25,y,3.2,.25,1.05,1.05,GL,4,1);
  }
  // Cầu dẫn bê tông vươn ra sông Tiền (+X: 44m) & cầu phao chữ T rộng 72m đón du thuyền
  g.box(28,0,1.15,38,7.2,.65,'#dcd8ce',18);
  for(let x=12;x<=44;x+=8)for(const y of[-2.8,2.8])g.box(x,y,.4,.65,.65,1.6,'#8d9296',18);
  g.box(49,0,.95,9.5,72,.85,'#e5e2d9',18);
  g.box(49,0,1.45,8.2,70,.22,'#5d7a8c',0);
  // Mái che chờ tàu trên cầu cảng nổi
  for(const y of[-22,0,22]){
    g.box(49,y,4.4,5.5,12,.32,TR,12);
    for(const dy of[-5,5])g.box(49,y+dy,2.8,.28,.28,3.2,'#9aa6b0');
  }
  return g.done();
}

// 20. BẾN TÀU DU LỊCH MỸ THO (Số 8 Đường 30/4 — đối diện UBND tỉnh)
// Nhà đón khách mái chóp ngói đỏ nổi bật ven sông Tiền + hai cánh mái chờ dài 94m + 3 cầu tàu vươn ra sông
function benTauDuLich(){
  const g=tools(),TR='#f6f2e8',RF='#eeddd2',DK='#cbc6ba';
  g.box(0,0,.45,22,96,.9,DK,18);
  // Nhà ga chính mái chóp ngói đỏ 4 mái ở giữa
  g.box(0,0,2.9,16,18,5.0,TR,12);
  g.pyr(0,0,5.4,19.5,21.5,5.6,RF,15);
  g.box(8.1,0,2.4,.2,12,3.8,'#2c4252',4);
  // Hai dãy mái chờ ngói đỏ kéo dài dọc bờ kè sông Tiền
  for(const s of[-1,1]){
    g.box(1,s*29,2.4,11,34,4.2,TR,12);
    g.hip(1,s*29,4.5,13.5,36.5,2.8,RF,15,.72);
    for(let y=15;y<=43;y+=7)g.box(6.2,s*y,2.2,.45,.45,4.2,TR,12);
  }
  // 3 cầu tàu đón ghe đi Cồn Thới Sơn – Tứ Linh vươn ra sông (+X)
  for(const y of[-30,0,30]){
    g.box(19,y,.8,20,4.8,.55,'#bcb7aa',18);
    g.box(29,y,.65,6.5,12,.55,'#8e7b63',0);
  }
  return g.done();
}

// 21. KHU HÀNH CHÍNH ĐƯỜNG 30/4 (Trung tâm Hội nghị tỉnh, Tỉnh Ủy, Nhà khách Tiền Giang & Văn phòng Tỉnh Ủy — a=0, chuẩn tọa độ vệ tinh!)
function khuHanhChinh304(){
  const g=tools(),TR='#f5f3ec',GL='#2c4456',RF='#eeddd2',SL='#a8b0b4';
  // (a) Trung tâm Hội nghị tỉnh (6C Rạch Gầm: lx=-97.5, ly=+37, 56m x 54m x 16m mái vòm xanh ghi sáng)
  const hx=-97.5,hy=37;
  g.box(hx,hy,.45,58,56,.9,'#cfc9bc',18);
  g.box(hx,hy,6.8,54,50,12.8,TR,12);
  g.box(hx,hy,14.6,34,42,3.0,'#bfd0d4',18);
  g.hip(hx,hy,16.1,35,43,2.4,'#cad8dc',18,.75);
  // Mặt tiền sảnh lớn kính phản chiếu & hàng cột cao hướng Bắc (Rạch Gầm) & Tây
  for(let x=hx-20;x<=hx+20;x+=5.0){
    g.box(x,hy+25.4,6.6,.7,.7,12.2,TR,12);
    g.box(x,hy+24.6,6.4,3.6,.22,9.2,GL,4);
  }
  g.box(hx,hy+27.2,12.8,32,5.5,.85,TR,12);

  // (b) Nhà khách Tiền Giang (lx=-13.5, ly=+35.5, 54m x 20m mái ngói đỏ rộng)
  const nx=-13.5,ny=35.5;
  g.box(nx,ny,4.6,54,19,9.2,TR,12);
  g.hip(nx,ny,9.2,56.5,21.5,3.5,RF,15,.72);
  g.box(nx,ny+10.5,2.6,12,4.2,4.6,TR,12);
  g.hip(nx,ny+10.5,4.9,13.5,5.5,1.6,RF,15,.4);
  for(let x=nx-22;x<=nx+22;x+=4.4){
    g.box(x,ny-9.55,2.8,2.4,.18,2.4,GL,4);
    g.box(x,ny-9.55,6.8,2.4,.18,2.4,GL,4);
  }

  // (c) Trụ sở Tỉnh ủy trên đường 30/4: mô hình riêng public/models/tinhUy.glb (tools/blender/tinh_uy.py)
  // (d) Văn phòng Tỉnh Ủy phía Bắc Tỉnh Ủy (2 khối mái ngói đỏ chữ thập & chữ nhật khớp ảnh vệ tinh!)
  g.box(71,36,4.8,22,28,9.6,TR,12);
  g.hip(71,36,9.6,24,30,3.4,RF,15,.45);
  g.hip(71,36,9.6,34,14,3.0,RF,15,.55);
  g.box(114,42,4.8,36,24,9.6,TR,12);
  g.hip(114,42,9.6,38,26,3.4,RF,15,.58);
  return g.done();
}

// 22. QUẢNG TRƯỜNG HÙNG VƯƠNG (Phường Đạo Thạnh — Bắc QL50, khớp ảnh vệ tinh!)
// Quảng trường lát đá 148m x 152m, Đài Nhạc Nước tròn 28m ở tâm với vòng đèn LED nước, 8 ô thảm cỏ đối xứng 2 bên & lễ đài cột cờ phía Bắc
function quangTruongHungVuong(){
  const g=tools(),ST='#dedad0',ST2='#ece8df',GR='#4d8746',CY='#36b6d8';
  // Toàn bộ mặt sân lát đá granite
  g.box(0,0,.1,148,152,.2,ST,18);
  // Trục sân lễ trung tâm lát đá sáng
  g.box(0,0,.18,46,146,.16,ST2,18);
  // 8 ô thảm cỏ xanh đối xứng (4 ô Tây, 4 ô Đông) viền đá trắng
  for(const sx of[-1,1])for(const iy of[-48,-16,16,48]){
    g.box(sx*46,iy,.22,40,26,.24,ST2,18);
    g.box(sx*46,iy,.32,37,23,.22,GR,0);
  }
  // ĐÀI NHẠC NƯỚC QUẢNG TRƯỜNG HÙNG VƯƠNG tại tâm (r=14.8m)
  g.lathe(0,0,[[15.2,.18],[15.2,.62],[14.2,.62],[14.2,.32],[0,.32]],'#f2efe6',32,1,12);
  g.lathe(0,0,[[14.0,.42],[0,.42]],'#2f8ca8',32,1,4);
  // Vòng vòi phun & đèn nhạc nước tỏa sáng về đêm (k=2)
  for(const r of[4.5,9.2,12.4]){
    g.lathe(0,0,[[r+.22,.46],[r+.22,.62],[r-.22,.62],[r-.22,.46]],CY,28,1,2);
  }
  g.lathe(0,0,[[1.8,.42],[1.4,1.6],[.5,2.4],[0,4.8]],'#c7f2ff',14,1,2);
  // Lễ đài & Cột cờ trung tâm phía Bắc (y=+64)
  g.box(0,64,.65,34,12,1.3,'#d4d0c6',18);
  g.box(0,67,2.2,24,4,2.8,'#c8362e',0);
  g.cone(0,67,1.3,.32,26,'#e4e8ec',10,.12);
  g.box(2.2,67,25.2,4.4,.12,2.8,'#da2228');
  return g.done();
}

// 23. ĐÌNH ĐIỀU HÒA (Di tích kiến trúc Quốc gia — 101 Trịnh Hoài Đức)
function dinhDieuHoa(){
  const g=tools(),YEL='#edd9a6',RF='#ebd9cd';
  g.box(0,0,.45,35,14.5,.9,'#cfc9bc',18);
  g.box(-3,0,3.2,26,12.8,5.4,YEL,10);
  g.temple(-3,0,5.9,26,12.8,4.0,RF);
  // Võ ca / tiền sảnh phía trước & cổng Tam Quan truyền thống
  g.box(12.5,0,2.8,6.5,11.8,4.6,YEL,10);
  g.temple(12.5,0,5.1,6.5,11.8,3.2,RF);
  for(const y of[-4.5,-1.5,1.5,4.5])g.box(15.6,y,2.6,.36,.36,4.6,'#6e3422');
  // Cổng Tam Quan (x=+22)
  for(const y of[-4.2,-1.6,1.6,4.2])g.box(22,y,2.4,.95,.95,4.8,YEL,10);
  g.temple(22,0,4.8,2.6,9.6,2.2,RF);
  return g.done();
}

// 24. NHÀ BIA TƯỞNG NIỆM ĐẦU NAM GIẾNG NƯỚC LỚN (khớp ảnh vệ tinh 20m x 20m mái chóp đỏ)
function nhaBiaGiengNuoc(){
  const g=tools(),TR='#f2ede2',RF='#eeddd2';
  g.box(0,0,.5,21,21,1.0,'#cfcabd',18);
  g.box(0,0,3.2,16.5,16.5,4.4,TR,12);
  for(const s of[-1,1])for(const o of[-5.5,0,5.5]){
    g.box(s*8.4,o,3.1,.52,.52,4.4,TR,12);
    g.box(o,s*8.4,3.1,.52,.52,4.4,TR,12);
  }
  g.pyr(0,0,5.4,20.5,20.5,5.8,RF,15);
  g.cone(0,0,11.2,.4,1.2,GOLD,6);
  return g.done();
}

// Hàng rào và cổng (tối ưu số đỉnh nhẹ hơn 80% nhưng giữ nguyên dáng cột + thanh chắn sắt/tường gạch, dựng theo ô gần camera)
// nơi mô hình Blender đã có hàng rào riêng [x0,y0,x1,y1]: nhà thờ, trường Nguyễn Đình Chiểu
const RAO_RIENG=[[500,690,524,742],[490,380,514,510]];
export function fences(k,d){
  const ST=[['#c9957d','#bfa08c','#3b8bc4',1.9,.16],['#e8dfc9','#ddd6c2','#f5f2ea',1.8,.13],['#e2d1ae','#e0d4b7','#f2ecdc',1.7,.5],['#deba68','#e6c780','#b3563a',1.7,0]].map(([a,b,c,h,w])=>[hex(a),hex(b),hex(c),h,w,a,b,c]);
  for(const[t,...q]of d.f||[]){
    const[P,B,C,h]=ST[t];
    for(let i=0;i+3<q.length;i+=2){
      const x=q[i]/10,y=q[i+1]/10,X=q[i+2]/10-x,Y=q[i+3]/10-y,l=Math.hypot(X,Y);
      if(l<.4||RAO_RIENG.some(r=>x+X/2>r[0]&&y+Y/2>r[1]&&x+X/2<r[2]&&y+Y/2<r[3]))continue;
      const u=X/l,v=Y/l,at=(s,z,o=0)=>[x+u*s-v*o,y+v*s+u*o,z],wall=(a,b,z0,z1,c)=>k.quad(at(a,z0),at(b,z0),at(b,z1),at(a,z1),c);
      const n=Math.max(1,Math.round(l/4.8)),st=l/n,base=t===3?h:t===2?.75:.5;
      for(const o of[-.09,.09])k.quad(at(0,0,o),at(l,0,o),at(l,base,o),at(0,base,o),B);
      k.quad(at(0,base,-.09),at(l,base,-.09),at(l,base,.09),at(0,base,.09),P);
      if(t!==3){
        wall(.15,l-.15,h-.22,h-.10,C);
        wall(.15,l-.15,base+.14,base+.24,C);
      }
      for(let j=0;j<n;j++){
        const[px,py]=at(j*st,0);
        k.box(px,py,h/2+.12,.34,.34,h+.24,ST[t][5]);
        if(t===3)continue;
        const m=Math.max(1,Math.floor((st-.4)/1.25));
        for(let e=0;e<m;e++){const s=j*st+.45+e*(st-.7)/m;wall(s,s+(t===2?.18:.10),base,h-.02,C)}
      }
      if(t===3){const c=C;k.quad(at(0,h,-.26),at(l,h,-.26),at(l,h+.24,0),at(0,h+.24,0),c,15);k.quad(at(0,h,.26),at(l,h,.26),at(l,h+.24,0),at(0,h+.24,0),c,15)}
    }
  }
  for(const[t,X,Y,A,W0]of d.g||[]){
    const x=X/10,y=Y/10,a=A/100,w=W0/10,u=Math.cos(a),v=Math.sin(a),z=t===1?4.4:t===3?4.2:2.5,p=s=>[x+u*s,y+v*s];
    const bar=(s0,s1,z0,z1,o,c)=>{const q=(s,Z)=>[x+u*s-v*o,y+v*s+u*o,Z];k.quad(q(s0,z0),q(s1,z0),q(s1,z1),q(s0,z1),c)};
    for(const s of[-w/2,w/2]){const[i,j]=p(s);k.box(i,j,z/2,.7,.7,z,ST[t][5]);k.box(i,j,z+.12,.95,.95,.24,ST[t][6])}
    if(t===1||t===3){
      const c=hex(t===1?'#3b84bf':'#b3563a'),c2=hex(t===1?'#fff6dc':'#f3d27a');
      for(const o of[-.3,.3])bar(-w/2-.5,w/2+.5,z-.95,z+.1,o,c);
      for(const o of[-.32,.32])bar(-w/2+.5,w/2-.5,z-.62,z-.28,o,c2);
      const f=(s,o,Z)=>[x+u*s-v*o,y+v*s+u*o,Z];
      k.quad(f(-w/2-.5,-.3,z+.1),f(w/2+.5,-.3,z+.1),f(w/2+.5,.3,z+.1),f(-w/2-.5,.3,z+.1),c);
      if(t===3)for(const s of[-1,1])k.quad(f(-w/2-1,s*.9,z+.1),f(w/2+1,s*.9,z+.1),f(w/2+1,0,z+.9),f(-w/2-1,0,z+.9),c,15);
    }else{
      const c=hex('#c8ccce');
      for(let s=-w/2+.5;s<w/2*.35;s+=.75)bar(s,s+.14,.1,1.6,0,c);
      bar(-w/2+.4,w/2*.35,1.5,1.62,0,c);
      bar(w/2+.6,w/2+4,.7,1.7,.1,hex('#b9483e'));
    }
  }
  for(const[t,H,...q]of d.a||[]){
    const z=H/10,c=hex(['#efe0b0','#dce3e8'][t]),dk=hex('#3e5264'),tr=hex(['#fbf4de','#4590c8'][t]),n=q.length/2,fl=Math.max(1,Math.round(z/3.7)),fh=z/fl;
    for(let i=0;i<n;i++){
      const x=q[i*2]/10,y=q[i*2+1]/10,j=(i+1)%n,X=q[j*2]/10-x,Y=q[j*2+1]/10-y,l=Math.hypot(X,Y);
      if(l<1)continue;
      const u=X/l,v=Y/l,at=(s,Z,o)=>[x+u*s+v*o,y+v*s-u*o,Z];
      k.quad(at(-.3,0,.32),at(l+.3,0,.32),at(l+.3,z,.32),at(-.3,z,.32),c,t?12:10);
      const m=Math.floor(l/3.8),w=l/m;
      for(let f=0;f<fl;f++){
        k.quad(at(0,f*fh+fh-.3,.42),at(l,f*fh+fh-.3,.42),at(l,f*fh+fh,.42),at(0,f*fh+fh,.42),tr);
        for(let e=0;e<m;e++){
          const s=(e+.5)*w,r=w*.34,z0=f*fh+(f?1:.1),z1=f*fh+fh-.55-(t?0:r*.75);
          k.quad(at(s-r,z0,.38),at(s+r,z0,.38),at(s+r,z1,.38),at(s-r,z1,.38),dk,4);
          if(!t)for(let h=0;h<6;h++){const a=h/6*Math.PI,b=(h+1)/6*Math.PI;k.tri(at(s+Math.cos(a)*r,z1+Math.sin(a)*r*.75,.38),at(s+Math.cos(b)*r,z1+Math.sin(b)*r*.75,.38),at(s,z1,.38),dk,4)}
        }
      }
    }
  }
}

// [mã, mô hình, x, y, hướng mặt trước (rad), bán kính culling (m)]
export const LANDMARKS=[
  ['thuKhoaHuanBase',thuKhoaHuanBase,856.4,-283,2.95,34],
  ['thuKhoaHuan',thuKhoaHuan,856.4,-283,2.95,34],
  ['mauThan',mauThan,109.4,762,-1.5,38],
  ['diLacBase',diLacBase,1432,858,-1.571,48],
  ['diLac',diLac,1432,858,-1.571,48],
  ['aDiDaBase',aDiDaBase,1460,766,-1.62,62],
  ['aDiDa',aDiDa,1460,766,-1.62,62],
  ['nietBanBase',nietBanBase,1472,952.3,-1.655,52],
  ['nietBan',nietBan,1472,952.3,-1.655,52],
  ['vinhTrangRear',vinhTrangRear,1486,871,-1.651,98],
  ['vinhTrang',vinhTrang,1486,871,-1.651,98],
  ['nhaTho',nhaTho,544.5,718.0,3.077,68],
  ['nhaThoSan',nhaThoSan,544.5,718.0,3.077,68],
  ['toaGiamMuc',toaGiamMuc,554.0,775.0,3.077,62],
  ['caoDai_big',()=>caoDai(54,12.5,20),1283.5,990,2.115,64],
  ['caoDai_small',()=>caoDai(32,13,14),-215,117,1.39,48],
  ['daiLietSi',daiLietSi,-3798.6,3354,-1.57,36],
  ['thapNuoc',thapNuoc,179.6,-297.4,0,34],
  ['vincom',vincom,408.3,298,-.055,68],
  ['ubnd',ubnd,342,-201,-1.62,62],
  ['thptNguyenDinhChieu',thptNguyenDinhChieu,576.0,438.0,3.08,118],
  ['choMyTho',choMyTho,869.0,253.0,-.06,62],
  ['cauQuay',cauQuay,942.5,93.5,-.08,58],
  ['nhaBachCongTu',nhaBachCongTu,1303.2,82.1,-1.876,42],
  ['baoTangTienGiang',baoTangTienGiang,654.0,882.0,0,78],
  ['cangDuThuyen',cangDuThuyen,18.2,-342.0,-1.52,82],
  ['benTauDuLich',benTauDuLich,408.0,-296.0,-1.58,76],
  ['khuHanhChinh304',khuHanhChinh304,445.0,-158.0,0,175],
  ['quangTruongHungVuong',quangTruongHungVuong,669.0,2829.0,0,135],
  ['dinhDieuHoa',dinhDieuHoa,1097.2,-174.4,-1.59,46],
  ['nhaBiaGiengNuoc',nhaBiaGiengNuoc,38.9,8.8,0,32],
];
