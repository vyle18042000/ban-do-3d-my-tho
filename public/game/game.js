// Vỏ trang cho game Unity: tải game, vẽ bảng thông tin, bản đồ nhỏ có chỉ đường, nút cảm ứng và âm thanh.
const $=i=>document.getElementById(i),khung=$('khung'),tien=n=>n.toLocaleString('vi-VN')+'đ',DAT=matchMedia('(pointer:coarse)').matches;
let U=null,tt=null,chay=false,ky={};try{ky=JSON.parse(localStorage.getItem('xe-om')||'{}')}catch{}
const gui=s=>U?.SendMessage('Game','Lenh',s);
const man=id=>{for(const h of document.querySelectorAll('.hop'))h.hidden=h.id!==id;$('man').hidden=!id;$('hud').hidden=!!id&&id!=='dung';if(id)document.querySelector(`#${id} .chinh`)?.focus({preventScroll:true});else khung.focus({preventScroll:true})};
const ghiKy=()=>{$('ky').textContent=ky.tien?`Ca tốt nhất: ${tien(ky.tien)}, ${ky.sao} sao, còn dư ${ky.gio} giây.`:''};

// ---- âm thanh tổng hợp, không cần tệp
let A=null,may,loc,mo,bat=localStorage.getItem('xe-om-tieng')!=='0';
function tieng(){if(A){A.resume();return}try{A=new AudioContext}catch{return}mo=A.createGain();mo.gain.value=bat?1:0;mo.connect(A.destination);loc=A.createBiquadFilter();loc.type='lowpass';loc.frequency.value=320;const g=A.createGain();g.gain.value=0;loc.connect(g).connect(mo);may={g,o:[[1,'sawtooth',.5],[2.01,'square',.16],[.5,'triangle',.6]].map(([k,t,v])=>{const o=A.createOscillator(),q=A.createGain();o.type=t;q.gain.value=v;o.connect(q).connect(loc);o.start();return[o,k]})}}
const not=(f,t,d=.16,v=.16,k='triangle')=>{if(!A)return;const o=A.createOscillator(),g=A.createGain(),s=A.currentTime+t;o.type=k;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(mo);o.start(s);o.stop(s+d)};
const va=()=>{if(!A)return;const n=A.sampleRate*.22|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=900;g.gain.value=.5;s.connect(f).connect(g).connect(mo);s.start()};
const am={moi:()=>{not(660,0);not(880,.1)},don:()=>{not(523,0);not(659,.09);not(784,.18,.26)},tra:()=>{[523,659,784,1047].forEach((f,i)=>not(f,i*.08,.28))},thang:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>not(f,i*.13,.34,.2))},thua:()=>{[440,370,294].forEach((f,i)=>not(f,i*.2,.4))},va};
// tiếng nền tổng hợp: lốp lăn, chợ rì rầm, nước vỗ. Không dùng tệp ngoài.
let nen2=null;const nenTieng=()=>{if(nen2||!A)return;const n=A.sampleRate*2,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){p=p*.97+(Math.random()*2-1)*.03;d[i]=p*6}const tao=(k,f,q)=>{const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;l.type=k;l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l).connect(g).connect(mo);s.start(0,Math.random()*2);return{g,l}};nen2={lop:tao('bandpass',700,.6),cho:tao('bandpass',520,1.1),nuoc:tao('lowpass',260,.5)}};
let bo=null;const xaNuoc=(x,y)=>{if(!bo){bo=[];for(const r of kh.nuoc)for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length,X=r[i],Y=r[i+1];if(Math.abs(X-900)<700&&Math.abs(Y-190)<700)bo.push([X,Y,r[j]-X,r[j+1]-Y])}}let m=99;for(const[a,b,u,v]of bo){const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1))),q=Math.hypot(a+u*t-x,b+v*t-y);if(q<m)m=q}return m};
let vCu=0,tai=0;
const deu=s=>{if(!may)return;nenTieng();const v=chay&&s?s.v:0,t=A.currentTime;tai+=(Math.max(-1,Math.min(1,(v-vCu)*.9))-tai)*.35;vCu=v;const so=v<14?v/14:v<32?.35+(v-14)/28:.45+(v-32)/40,f=38+so*72+Math.max(0,tai)*9;for(const[o,k]of may.o)o.frequency.setTargetAtTime(f*k,t,.07);loc.frequency.setTargetAtTime(230+so*560+Math.max(0,tai)*420,t,.1);may.g.gain.setTargetAtTime(chay?.045+so*.05+Math.max(0,tai)*.05:0,t,.12);
  if(s&&nen2){const d=s.nen|0;nen2.lop.l.frequency.setTargetAtTime(d?1150:640,t,.2);nen2.lop.g.gain.setTargetAtTime(chay?Math.min(1,v/45)*(d?.20:.13):0,t,.15);const c=Math.max(0,1-Math.hypot(s.x-869,s.y-253)/95);nen2.cho.g.gain.setTargetAtTime(chay?c*c*(.20+.05*Math.sin(t*1.7)+.04*Math.sin(t*4.1)):0,t,.3);const w=Math.max(0,1-xaNuoc(s.x,s.y)/38);nen2.nuoc.g.gain.setTargetAtTime(chay?w*w*(.16+.07*Math.sin(t*.9)):0,t,.4)}};

