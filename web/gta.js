// Dạo phố tự do: đi bộ, chạy, nhảy, lên xuống mọi loại xe, lái không theo ray, giao hàng kiếm tiền, sao truy nã và công an đuổi theo.
// Không có vũ khí hay cảnh làm người bị thương: người đi bộ luôn né kịp, đâm xe chỉ mất tốc độ.
import {CylinderGeometry,Mesh} from 'three';
// Bảng vật lý, chỉnh ở đây để đổi cảm giác lái:
//   r nửa bề ngang (m) · hl tâm vòng va chạm đầu và đuôi (m) · m khối lượng (tấn) · a gia tốc tối đa (m/s²) · p công suất trên khối lượng (càng lớn càng bốc ở tốc độ cao)
//   br lực phanh (m/s²) · k độ gắt đánh lái (1/m) · g độ bám ngang của lốp · gt độ bám khi kéo phanh tay (thấp thì trượt nhiều) · z lùi máy quay
const XE={
  moto:{r:.45,hl:.5,m:.2,a:5,p:40,br:9,k:.2,g:16,gt:16,z:0,ten:'xe máy'},
  car:{r:.95,hl:1.3,m:1.3,a:6.5,p:95,br:11,k:.17,g:13,gt:13,z:-.45,ten:'ô tô'},
  suv:{r:1,hl:1.4,m:1.9,a:5.8,p:84,br:10,k:.155,g:12,gt:12,z:-.5,ten:'SUV'},
  truck:{r:1.15,hl:2.3,m:5,a:3.1,p:38,br:7,k:.115,g:10,gt:10,z:-.95,ten:'xe tải'},
  bus:{r:1.3,hl:3.5,m:10,a:2.6,p:33,br:6.5,k:.095,g:10,gt:10,z:-1.2,ten:'xe buýt'}};
