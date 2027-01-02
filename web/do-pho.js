// Đồ đạc dọc phố: cột điện và dây võng theo đường xích (catenary), chậu kiểng, xe đẩy có dù, thùng rác, vết bẩn dán mặt đường (decal), chùm sáng đèn đường.
import {BufferGeometry,CanvasTexture,CylinderGeometry,Float32BufferAttribute,LinearFilter,PlaneGeometry} from 'three';
const bam=(x,y)=>{const a=Math.sin(x*12.9898+y*78.233)*43758.5453;return a-Math.floor(a)};
// mỗi cột: dây trung thế, hạ thế, rồi bó cáp viễn thông xệ nhất: [lệch ngang, cao, độ võng, dày]
const DAY=[[-.55,8.45,.55,.02],[0,8.6,.55,.02],[.55,8.45,.55,.02],[.1,7.4,.75,.03],[-.1,7.05,.85,.03],[.12,6.5,.95,.07],[-.08,6.2,1.2,.05]];

export function createDoPho({G,put,flush,M,smL,mat,u,blend}){
  // ---- dây: một dải cho mỗi dây, đỉnh tính cosh ngay trong vertex shader
  const n=14,P=[],K=[];DAY.forEach((d,w)=>{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;for(const[t,s]of[[a,-1],[b,-1],[b,1],[a,-1],[b,1],[a,1]]){P.push(t,s,w);K.push(...d)}}});
  const dg=new BufferGeometry;dg.setAttribute('position',new Float32BufferAttribute(P,3));dg.setAttribute('aD',new Float32BufferAttribute(K,4));
  const day=G(dg,420,{},smL(`attribute vec4 iP,iS,aD;varying vec3 vW;void main(){
   vec3 A=iP.xyz,B=vec3(iP.w,iS.xy);vec2 d=B.xy-A.xy;float L=max(length(d),.1);d/=L;float t=position.x,a=L*L/(8.*aD.z*iS.z),x=(t-.5)*L;
   vec3 p=mix(A,B,t);p.xy+=vec2(-d.y,d.x)*aD.x;p.z+=aD.y+a*(cosh(x/a)-cosh(.5*L/a));
   vec3 T=normalize(vec3(d,sinh(x/a))),V=uCam-p;float D=length(V);p+=normalize(cross(T,V/D))*position.y*max(aD.w*.5,D*.00042);vW=p;gl_Position=projectionMatrix*vec4(p,1.);}`,
   `varying vec3 vW;void main(){float D=distance(vW,uCam);if(smoothstep(6.,17.,D)<fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;gl_FragColor=vec4(mix(vec3(.10,.105,.11)*(.35+.65*uDay),uHor,max(fogv(D),smoothstep(160.,340.,D))),1.);}`,u));
  const hop=f=>{const k=M.kit();f(k);return k.done()};
  const cot=G(hop(k=>{k.cone(0,0,0,.17,8.8,'#a9a69c',8,.1);k.box(0,0,8.35,.1,1.35,.1,'#8b8a82');for(const y of[-.55,0,.55])k.box(0,y,8.48,.07,.07,.2,'#6b4a3c');k.box(.2,.05,5.1,.26,.42,.56,'#c3c7c5');k.box(.17,0,1.62,.02,.24,.32,'#f2efe4');k.box(.172,0,1.98,.02,.22,.2,'#f0cf3e')}),300,{},mat);
  const chau=G(hop(k=>{k.cone(0,0,0,.17,.36,'#9c5a3c',9,.25);k.cone(0,0,.34,.03,.5,'#5b4630',5,.02);k.ball(0,0,.86,.34,.34,.32,[.24,.42,.17],0,1,.2);k.ball(.14,.1,1.05,.2,.2,.18,[.30,.50,.20],0,1,.2);k.ball(-.12,-.08,1.02,.07,.07,.06,[.86,.28,.42]);k.ball(.2,-.12,.92,.07,.07,.06,[.88,.34,.48])}),220,{},mat);
  const day2=(k,x,y,z,r,a,b)=>{for(let i=0;i<8;i++){const A=i/8*6.2832,B=(i+1)/8*6.2832,c=i%2?a:b,p=t=>[x+Math.cos(t)*r,y+Math.sin(t)*r,z],e=t=>[x+Math.cos(t)*r,y+Math.sin(t)*r,z-.17];k.tri(p(A),p(B),[x,y,z+.5],c);k.quad(e(A),e(B),p(B),p(A),c)}};
  const xe=G(hop(k=>{k.box(0,0,.66,1.35,.72,.5,'#c9ced0');k.box(0,0,.95,1.45,.8,.05,'#e9ecec');k.box(0,.2,1.22,1.2,.28,.48,[.72,.82,.86],4);k.box(-.35,-.15,1.03,.36,.28,.12,'#d9772f');k.box(.25,-.15,1.03,.42,.28,.12,'#4e9a47');for(const x of[-.45,.45])for(const y of[-.36,.36])k.cone(x,y,.0,.17,.34,'#2b2d30',8,.17);k.cone(0,0,.9,.025,1.55,'#c9ccca',5,.025);day2(k,0,0,2.3,1.15,[1,1,1],[.93,.92,.87])}),60,{},mat);
  const thung=G(hop(k=>{k.box(0,0,.5,.46,.5,.86,'#2f7d4f');k.box(0,0,.97,.52,.56,.09,'#25663f')}),90,{},mat);

  // ---- decal mặt đường: nắp cống, vệt dầu, vết vá nứt, lá rụng; vẽ sẵn 4 ô vào một ảnh
  const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let R=7;const r=()=>(R=(R*16807)%2147483647)/2147483647;
  c.translate(128,128);c.fillStyle='#55585a';c.beginPath();c.arc(0,0,112,0,7);c.fill();c.strokeStyle='#2c2e30';c.lineWidth=7;c.stroke();c.lineWidth=4;c.beginPath();c.arc(0,0,92,0,7);c.stroke();for(let i=-4;i<5;i++)for(let j=-4;j<5;j++)if(Math.hypot(i,j)<4.2){c.fillStyle=(i+j)%2?'#3b3e40':'#73777a';c.fillRect(i*19-7,j*19-7,14,14)}
  c.setTransform(1,0,0,1,384,128);for(let i=0;i<26;i++){const a=r()*6.3,d=r()*58,s=14+r()*42,g=c.createRadialGradient(Math.cos(a)*d,Math.sin(a)*d,1,Math.cos(a)*d,Math.sin(a)*d,s);g.addColorStop(0,'rgba(18,18,20,.30)');g.addColorStop(1,'rgba(18,18,20,0)');c.fillStyle=g;c.fillRect(-120,-120,240,240)}
  c.setTransform(1,0,0,1,128,384);c.fillStyle='rgba(40,41,43,.62)';c.fillRect(-92,-66,184,132);c.strokeStyle='rgba(16,16,17,.8)';c.lineWidth=4;c.strokeRect(-92,-66,184,132);for(let k=0;k<5;k++){c.lineWidth=1.5+r()*2;c.beginPath();let x=-80+r()*160,y=-60+r()*120;c.moveTo(x,y);for(let i=0;i<9;i++){x=Math.max(-118,Math.min(118,x+(r()-.5)*58));y=Math.max(-118,Math.min(118,y+(r()-.5)*58));c.lineTo(x,y)}c.stroke()}
  c.setTransform(1,0,0,1,384,384);for(let i=0;i<34;i++){const d=Math.sqrt(r())*104,a=r()*6.3;c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d);c.rotate(r()*6.3);c.fillStyle=['#8a6a2e','#a5803a','#6f7a34','#7a4f2a'][i%4];c.beginPath();c.ellipse(0,0,9+r()*6,4+r()*2,0,0,7);c.fill();c.restore()}
  const tex=new CanvasTexture(cv);tex.minFilter=tex.magFilter=LinearFilter;tex.generateMipmaps=false;tex.flipY=false;
  const dan=G(new PlaneGeometry(1,1),260,{},smL(`attribute vec4 iP,iS;varying vec2 vU;varying vec3 vW;void main(){float c=cos(iP.w),s=sin(iP.w);vec2 q=position.xy*iS.xy;vec3 p=vec3(iP.xy+mat2(c,s,-s,c)*q,iP.z+.045);vW=p;vU=(position.xy+.5+vec2(mod(iS.z,2.),floor(iS.z*.5)))*.5;gl_Position=projectionMatrix*vec4(p,1.);}`,
   `uniform sampler2D uTex;varying vec2 vU;varying vec3 vW;void main(){vec4 t=texture2D(uTex,vU);float a=t.a*(1.-smoothstep(70.,125.,distance(vW,uCam)));gl_FragColor=vec4(t.rgb*(.25+.75*uDay)*a,a);}`,{...u,uTex:{value:tex}},blend));dan.m.renderOrder=-6.5;

  // ---- chùm sáng thể tích dưới đèn đường: nón mờ, đậm ở giữa và gần bóng đèn
  const nong=new CylinderGeometry(.22,3.1,7.3,18,1,true).rotateX(Math.PI/2).translate(0,0,3.75);nong.deleteAttribute('uv');
  const chum=G(nong,180,{},smL(`attribute vec4 iP;varying vec3 vW,vN;varying float vH;void main(){vec3 p=position+iP.xyz;vH=position.z/7.4;vN=normal;vW=p;gl_Position=projectionMatrix*vec4(p,1.);}`,
   `varying vec3 vW,vN;varying float vH;void main(){vec3 V=uCam-vW;float D=length(V),e=abs(dot(normalize(vN.xy+1e-4),normalize(V.xy+1e-4)));float a=pow(e,2.2)*(.05+.95*vH*vH)*.20*(1.-uDay)*smoothstep(1.5,7.,D)*(1.-smoothstep(150.,330.,D))*(.85+.15*ns(vW.xy*.6+uT*.15));gl_FragColor=vec4(vec3(1.,.80,.50)*a,0.);}`,u,blend));chum.m.renderOrder=5;chum.m.frustumCulled=false;

  // ---- đặt cột theo mạng đường phố: đường cấp 3 đến 6, một bên lề, cách nhau khoảng 32 m
  const o=new Map,oc=(x,y)=>{const k=Math.floor(x/200)*1e4+Math.floor(y/200);return o.get(k)??o.set(k,{cot:[],day:[],dan:[],xe:[]}).get(k)};
  function dung(g,onRoad){
    const{E,P,W,names}=g,dau=new Map,noi=[],luoi=new Map;
    // hai đường gặp nhau thì dùng chung cột, không dựng hai cột sát nhau
    const gan=(x,y)=>{const a=Math.floor(x/10),b=Math.floor(y/10);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const c of luoi.get((a+i)*1e5+b+j)||[])if(Math.hypot(c[0]-x,c[1]-y)<10)return c;return null};
    for(let e=0;e<E.length/7;e++){
      const cl=E[e*7+2],st=E[e*7+4],ct=E[e*7+5];if(cl>7||cl<1||ct<2)continue;const L=P[(st+ct-1)*4+3],ten=E[e*7+6];if(L<6)continue;
      const hw=(g.RW[e]||6)/2,he=g.RH[e]||0,tai=s=>{let k=0;while(k<ct-2&&P[(st+k+1)*4+3]<s)k++;const a=(st+k)*4,b=a+4,l=P[b+3]-P[a+3]||1,t=(s-P[a+3])/l,dx=(P[b]-P[a])/l,dy=(P[b+1]-P[a+1])/l;return[P[a]+(P[b]-P[a])*t,P[a+1]+(P[b+1]-P[a+1])*t,P[a+2]+(P[b+2]-P[a+2])*t,dx,dy]};
      // vết trên mặt đường
      for(let s=5;s<L-4;s+=13){const[x,y,z,dx,dy]=tai(s),h=bam(x,y);if(z>.3||h>.62)continue;const loai=h<.13?0:h<.32?1:h<.44?2:3,v=(bam(y,x)*2-1)*(loai===3?hw-.4:hw*.62),c=[[.78,.78],[1.5,1.5],[2.4,2.2],[1.9,1.9]][loai];oc(x,y).dan.push([x-dy*v,y+dx*v,z,Math.atan2(dy,dx),...c,loai])}
      if(cl<3||cl>6||L<26||!names[ten])continue;
      const ben=bam(ten,3)>.5?1:-1,of=hw+(he>.9?Math.min(.55,he*.4):.45),m=Math.max(1,Math.round((L-10)/32)),ds=[];
      for(let i=0;i<=m;i++){const[x,y,z,dx,dy]=tai(5+(L-10)*i/m);if(z>.3)continue;
        // hướng đường thống nhất theo tên để cột luôn nằm một bên
        const q=(Math.abs(dx)>Math.abs(dy)?dx:dy)<0?-1:1,X=x-dy*of*ben*q,Y=y+dx*of*ben*q;if(onRoad(X,Y)){ds.push(null);continue}const cu=gan(X,Y);if(cu){ds.push(cu);continue}const c=[X,Y,Math.atan2(dy,dx)],kl=Math.floor(X/10)*1e5+Math.floor(Y/10);(luoi.get(kl)??luoi.set(kl,[]).get(kl)).push(c);ds.push(c);oc(X,Y).cot.push(c);
        const r=bam(X,Y);const le=ben*q,cho=d=>{const a=X+dx*d-dy*.35*le,b=Y+dy*d+dx*.35*le;return[[.85,.45],[.85,-.45],[-.85,.45],[-.85,-.45],[0,0]].some(([i,j])=>onRoad(a+dx*i-dy*j,b+dy*i+dx*j))?null:[a,b]};
        // xe đẩy, thùng rác đứng trọn trên lề, không lấn lòng đường ở chỗ giao
        if(r<.16&&he>1.3){const p=cho(5)||cho(-5);if(p)oc(X,Y).xe.push([...p,Math.atan2(dy,dx),r/.16,0])}else if(r>.86){const p=cho(1.3)||cho(-1.3);if(p)oc(X,Y).xe.push([...p,Math.atan2(dy,dx),0,1])}}
      for(let i=1;i<ds.length;i++)if(ds[i-1]&&ds[i])noi.push([ds[i-1],ds[i]]);
      for(const[c,nut]of[[ds[0],E[e*7]],[ds[ds.length-1],E[e*7+1]]])if(c){const k=ten+':'+nut,d=dau.get(k);if(d){if(Math.hypot(d[0]-c[0],d[1]-c[1])<46)noi.push([d,c])}else dau.set(k,c)}
    }
    for(const[a,b]of noi)if(Math.hypot(a[0]-b[0],a[1]-b[1])>4)oc((a[0]+b[0])/2,(a[1]+b[1])/2).day.push([a,b]);
  }
  const W1=[1,1,1],DU=[[.16,.44,.72],[.82,.22,.18],[.95,.74,.20],[.14,.52,.40],[.46,.28,.62]];let at=[1e9,0,0];
  function ve(x,y,z,q){
    const hien=z>16.3;day.m.visible=cot.m.visible=dan.m.visible=xe.m.visible=thung.m.visible=hien;if(!hien){at[0]=1e9;return}
    if(Math.hypot(x-at[0],y-at[1])<25&&Math.abs(z-at[2])<.6)return;at=[x,y,z];day.n=cot.n=dan.n=xe.n=thung.n=0;const r=q>1?330:q?260:200,a=Math.floor((x-r)/200),b=Math.floor((x+r)/200),c=Math.floor((y-r)/200),d=Math.floor((y+r)/200);
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const t=o.get(i*1e4+j);if(!t)continue;const gan=(p,k=r)=>Math.hypot(p[0]-x,p[1]-y)<k;
      for(const p of t.cot)if(gan(p))put(cot,p[0],p[1],0,p[2],1,0,0,1,W1,W1);
      for(const[p,s]of t.day)if(gan(p)&&day.n<day.max){const k=day.n++,L=Math.hypot(s[0]-p[0],s[1]-p[1]);day.p.set([p[0],p[1],0,s[0]],k*4);day.s.set([s[1],0,Math.max(.25,L/32),0],k*4)}
      for(const p of t.dan)if(gan(p,130)&&dan.n<dan.max){const k=dan.n++;dan.p.set([p[0],p[1],p[2],p[3]],k*4);dan.s.set([p[4],p[5],p[6],0],k*4)}
      for(const p of t.xe)if(gan(p,150))p[4]?put(thung,p[0],p[1],.02,p[2],1,0,0,1,W1,W1):put(xe,p[0],p[1],.02,p[2],1,0,0,1,DU[Math.floor(p[3]*4.99)],W1)}
    flush(day,false);flush(cot);flush(dan,false);flush(xe);flush(thung)}
  // chậu kiểng hai bên cửa tiệm, gọi cùng lúc với biển hiệu
  function tiem(ds,onRoad){chau.n=0;for(const s of ds){const h=bam(s[0],s[1]);if(s[4]>.5||h>.55)continue;const c=Math.cos(s[2]),n=Math.sin(s[2]),w=Math.max(3,s[3]+.5)/2+.15;for(const k of h<.25?[-1,1]:[h<.4?1:-1]){const X=s[0]+c*.45-n*w*k,Y=s[1]+n*.45+c*w*k;if(!onRoad(X,Y))put(chau,X,Y,.1,h*40+k,.85+h*.6,0,0,1,W1,W1)}}flush(chau)}
  const den=(x,y,z)=>put(chum,x,y,z,0,1,0,0,1);
  return{dung,ve,tiem,den,chum,xe,dem:()=>({day:day.n,cot:cot.n,dan:dan.n,xe:xe.n,chau:chau.n}),phan:[cot.m],an:()=>{chau.n=0;flush(chau)}};
}