// ---- bản đồ nhỏ và chỉ đường
const kh=await fetch('/game/khu.json').then(r=>r.json()),ke=new Map,NUT=new Map;
kh.duong.forEach((d,i)=>{let l=0;for(let k=2;k<d.p.length;k+=2)l+=Math.hypot(d.p[k]-d.p[k-2],d.p[k+1]-d.p[k-1]);d.l=l;const n=d.p.length;NUT.set(d.a,[d.p[0],d.p[1]]);NUT.set(d.b,[d.p[n-2],d.p[n-1]]);for(const[a,b,c]of[[d.a,d.b,1],[d.b,d.a,-1]]){const di=!(d.f&24)||d.f&(c>0?8:16);(ke.get(a)??ke.set(a,[]).get(a)).push([b,i,c,l*(d.c>6?1.6:1)*(di?1:1.15)])}});
const bam=(x,y)=>{let m=[1e9];kh.duong.forEach((d,i)=>{let s=0;for(let k=0;k+3<d.p.length;k+=2){const ax=d.p[k],ay=d.p[k+1],vx=d.p[k+2]-ax,vy=d.p[k+3]-ay,l=Math.hypot(vx,vy)||1,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(l*l))),q=Math.hypot(ax+vx*t-x,ay+vy*t-y);if(q<m[0])m=[q,i,s+t*l,k,ax+vx*t,ay+vy*t];s+=l}});return m};
let lo=[];
function tim(x,y,X,Y){const s=bam(x,y),e=bam(X,Y),ds=kh.duong[s[1]],de=kh.duong[e[1]];if(s[1]===e[1]){const p=[];for(let k=0;k<ds.p.length;k+=2)p.push([ds.p[k],ds.p[k+1]]);const i=s[3]/2,j=e[3]/2;return[[s[4],s[5]],...(i<=j?p.slice(i+1,j+1):p.slice(j+1,i+1).reverse()),[X,Y]]}const D=new Map([[ds.a,s[2]],[ds.b,ds.l-s[2]]]),T=new Map,Q=new Set([ds.a,ds.b]),xong=new Set;let dich=null,best=1e9;
  while(Q.size){let u=null,b=1e9;for(const q of Q)if(D.get(q)<b){b=D.get(q);u=q}Q.delete(u);if(b>=best)break;xong.add(u);if(u===de.a&&b+e[2]<best){best=b+e[2];dich=u}if(u===de.b&&b+de.l-e[2]<best){best=b+de.l-e[2];dich=u}for(const[v,i,c,w]of ke.get(u)||[])if(!xong.has(v)&&b+w<(D.get(v)??1e9)){D.set(v,b+w);T.set(v,[u,i,c]);Q.add(v)}}
  if(dich===null)return[[x,y],[X,Y]];const r=[];let u=dich;while(T.has(u)){const[a,i,c]=T.get(u),p=[];const d=kh.duong[i].p;for(let k=0;k<d.length;k+=2)p.push([d[k],d[k+1]]);if(c<0)p.reverse();r.unshift(...p);u=a}
  const nua=(d,i,len)=>{const p=[];for(let k=0;k<d.p.length;k+=2)p.push([d.p[k],d.p[k+1]]);return p},ps=nua(ds),k0=s[3]/2;const dau=u===ds.a?ps.slice(0,k0+1).reverse():ps.slice(k0+1),pe=nua(de),k1=e[3]/2,cuoi=dich===de.a?pe.slice(0,k1+1):pe.slice(k1+1).reverse();return[[s[4],s[5]],...dau,...r,...cuoi,[X,Y]]}