const LAN=.35,GIO=.0075,NAY=.25; // cản lăn (m/s²), cản gió (1/m), độ nảy khi va chạm
const spec=o=>XE[o.t==='moto2'?'moto':o.t],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),VI='tien-pho';
export function createGta(c){
  const{A,ST,O,put,at,sm,u}=c,poly=new Map,got=new Set;let mine=[],cops=[],stars=0,cool=0,hide=0,bust=0,job=null,msg='',msgT=0,hud=0,ca=null,lakes=[],air=0,vz=0,money=0,wallAt=0;
  try{money=+localStorage.getItem(VI)||0}catch{}
  const pay=n=>{money=Math.max(0,money+n);try{localStorage.setItem(VI,money)}catch{}},say=(t,s=4)=>{msg=t;msgT=s},vnd=n=>n.toLocaleString('vi-VN')+'đ';
  const beam=new Mesh(new CylinderGeometry(2.4,2.4,26,28,1,true).rotateX(Math.PI/2).translate(0,0,13),sm('varying float vH;void main(){vH=position.z/26.;gl_Position=projectionMatrix*modelMatrix*vec4(position,1.);}','varying float vH;void main(){float a=pow(1.-vH,2.2)*(.6+.15*sin(uT*4.));gl_FragColor=vec4(vec3(1.,.72,.12)*a,0.);}',u,c.blend));
  beam.frustumCulled=false;beam.visible=false;beam.renderOrder=6;c.front.add(beam);

  // ---- vật cản: chân nhà tải theo ô 1 km quanh người chơi
  // loai: 0 nhà, 1 dải phân cách, 2 hàng rào
  function solid(p,m,loai,h=1){let a=1e9,b=1e9,e=-1e9,f=-1e9;for(let i=0;i<m;i++){a=Math.min(a,p[i*2]);e=Math.max(e,p[i*2]);b=Math.min(b,p[i*2+1]);f=Math.max(f,p[i*2+1])}const w={p,m,h,loai,b:[a,b,e,f]};for(let i=Math.floor((a-2)/25);i<=Math.floor((e+2)/25);i++)for(let j=Math.floor((b-2)/25);j<=Math.floor((f+2)/25);j++){const k=i*1e5+j;(poly.get(k)??poly.set(k,[]).get(k)).push(w)}}
  const strip=(q,w,loai)=>{for(let i=0;i+3<q.length;i+=2){const x=q[i]/10,y=q[i+1]/10,X=q[i+2]/10,Y=q[i+3]/10,l=Math.hypot(X-x,Y-y);if(l<.2)continue;const u=(X-x)/l*w,v=(Y-y)/l*w;solid([x+v,y-u,X+v,Y-u,X-v,Y+u,x-v,y+u],4,loai)}};
  function walls(x,y){for(const q of c.cells())if(!got.has(q.i)&&x>q.x*1e3-150&&x<q.x*1e3+1150&&y>q.y*1e3-150&&y<q.y*1e3+1150){got.add(q.i);c.ask('wall',q.i).then(d=>{for(let o=0;o<d.length;){const m=d[o++],h=d[o++],p=d.slice(o,o+m*2);o+=m*2;solid(p,m,0,h)}}).catch(()=>got.delete(q.i))}}
  const inside=(p,m,x,y)=>{let r=false;for(let i=0,j=m-1;i<m;j=i++)if((p[i*2+1]>y)!==(p[j*2+1]>y)&&x<(p[j*2]-p[i*2])*(y-p[i*2+1])/(p[j*2+1]-p[i*2+1])+p[i*2])r=!r;return r};
  // véc tơ đẩy vòng tròn bán kính r ra khỏi nhà, null nếu không chạm
  function push(x,y,r,foot){let X=x,Y=y,hit=false;for(const t of c.trunks(x,y)){const d=Math.hypot(X-t[0],Y-t[1])||.01,k=r+t[2]-d;if(k>0){X+=(X-t[0])/d*k;Y+=(Y-t[1])/d*k;hit=true}}for(const{p,m,b,loai}of poly.get(Math.floor(x/25)*1e5+Math.floor(y/25))||[]){if(foot&&(loai===1||loai===2&&air>.35)||X<b[0]-r||X>b[2]+r||Y<b[1]-r||Y>b[3]+r)continue;let d=1e9,qx=0,qy=0;for(let i=0;i<m;i++){const j=(i+1)%m,ax=p[i*2],ay=p[i*2+1],vx=p[j*2]-ax,vy=p[j*2+1]-ay,t=Math.max(0,Math.min(1,((X-ax)*vx+(Y-ay)*vy)/(vx*vx+vy*vy||1))),e=Math.hypot(ax+vx*t-X,ay+vy*t-Y);if(e<d){d=e;qx=ax+vx*t;qy=ay+vy*t}}
      const ins=inside(p,m,X,Y);if(!ins&&d>=r)continue;const l=d||1,s=ins?-(d+r)/l:(r-d)/l;X+=(X-qx)*s;Y+=(Y-qy)*s;hit=true}return hit?[X-x,Y-y]:null}
  // nhà đầu tiên chắn trên đoạn thẳng, trả về khoảng cách; hz(t) là cao độ tia nhìn
  function block(x,y,dx,dy,L,hz){for(let t=1;t<L;t+=.8){const X=x+dx*t,Y=y+dy*t;for(const w of poly.get(Math.floor(X/25)*1e5+Math.floor(Y/25))||[])if(!w.loai&&w.h+1.2>hz(t)&&X>w.b[0]&&X<w.b[2]&&Y>w.b[1]&&Y<w.b[3]&&inside(w.p,w.m,X,Y))return t}return L}
  // mặt đường gần nhất: cao độ để chạy được lên cầu
  function road(x,y,z){const{E,P,RW,grid,nc}=c.net();let b=null;const seen=new Set;for(const i of[Math.floor((x-15)/250),Math.floor((x+15)/250)])for(const j of[Math.floor((y-15)/250),Math.floor((y+15)/250)])for(const e of grid.get(i*1e4+j)||[]){if(seen.has(e))continue;seen.add(e);const st=E[e*7+4],w=RW[e]/2;for(let k=0;k<E[e*7+5]-1;k++){const a=(st+k)*4,ax=P[a],ay=P[a+1],vx=P[a+4]-ax,vy=P[a+5]-ay;if(Math.min(ax,P[a+4])>x+12||Math.max(ax,P[a+4])<x-12||Math.min(ay,P[a+5])>y+12||Math.max(ay,P[a+5])<y-12)continue;const t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1))),d=Math.hypot(ax+vx*t-x,ay+vy*t-y)-w,h=P[a+2]+(P[a+6]-P[a+2])*t;if(d>5)continue;const s=Math.max(0,d-1.6)*3+Math.abs(h-z)*2+Math.max(0,d);if(!b||s<b.s)b={s,d,z:h,e,on:d<1.6,a:Math.atan2(vy,vx)}}}return b}
  const wet=(x,y)=>lakes.some(({p,b,h})=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&inside(p,p.length/2,x,y)&&!h.some(q=>inside(q,q.length/2,x,y)));
  // dời vật tới chỗ mới, trượt dọc tường; trả về mức va chạm 0..1
  function go(o,x,y,pts,r,dt,foot){let bump=0;const cs=Math.cos(o.h),sn=Math.sin(o.h);for(let n=0;n<2;n++)for(const f of pts){const p=push(x+cs*f,y+sn*f,r,foot);if(p){x+=p[0];y+=p[1];const l=Math.hypot(...p);if(l>.004)bump=Math.max(bump,Math.abs(p[0]*cs+p[1]*sn)/l)}}
    const g=road(x,y,o.z);if(!g?.on&&(o.z>1.2||wet(x,y)))return 2;o.x=x;o.y=y;o.gr=g;const tz=g?.on?g.z:0;o.z+=(tz-o.z)*Math.min(1,dt*9);return bump}

  // ---- lên xuống xe
  const near=me=>{let b=null,m=1e9;for(const o of[...mine,...A]){if(!o.on||o.foot||o.vis<.5||Math.abs(o.z-me.z)>2)continue;const s=spec(o),t=Math.max(-s.hl,Math.min(s.hl,(o.x-me.x)*-Math.cos(o.h)-(o.y-me.y)*Math.sin(o.h))),d=Math.hypot(o.x+Math.cos(o.h)*t-me.x,o.y+Math.sin(o.h)*t-me.y)-s.r;if(d<2.6&&d<m){m=d;b=o}}return b};
  function crime(n,t){if(cool>0)return;cool=5;hide=0;if(stars<5){stars=Math.min(5,stars+n);say(t)}}
  function act(me){if(!me.free)return;if(!me.walk&&ca?.pha==='tra')return say('Khách đang ngồi sau, trả khách rồi hãy xuống.',2.5);const s=spec(me);
    if(!me.walk){if(Math.abs(me.v)>5.5)return say('Giảm tốc rồi mới xuống xe được.',2);mine.push({t:me.t,x:me.x,y:me.y,z:me.z,h:me.h,mk:me.mk,c:me.c,c2:me.c2,xanh:me.xanh,vis:1,v:0,ln:0,ph:0,on:true,empty:true});if(mine.length>30)mine.splice(mine.findIndex(o=>!o.tram),1);me.xanh=false;
      const k=s.r+.7;let x=me.x-Math.sin(me.h)*k,y=me.y+Math.cos(me.h)*k;if(push(x,y,.35,true)){x=me.x+Math.sin(me.h)*k;y=me.y-Math.cos(me.h)*k}me.x=x;me.y=y;me.walk=true;me.v=0;me.ln=0;me.ph=0;return}
    const o=near(me);if(!o)return say('Lại gần một chiếc xe rồi bấm lên xe.',2.5);
    if(o.empty)mine=mine.filter(q=>q!==o);else{ // người lái bước xuống rồi đi bộ tiếp
      const b=A.find(q=>q.foot&&!q.on);if(b){c.dress(b);Object.assign(b,{mk:o.t[0]==='m'?(o.mk??0)*57%1:Math.random(),e:o.e,s:o.s,k:0,lane:Math.random(),sd:Math.random()<.5?1:-1,nxt:null,onr:false,cd:20,dir:o.dir,wide:1,x:o.x+Math.sin(o.h)*1.6,y:o.y-Math.cos(o.h)*1.6,z:o.z,h:o.h,vis:1,act:3});if(!c.can(o.e,b.dir,true))b.dir*=-1;at(b,b.e,b.s);c.side(b)}
      o.on=false;o.vis=0;const see=A.some(q=>q.on&&q.foot&&q!==b&&Math.hypot(q.x-me.x,q.y-me.y)<16);if(see)crime(1,'Có người thấy bạn lấy xe! Công an đang tới.');else say('Lấy được xe, không ai thấy.',2.5)}
    Object.assign(me,{walk:false,t:o.t==='moto2'?'moto':o.t,mk:o.mk??Math.random(),c:o.c,c2:o.c2,xanh:!!o.xanh,x:o.x,y:o.y,z:o.z,h:o.h,v:0,vx:Math.cos(o.h)*o.v*.3,vy:Math.sin(o.h)*o.v*.3,w:0,st:0,ln:0});me.yaw=0;air=vz=0}

  // ---- giao hàng
  function shop(me,a,b){const l=c.shops().filter(s=>{const d=Math.hypot(s.x-me.x,s.y-me.y);return d>a&&d<b});for(let i=0;i<12&&l.length;i++){const s=l[Math.random()*l.length|0],p=c.snap(s.x,s.y);if(p&&Math.hypot(p.x-s.x,p.y-s.y)<45)return{ten:s.ten,x:p.x,y:p.y,z:p.z}}return null}
  const viec=(me,dt)=>{jobs(me,dt);if(msgT>0&&(msgT-=dt)<=0)msg=''};
  function work(me){if(ca&&!ca.het)return say('Đang trong ca chở khách. Bấm G để nghỉ ca.',3);if(job){const t=job.tour;job=null;return say(t?'Đã dừng tour.':'Đã bỏ đơn hàng.',2.5)}const s=shop(me,60,450)||shop(me,60,1500);if(!s)return say('Quanh đây chưa có quán nào để nhận đơn.');job={...s,lay:true};say('Tới '+s.ten+' lấy hàng.')}
  // tour tham quan: chạy lần lượt qua các điểm, tới mỗi điểm nhận thưởng và nghe giới thiệu
  const stop=(l,i)=>({...l[i],l,i,tour:true});
  function tour(me,l){job=l.length>1?stop(l,1):null;say(l[0].loi,10)}
  function jobs(me,dt){chay(me,dt);const dich=job||(ca?.d);beam.visible=!!dich;if(dich)beam.position.set(dich.x,dich.y,dich.z);if(!job)return;const d=Math.hypot(job.x-me.x,job.y-me.y);
    if(job.tour){if(d>14||Math.abs(me.v)>9)return;const{l,i,loi}=job;pay(2e4);if(i+1<l.length){job=stop(l,i+1);say(loi+' Tiếp theo: '+job.ten+'.',11)}else{pay(5e4);job=null;say(loi+' Bạn đã đi hết tour, thưởng thêm '+vnd(5e4)+'!',12)}return}
    if(!job.lay&&(job.con-=dt)<0){job=null;return say('Trễ giờ, khách hủy đơn.')}
    if(d>7||Math.abs(me.v)>5)return;if(job.lay){const s=shop(me,250,1100)||shop(me,60,3000);if(!s){job=null;return}const L=Math.hypot(s.x-me.x,s.y-me.y);job={...s,con:Math.round(35+L/5.5),tien:Math.round((15e3+L*45)/1e3)*1e3};say('Đã lấy hàng. Giao tới '+s.ten+'!')}else{const t=job.tien+(job.con>25?5e3:0);pay(t);job=null;say('Giao xong, nhận '+vnd(t)+'!',5)}}

  // ---- ca chở khách: 5 chuyến liên tiếp, chở càng nhanh càng được cộng giờ
  const CHUYEN=5,xa=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function khachMoi(me){const d=(ca.n?shop(me,90,320):shop(me,40,140))||shop(me,30,1500);if(!d){ca=null;return say('Quanh đây chưa có khách. Chạy ra phố đông hơn rồi thử lại.')}
    const g=road(d.x,d.y,d.z),a=g?.a??0,w=g?c.net().RW[g.e]/2+.9:3,o=[1,-1].map(k=>({x:d.x-Math.sin(a)*w*k,y:d.y+Math.cos(a)*w*k,h:Math.atan2(-Math.cos(a)*k,Math.sin(a)*k)}));const p=o.find(q=>!push(q.x,q.y,.4,true))||o[0];
    ca.pha='don';ca.d=d;ca.khach={...p,z:d.z+.1,mk:Math.random(),ph:0,pose:0,vis:1,on:true,xanh:false};ca.gio+=12+Math.max(xa(d,me),c.dai(me,d))*.2;say('Khách đang đợi ở '+d.ten+'. Chạy tới đón nhé!',5)}
  function cho(me){if(ca&&!ca.het){ca=null;return say('Đã nghỉ ca.',2.5)}job=null;ca={n:0,gio:14,tien:0,va:0,vaT:0};if(me.walk)say('Lên xe trước đã.');khachMoi(me)}
  function het(xong){ca={het:true,xong,n:ca.n,tien:ca.tien,va:ca.va,gio:Math.ceil(Math.max(0,ca.gio)),sao:xong?ca.va<3?3:ca.va<7?2:1:0};msgT=0;msg=''}
  function va(l){if(!ca||ca.het||l<4||ca.vaT>0)return;ca.va++;ca.vaT=1.2;ca.gio-=2;say('Va quẹt, mất 2 giây.',1.6)}
  function chay(me,dt){if(!ca||ca.het)return;ca.vaT-=dt;if((ca.gio-=dt)<=0)return het(false);const t=xa(ca.d,me),kh=ca.khach,chan=ca.pha==='don'&&kh&&t<9&&block(me.x,me.y,(kh.x-me.x)/(xa(kh,me)||1),(kh.y-me.y)/(xa(kh,me)||1),Math.max(1,xa(kh,me)-.6),()=>1)<Math.max(1,xa(kh,me)-.6)-.9;
    ca.gan=t<=8;ca.goi=me.walk||t>14?0:chan?3:t>8?1:Math.abs(me.v)>.5?1:2;if(ca.goi!==2){ca.cho=0;return}if((ca.cho=(ca.cho||0)+dt)<.6)return;ca.cho=0;ca.goi=0;
    if(ca.pha==='don'){const d=shop(me,220,650)||shop(me,80,2500);if(!d){ca=null;return}const L=xa(d,me);ca.pha='tra';ca.d=d;ca.dai=L;ca.gio+=9+Math.max(L,c.dai(me,d))*.2;say('Khách đã lên xe. Chở tới '+d.ten+'!',5)}
    else{const v=Math.round((12e3+ca.dai*50)/1e3)*1e3;pay(v);ca.tien+=v;ca.n++;ca.khach=null;if(ca.n>=CHUYEN)het(true);else{ca.gio+=5;khachMoi(me);say('Nhận '+vnd(v)+'. '+msg,5)}}}

  // ---- công an đuổi theo mạng đường, tới gần thì lao thẳng tới
  function police(me,dt){const{E}=c.net();if(cool>0)cool-=dt;if(!stars){for(const p of cops)p.vis-=dt;cops=cops.filter(p=>p.vis>0);bust=0}
    let close=1e9;if(stars&&cops.length<Math.min(4,stars)&&Math.random()<dt*.7){const e=c.pick(me.x,me.y,190);if(e>=0&&E[e*7+2]<8){const p={t:'suv',e,k:0,s:1,dir:c.can(e,1)?1:-1,lane:.3,wide:1,v:8,mk:.2,vis:0,z:0,ph:0,ln:0,on:true};at(p,e,p.s=c.lenOf(e)/2);c.side(p);const d=Math.hypot(p.sx-me.x,p.sy-me.y);if(d>70&&d<260){p.x=p.sx;p.y=p.sy;p.z=p.tz;p.h=Math.atan2(p.dy,p.dx);cops.push(p)}}}
    for(const p of cops){if(stars)p.vis=Math.min(1,p.vis+dt*2);let dx=me.x-p.x,dy=me.y-p.y,d=Math.hypot(dx,dy);close=Math.min(close,d);const top=13+stars*2.4;
      if(p.far=d>260){p.vis=0;continue}
      p.lost=Math.max(0,(p.lost||0)-dt);if(d<(p.home?55:32)&&!p.lost&&block(p.x,p.y,dx/(d||1),dy/(d||1),d-1,()=>1)>=d-1.9){p.home=true;p.kt=p.v<1&&d>10?(p.kt||0)+dt:0;if(p.kt>1.4){p.kt=0;p.lost=5}const want=Math.atan2(dy,dx),tv=d<7?0:Math.min(top,d*.9);p.v+=(tv-p.v)*Math.min(1,dt*2);p.h+=Math.max(-1.9*dt,Math.min(1.9*dt,wrap(want-p.h)))*Math.min(1,p.v/3);if(go(p,p.x+Math.cos(p.h)*p.v*dt,p.y+Math.sin(p.h)*p.v*dt,[-1.3,1.3],1,dt)>.5)p.v*=.6}
      else{if(p.home){p.home=false;const s=c.snap(p.x,p.y);if(s){p.e=s.e;p.s=s.s;p.k=0}}const L=c.lenOf(p.e),end=p.dir>0?L-p.s:p.s;p.v+=((end<12?6:top)-p.v)*Math.min(1,dt*1.5);p.s+=p.v*dt*p.dir;if(p.s>=L||p.s<=0)c.chase(p,me);at(p,p.e,p.s);c.side(p);const a=Math.min(1,dt*6);p.x+=(p.sx-p.x)*a+p.dx*p.v*dt*(1-a);p.y+=(p.sy-p.y)*a+p.dy*p.v*dt*(1-a);p.z+=(p.tz-p.z)*Math.min(1,dt*8);p.h+=wrap(Math.atan2(p.dy,p.dx)-p.h)*Math.min(1,dt*6)}}
    cops=cops.filter(p=>!p.far);if(!stars)return;
    if(close>75){if((hide+=dt)>14){hide=0;stars--;say(stars?'Đang cắt đuôi được công an.':'Đã cắt đuôi công an!')}}else hide=0;
    if(close<13&&Math.abs(me.v)<2.2){if((bust+=dt)>2.6){const f=Math.min(money,stars*2e4);pay(-f);stars=0;bust=0;job=null;cool=6;if(!me.walk){me.v=0;act(me)}say('Bị công an giữ lại, nộp phạt '+vnd(f)+'.',6)}}else bust=Math.max(0,bust-dt)}

  function drive(me,dt,inp){const s=spec(me),off=!me.gr?.on;let cs=Math.cos(me.h),sn=Math.sin(me.h);
    // vận tốc là véc tơ riêng, tách thành phần dọc và ngang thân xe
    let vf=me.vx*cs+me.vy*sn,vl=-me.vx*sn+me.vy*cs;const hb=!!inp.jump;
    if(inp.gas)vf+=(vf<-.3?s.br:Math.min(s.a,s.p/Math.max(4,Math.abs(vf)))*(hb?.35:1)*(off?.6:1))*dt;
    if(inp.brake){if(vf>.4)vf=Math.max(0,vf-s.br*dt);else if(vf>-5)vf-=3.5*dt}
    const res=LAN+GIO*vf*vf+(off?1.1+Math.abs(vf)*.22:0)+(inp.gas||inp.brake?0:1.1)+(hb?6:0)+(ca&&!ca.het&&ca.gan&&!inp.gas?5:0);vf-=Math.sign(vf)*Math.min(Math.abs(vf),res*dt);
    // lốp bám ngang có giới hạn: vượt ngưỡng thì trượt, xe văng đuôi
    const grip=(hb?s.gt:s.g)*(off?.55:1),dv=Math.min(Math.abs(vl),Math.max(Math.abs(vl)*grip*dt,.6*dt));vl-=Math.sign(vl)*Math.min(dv,(hb?6:13)*dt);
    me.slip=Math.abs(vl);me.st=(me.st||0)+((inp.turn||0)-(me.st||0))*Math.min(1,dt*(inp.turn?4:8));
    // lái đơn giản: vào cua thì tự giảm tốc; thả tay lái thì xe tự thẳng theo tim đường
    const cua=9-Math.abs(me.st)*2;if(Math.abs(me.st)>.35&&vf>cua)vf=Math.max(cua,vf-9*dt);
    let giu=0;if(!inp.turn&&vf>2&&me.gr?.on){let a=wrap(me.gr.a-me.h);if(Math.abs(a)>Math.PI/2)a=wrap(a+Math.PI);if(Math.abs(a)<.6)giu=Math.max(-.7,Math.min(.7,a*2.2))}
    const yr=vf*s.k*me.st/(1+(vf/11)**2)+giu+(me.w||0)+((me.vuong=Math.max(0,(me.vuong||0)-dt))>0&&Math.abs(vf)<4?me.st*1.7:0);me.w=(me.w||0)*Math.exp(-3*dt);const vx=cs*vf-sn*vl,vy=sn*vf+cs*vl;me.vx=vx;me.vy=vy;me.h=wrap(me.h+yr*dt);
    me.ln+=((me.t==='moto'?Math.abs(vf)<1?0:-Math.max(-.12,Math.min(.12,vf*yr*.014)):0)-me.ln)*Math.min(1,dt*7);
    let nx=me.x+me.vx*dt,ny=me.y+me.vy*dt;const sp=Math.hypot(me.vx,me.vy);cs=Math.cos(me.h);sn=Math.sin(me.h);
    for(const o of[...mine,...cops,...A]){if(!o.on||Math.abs(o.x-nx)+Math.abs(o.y-ny)>14||Math.abs(o.z-me.z)>2.5)continue;
      if(o.foot){const X=o.x-nx,Y=o.y-ny,f=(X*cs+Y*sn)*Math.sign(vf||1),l=-X*sn+Y*cs,w=s.r+.6;if(Math.abs(l)<w&&f>-s.hl-.6&&f<s.hl+1+sp*.35&&sp>.8){const k=(l<0?-1:1)*Math.min(w-Math.abs(l),dt*(3+sp*.8));o.x-=sn*k;o.y+=cs*k;if(f<s.hl+.7&&sp>8&&Math.abs(l)<w*.6){me.vx*=.8;me.vy*=.8;crime(1,'Suýt đụng người đi bộ!')}}continue}
      const t=spec(o);for(const a of[-s.hl,0,s.hl])for(const b of[-t.hl,0,t.hl]){const X=nx+cs*a-o.x-Math.cos(o.h)*b,Y=ny+sn*a-o.y-Math.sin(o.h)*b,d=Math.hypot(X,Y)||.01,m=s.r+t.r-d;if(m<=0)continue;
        // bảo toàn động lượng: xe nhẹ bị hất, xe nặng hầu như không suy suyển
        const n=[X/d,Y/d],q=t.m/(s.m+t.m),ox=Math.cos(o.h)*(o.v||0)+(o.px||0),oy=Math.sin(o.h)*(o.v||0)+(o.py||0),rv=(me.vx-ox)*n[0]+(me.vy-oy)*n[1];nx+=n[0]*m*q;ny+=n[1]*m*q;o.x-=n[0]*m*(1-q);o.y-=n[1]*m*(1-q);if(rv>=0)continue;va(-rv);
        const J=-(1+NAY)*rv;me.vx+=n[0]*J*q;me.vy+=n[1]*J*q;o.px=(o.px||0)-n[0]*J*(1-q);o.py=(o.py||0)-n[1]*J*(1-q);o.v*=.4;me.w=Math.max(-2.5,Math.min(2.5,(me.w||0)+(cs*n[1]-sn*n[0])*a*J*q*.12));if(rv<-9&&!cops.includes(o))crime(1,'Va chạm giao thông! Công an đang tới.')}}
    const X0=nx,Y0=ny,b=go(me,nx,ny,[-s.hl,s.hl],s.r,dt);if(b)me.vuong=.5;/* vừa chạm vật cản: giữ phím rẽ là xoay được đầu xe ra */if(b>1){me.vx*=-.25;me.vy*=-.25}else{const X=me.x-X0,Y=me.y-Y0,l=Math.hypot(X,Y);if(l>.002){const vn=(me.vx*X+me.vy*Y)/l;if(vn<0){va(-vn);me.vx-=X/l*vn*(1+NAY);me.vy-=Y/l*vn*(1+NAY);const gi=Math.hypot(me.vx,me.vy);if(gi>1&&-vn<gi*2){const t=wrap(Math.atan2(me.vy,me.vx)-me.h);if(Math.abs(t)<1.2)me.h=wrap(me.h+Math.max(-3*dt,Math.min(3*dt,t)))}}}}
    if(!inp.gas&&Math.hypot(me.vx,me.vy)<.06)me.vx=me.vy=0;me.v=me.vx*Math.cos(me.h)+me.vy*Math.sin(me.h)}
  // xe bị tông trượt đi rồi dừng do ma sát
  const slide=dt=>{for(const o of[...mine,...cops,...A]){if(!o.px&&!o.py)continue;const v=Math.hypot(o.px,o.py),k=Math.max(0,v-7*dt)/(v||1);if(o.on&&!o.foot)go(o,o.x+o.px*dt,o.y+o.py*dt,[-spec(o).hl,spec(o).hl],spec(o).r,dt);o.px*=k;o.py*=k;if(v<.1)o.px=o.py=0}};
  function foot(me,dt,inp){me.ch=wrap(me.ch+me.yaw);me.yaw=0;const f=(inp.gas?1:0)-(inp.brake?1:0),l=inp.turn||0,mv=f||l,sp=mv?inp.run?6.2:2.1:0;me.v+=(sp-me.v)*Math.min(1,dt*9);if(mv){const h=me.ch+Math.atan2(l,f);me.h=wrap(me.h+wrap(h-me.h)*Math.min(1,dt*11));if(f>=0)me.ch=wrap(me.ch+l*dt*.9)}
    if(inp.jump&&!air){vz=4.6;air=.01}if(air){air+=vz*dt;vz-=12*dt;if(air<=0)air=vz=0}
    let nx=me.x+Math.cos(me.h)*me.v*dt,ny=me.y+Math.sin(me.h)*me.v*dt;for(const o of[...mine,...cops,...A]){if(!o.on||o.foot||Math.abs(o.x-nx)+Math.abs(o.y-ny)>9||Math.abs(o.z-me.z)>2)continue;const t=spec(o),k=Math.max(-t.hl,Math.min(t.hl,(nx-o.x)*Math.cos(o.h)+(ny-o.y)*Math.sin(o.h))),X=nx-o.x-Math.cos(o.h)*k,Y=ny-o.y-Math.sin(o.h)*k,d=Math.hypot(X,Y)||.01,m=t.r+.3-d;if(m>0){nx+=X/d*m;ny+=Y/d*m}}
    if(go(me,nx,ny,[0],.32,dt,true)>1)me.v=0;if(me.v>.15)me.ph+=dt*(2.4+me.v*1.55)}

  const veh=(o,sc=1,hai=false)=>{const m=o.t[0]==='m',r=m?.72:spec(o).hl;for(const q of m?[0]:[-1,1])c.shade(o.x+Math.cos(o.h)*q*r*.7,o.y+Math.sin(o.h)*q*r*.7,o.z,r*(m?1:.95),o.vis);if(!(m?ST.moto(o,sc,hai):ST.car(o,sc)))put(O[o.t],o.x,o.y,o.z,o.h,sc,o.ph||0,o.ln||0,o.vis,o.c||[.93,.93,.92],o.c2||[.2,.24,.3])};
  function show(me){if(ca?.pha==='don'&&ca.khach&&xa(ca.khach,me)<180){const k=ca.khach;k.h+=wrap(Math.atan2(me.y-k.y,me.x-k.x)-k.h)*.08;c.shade(k.x,k.y,k.z,.42,1);if(!ST.person(k,1))put(O.man,k.x,k.y,k.z,k.h,1,0,0,1,[.9,.35,.3],[.25,.3,.42])}
    for(const o of mine)if(Math.hypot(o.x-me.x,o.y-me.y)<260)veh(o);
    for(const p of cops){veh(p);if(p.vis<.8)continue;const b=Math.floor(u.uT.value*5)%2;for(const k of[-1,1])put(O.beacon,p.x-Math.sin(p.h)*k*.34,p.y+Math.cos(p.h)*k*.34,p.z+1.62,p.h,1,0,0,p.vis,(k>0)===!!b?[.15,.35,3]:[.1,.12,.35],[0,0,0])}
    if(me.walk){me.pose=0;c.shade(me.x,me.y,me.z,.42,1);const z=me.z;me.z+=air;if(!me.fp&&!ST.person(me,1))put(O.man,me.x,me.y,me.z,me.h,1,me.ph,0,1,[.95,.95,.93],[.6,.55,.42]);me.z=z}else if(!me.fp){const k=ca?.pha==='tra'&&me.t==='moto';if(k)me.khach=ca.khach.mk;veh(me,1,k)}else if(me.t==='moto'){me.empty=true;veh(me);me.empty=false}}

  return{
    dau:l=>{mine.push(...l)},cho,dong:()=>{ca=null},act,work,near,tour,viec,
    // công trình lớn không có trong lớp nhà vẫn cản được xe và người
    khoi(x,y,a,dai,rong,h){const c0=Math.cos(a),s0=Math.sin(a);solid([[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([i,j])=>[x+c0*i*dai/2-s0*j*rong/2,y+s0*i*dai/2+c0*j*rong/2]),4,0,h)},
    // mắt người chơi: [lệch về trước, cao]
    eye:me=>me.walk?[.12,1.62+air+(Math.abs(me.v)>.3?Math.sin(performance.now()*(me.v>3?.016:.009))*.03:0)]:{moto:[-.5,1.45],car:[.35,1.3],suv:[.35,1.5],truck:[spec(me).hl*.75,2.2],bus:[spec(me).hl*.85,2.2]}[me.t]||[.3,1.5],room:me=>me.walk?.8:spec(me).hl+spec(me).r+.6,
    start(me){mine=mine.filter(o=>o.tram);cops=[];stars=bust=cool=hide=0;job=ca=null;air=vz=0;Object.assign(me,{free:true,walk:false,vx:0,vy:0,w:0,st:0,mk:.55,vis:1,ph:0,pose:0,c:[.86,.16,.13],c2:[.98,.75,.2]});say('Xe này của bạn. Bấm F để xuống xe, M nhận đơn giao hàng, G chở khách.',7)},
    stop(){mine=mine.filter(o=>o.tram);cops=[];job=ca=null;stars=0;beam.visible=false},
    solids(med,fen,bo){for(const q of bo)strip(q,.15,4);for(const[,w,...q]of med)strip(q,w/20,1);for(const[,...q]of fen)strip(q,.12,2)},
    lakes(w){lakes=w.map(p=>{const f=r=>Float32Array.from(r,v=>v/10),o=f(p[0]),b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<o.length;i+=2){b[0]=Math.min(b[0],o[i]);b[1]=Math.min(b[1],o[i+1]);b[2]=Math.max(b[2],o[i]);b[3]=Math.max(b[3],o[i+1])}return{p:o,b,h:p.slice(1).map(f)}})},
    cars:()=>[...mine,...cops],show,
    step(me,dt,inp){if((wallAt-=dt)<0){wallAt=.5;walls(me.x,me.y)}if(me.walk)foot(me,dt,inp);else drive(me,dt,inp);slide(dt);police(me,dt);viec(me,dt);
      const t=me.walk?0:spec(me).z;me.zo=(me.zo||0)+((me.walk?.25:t)-(me.zo||0))*Math.min(1,dt*3);if(!me.walk)me.ch=wrap(me.ch+wrap(me.h-me.ch)*Math.min(1,dt*6))},
    dich:()=>ca&&!ca.het?ca.d:job&&!ca?job:null,
    state(me){const o=me.free&&me.walk?near(me):null,n=c.net();return{free:!!me.free,walk:!!me.walk,xe:o?(o.xanh?(o.t[0]==='m'?'xe máy điện':'taxi điện'):spec(o).ten):'',stars,money:vnd(money),msg,ca:ca&&(ca.het?{...ca}:{n:ca.n,tong:CHUYEN,pha:ca.pha,ten:ca.d.ten,d:Math.round(xa(ca.d,me)),gio:Math.ceil(ca.gio),goi:ca.goi||0}),street:me.free&&me.gr?n.names[n.E[me.gr.e*7+6]]:null,job:job&&{tour:job.tour&&[job.i+1,job.l.length],ten:job.ten,lay:!!job.lay,d:Math.round(Math.hypot(job.x-me.x,job.y-me.y)),con:job.lay?0:Math.ceil(job.con)}}},
    // bản đồ nhỏ, hướng nhìn luôn ở phía trên
    mini(me,g,S){if(!c.net().grid)return;const{E,P,RW,grid}=c.net(),R=150,k=S/2/R,a=me.ch+me.yaw,cs=Math.sin(a),sn=Math.cos(a),pt=(x,y)=>{const X=x-me.x,Y=y-me.y;return[S/2+(X*cs-Y*sn)*k,S/2-(X*sn+Y*cs)*k]};g.clearRect(0,0,S,S);g.save();g.beginPath();g.arc(S/2,S/2,S/2,0,7);g.clip();g.fillStyle='#24323bd9';g.fillRect(0,0,S,S);g.lineCap=g.lineJoin='round';const seen=new Set;
      for(let i=Math.floor((me.x-R)/250);i<=Math.floor((me.x+R)/250);i++)for(let j=Math.floor((me.y-R)/250);j<=Math.floor((me.y+R)/250);j++)for(const e of grid.get(i*1e4+j)||[]){if(seen.has(e))continue;seen.add(e);const cl=E[e*7+2],st=E[e*7+4];g.strokeStyle=cl<6?'#f4f1e6':'#93a3ab';g.lineWidth=Math.max(1.2,RW[e]*k*1.1);g.beginPath();for(let q=0;q<E[e*7+5];q++)g.lineTo(...pt(P[(st+q)*4],P[(st+q)*4+1]));g.stroke()}
      const dot=(x,y,r,f,edge)=>{let[X,Y]=pt(x,y);const d=Math.hypot(X-S/2,Y-S/2),m=S/2-r-2;if(d>m){if(!edge)return;X=S/2+(X-S/2)*m/d;Y=S/2+(Y-S/2)*m/d}g.fillStyle=f;g.strokeStyle='#0009';g.lineWidth=1.5;g.beginPath();g.arc(X,Y,r,0,7);g.fill();g.stroke()};
      for(const o of mine)dot(o.x,o.y,S*.022,'#6fc3ff');for(const p of cops)dot(p.x,p.y,S*.034,u.uT.value*4%2<1?'#2f6bff':'#ff3b30',true);{const t=job||ca?.d;if(t)dot(t.x,t.y,S*.045,'#ffb81f',true)}
      const h=a-me.h;g.translate(S/2,S/2);g.rotate(h);g.fillStyle='#fff';g.strokeStyle='#000a';g.lineWidth=2;g.beginPath();g.moveTo(0,-S*.065);g.lineTo(S*.045,S*.05);g.lineTo(0,S*.025);g.lineTo(-S*.045,S*.05);g.closePath();g.stroke();g.fill();g.restore()},
    debug:()=>({mine:mine.length,tram:mine.filter(o=>o.tram).map(o=>[o.t,Math.round(o.x),Math.round(o.y)]),cops:cops.map(p=>[Math.round(p.x),Math.round(p.y),+p.v.toFixed(1),!!p.home]),stars,money,job,ca,polys:poly.size,lakes:lakes.length})
  }}