const daiLo=(x,y)=>{if(lo.length<2)return 0;let m=1e9,k=0;for(let i=0;i+1<lo.length;i++){const[a,b]=lo[i],vx=lo[i+1][0]-a,vy=lo[i+1][1]-b,t=Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy||1))),q=Math.hypot(a+vx*t-x,b+vy*t-y);if(q<m-.5){m=q;k=i}}let l=Math.hypot(lo[k+1][0]-x,lo[k+1][1]-y);for(let i=k+1;i+1<lo.length;i++)l+=Math.hypot(lo[i+1][0]-lo[i][0],lo[i+1][1]-lo[i][1]);return l};
const g=$('nho').getContext('2d'),nen=(()=>{const[a,b,c,d]=kh.choi,K=2,c0=document.createElement('canvas'),P=170;c0.width=(b-a+P*2)*K;c0.height=(d-c+P*2)*K;const q=c0.getContext('2d'),X=x=>(x-a+P)*K,Y=y=>(d+P-y)*K;q.fillStyle='#233f4c';q.fillRect(0,0,c0.width,c0.height);q.fillStyle='#3f93b5';for(const r of kh.nuoc){q.beginPath();for(let i=0;i<r.length;i+=2)q.lineTo(X(r[i]),Y(r[i+1]));q.fill()}q.lineJoin=q.lineCap='round';for(const[m,s]of[[3,'#142a35'],[0,'#dfe8ea']])for(const r of kh.duong){q.strokeStyle=s;q.lineWidth=(Math.max(3,r.w)+m)*K;q.beginPath();for(let i=0;i<r.p.length;i+=2)q.lineTo(X(r.p[i]),Y(r.p[i+1]));q.stroke()}return{c:c0,X,Y,K}})();
let lanTim=0;
function ve(s){const n=performance.now(),co=s.pha===1||s.pha===2;if(co&&n-lanTim>700){lanTim=n;lo=tim(s.x,s.y,s.mx,s.my)}if(!co)lo=[];const R=160,Z=.85;g.save();g.clearRect(0,0,320,320);g.beginPath();g.arc(R,R,R,0,7);g.clip();g.fillStyle='#233f4c';g.fillRect(0,0,320,320);g.translate(R,R+30);g.rotate(s.h-Math.PI/2);g.scale(Z,Z);g.translate(-nen.X(s.x),-nen.Y(s.y));g.drawImage(nen.c,0,0);
  if(lo.length>1){g.lineWidth=11;g.lineJoin=g.lineCap='round';g.strokeStyle=s.pha===1?'#ff9d00':'#0aa5d6';g.beginPath();for(const[x,y]of lo)g.lineTo(nen.X(x),nen.Y(y));g.stroke()}g.restore();
  if(co){const a=s.h-Math.PI/2,dx=(s.mx-s.x)*nen.K*Z,dy=-(s.my-s.y)*nen.K*Z;let x=dx*Math.cos(a)-dy*Math.sin(a)+R,y=dx*Math.sin(a)+dy*Math.cos(a)+R+30;const l=Math.hypot(x-R,y-R);if(l>138){x=R+(x-R)/l*138;y=R+(y-R)/l*138}g.beginPath();g.arc(x,y,13,0,7);g.fillStyle=s.pha===1?'#ffb31a':'#25c3f0';g.fill();g.lineWidth=5;g.strokeStyle='#fff';g.stroke()}
  g.beginPath();g.moveTo(R,R+10);g.lineTo(R+15,R+48);g.lineTo(R,R+39);g.lineTo(R-15,R+48);g.closePath();g.fillStyle='#e8472f';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke()}

// ---- trạng thái từ Unity
let hb;const bao=t=>{const b=$('bao');b.textContent=t;b.classList.add('hien');clearTimeout(hb);hb=setTimeout(()=>b.classList.remove('hien'),2400)};
const ghi=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
window.tuUnity=j=>{const s=tt=JSON.parse(j);window.trangThai=s;s.lo=lo;
  if(s.ev==='san'){gui('muc:'+muc);gui('rung:'+(rung?1:0));ghiKy();man('dau');return}
  ghi('tien',tien(s.tien));ghi('duong',s.duong);ghi('toc',String(Math.round(s.v)));ghi('chuyen',s.tudo?'Chạy thong thả':`Chuyến ${Math.min(5,s.chuyen+1)}/5`);
  const gi=Math.ceil(s.gio);ghi('gio',s.tudo?'':`${gi/60|0}:${String(gi%60).padStart(2,'0')}`);$('gio').classList.toggle('gap',!s.tudo&&gi<=10);
  ve(s);ghi('viec',s.pha===1?`Đón khách ở ${s.ten}`:s.pha===2?`Chở khách tới ${s.ten}`:'');if(s.pha===1||s.pha===2){const d=daiLo(s.x,s.y),gan=Math.hypot(s.mx-s.x,s.my-s.y);ghi('xa',s.goi===3?'Khách ở phía bên kia, bạn vòng lại nhé':s.goi===2?(s.pha===1?'Khách đang lên xe…':'Khách đang xuống xe…'):s.goi===1?'Thả ga để dừng lại':gan<14?'Sắp tới, chạy chậm lại':`còn ${Math.max(5,Math.round(d/5)*5)} m`)}else ghi('xa','');deu(s);
  if(s.ev){am[s.ev]?.();lanTim=0}
  if(s.ev==='don')bao(`Khách lên xe. Tới ${s.ten} nhé!`);if(s.ev==='tra')bao('Tới nơi! Nhận tiền xe.');if(s.ev==='va'&&!s.tudo)bao('Va quệt, mất 2 giây');if(s.ev==='goc')$('goc').lastChild.textContent=s.mot?'Góc thứ ba':'Góc thứ nhất';
  if(s.ev==='thang'||s.ev==='thua'){chay=false;deu(s);const ok=s.ev==='thang',du=Math.round(s.gio);$('het-ten').textContent=ok?'Xong ca!':'Hết giờ';const sao=ok?s.sao:0;$('sao').innerHTML=[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=sao?'co':''}"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.800 9.400 9 8.600z"/></svg>`).join('');$('sao').setAttribute('aria-label',sao+' sao');
    let m=`Bạn kiếm được ${tien(s.tien)} sau ${s.chuyen} chuyến, va quệt ${s.va} lần.`;if(ok){m+=` Còn dư ${du} giây.`;if(!ky.tien||sao>ky.sao||sao===ky.sao&&du>ky.gio){ky={tien:s.tien,sao,gio:du};localStorage.setItem('xe-om',JSON.stringify(ky));m+=' Kỷ lục mới!'}}else m+=' Tới cột sáng thì thả ga, xe tự dừng để khách lên xuống.';$('het-chu').textContent=m;setTimeout(()=>man('het'),900)}};

// ---- điều khiển
const giu=new Set,nut=()=>gui(`nut:${(giu.has('w')?1:0)-(giu.has('s')?1:0)},${(giu.has('d')?1:0)-(giu.has('a')?1:0)},0`);
for(const b of document.querySelectorAll('.cam button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);giu.add(k);b.classList.add('giu');nut()});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{giu.delete(k);b.classList.remove('giu');nut()})}
const dung=()=>{if(!chay||!$('man').hidden)return;chay=false;gui('nghi');deu(tt);man('dung')};
const lenh=l=>{tieng();giu.clear();gui(l);chay=true;man(null)};
for(const b of document.querySelectorAll('[data-l]'))b.onclick=()=>lenh(b.dataset.l);
$('goc').onclick=()=>{gui('goc');khung.focus()};$('nghi').onclick=dung;
const veTieng=()=>{$('tieng').textContent='Âm thanh: '+(bat?'bật':'tắt');$('tieng').setAttribute('aria-pressed',bat)};veTieng();$('tieng').onclick=()=>{bat=!bat;localStorage.setItem('xe-om-tieng',bat?'1':'0');if(mo)mo.gain.value=bat?1:0;veTieng()};
const TEN=['nhẹ','vừa','đẹp'];let muc=+(localStorage.getItem('xe-om-muc')??(DAT?0:2)),rung=localStorage.getItem('xe-om-rung')!=='0';
const TD=m=>Math.min(devicePixelRatio,[1,1.25,1.5][m]);const veMuc=()=>{$('muc').textContent='Đồ họa: '+TEN[muc];$('rung').textContent='Rung màn hình: '+(rung?'bật':'tắt');$('rung').setAttribute('aria-pressed',rung)};veMuc();
$('muc').onclick=()=>{muc=(muc+1)%3;localStorage.setItem('xe-om-muc',muc);gui('muc:'+muc);veMuc()};$('rung').onclick=()=>{rung=!rung;localStorage.setItem('xe-om-rung',rung?'1':'0');gui('rung:'+(rung?1:0));veMuc()};
addEventListener('keydown',e=>{if(e.code==='KeyP'||e.code==='Escape'){if(chay)dung();else if(!$('dung').hidden)lenh('tiep')}if($('man').hidden&&['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()});
document.addEventListener('visibilitychange',()=>document.hidden&&dung());
addEventListener('contextmenu',e=>e.preventDefault());

// ---- tải game
const loi=t=>{$('loi-chu').textContent=t;man('loi')};
if(!document.createElement('canvas').getContext('webgl2'))loi('Trình duyệt chưa bật đồ họa 3D (WebGL 2). Bạn thử Chrome, Edge hoặc Safari bản mới nhé.');
else{const B='/game/Build/web',v='?v='+(kh.v||''),s=document.createElement('script');s.src=B+'.loader.js'+v;s.onerror=()=>loi('Không tải được game. Kiểm tra mạng rồi tải lại.');
  s.onload=()=>createUnityInstance(khung,{dataUrl:B+'.data.unityweb'+v,frameworkUrl:B+'.framework.js.unityweb'+v,codeUrl:B+'.wasm.unityweb'+v,companyName:'ban-do-3d-my-tho',productName:'Xe om My Tho',productVersion:'1',devicePixelRatio:TD(muc),matchWebGLToCanvasSize:true,showBanner:(m,t)=>console[t==='error'?'error':'log'](m)},p=>{$('thanh').style.width=p*100+'%';$('tai-chu').textContent=p<.9?`Đang tải… ${Math.round(p/.9*100)}%`:'Đang dựng phố…'}).then(u=>{U=u;window.xeOm=u},e=>loi('Game dừng khi khởi động: '+e));document.body.append(s)}
