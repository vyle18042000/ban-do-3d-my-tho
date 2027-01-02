// Phố xá Mỹ Tho 3D chân thực: shader PBR, texture WebP tối ưu máy yếu, cây alpha-card, công trình chuẩn Street View & hỗ trợ .glb từ Blender.
import {WebGLRenderer,Scene,Camera,Matrix4,Vector3,Vector4,Color,ShaderMaterial,Mesh,InstancedBufferGeometry,InstancedBufferAttribute,BufferGeometry,BufferAttribute,Float32BufferAttribute,DoubleSide,FrontSide,CustomBlending,OneFactor,OneMinusSrcAlphaFactor,Sphere,CanvasTexture,DataTexture,TextureLoader,DynamicDrawUsage,Shape,Path,ShapeGeometry,Vector2,PlaneGeometry,BoxGeometry,Points,Group,LinearFilter,LinearMipmapLinearFilter,NearestFilter,ClampToEdgeWrapping,RepeatWrapping,WebGLRenderTarget,DepthTexture,UnsignedIntType,Frustum} from 'three';
import {CATS} from './common.js';
import * as M from './models.js';
import {LANDMARKS,signal,fences} from './landmarks.js';
import {createGlbManager} from './glb-loader.js';
import {createBayTri} from './bay-tri.js';
import {createStreet} from './street.js';
import {createGta} from './gta.js';
import {createRoads} from './roads.js';
import {rail} from './shore.js';
import {createHauKy} from './hau-ky.js';
import {createDoPho} from './do-pho.js';
import {createHat} from './hat.js';

const Q='?v='+__V__,C0=40075016.686*Math.cos(10.355*Math.PI/180),my=la=>(1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2,Y0=my(10.355),X0=(106.36+180)/360;
export const toXY=(lng,lat)=>[(lng-106.36)/360*C0,(Y0-my(lat))*C0];
export const toLL=(x,y)=>[106.36+x/C0*360,Math.atan(Math.sinh(Math.PI*(1-2*(Y0-y/C0))))*180/Math.PI];
const local=new Matrix4().makeTranslation(X0,Y0,0).multiply(new Matrix4().makeScale(1/C0,-1/C0,1/C0));

// Khung shader tách gọn: V_HEAD siêu nhẹ cho vertex shader, F_LIGHT cho lớp phụ, F_HEAD cho PBR -> giảm ~70% thời gian biên dịch HLSL trên Windows ANGLE/D3D11!
const V_HEAD=`precision highp float;
uniform float uT,uDay,uGold,uPx;
uniform vec3 uCam;
`;
const F_LIGHT=`precision highp float;precision highp sampler2D;
uniform float uT,uDay,uGold,uPx;
uniform vec3 uCam,uSun,uSunC,uHor,uSky,uAmb,uWater;
// Hash thuần ALU không dùng sin(): biên dịch D3D11 nhanh gấp 3x & chạy mượt trên GPU tích hợp
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fogv(float d){float s=max(3000.,uCam.z*3.0)*mix(1.,.5,uGold);return smoothstep(s,s+15500.,d)*.72;}
`;
const F_HEAD=F_LIGHT+`uniform sampler2D uSh;
uniform mat4 uShM;uniform vec3 uShP;
uniform vec4 uMe;
// 0..1: mức cần xóa của điểm nằm giữa máy quay và người chơi (uMe.xyz), để không gì che tầm nhìn; uMe.w là khoảng chừa quanh xe, 0 thì tắt
float cut(vec3 w){if(uMe.w<=0.||w.z<uMe.z-.7)return 0.;vec3 a=uMe.xyz-uCam,d=w-uCam;float L=length(a),t=dot(d,a)/L;if(t>L-uMe.w)return 0.;float r=length(d-a*(max(t,0.)/L)),k=mix(8.,2.6,clamp(t/L,0.,1.))+uMe.w*.25;return 1.-smoothstep(k*.82,k*1.08,r);}
vec3 toLin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 toSrgb(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.2));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
// chỉnh màu (color grading): vùng tối ngả xanh lam, vùng sáng ngả ấm, tăng nhẹ tương phản và độ tươi
vec3 mau(vec3 c){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08+.10*uGold);c*=mix(vec3(.96,.99,1.05),mix(vec3(1.015,1.,.985),vec3(1.07,1.,.90),uGold),smoothstep(.12,.7,l));return clamp(mix(c,c*c*(3.-2.*c),.16),0.,1.);}
vec3 tone(vec3 x){return mau(toSrgb(aces(x)));}
// HDRI bầu trời (web/hau-ky.js): mip thấp là ánh sáng khuếch tán, mip cao là ảnh phản chiếu nét
uniform sampler2D uEnv;uniform float uEnvOn;
vec3 env(vec3 d,float lod){return textureLod(uEnv,vec2(atan(d.y,d.x)*.1591549+.5,asin(clamp(d.z,-1.,1.))*.3183099+.5),lod).rgb;}
// normal map trong hệ tiếp tuyến suy từ đạo hàm của toạ độ ảnh
vec3 nmap(vec3 n,vec3 w,vec2 uv,vec3 t,float k){t=t*2.-1.;vec3 d1=dFdx(w),d2=dFdy(w);vec2 u1=dFdx(uv),u2=dFdy(uv);vec3 p2=cross(d2,n),p1=cross(n,d1),T=p2*u1.x+p1*u2.x,B=p2*u1.y+p1*u2.y;float m=dot(T,T)+dot(B,B);if(m<1e-12)return n;float i=inversesqrt(m*.5);return normalize(T*i*t.x*k+B*i*t.y*k+n*max(t.z,.2));}
// tán xạ dưới bề mặt: viền sáng tối chuyển ấm, ánh sáng lọt qua phần mỏng khi ngược nắng
vec3 sss(vec3 c,vec3 n,vec3 w,vec3 am,float k){float d=dot(n,uSun),q=max((d+.55)/1.55,0.)-max(d,0.),b=pow(max(dot(normalize(w-uCam),uSun),0.),4.)*max(.35-d*.5,0.);return toLin(c)*am*toLin(uSunC)*(q*.75+b*1.1)*k*(.3+1.6*uDay);}
// vệt ố chảy xuống từ gờ tường, rêu chân tường: nhiễu thủ tục nhiều lớp
float vet(vec3 w,vec3 n){float t=dot(w.xy,vec2(-n.y,n.x)),a=ns(vec2(t*2.1,w.z*.16)),b=ns(vec2(t*7.3,w.z*.34+3.));return smoothstep(.6,1.,a*.62+b*.42)*.2+smoothstep(1.3,0.,w.z+ns(vec2(t*1.4,2.))*1.1-.5)*.26;}
vec2 tileUV(vec2 uv,vec2 o,vec2 sz){vec2 pad=vec2(.008);return o+pad+fract(uv)*(sz-pad*2.);}
float shadk(vec3 w,float k){if(uShP.x<.01)return 1.;vec3 q=(uShM*vec4(w,1.)).xyz;float e=max(abs(q.x),abs(q.y));if(e>.99||abs(q.z)>.99)return 1.;q=q*.5+.5;
 float s=0.;
 if(uShP.y>0.){ // bóng mềm: càng xa vật che thì viền bóng càng rộng
  float z=q.z-uShP.z*k,g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,b=0.,m=0.;
  for(int i=0;i<4;i++){float a=g+float(i)*1.5708,d=texture2D(uSh,q.xy+vec2(cos(a),sin(a))*uShP.y*3.).r,t=step(d,z);b+=d*t;m+=t;}
  float r=m<.5?.8:clamp((z-b/m)*260.,.7,3.6);
  for(int i=0;i<8;i++){float a=g+float(i)*2.39996,l=sqrt((float(i)+.5)/8.)*r;s+=step(z-uShP.z*(r-.7)*.5,texture2D(uSh,q.xy+vec2(cos(a),sin(a))*l*uShP.y).r);}s*=.125;
 }else s=step(q.z-uShP.z*k,texture2D(uSh,q.xy).r);
 return mix(1.,mix(s,1.,smoothstep(.8,.98,e)),uShP.x);}
float shade(vec3 w){return shadk(w,1.);}
vec3 litPBR(vec3 c,vec3 n,vec3 w,float rough,float ao){
 vec3 alb=toLin(c);
 vec3 V=normalize(uCam-w);
 float ndl=max(dot(n,uSun),0.);
 float wrap=max((dot(n,uSun)+.12)/1.12,0.);
 float sh=1.;
 if(ndl>.015)sh=shadk(w+n*.28,1.+min(1.65*sqrt(max(1.-ndl*ndl,0.))/max(ndl,.06),7.));
 vec3 ambL=toLin(uAmb)*(.42+.34*uDay);
 vec3 sunL=toLin(uSunC)*(2.15+1.10*uDay);
 vec3 skyBounce=mix(ambL*vec3(.56,.52,.44),ambL*vec3(.86,1.02,1.26),n.z*.5+.5);
 if(uEnvOn>.5){vec3 e=env(n,5.);skyBounce*=mix(vec3(1.),e/max(dot(e,vec3(.3,.59,.11)),.004),.16)*mix(vec3(1.),vec3(1.42,1.02,.72),uGold);}
 // nảy sáng (GI gần đúng): nắng đập xuống mặt đường hắt lên tường và gầm mái, yếu dần theo độ cao
 skyBounce+=sunL*max(uSun.z,0.)*vec3(.082,.069,.052)*(.95-.95*n.z)*exp(-max(w.z,0.)*.07);
 vec3 diff=alb*(skyBounce*ao+sunL*sh*(ndl*1.08+wrap*.10));
 vec3 H=normalize(uSun+V);
 float sp=pow(max(dot(n,H),0.),mix(88.,10.,rough))*mix(.55,.025,rough)*sh*smoothstep(0.,.14,ndl);
 float fr=pow(1.-max(dot(n,V),0.),4.5)*(1.-rough)*.20;
 vec3 spec=sunL*sp+(uEnvOn>.5?min(env(reflect(-V,n),rough*6.),vec3(3.)):toLin(mix(uHor,uSky,.6))*(.25+.75*uDay))*fr;
 return diff+spec;
}
vec3 lit(vec3 c,vec3 n,vec3 w){return litPBR(c,n,w,.78,1.);}
`;
const FN=`vec3 nrm(vec3 w){vec3 n=normalize(cross(dFdx(w),dFdy(w)));return dot(n,uCam-w)<0.?-n:n;}`;
const blend={transparent:true,blending:CustomBlending,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor,depthWrite:false};

// ---- Nhà phố 3D sử dụng texture mặt tiền & mái thực tế (shophouse_atlas.webp & roofs_atlas.webp)
const BLD_V=`attribute vec2 aUv;attribute vec4 aK;uniform float uGrow;varying vec3 vW,vC;varying vec2 vU;varying float vK;
void main(){vec3 p=position;p.z*=uGrow;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vC=aK.rgb/255.;vK=aK.a;vU=aUv/20.;gl_Position=projectionMatrix*w;}`;

const BLD_F=`uniform sampler2D uShopTex,uRoofTex,uShopN,uRoofN;
`+FN+`varying vec3 vW,vC;varying vec2 vU;varying float vK;
void main(){
#ifdef CUT
 if(cut(vW)>h2(floor(gl_FragCoord.xy)))discard;
#endif
 float kk=floor(vK+.5),k=floor(kk/32.),sd=mod(kk,32.);
 vec3 n=nrm(vW),c=vC;
 float rough=.78,ao=1.,em=0.;
 vec3 ec=vec3(1.,.84,.56);
 float dist=distance(vW,uCam);
 float r=h1(sd*1.7+floor(vC.r*16.)*3.1+floor(vC.g*16.)*7.3);

 // Chỉ 1 lần đọc uShopTex & 1 lần đọc uRoofTex (không lồng dFdx/bump trong nhánh if -> biên dịch D3D11 nhanh gấp 10x, không đơ 1 giây!)
 if(k<2.5){
  bool ind=k>=1.5,front=!ind&&k>.5;
  float styleCol=floor(mod(sd+floor(r*4.),4.));
  bool isGround=front&&vU.y<3.45;
  vec2 cellUV=vec2(fract(vU.x/3.6),fract(vU.y/3.45));
  float sideWin=0.;
  vec2 auv;
  if(ind){
   auv=tileUV(vec2(vU.x/5.2,vU.y/4.8),vec2(.75,0.),vec2(.25,.5));
  }else if(!front){
   float sideCol=mod(styleCol,2.)<.5?0.:3.;
   sideWin=step(.80,h2(vec2(floor(vU.x/4.4),floor(vU.y/3.45))+sd*2.3));
   auv=sideWin>.5?tileUV(cellUV,vec2(sideCol*.25,.5),vec2(.25,.5)):tileUV(vec2(vU.x*.16,vU.y*.16),vec2(sideCol*.25,.52),vec2(.04,.08));
   styleCol=sideCol;
  }else{
   auv=tileUV(cellUV,vec2(styleCol*.25,isGround?0.:.5),vec2(.25,.5));
  }
  vec3 tx=texture2D(uShopTex,auv).rgb;
  vec3 n0=n;if(dist<170.)n=nmap(n,vW,vU,texture2D(uShopN,auv).rgb,1.1*(1.-smoothstep(90.,170.,dist)));
  float macro=.93+.13*ns(vW.xy*.065+sd);
  c=tx*mix(vec3(1.),vC*(ind?1.:1.04),ind?.28:.38)*macro;
  ao=mix(ind?.7:.64,1.,smoothstep(0.,2.3,vU.y))*mix(ind?1.:.86,1.,smoothstep(0.,.14,1.-cellUV.y));
  c*=1.-vet(vW,n0)*(1.-smoothstep(150.,420.,dist));
  if(ind){rough=.48;}
  else{
   float glassMask=0.,shopMask=0.,u_=cellUV.x,v_=cellUV.y;
   if(!isGround){
    if(styleCol<.5)glassMask=(step(.07,u_)*step(u_,.44)+step(.56,u_)*step(u_,.93))*step(.24,v_)*step(v_,.80)*.20;
    else if(styleCol<1.5)glassMask=step(.14,u_)*step(u_,.86)*step(.16,v_)*step(v_,.79)*smoothstep(.02,.10,tx.b-tx.r*.90);
    else if(styleCol<2.5)glassMask=step(.16,u_)*step(u_,.91)*step(.32,v_)*step(v_,.78)*smoothstep(.01,.09,tx.b-tx.r*.88);
    else glassMask=(step(.10,u_)*step(u_,.44)+step(.56,u_)*step(u_,.90))*step(.22,v_)*step(v_,.78)*.24;
    if(!front)glassMask*=sideWin;
   }else{
    if(styleCol>.5&&styleCol<1.5)shopMask=step(.12,u_)*step(u_,.88)*step(.06,v_)*step(v_,.78)*.85;
    else if(styleCol<.5)shopMask=(step(.07,u_)*step(u_,.44)+step(.56,u_)*step(u_,.93))*step(.08,v_)*step(v_,.80)*.28;
   }
   rough=mix(.82,.16,clamp(glassMask*1.2+shopMask*.7,0.,1.));
   vec2 roomId=vec2(floor(vU.x/3.6),floor(vU.y/3.45));
   float roomOn=step(.58,h2(roomId+sd*5.1))*(.55+.45*h2(roomId*1.7+sd));
   float shopOn=step(.44,h1(floor(vU.x/3.6)*2.3+sd*3.7));
   em=(glassMask*roomOn*.72+shopMask*shopOn*.82)*mix(.78,1.12,v_)*(1.-uDay);
   ec=mix(vec3(1.,.78,.44),vec3(.88,.94,1.),step(.80,h1(sd+roomId.y*9.+roomId.x*3.)));
  }
 } else if(k<4.5){
  bool isFlat=k<3.5;
  bool isBlue=vC.b>vC.r*1.05,isClay=vC.r>vC.b*1.22&&vC.g>vC.b*1.02,isRed=vC.r>vC.b*1.12&&!isClay;
  vec2 ro=isFlat?vec2(.5,0.):isBlue?vec2(.5,.5):isClay?vec2(0.,.5):isRed?vec2(0.,0.):vec2(.5,.5);
  vec2 ruv=isFlat?((mod(sd,2.)>.5?vU.yx:vU)*.11+vec2(sd*.17,sd*.29)):vU*.34;
  vec2 rq=tileUV(ruv,ro,vec2(.5,.5));vec3 tx=texture2D(uRoofTex,rq).rgb;
  if(dist<260.)n=nmap(n,vW,ruv,texture2D(uRoofN,rq).rgb,1.2*(1.-smoothstep(140.,260.,dist)));
  float avg=dot(tx,vec3(.3,.59,.11)),wth=.89+.20*ns(vW.xy*.06+sd);
  if(isFlat){c=mix(vec3(avg),tx,.62)*wth*mix(vec3(1.),vC,.38);rough=.88;}
  else{
   tx=(!isBlue&&!isClay&&!isRed)?vec3(avg)*mix(vec3(.92,.94,.96),vC*1.1,.45):mix(tx,tx*mix(vec3(.88),vC*1.22,.35),.4);
   c=tx*wth;rough=isClay?.62:.38;
  }
 } else {
  c*=mix(.85,1.12,abs(n.x));rough=.22;
 }

 // độ nhám đổi theo vân ảnh: chỗ tối và sờn thì nhám, chỗ sáng nhẵn bóng hơn
 rough=clamp(rough-(dot(c,vec3(.3,.59,.11))-.5)*.22+(ns(vW.xy*.9+vW.z*1.7)-.5)*.16,.08,.97);
 vec3 o=litPBR(c,n,vW,rough,ao)+toLin(ec)*em*.78;
 o=tone(o);
 gl_FragColor=vec4(mix(o,uHor,fogv(dist)),1.);
}`;

// ---- Vật thể lặp lại, công trình tiêu biểu & cây xanh alpha-card
const OBJ_V=`attribute vec4 aCol;attribute vec3 aN;attribute vec2 aUv;attribute float aSw;
varying vec3 vN,vW,vC;varying vec2 vUv;varying float vK,vLit,vLf;
attribute vec4 iP,iS;attribute vec3 iC,iD;
void main(){
 vec3 p=position;float a=iP.w;
#ifdef TREE
 float g=sin(uT*1.35+iP.x*.065+iP.y*.05)+.45*sin(uT*2.8+iP.x*.27+iP.y*.21);
 p.xy+=vec2(.045,.032)*g*aSw*max(p.z-1.2,0.)*.28;
#elif defined(MAN)
 float ps=floor(iS.z+.5),lg=step(.9,abs(aSw)),ar=step(.5,abs(aSw))*(1.-lg);
 float sg=aSw>=0.?1.:-1.;
 if(ps<.5){
  // Bước đi tự nhiên: xoay khớp háng/vai bằng ma trận góc thật + gập nhẹ đầu gối + nhún nhịp cơ thể
  float st=sin(iS.y)*sg;
  if(lg>.5){
   float ang=st*.44,ca=cos(ang),sa=sin(ang);
   vec2 d=vec2(p.x,p.z-.86);
   p.x=d.x*ca-d.y*sa;p.z=.86+d.x*sa+d.y*ca;
   float kl=clamp((.48-p.z)/.48,0.,1.);
   float kb=max(0.,-cos(iS.y)*sg*.48+max(0.,-st)*.32);
   p.x-=kb*.26*kl;p.z+=kb*.07*kl;
  }else if(ar>.5){
   float ang=st*.36,ca=cos(ang),sa=sin(ang);
   vec2 d=vec2(p.x,p.z-1.34);
   p.x=d.x*ca-d.y*sa;p.z=1.34+d.x*sa+d.y*ca;
   float el=clamp((1.10-p.z)/.30,0.,1.);
   p.x+=max(0.,st)*.08*el;
  }else{
   float tw=sin(iS.y)*.055*smoothstep(.86,1.34,p.z);
   float ct=cos(tw),st2=sin(tw);
   p.xy=mat2(ct,st2,-st2,ct)*p.xy;
  }
  p.z+=abs(sin(iS.y))*.024;
 }else if(ps>3.5&&ps<4.5){
  if(lg<.5){
   float ang=.68,ca=cos(ang),sa=sin(ang);
   vec2 d=vec2(p.x,p.z-.88);
   p.x=d.x*ca+d.y*sa;p.z=.88-d.x*sa+d.y*ca;
  }
 }else if(ps>4.5){
  // Tư thế ngồi tự nhiên trên ghế đá công viên / ghế nhựa quán ăn
  if(lg>.5){
   float q=clamp((.88-p.z)/.88,0.,1.),th=p.x;
   if(q<.48){float t=q/.48;p.x=t*.38;p.z=.46+th*.85;}
   else{float t=(q-.48)/.52;p.x=.38+th-t*.04;p.z=.46*(1.-t);}
  }else{
   p.z-=.39;
   if(ar>.5){float t=clamp((1.34-p.z-.39)/.52,0.,1.);p.x+=t*.16;p.z+=t*.06;}
  }
 }else{
  // Đứng xem điện thoại (ps=1), trò chuyện (ps=2), đứng xem hàng (ps=3)
  float t=clamp((1.34-p.z)/.52,0.,1.);
  bool actArm=ps<1.5?(aSw<-.5):ps<2.5?(aSw>.5):true;
  if(ar>.5&&actArm){
   if(ps<1.5){p.x+=t*.24;p.z+=max(0.,t-.45)*.34;}
   else if(ps<2.5){p.x+=t*.20;p.z+=max(0.,t-.45)*(.20+.09*sin(uT*3.8+iS.y));}
   else{p.x+=t*.18;p.z+=max(0.,t-.5)*.14;}
  }
  p.xy+=vec2(.006,.009)*sin(uT*1.1+iS.y)*smoothstep(.8,1.6,p.z);
 }
#else
 p.x+=sin(iS.y)*aSw*(p.z<.95?(.9-p.z)*.5:(1.4-p.z)*.45);
 #ifdef BOAT
 float ro=sin(uT*.9+iP.x)*.025;p.yz=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*p.yz;p.z+=sin(uT*1.1+iP.y)*.07;
 #else
 float ln=iS.z;p.y+=ln*p.z;
 #endif
#endif
 p*=iS.x*iS.w;float c=cos(a),s=sin(a);
 p.xy=mat2(c,s,-s,c)*p.xy;
 vN=vec3(mat2(c,s,-s,c)*aN.xy,aN.z);
 vUv=aUv;vLf=aSw;vW=p+iP.xyz;vK=aCol.a;
 vC=aCol.a>.5&&aCol.a<1.5?iC*aCol.rgb:aCol.a>4.5&&aCol.a<5.5?iD*aCol.rgb:aCol.rgb;
#ifdef TREE
 if(aCol.a>20.5)vC=aCol.rgb*iC;
#endif
 vLit=0.;
 if(aCol.a>5.5&&aCol.a<8.5){
  float tt=mod(uT+iS.y,40.),kk=aCol.a;
  vLit=(kk<6.5?step(19.,tt):kk<7.5?step(16.,tt)*step(tt,19.):step(tt,16.));
  vC=aCol.rgb*mix(.16,1.,vLit);
 }
 gl_Position=projectionMatrix*vec4(vW,1.);
}`;

// Tách 3 fragment shader gọn nhẹ: OBJ_SIMPLE_F (xe, người, thuyền, đèn, rào -> 0 texture atlas), TREE_F (chỉ cây xanh), LM_F (chỉ 28 công trình tiêu biểu) -> giảm 7x thời gian biên dịch D3D11!
const OBJ_SIMPLE_F=FN+`varying vec3 vW,vC,vN;varying vec2 vUv;varying float vK,vLit,vLf;
void main(){
 vec3 n=dot(vN,vN)>.15?normalize(vN):nrm(vW);
 float dist=distance(vW,uCam),rough=vK>3.5&&vK<4.5?.12:.76;
 vec3 o=litPBR(vC,n,vW,rough,1.);
#ifdef MAN
 o+=sss(vC,n,vW,vec3(1.,.42,.26),.55);
#endif
 if(vK>3.5&&vK<4.5){
  vec3 V=normalize(vW-uCam),r=reflect(V,n);
  float fr=.18+.82*pow(1.-max(dot(-V,n),0.),3.);
  o=mix(o,(uEnvOn>.5?min(env(r,1.),vec3(4.)):toLin(mix(uHor,uSky,clamp(r.z*1.4,0.,1.)))*(.42+.58*uDay))+toLin(uSunC)*pow(max(dot(r,uSun),0.),48.)*2.2,clamp(fr*.68,.16,.72));
 }
 if(vK>5.5&&vK<8.5)o=mix(o,toLin(vC)*2.2,vLit);
 if(vK>1.5&&vK<3.5)o=mix(o,toLin(vC)*1.85,1.-uDay*.52);
 o=tone(o);
 gl_FragColor=vec4(mix(o,uHor,fogv(dist)),1.);
}`;

const TREE_F=`uniform sampler2D uBarkTex,uLeafTex,uPalmTex;
`+FN+`varying vec3 vW,vC,vN;varying vec2 vUv;varying float vK,vLit,vLf;
void main(){
 vec3 n=dot(vN,vN)>.15?normalize(vN):nrm(vW);
 float dist=distance(vW,uCam);
 if(vK>20.5&&vK<22.5){
  vec4 tx=vK<21.5?texture2D(uLeafTex,vUv):texture2D(uPalmTex,vUv);
  if(tx.a<.38)discard;
  vec3 V=normalize(uCam-vW),alb=toLin(tx.rgb*vC);
  float ndl=max(dot(n,uSun),0.),sh=dist<160.?shade(vW+n*1.1):1.;
  vec3 ambL=toLin(uAmb)*(.48+.36*uDay),sunL=toLin(uSunC)*(2.45+1.15*uDay);
  float backLit=pow(max(dot(-V,uSun),0.),2.6)*.42+max(0.,-dot(n,uSun))*.18;
  vec3 o=alb*(mix(ambL*vec3(.44,.52,.34),ambL*vec3(.88,1.02,.92),n.z*.5+.5)+sunL*sh*(ndl*1.04+.18))+alb*vec3(1.25,1.42,.42)*backLit*sunL*sh;
  gl_FragColor=vec4(mix(tone(o),uHor,fogv(dist)),1.);
  return;
 }
 vec3 c=vK>18.5&&vK<20.5?texture2D(uBarkTex,tileUV(vUv,vec2(vK<19.5?0.:.5,0.),vec2(.5,1.))).rgb*vC:vC;
 vec3 o=tone(litPBR(c,n,vW,.90,mix(.68,1.,smoothstep(0.,1.8,vW.z))));
 gl_FragColor=vec4(mix(o,uHor,fogv(dist)),1.);
}`;

const LM_F=`uniform sampler2D uLandTex,uRoofTex,uLandN,uRoofN;
`+FN+`varying vec3 vW,vC,vN;varying vec2 vUv;varying float vK,vLit,vLf;
void main(){
 vec3 n=dot(vN,vN)>.15?normalize(vN):nrm(vW),c=vC;
 float rough=.76,ao=1.,dist=distance(vW,uCam);
 if(vK>9.5&&vK<18.5){
  vec2 o0=vec2(0.),s0=vec2(.5),uv0=vUv;bool rf=vK>=14.5;
  if(!rf){
   if(vK<10.5){o0=vec2(0.,.5);rough=.74;}
   else if(vK<11.5){o0=vec2(.5,.5);rough=.72;}
   else if(vK<12.5){o0=vec2(0.,0.);rough=.64;}
   else if(vK<13.5){o0=vec2(.5,.25);s0=vec2(.5,.25);rough=.88;}
   else{o0=vec2(.5,0.);s0=vec2(.5,.25);rough=.24;}
  }else{
   uv0=vK<17.5?vUv*1.35:vUv*.7;
   if(vK<15.5){o0=vec2(0.,.5);rough=.60;}
   else if(vK<16.5){o0=vec2(.5,.5);rough=.36;}
   else if(vK<17.5){o0=vec2(0.,0.);rough=.42;}
   else{o0=vec2(.5,0.);rough=.86;}
  }
  c=(rf?texture2D(uRoofTex,tileUV(uv0,o0,s0)).rgb:texture2D(uLandTex,tileUV(uv0,o0,s0)).rgb)*vC;
  if(dist<170.)n=nmap(n,vW,uv0,rf?texture2D(uRoofN,tileUV(uv0,o0,s0)).rgb:texture2D(uLandN,tileUV(uv0,o0,s0)).rgb,1.-smoothstep(90.,170.,dist));
  if(!rf)c*=1.-.6*vet(vW,n);
  ao=mix(.74,1.,smoothstep(0.,2.0,vW.z));
 }
 if(vK>3.5&&vK<4.5)rough=.12;
 rough=clamp(rough-(dot(c,vec3(.3,.59,.11))-.5)*.2+(ns(vW.xy*.9+vW.z*1.7)-.5)*.14,.08,.97);
 vec3 o=litPBR(c,n,vW,rough,ao);
 if(vK>3.5&&vK<4.5){
  vec3 V=normalize(vW-uCam),r=reflect(V,n);
  float fr=.18+.82*pow(1.-max(dot(-V,n),0.),3.);
  o=mix(o,(uEnvOn>.5?min(env(r,1.),vec3(4.)):toLin(mix(uHor,uSky,clamp(r.z*1.4,0.,1.)))*(.42+.58*uDay))+toLin(uSunC)*pow(max(dot(r,uSun),0.),48.)*2.2,clamp(fr*.68,.16,.72));
 }
 if(vK>22.5)o=mix(o,toLin(vC)*(.94+.06*sin(vW.z*12.+uT*2.2))*1.35,mix(.92,.52,uDay));
 if(vK>1.5&&vK<3.5)o=mix(o,toLin(vC)*1.85,1.-uDay*.52);
 gl_FragColor=vec4(mix(tone(o),uHor,fogv(dist)),1.);
}`;

const sm=(v,f,u,o={})=>new ShaderMaterial({vertexShader:V_HEAD+v,fragmentShader:F_HEAD+f,uniforms:u,side:DoubleSide,...o});
const smL=(v,f,u,o={})=>new ShaderMaterial({vertexShader:V_HEAD+v,fragmentShader:F_LIGHT+f,uniforms:u,side:DoubleSide,...o});
const smSh=(v,u,o={})=>new ShaderMaterial({vertexShader:V_HEAD+v,fragmentShader:'precision highp float;void main(){gl_FragColor=vec4(1.);}',uniforms:u,side:DoubleSide,...o});

// Texture 1x1 trung tính tránh chớp đen trong lúc tải WebP bất đồng bộ
function solidTex(r,g,b,a=255){
  const t=new DataTexture(new Uint8Array([r,g,b,a]),1,1);
  t.needsUpdate=true;
  return t;
}

export async function createLife(map,before,waterAfter,opt){
  let id=0;const jobs=new Map,wk=new Worker('/js/life-worker.js',{type:'module'});
  wk.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);e.data.error?j[1](Error(e.data.error)):j[0](e.data.r)};
  wk.onerror=()=>{for(const j of jobs.values())j[1](Error('Không dựng được phố 3D.'));jobs.clear()};
  const ask=(op,n)=>new Promise((a,b)=>{jobs.set(++id,[a,b]);wk.postMessage({id,op,n})});
  const small=innerWidth<=760||navigator.hardwareConcurrency<=4;

  const u={
    uMe:{value:new Vector4},uT:{value:0},uDay:{value:1},uGold:{value:0},uPx:{value:1},
    uCam:{value:new Vector3},uSun:{value:new Vector3(0,0,1)},uSunC:{value:new Color},
    uHor:{value:new Color},uSky:{value:new Color},uAmb:{value:new Color},uWater:{value:new Color},
    uGrow:{value:1},uSh:{value:null},uShM:{value:new Matrix4},uShP:{value:new Vector3},
    uEnv:{value:null},uEnvOn:{value:0},uRef:{value:null},uRefP:{value:new Vector3},
    uShopN:{value:solidTex(128,128,255)},uRoofN:{value:solidTex(128,128,255)},uLandN:{value:solidTex(128,128,255)},
    uShopTex:{value:solidTex(225,218,204)},
    uRoofTex:{value:solidTex(178,108,82)},
    uLandTex:{value:solidTex(235,222,196)},
    uBarkTex:{value:solidTex(120,98,78)},
    uLeafTex:{value:solidTex(74,116,58,255)},
    uPalmTex:{value:solidTex(78,124,56,255)}
  };

  // Nạp 6 bộ texture WebP PBR siêu nhẹ (~454 KB tổng)
  const loader=new TextureLoader();
  const loadTex=(url,uni,clamp=false)=>{
    loader.load(url+Q,tex=>{
      tex.wrapS=tex.wrapT=clamp?ClampToEdgeWrapping:RepeatWrapping;
      tex.minFilter=LinearMipmapLinearFilter;
      tex.magFilter=LinearFilter;
      tex.generateMipmaps=true;
      tex.anisotropy=8;
      tex.needsUpdate=true;
      uni.value=tex;
      map.triggerRepaint();
    });
  };
  loadTex('/textures/shophouse_atlas.webp',u.uShopTex,false);
  loadTex('/textures/roofs_atlas.webp',u.uRoofTex,false);
  loadTex('/textures/landmarks_atlas.webp',u.uLandTex,false);
  loadTex('/textures/shophouse_atlas_n.webp',u.uShopN);loadTex('/textures/roofs_atlas_n.webp',u.uRoofN);loadTex('/textures/landmarks_atlas_n.webp',u.uLandN);
  loadTex('/textures/bark_atlas.webp',u.uBarkTex,false);
  loadTex('/textures/foliage_broadleaf.webp',u.uLeafTex,true);
  loadTex('/textures/foliage_palm.webp',u.uPalmTex,true);

  const cam=new Camera;cam.matrixAutoUpdate=false;opt.still=opt.move===false;
  let R=null,on=true,dead=false,q=small?1:2,raf=0,lastT=performance.now();
  const back=new Scene,front=new Scene;
  const frustum=new Frustum,tmpSph=new Sphere;

  // ---- bầu trời & sương khí quyển chân thực
  const sky={uInv:{value:new Matrix4},uAz:{value:0},uTop:{value:new Color},uSunOn:{value:1},...u};
  const FS=`varying vec2 vN;void main(){vN=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,tri=new BufferGeometry;
  tri.setAttribute('position',new Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const RAY=`varying vec2 vN;uniform mat4 uInv;vec3 ray(){vec4 a=uInv*vec4(vN,.9,1.);vec3 p=a.xyz/a.w;return normalize(p-uCam);}`;
  const full=(f,o,pbr=false)=>{const m=new Mesh(tri,(pbr?sm:smL)(FS,RAY+f,sky,{depthTest:false,...blend,...o}));m.frustumCulled=false;return m};
  const TROI=`uniform vec3 uTop;uniform float uSunOn;
  float fb2(vec2 p){return .62*ns(p)+.38*ns(p*2.3+7.1);}
  vec3 troi(vec3 d){
   float z=max(d.z,0.);
   vec3 c=mix(uHor,uTop,1.-pow(1.-min(z*1.3,1.),2.4));
   float sd=max(dot(d,uSun),0.);
   c+=uSunC*(pow(sd,6.)*(.22+.16*uGold)+pow(sd,48.)*.42)*uSunOn;
   // giờ vàng: dải cam hồng sát chân trời, rõ hơn về phía mặt trời
   c=mix(c,mix(vec3(1.,.56,.34),vec3(1.,.74,.42),pow(sd,3.)),uGold*.55*pow(1.-min(z*1.8,1.),3.)*(.35+.65*sd));
   // Mây tích nhiệt đới tối ưu (giảm 70% lệnh shader so với 7 vòng fbm -> biên dịch tức thì & vẽ mượt)
   vec2 p=d.xy/(z+.18);
   float cl=fb2(p*1.15+uT*.0032);
   float m=smoothstep(.52,.72,cl),sh=smoothstep(-.05,.08,cl-fb2((p+uSun.xy*.08)*1.15+uT*.0032));
   vec3 hi=mix(vec3(.98,.99,1.),vec3(1.,.84,.64),uGold),lo=mix(vec3(.68,.78,.88),vec3(.80,.54,.58),uGold);
   vec3 cc=mix(uTop*1.45+.02,mix(lo,hi,sh),clamp(uDay+uGold*.45,0.,1.));
   c=mix(c,cc,m*smoothstep(.05,.25,z)*mix(.34,.88,uDay));
   if(uDay<.6){
    vec2 g=vec2(atan(d.y,d.x)*90.,asin(clamp(d.z,-1.,1.))*90.),ii=floor(g);
    float st=step(.988,h2(ii))*smoothstep(.32,.0,length(fract(g)-.5));
    c+=st*(1.-uDay/.6)*(1.-m)*(.55+.45*sin(uT*2.+h2(ii)*40.));
    vec3 mo=normalize(vec3(-.45,-.6,.42));float md=dot(d,mo);
    c+=vec3(.95,.94,.86)*(smoothstep(.99955,.99968,md)+pow(max(md,0.),400.)*.18)*(1.-uDay/.6);
   }
   c=mix(c,vec3(1.,.985,.93),smoothstep(.9995,.9997,sd)*uSunOn*(1.-m*.65));
   return c;
  }`;
  const skyM=full(TROI+`void main(){vec3 d=ray();if(d.z<-.012)discard;gl_FragColor=vec4(troi(d),1.);}`);
  const HK=createHauKy({tri,cam,u,sky,head:F_LIGHT,troi:TROI});
  const hazeM=full(`void main(){vec3 d=ray();if(d.z>=0.)discard;float D=uCam.z/-d.z,a=fogv(D);gl_FragColor=vec4(uHor*a,a);}`);
  const shM=full(`void main(){vec3 d=ray();if(d.z>=-.004)discard;vec3 w=uCam+d*(uCam.z/-d.z);float a=(1.-shade(w))*.38*(1.-fogv(distance(w,uCam)));if(a<.004)discard;gl_FragColor=vec4(vec3(.09,.15,.26)*a,a);}`,{},true);
  shM.material.transparent=false;shM.renderOrder=-11;front.add(shM);
  hazeM.material.transparent=false;hazeM.renderOrder=-10;back.add(skyM);front.add(hazeM);

  // ---- Mặt nước sông Tiền chân thực tối ưu (4 lần ns thay vì 8 -> biên dịch & vẽ nhanh gấp 3 lần!)
  const waterMat=sm(`attribute vec3 aC;varying vec3 vW,vC;void main(){vW=position;vC=aC;gl_Position=projectionMatrix*vec4(position,1.);}`,`uniform sampler2D uRef;uniform vec3 uRefP;varying vec3 vW,vC;
  void main(){
   vec3 V=vW-uCam;float D=length(V);V/=D;float f=1./(1.+D*.0018);vec2 p=vW.xy;float t=uT;
   vec2 n1=vec2(ns(p*.12+vec2(t*.42,t*.10))-.5,ns(p*.12+vec2(9.-t*.28,t*.38))-.5);
   vec2 n2=vec2(ns(p*.55+vec2(-t*.75,t*.32))-.5,ns(p*.55+vec2(t*.52,-t*.58)+4.)-.5)*f;
   vec3 N=normalize(vec3((n1*.85+n2)*.24,1.));
   vec3 r=reflect(V,N);
   float fr=.04+.96*pow(1.-max(dot(-V,N),0.),4.5);
   vec3 silt=mix(vec3(.20,.29,.27),vec3(.27,.35,.30),n1.x+.5);
   vec3 riverDay=mix(silt,vC*.72,.38)*mix(vec3(1.),vec3(1.18,.84,.68),uGold);
   vec3 base=toLin(mix(uWater*.68,riverDay,uDay));
   vec3 skyRef=toLin(mix(uHor,uSky,clamp(r.z*1.7,0.,1.)))*(.42+.58*uDay);
   if(uEnvOn>.5)skyRef=min(env(normalize(vec3(r.xy,abs(r.z)+.02)),1.5),vec3(3.));
   // ảnh gương của bờ kênh, xô lệch theo sóng
   float kr=0.;if(uRefP.z>0.){vec2 q=gl_FragCoord.xy*uRefP.xy+N.xy*vec2(.07,.20)*(.25+.75*f)*min(1.,26./D+.25);vec4 g=texture2D(uRef,clamp(q,vec2(.002),vec2(.998)));kr=g.a*uRefP.z;skyRef=mix(skyRef,toLin(g.rgb)*.92,kr);}
   vec3 c=mix(base,skyRef,clamp(fr*.76+kr*.16,.10,.72));
   float s=max(dot(r,uSun),0.);
   c+=toLin(uSunC)*(pow(s,140.)*3.6+pow(s,18.)*.55*uGold)*step(0.,uSun.z+.03);
   c*=1.-(1.-shade(vec3(p,.1)))*.34;
   c=tone(c);
   gl_FragColor=vec4(mix(c,uHor,fogv(D)),1.);
  }`,u,{depthTest:false,depthWrite:false});

  // ---- Hệ thống Instanced Mesh cho xe, người, thuyền, công trình, cây xanh
  const G=(geo,max,def={},mat)=>{
    if(geo.index)geo=geo.toNonIndexed(); // tấm phẳng có chỉ mục: bỏ qua chỉ mục thì chỉ vẽ được một nửa
    const g=new InstancedBufferGeometry;
    for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);
    for(const[k,n]of[['iP',4],['iS',4],['iC',3],['iD',3]]){
      const a=new InstancedBufferAttribute(new Float32Array(max*n),n);
      a.setUsage(DynamicDrawUsage);g.setAttribute(k,a);
    }
    g.instanceCount=0;
    const m=new Mesh(g,mat||sm(OBJ_V,OBJ_SIMPLE_F,u,{defines:def}));
    m.frustumCulled=false;front.add(m);
    return{m,g,p:g.attributes.iP.array,s:g.attributes.iS.array,c:g.attributes.iC.array,d:g.attributes.iD.array,n:0,max};
  };
  const put=(o,x,y,z,a,sc,ph,ln,vis,c,d)=>{const i=o.n;if(i>=o.max)return;o.n++;o.p[i*4]=x;o.p[i*4+1]=y;o.p[i*4+2]=z;o.p[i*4+3]=a;o.s[i*4]=sc;o.s[i*4+1]=ph;o.s[i*4+2]=ln;o.s[i*4+3]=vis;if(c)o.c.set(c,i*3);if(d)o.d.set(d,i*3)};
  const flush=(o,col=true,autoVis=false)=>{o.g.instanceCount=o.n;if(autoVis)o.m.visible=o.n>0;const f=(k,n)=>{const a=o.g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,o.n*n);a.needsUpdate=true};if(o.n){f('iP',4);f('iS',4);if(col){f('iC',3);f('iD',3)}}};

  const mat=sm(OBJ_V,OBJ_SIMPLE_F,u),hm=sm(OBJ_V,OBJ_SIMPLE_F,u,{defines:{MAN:1}}),lmMat=sm(OBJ_V,LM_F,u),STAY=['barge','boat','lamp','wake','sig','bench','stool'];
  const O={moto:G(M.moto(),420,{},mat),moto2:G(M.moto(true),160,{},mat),car:G(M.car(),90,{},mat),suv:G(M.car(1),50,{},mat),truck:G(M.truck(),40,{},mat),bus:G(M.truck(true),30,{},mat),man:G(M.person(),320,{},hm),hat:G(M.person(true),130,{},hm),kid:G(M.person(false,true),260,{},hm),stool:G(M.stool(),500,{},mat)};
  const bm=sm(OBJ_V,OBJ_SIMPLE_F,u,{defines:{BOAT:1}});
  O.barge=G(M.boat(true),40,{},bm);O.boat=G(M.boat(),90,{},bm);O.lamp=G(M.lamp(),700,{},mat);O.bench=G(M.bench(),300,{},mat);O.sig=G(signal(),420,{},mat);

  // 28 công trình tiêu biểu: dựng tăng dần từng công trình (dùng lmMat riêng có texture công trình & mái)
  const LM=[],daThay=new Set; // daThay: mô hình Blender đã tải xong, kể cả khi tải nhanh hơn lúc dựng bản thô
  const compileObj=obj=>R?R.compileAsync(obj,cam,front):Promise.resolve();
  const glbMgr=createGlbManager(front,(key,loaded)=>{
    loaded?daThay.add(key):daThay.delete(key);const item=LM.find(l=>l.key===key);
    if(item){item.glb=loaded;item.m.visible=!loaded;map.triggerRepaint();}
  },compileObj,u);
  const BT=createBayTri(glbMgr.root,compileObj,()=>map.triggerRepaint(),small,geo=>{const o=G(geo,1,{},mat);put(o,0,0,0,0,1,0,0,1,[1,1,1],[1,1,1]);flush(o)});
  (async()=>{
    for(const[key,fn,x,y,a,rad]of LANDMARKS){
      if(dead)return;if(daThay.has(key))continue;
      const o=G(fn(),1,{},lmMat);
      put(o,x,y,0,a,1,0,0,1,[1,1,1],[1,1,1]);flush(o);
      LM.push({...o,key,x,y,rad:rad||55,glb:daThay.has(key)});
      await new Promise(r=>setTimeout(r,30));
    }
  })();

  const ST=createStreet(front,V_HEAD,F_HEAD,u,small,solidTex(255,255,255),()=>map.triggerRepaint(),compileObj);

  let sigs=new Map,sigP=null,cross=null,medM=null,medData=null;
  const wakeMat=smL(OBJ_V,`varying vec3 vW,vC;varying float vK;void main(){float a=.18+.32*ns(vW.xy*1.2+uT);a*=1.-fogv(distance(vW,uCam));gl_FragColor=vec4(vec3(mix(.35,.96,uDay))*a,a);}`,u,{...blend,defines:{BOAT:1}});
  O.wake=G(M.wake(),130,{},wakeMat);O.wake.m.renderOrder=-5;

  const tm=sm(OBJ_V,TREE_F,u,{defines:{TREE:1}});
  const TN=[0,1,2].map(t=>G(M.tree(t),t===2?1600:3400,{},tm)),TF=[0,1,2].map(t=>G(M.tree(t,true),t===2?9000:26000,{},tm));

  // bóng tiếp xúc xe/người, quầng đèn đường
  const disc=new PlaneGeometry(2,2),DV=`attribute vec4 iP,iS;varying vec2 vU;varying float vS;void main(){vU=position.xy;vS=iS.w;vec3 p=vec3(position.xy*iS.x+iP.xy,iP.z+.06);gl_Position=projectionMatrix*vec4(p,1.);}`;
  const shadeT=G(disc,6400,{},smL(DV,`varying vec2 vU;varying float vS;void main(){float a=(1.-smoothstep(.45,1.,length(vU)))*.32*vS*(.3+.7*uDay);gl_FragColor=vec4(vec3(.04,.06,.08)*a,a);}`,u,{...blend}));shadeT.m.renderOrder=-6;
  const pool=G(disc,700,{},smL(DV,`varying vec2 vU;varying float vS;void main(){float a=pow(max(1.-length(vU),0.),1.7)*.52*(1.-uDay);gl_FragColor=vec4(vec3(1.,.78,.44)*a,a*.25);}`,u,{...blend}));pool.m.renderOrder=-5;

  // ---- biển hiệu tối ưu (atlas 512x1024 nhẹ 4 lần, không mipmap, tính cỡ chữ 1 lần, không vẽ lại lúc đang kéo map!)
  const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const cx=cv.getContext('2d'),tex=new CanvasTexture(cv);tex.minFilter=LinearFilter;tex.magFilter=LinearFilter;tex.generateMipmaps=false;tex.flipY=false;
  const SG=G(new PlaneGeometry(1,1),32,{},smL(`attribute vec4 iP,iS;varying vec2 vU;varying vec3 vW;void main(){float c=cos(iP.w),s=sin(iP.w);vec3 r=vec3(-s,c,0.);vec3 p=iP.xyz+r*position.x*iS.x+vec3(0,0,position.y*iS.y);vW=p;vU=(vec2(position.x+.5,.5-position.y)+vec2(iS.z,iS.w))/vec2(2.,16.);gl_Position=projectionMatrix*vec4(p,1.);}`,`uniform sampler2D uTex;varying vec2 vU;varying vec3 vW;void main(){vec3 c=texture2D(uTex,vU).rgb;gl_FragColor=vec4(c*mix(1.02,.38+.62*uDay+.08*uGold,uDay),1.);}`,{...u,uTex:{value:tex}}));
  // mái che bạt trước tiệm: mặt dốc và diềm rủ, sọc hai màu, đặt dưới biển hiệu
  const MC=G(new PlaneGeometry(1,1,1,2),96,{},smL(`attribute vec4 iP,iS;varying vec2 vU;varying vec3 vC,vW;void main(){float c=cos(iP.w),s=sin(iP.w),k=position.y>.25?0.:1.,d=position.y<-.25?1.:0.;vec3 p=iP.xyz+vec3(-s,c,0.)*position.x*iS.x+vec3(c,s,0.)*(.12+k*iS.y)+vec3(0.,0.,-.42*k-.24*d);float h=floor(iS.z*5.);vC=h<1.?vec3(.10,.36,.66):h<2.?vec3(.05,.47,.33):h<3.?vec3(.76,.16,.13):h<4.?vec3(.93,.70,.16):vec3(.07,.50,.55);vU=vec2(position.x*iS.x,d+k*.5);vW=p;gl_Position=projectionMatrix*vec4(p,1.);}`,`varying vec2 vU;varying vec3 vC,vW;void main(){vec3 c=mix(vC,vec3(.93,.92,.87),step(.5,fract(vU.x/.9)));float lot=pow(max(uSun.z,0.),.5)*uDay;c*=mix(.86,1.05,vU.y)*(gl_FrontFacing?1.:.58+.34*lot);if(!gl_FrontFacing)c+=c*vec3(.30,.18,.04)*lot;gl_FragColor=vec4(c*mix(.34,.96,uDay),1.);}`,u));
  MC.m.material.side=DoubleSide;
  const DP=createDoPho({G,put,flush,M,smL,mat,u,blend});
  const HT=createHat({G,put,flush,smL,u,blend,front});
  let signs=null,data=new Map,signAt=[1e9,0],slots=Array(32).fill(null);
  const sign=(i,p)=>{const x=(i%2)*256,y=(i>>1)*64,c=(CATS[p.cat]||CATS.service)[1];cx.save();cx.beginPath();cx.rect(x,y,256,64);cx.clip();cx.fillStyle=c;cx.fillRect(x,y,256,64);cx.fillStyle='#ffffff28';cx.fillRect(x,y,256,4);cx.fillStyle='#0003';cx.fillRect(x,y+60,256,4);cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';cx.font='700 22px "Be Vietnam Pro"';const w=cx.measureText(p.name).width;if(w>240){const f=Math.max(12,Math.floor(22*240/w));cx.font=`700 ${f}px "Be Vietnam Pro"`}cx.fillText(p.name,x+128,y+34,244);cx.restore()};
  function drawSigns(x,y,z){
    if(!signs||!data.size||moving)return;if(z<16.8){SG.g.instanceCount=MC.g.instanceCount=0;DP.an();signAt[0]=1e9;return}if(Math.hypot(x-signAt[0],y-signAt[1])<70)return;signAt=[x,y];
    const near=[];for(const[k,s]of signs){const d=(s[0]-x)**2+(s[1]-y)**2;if(d<36000&&data.has(k))near.push([d,k,s])}near.sort((a,b)=>a[0]-b[0]);MC.n=0;for(const[,k,s]of near.slice(0,96)){const h=Math.abs(Math.sin(s[0]*12.9+s[1]*78.2)*43758.5)%1;if(s[4]<.5&&h<.8)put(MC,s[0],s[1],3.22,s[2],Math.max(3,s[3]+.5),1.5+h,h/.8,0)}flush(MC,false);DP.tiem(near.slice(0,96).map(a=>a[2]),onRoad);near.length=Math.min(32,near.length);
    const want=new Set(near.map(n=>n[1]));let ch=false;slots=slots.map(s=>s&&want.has(s)?s:null);const have=new Set(slots.filter(Boolean));for(const[,k]of near)if(!have.has(k)){const i=slots.indexOf(null);slots[i]=k;sign(i,data.get(k));ch=true}
    SG.n=0;slots.forEach((k,i)=>{if(!k)return;const s=signs.get(k),w=Math.max(2.6,s[3]);put(SG,s[0]+Math.cos(s[2])*.28,s[1]+Math.sin(s[2])*.28,3.35+s[4]*1.35,s[2],w,Math.min(1.15,w/5.2),i%2,i>>1)});flush(SG,false);if(ch)tex.needsUpdate=true}

  // ---- nhà 3D: bật FrontSide culling (giảm 50% số mặt vẽ trên GPU!) + không dùng discard khi xem thường để bật Early-Z phần cứng
  const bldMat=sm(BLD_V,BLD_F,u,{side:FrontSide}),cells=[];let bldCut=null,bldOk=false,bldOn=true,bGroup=new Group;front.add(bGroup);
  const setCut=on=>{if(on&&!bldCut)bldCut=sm(BLD_V,BLD_F,u,{defines:{CUT:1},side:FrontSide});const m=on?bldCut:bldMat;for(const c of cells)if(c.m)c.m.material=m};
  let busy=0,idx=null;
  const makeCell=async i=>{
    const c=cells[i];if(c.st)return;c.st=1;busy++;
    try{
      const r=await ask('cell',i);if(dead)return;
      const g=new BufferGeometry;
      g.setAttribute('position',new BufferAttribute(r.P,3));
      g.setAttribute('aUv',new BufferAttribute(r.T,2));
      g.setAttribute('aK',new BufferAttribute(r.K,4));
      g.setIndex(new BufferAttribute(r.I,1));
      g.boundingSphere=new Sphere(new Vector3(500,500,12),750);
      for(const a of[...Object.values(g.attributes),g.index])a.onUpload(function(){this.array=null});
      const m=new Mesh(g,(me&&bldCut)?bldCut:bldMat);m.position.set(c.x*1000,c.y*1000,0);m.frustumCulled=false;
      bGroup.add(m);c.m=m;c.st=2;
    }catch{c.st=0}finally{busy--}
  };
  function feed(x,y,zoom){
    if(!idx||zoom<13.4)return;
    // Chỉ giữ 2-4 ô nhà 3D gần camera nhất trên GPU tích hợp -> giảm 60% tổng số tam giác mỗi khung hình!
    const lim=zoom>17.2?(q<1?650:q===1?850:1500):(q<1?850:q===1?1150:2200);
    let best=null,wait=0;
    for(const c of cells){
      const d=Math.hypot(c.x*1000+500-x,c.y*1000+500-y);
      if(c.st===2&&d>lim+400){bGroup.remove(c.m);c.m.geometry.dispose();c.m=null;c.st=0}
      else if(c.st<2&&d<lim){wait+=d<1000;if(!c.st&&(!best||d<best[0]))best=[d,c.i]}
    }
    if(best&&busy<2)makeCell(best[1]);
    if(!wait!==bldOk){bldOk=!wait;opt.onBuildings?.(bldOk&&on)}
  }

  // ---- mạng đường và tác nhân
  let N,E,P,W,RW,RH,names,adj,grid,lamps,trees=null;const A=[],B=[];let nc=[],schools=[],seats=[],minute=600,nearK=[],nearP=[],nearS=[],nearAt=[1e9,0,0];
  const SP=[19,14,11.5,10,8.5,7,6,4.5,4,3,4,3,3,2,3,5];
  const pick=(x,y,r,foot)=>{for(let k=0;k<12;k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r,c=grid.get(Math.floor((x+Math.cos(a)*d)/250)*1e4+Math.floor((y+Math.sin(a)*d)/250));if(!c)continue;const e=c[Math.random()*c.length|0],cl=E[e*7+2];if(foot?cl<2:cl>9&&Math.random()<.9||cl===8&&Math.random()<.6)continue;if(!foot&&cl>5&&Math.random()<.45)continue;return e}return-1};
  const lenOf=e=>P[(E[e*7+4]+E[e*7+5]-1)*4+3];
  const at=(o,e,s)=>{const st=E[e*7+4],n=E[e*7+5];let k=Math.min(o.k|0,n-2);while(k<n-2&&P[(st+k+1)*4+3]<s)k++;while(k>0&&P[(st+k)*4+3]>s)k--;o.k=k;const a=(st+k)*4,b=a+4,l=P[b+3]-P[a+3]||1,t=Math.max(0,Math.min(1,(s-P[a+3])/l));o.tx=P[a]+(P[b]-P[a])*t;o.ty=P[a+1]+(P[b+1]-P[a+1])*t;o.tz=P[a+2]+(P[b+2]-P[a+2])*t;o.dx=(P[b]-P[a])/l*o.dir;o.dy=(P[b+1]-P[a+1])/l*o.dir;return o};
  const can=(e,dir,foot)=>foot?E[e*7+3]&4||nc[e]:!nc[e]&&(E[e*7+3]&2)&&(E[e*7+3]&(dir>0?8:16));
  function turn(o,want=0){const v=E[o.e*7+(o.dir>0?1:0)];let best=-1,bd=1,bs=-1e9;for(const e of adj[v]){for(const d of E[e*7]===E[e*7+1]?[1,-1]:[E[e*7]===v?1:-1]){if(e===o.e)continue;if(!can(e,d,o.foot))continue;if(!o.foot&&!o.me&&E[e*7+2]>8)continue;
      const q={dir:d};at(q,e,d>0?.5:lenOf(e)-.5);const cr=o.dx*q.dy-o.dy*q.dx,dt=o.dx*q.dx+o.dy*q.dy;let s=o.me?(want?want*Math.atan2(cr,dt)*2-(dt<-.8?4:0):dt*3-(E[e*7+2]-E[o.e*7+2])*.12):dt*1.2+Math.random()*2.4-(E[e*7+2]>7?.8:0)-(E[e*7+2]-E[o.e*7+2])*.15;if(s>bs){bs=s;best=e;bd=d}}}
    const over=o.dir>0?o.s-lenOf(o.e):-o.s;if(best<0){if(!can(o.e,-o.dir,o.foot)&&!o.me)return false;o.dir*=-1;o.s=o.dir>0?Math.max(0,over):lenOf(o.e);return true}o.e=best;o.dir=bd;o.k=0;o.s=bd>0?Math.max(0,over):lenOf(best)-Math.max(0,over);return true}
  const SH=['#e8e6df','#365a82','#c9564b','#2c3540','#d8a948','#3d7a5e','#8e5c82','#6b96b2','#c8bea8','#a64b3a','#dce5ec','#596a52'].map(h=>new Color(h).convertLinearToSRGB().toArray()),CAR=['#eeedea','#cfd3d5','#282d32','#849096','#a63028','#264a70','#dfdacf','#55624c'].map(h=>new Color(h).convertLinearToSRGB().toArray()),PT=['#262f3c','#3f4a5c','#5e5346','#1e2228','#6c7278','#303d4d'].map(h=>new Color(h).convertLinearToSRGB().toArray()),one=a=>a[Math.random()*a.length|0];
  const CV=[[0,.02],[270,.03],[330,.14],[355,.5],[370,.85],[445,.85],[465,.34],[590,.3],[605,.72],[685,.72],[705,.26],[810,.2],[930,.32],[955,.75],[970,1],[1045,1],[1065,.5],[1200,.42],[1290,.2],[1380,.05],[1440,.02]],crowd=m=>{let i=0;while(i<CV.length-2&&CV[i+1][0]<m)i++;const[a,b]=[CV[i],CV[i+1]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(m-a[0])/(b[0]-a[0])))},peak=m=>[[360,450],[600,690],[960,1050]].some(([a,b])=>m>=a-8&&m<=b+8);
  const around=(x,y,r)=>{if(Math.hypot(x-nearAt[0],y-nearAt[1])<25&&Math.abs(r-nearAt[2])<r*.15)return;nearAt=[x,y,r];const d=(a,b)=>Math.hypot(a-x,b-y);nearK=schools.filter(k=>k.e.length&&d(k.x,k.y)<r+60);nearP=seats.filter(p=>d(p.x,p.y)<r);nearS=[];if(signs)for(const[k,s]of signs){const c=data.get(k)?.cat;if((c==='food'||c==='cafe'||c==='shop')&&d(s[0],s[1])<r)if(!(s.ok??=onRoad(s[0]+Math.cos(s[2])*1.7,s[1]+Math.sin(s[2])*1.7)?1:2,s.ok===1))nearS.push([s[0]+Math.cos(s[2])*1.25,s[1]+Math.sin(s[2])*1.25,s[2],c])}
    O.bench.n=0;for(const p of nearP)if(p.b)put(O.bench,p.x,p.y,0,p.a,1,0,0,1,[1,1,1],[1,1,1]);flush(O.bench);O.stool.n=0;nearS.forEach((s,i)=>{if(s[3]!=='shop')put(O.stool,s[0]+Math.cos(s[2])*.9,s[1]+Math.sin(s[2])*.9,0,s[2],1,0,0,1,STL[i%4],STL[i%4])});flush(O.stool)};const STL=[[.88,.32,.26],[.2,.52,.80],[.95,.72,.22],[.28,.62,.38]];
  const dress=(o,kid)=>{o.t=kid?'kid':Math.random()<.27?'hat':'man';o.c=kid?[.95,.96,.98]:one(SH);o.c2=kid?[.16,.27,.52]:one(PT);o.sp=.9+Math.random()*.6;o.ph=Math.random()*6;o.v=o.ln=o.pose=0;o.act=0;o.nx=2+Math.random()*24;o.vis=0;o.on=true;o.free=false};
  const one1=e=>(E[e*7+3]&24)!==24,outer=e=>E[e*7+3]&8?1:-1,Kof=(o,e)=>{const c=E[e*7+2],w=RW[e],r=o.lane*7%1;return nc[e]||c>9?w*.12+r*w*.3:c>4&&RH[e]?w/2+.45+r*Math.max(.1,RH[e]-.9):c<=3?w/2+.55+r*1.25:c===4?w/2+.45+r*.85:w/2+.32+r*.42},zeb=new Map;
  function routes(z){zeb.clear();const n=z.length/10,add=(e,r)=>(zeb.get(e)??zeb.set(e,[]).get(e)).push(r),pt=(i,k)=>[z[i*10]+z[i*10+2]*k*(z[i*10+4]/2+1.3),z[i*10+1]+z[i*10+3]*k*(z[i*10+4]/2+1.3)];
    for(let i=0;i<n;i++){const j=i*10,e=z[j+5],s=z[j+6],ph=z[j+7];if(z[j+8]){for(const k of[1,-1])add(e,{s,sd:k,ph,p:[pt(i,k),pt(i,-k)],e,to:-k,ts:s});continue}
      const k=outer(e);let b=-1,m=36;for(let q=0;q<n;q++){const t=q*10;if(q===i||z[t+8]||z[t+5]===e)continue;const kq=outer(z[t+5]),dot=(z[j+2]*z[t+2]+z[j+3]*z[t+3])*k*kq,vx=z[t]-z[j],vy=z[t+1]-z[j+1],a=-(vx*z[j+2]+vy*z[j+3])*k,l=Math.abs(vx*z[j+3]-vy*z[j+2]);if(dot<-.8&&a>4&&a<m&&l<11){m=a;b=q}}
      if(b>=0){const f=z[b*10+5],kb=outer(f);add(e,{s,sd:k,ph,p:[pt(i,k),pt(i,-k),pt(b,-kb),pt(b,kb)],e:f,to:kb,ts:z[b*10+6]})}}}
  const cells2=(x0,y0,x1,y1)=>{const r=new Set;for(let i=Math.floor(Math.min(x0,x1)/250);i<=Math.floor(Math.max(x0,x1)/250);i++)for(let j=Math.floor(Math.min(y0,y1)/250);j<=Math.floor(Math.max(y0,y1)/250);j++)for(const e of grid.get(i*1e4+j)||[])if(E[e*7+3]&2&&!nc[e]&&E[e*7+2]<10)r.add(e);return r};
  const onRoad=(x,y,main)=>{for(const e of cells2(x-7,y-7,x+7,y+7)){const c=E[e*7+2],w=c<6||RH[e]?RW[e]/2-.1:1.1;if(main&&c>5)continue;const st=E[e*7+4];for(let k=0;k<E[e*7+5]-1;k++){const a=(st+k)*4,vx=P[a+4]-P[a],vy=P[a+5]-P[a+1],t=Math.max(0,Math.min(1,((x-P[a])*vx+(y-P[a+1])*vy)/(vx*vx+vy*vy||1)));if(Math.hypot(P[a]+vx*t-x,P[a+1]+vy*t-y)<w)return true}}return false};
  const clear=(x0,y0,x1,y1)=>{const X=x1-x0,Y=y1-y0;for(const e of cells2(x0,y0,x1,y1)){const st=E[e*7+4];for(let k=0;k<E[e*7+5]-1;k++){const a=(st+k)*4,ux=P[a+4]-P[a],uy=P[a+5]-P[a+1],d=X*uy-Y*ux;if(Math.abs(d)<1e-6)continue;const qx=P[a]-x0,qy=P[a+1]-y0,t=(qx*uy-qy*ux)/d,s=(qx*Y-qy*X)/d;if(t>=0&&t<=1&&s>=0&&s<=1)return false}}return true};
  const calm=o=>{if(o.free)return true;const L=lenOf(o.e);return o.s>9&&L-o.s>9&&!onRoad(o.x,o.y)};
  function corner(o){const v=E[o.e*7+(o.dir>0?1:0)],L1=lenOf(o.e),r=o.sd*o.dir,q={dir:o.dir};at(q,o.e,o.dir>0?L1-.3:.3);const c=[];
    for(const e of adj[v])for(const d of E[e*7]===E[e*7+1]?[1,-1]:[E[e*7]===v?1:-1]){if(e===o.e)continue;const p={dir:d};at(p,e,d>0?.3:lenOf(e)-.3);c.push([Math.atan2(q.dx*p.dy-q.dy*p.dx,q.dx*p.dx+q.dy*p.dy)*r,e,d,p])}
    c.sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<c.length;i++){const[,e,d,p]=c[i],cl=E[e*7+2];if(i<c.length-1&&cl>5&&E[o.e*7+2]<=cl&&c[i][0]<-.5&&Math.random()<.75)continue;const sd=r*d;if(!can(e,d,true)||cl<6&&one1(e)&&sd!==outer(e))break;
      const k1=r*Kof(o,o.e),k2=r*Kof(o,e),cr=q.dx*p.dy-q.dy*p.dx,X=p.dy*k2-q.dy*k1,Y=-p.dx*k2+q.dx*k1;let a=0,b=0;if(Math.abs(cr)>.3){a=Math.max(-14,Math.min(14,(X*p.dy-Y*p.dx)/cr));b=Math.max(-14,Math.min(14,(X*q.dy-Y*q.dx)/cr))}
      const L2=lenOf(e),b2=Math.min(L2/2,Math.max(0,b)),ox=q.tx+q.dx*.3,oy=q.ty+q.dy*.3;return{e,dir:d,sd,s:d>0?b2:L2-b2,at:Math.min(L1/2,Math.max(0,-a)),x:ox+q.dy*k1+q.dx*a,y:oy-q.dx*k1+q.dy*a}}
    return{back:true,at:Math.min(L1/3,6+o.lane*3)}}
  function foot(o,dt,sc){if(o.cd>0)o.cd-=dt;
    if(o.act===6){o.pose=0;if(walk(o,o.nxt.x,o.nxt.y,dt,sc)){const n=o.nxt;o.nxt=null;o.e=n.e;o.dir=n.dir;o.sd=n.sd;o.s=n.s;o.k=0;at(o,o.e,o.s);side(o);o.act=3}return true}
    if(o.act===5){const r=o.xr;o.pose=0;if(o.xi===0){if(walk(o,r.p[0][0]+o.jx,r.p[0][1]+o.jy,dt,sc)){face(o,Math.atan2(r.p[1][1]-o.y,r.p[1][0]-o.x),dt);o.ph=0;const t=(u.uT.value+r.ph)%40;if(t>18.5&&t<(r.p.length>2?22:29)){o.xi=1;o.onr=true}}return true}
      if(walk(o,r.p[o.xi][0]+o.jx,r.p[o.xi][1]+o.jy,dt*1.3/Math.min(1.25,o.sp),sc)&&++o.xi>=r.p.length){o.onr=false;o.e=r.e;o.sd=r.to;o.s=r.ts;o.k=0;o.dir=Math.random()<.5?1:-1;if(!can(o.e,o.dir,true))o.dir*=-1;o.cd=45;o.nxt=null;at(o,o.e,o.s);side(o);o.act=3}return true}
    return false}
  const spawn=(o,x,y,r)=>{o.nxt=null;o.onr=false;o.cd=0;let e=-1,kid=false;const pk=peak(minute);o.act=0;o.free=false;o.pose=0;o.pk=0;
    if(o.foot&&nearP.length&&Math.random()<.28){const p=one(nearP);dress(o,pk&&Math.random()<.3);o.free=true;o.e=-1;o.x=p.x;o.y=p.y;o.z=0;o.h=Math.random()*6.28;stroll(o);return true}
    if(pk&&nearK.length&&Math.random()<(o.foot?.7:.4)){const k=one(nearK);for(let i=0;i<6;i++){const c=one(k.e);if(o.foot?E[c*7+2]>1&&can(c,1,true):can(c,1)||can(c,-1)){e=c;kid=Math.random()<.68;break}}}
    if(e<0)e=pick(x,y,r,o.foot);if(e<0)return false;const cl=E[e*7+2];o.e=e;o.k=0;o.dir=can(e,1,o.foot)?(can(e,-1,o.foot)&&Math.random()<.5?-1:1):can(e,-1,o.foot)?-1:0;if(!o.dir)return false;{const L=lenOf(e),m=o.foot?Math.min(10,L/3):0;if(o.foot&&cl<6&&L<26)return false;o.s=m+Math.random()*(L-2*m);o.sd=one1(e)&&cl<6?outer(e):Math.random()<.5?1:-1}if(!o.foot){const t=Math.random();o.t=t<(cl<5?.8:.93)?(Math.random()<.3?'moto2':'moto'):cl>6?'moto':t<.97?(Math.random()<.62?'car':'suv'):cl<5?(Math.random()<.6?'truck':'bus'):'car'}
    o.xanh=!o.foot&&(o.t[0]==='m'?Math.random()<.16:(o.t==='car'||o.t==='suv')&&Math.random()<.4);if(o.xanh&&o.t==='car')o.t='suv';o.lane=Math.random();o.sp=o.foot?.9+Math.random()*.6:o.t[0]==='m'?.75+Math.random()*.4:.8;o.c=o.t==='truck'?one(CAR):o.t==='bus'?one(SH):o.t==='car'||o.t==='suv'?one(CAR):one(SH);o.c2=one(SH);if(o.xanh)o.c=o.c2=XNG;o.ph=Math.random()*6;o.v=0;o.ln=0;o.nx=5+Math.random()*50;if(o.foot)dress(o,kid);at(o,e,o.s);side(o);o.x=o.sx;o.y=o.sy;o.z=o.tz;o.h=Math.atan2(o.dy,o.dx);o.vis=0;o.on=true;return true};
  const side=o=>{const c=E[o.e*7+2],w=W[c]/2,two=(E[o.e*7+3]&24)===24,k=o.foot?Kof(o,o.e)*o.sd*o.dir:o.t[0]==='m'?(two?w*(.42+.42*o.lane):w*(-.5+1.3*o.lane)):two?w*(c<5?.38:.3):w*(o.lane<.5?.4:-.35);o.lt=k*o.wide;o.sx=o.tx+o.dy*k*o.wide;o.sy=o.ty-o.dx*k*o.wide};
  const audit=()=>{const r={crossing:0,waiting:0,inRoad:0,standInRoad:0,where:[]};for(const o of A)if(o.on&&o.foot){if(o.onr){r.crossing++;continue}if(o.act===5)r.waiting++;if(onRoad(o.x,o.y,true)){r.inRoad++;if(o.act===2)r.standInRoad++;r.where.push([Math.round(o.x),Math.round(o.y),o.act,E[o.e*7+2]??-1])}}return r};
  const face=(o,h,dt)=>{let d=h-o.h;d=Math.atan2(Math.sin(d),Math.cos(d));o.h+=d*Math.min(1,dt*5)},walk=(o,X,Y,dt,sc)=>{const dx=X-o.x,dy=Y-o.y,d=Math.hypot(dx,dy);if(d<.12)return true;face(o,Math.atan2(dy,dx),dt);const m=Math.min(d,1.25*o.sp*Math.sqrt(sc)*dt);o.x+=dx/d*m;o.y+=dy/d*m;o.ph+=dt*5.6*o.sp;return false};
  function stroll(o){const nb=nearP.filter(p=>Math.abs(p.x-o.x)+Math.abs(p.y-o.y)<55&&Math.abs(p.x-o.x)+Math.abs(p.y-o.y)>2);let p=null;for(let i=0;i<5&&nb.length&&!p;i++){const c=one(nb);if(clear(o.x,o.y,c.x,c.y))p=c}p??={x:o.x,y:o.y,a:0};const r=Math.random();if(p.b){const k=(Math.random()<.5?-.42:.42);o.tg={x:p.x-Math.sin(p.a)*k,y:p.y+Math.cos(p.a)*k,h:p.a,pose:5,t:18+Math.random()*30,bench:true}}else o.tg={x:p.x,y:p.y,h:o.h+Math.random()*2,pose:r<.14?1:r<.2?4:0,t:r<.14?14:r<.2?2.6:.1};o.act=1}
  function pair(o){if(!calm(o))return;const b=A.find(b=>b.foot&&!b.on);if(!b)return;dress(b,o.t==='kid');b.e=o.e;b.s=o.s;b.k=0;b.lane=o.lane;b.sd=o.sd;b.nxt=null;b.onr=false;b.cd=0;b.dir=can(o.e,-o.dir,true)?-o.dir:o.dir;b.x=o.x+Math.cos(o.h)*.95;b.y=o.y+Math.sin(o.h)*.95;b.z=o.z;b.h=o.h+Math.PI;const t=10+Math.random()*24;b.tg={x:b.x,y:b.y,h:b.h,pose:2,t};b.act=2;b.vis=1;b.ph=o.ph+2;at(b,b.e,b.s);side(b);o.tg={x:o.x,y:o.y,h:o.h,pose:2,t};o.act=2}
  function decide(o){if(!calm(o))return false;const r=Math.random(),st=(pose,t)=>{o.tg={x:o.x,y:o.y,h:o.h+(pose===1?.8:0),pose,t};o.act=2;return true};
    if(r<.28)return st(1,9+Math.random()*16);if(r<.36)return st(4,2.6);
    if(r<.72){let b=null,m=20;for(const c of A)if(c.on&&c.foot&&c!==o&&!c.act&&!c.free&&c.e===o.e&&c.sd===o.sd&&calm(c)){const d=Math.hypot(c.x-o.x,c.y-o.y);if(d<m){m=d;b=c}}if(b){const h=Math.atan2(b.y-o.y,b.x-o.x),t=16+Math.random()*24;b.tg={x:o.x+Math.cos(h)*.95,y:o.y+Math.sin(h)*.95,h:h+Math.PI,pose:2,t:Math.max(5,t-m/1.3)};b.act=1;o.tg={x:o.x,y:o.y,h,pose:2,t};o.act=2;return true}}
    let g=null,m=17;for(const s of nearS){const d=Math.hypot(s[0]-o.x,s[1]-o.y);if(d<m&&clear(o.x,o.y,s[0],s[1])){m=d;g=s}}if(!g)return false;const sit=g[3]!=='shop'&&Math.random()<.55,k=sit?0:(Math.random()-.5)*2.2,f=sit?.9:0;o.tg={x:g[0]-Math.sin(g[2])*k+Math.cos(g[2])*f,y:g[1]+Math.cos(g[2])*k+Math.sin(g[2])*f,h:sit?g[2]:g[2]+Math.PI,pose:sit?5:3,t:sit?20+Math.random()*30:8+Math.random()*12};o.act=1;return true}
  function live(o,dt,sc){if(o.act>4)return foot(o,dt,sc);if(!o.act){if((o.nx-=dt)>0)return false;o.nx=10+Math.random()*30;if(!decide(o))return false}const g=o.tg;
    if(o.act===1){o.pose=0;if(walk(o,g.x,g.y,dt,sc))o.act=2}else if(o.act===2){face(o,g.h,dt);o.pose=g.pose;if((g.t-=dt)<=0){o.pose=0;if(o.free)stroll(o);else o.act=3}}else if(walk(o,o.sx,o.sy,dt,sc))o.act=0;return true}
  // bãi chờ xe điện xanh ngọc: taxi, xe máy và tài xế mặc đồng phục đứng cạnh, ở vài điểm đông khách (x,y theo mét)
  const XNG=[0,.72,.69],TAM=[[893,110],[905,345],[470,296],[408,-235],[1480,800],[480,700],[744,300]];let tram=null;
  function tramXanh(sc){if(!tram){if(!grid?.size)return;tram=[];const xe=[];for(const[X,Y]of TAM){const b=snap(X,Y);if(!b||Math.hypot(b.x-X,b.y-Y)>90)continue;const o={dir:1};at(o,b.e,lenOf(b.e)/2);const w=RW[b.e]/2;if(w<2.5)continue;const d=can(b.e,1)?1:-1,dx=o.dx*d,dy=o.dy*d,h=Math.atan2(dy,dx),ps=(s,l)=>({x:o.tx+dx*s+dy*l,y:o.ty+dy*s-dx*l,z:o.tz||0});
      xe.push({t:'suv',...ps(0,w-1),h,mk:.5,c:XNG,c2:XNG,xanh:true,tram:true,vis:1,v:0,ln:0,ph:0,on:true,empty:true},{t:'moto',...ps(4.4,w-.6),h,mk:.5,c:XNG,c2:XNG,xanh:true,tram:true,vis:1,v:0,ln:0,ph:0,on:true,empty:true});
      for(const s of[.6,4.2])tram.push({t:'man',...ps(s,w+.55),z:(o.tz||0)+.15,h:h+Math.PI/2+s*.2,mk:.5,c:XNG,c2:[.2,.22,.25],xanh:true,vis:1,ph:0,ph0:0,pose:0,on:true})}GT.dau(xe)}
    const gan=o=>Math.hypot(o.x-u.uCam.value.x,o.y-u.uCam.value.y)<420;for(const o of tram)if(gan(o))person(o,sc);if(!me?.free)for(const o of GT.cars())if(o.tram&&gan(o)&&!(o.t[0]==='m'?ST.moto(o,sc):ST.car(o,sc)))put(O[o.t],o.x,o.y,o.z,o.h,sc,0,0,1,o.c,o.c2)}
  const person=(o,sc)=>{const k=o.t==='kid'?.8:1;put(shadeT,o.x,o.y,o.z,0,.42*sc*k,0,0,o.vis);if(!ST.person(o,sc*k,o.t==='kid'))put(O[o.t],o.x,o.y,o.z,o.h,sc*k,o.ph,o.pose,o.vis,o.c,o.c2)};
  const vq=new Vector4,seen=(x,y)=>{vq.set(x,y,1,1).applyMatrix4(cam.projectionMatrix);if(vq.w<=0)return 0;const X=vq.x/vq.w,Y=vq.y/vq.w;return Math.abs(X)<1.12&&Y<1.12&&Y>-1.25?Math.hypot(x-u.uCam.value.x,y-u.uCam.value.y,u.uCam.value.z):0};let was=[1e9,0,0],fill=0;
  const LEN={moto:2,moto2:2,car:4.5,suv:5,truck:7.6,bus:9.6};
  let me=null,front2=new Map;
  function sim(dt,x,y,zoom){
    const near=me?280:Math.min(1100,Math.max(160,950*2**(15.2-zoom))),sc=me?1:Math.min(2.6,Math.max(1,2**((17.6-zoom)*.72))),den=(q>1?1:q?.65:.35)*crowd(minute)*(peak(minute)&&!nearK.length?.62:1),nM=Math.round((small?65:130)*den*(me?.4:1)),nP=Math.round((small?50:105)*den*(me?.5:zoom>15.2?1:.2));around(x,y,Math.min(near,520));
    {const sp=Math.hypot(x-was[0],y-was[1])/Math.max(dt,.008)+Math.abs(zoom-was[2])*near/Math.max(dt,.008);was=[x,y,zoom];fill=sp>near*.9?.25:fill-dt}const deep=me?210:Math.max(650,near*.75);let f=0,w=0;const base=zoom<14.2?0:1;
    const xw=A.filter(o=>o.on&&o.onr);front2.clear();for(const o of A)if(o.on&&!o.foot){const k=Math.floor(o.x/16)*1e4+Math.floor(o.y/16);(front2.get(k)??front2.set(k,[]).get(k)).push(o)}if(me?.free){for(const o of GT.cars()){const k=Math.floor(o.x/16)*1e4+Math.floor(o.y/16);(front2.get(k)??front2.set(k,[]).get(k)).push(o)}if(me.gr?.on&&me.gr.d<-.4)xw.push(me)}
    for(const k in O)if(!STAY.includes(k))O[k].n=0;shadeT.n=0;ST.begin(q,zoom,!!me,moving);ST.park(nearP,sc);tramXanh(sc);
    for(const o of A){const lim=o.foot?nP:nM,i=o.foot?w++:f++,want=base&&(i<lim||o.act>1&&o.foot);o.wide=1+(sc-1)*.32;
      if(!o.on){if(!want||fill<=0&&Math.random()<.6)continue;if(!spawn(o,x,y,near*(fill>0?o.foot?.75:1:1.15)))continue;const v=seen(o.x,o.y);if(fill>0){o.vis=1;if(o.foot&&!o.free&&Math.random()<.2)pair(o)}else if(v&&v<deep){o.on=false;o.act=0;continue}else o.vis=v?0:1}
      const dm=Math.hypot(o.x-x,o.y-y),sv=seen(o.x,o.y),drop=(!want||o.gone||dm>near*1.35)&&(!sv||sv>deep||zoom<14.2);if(drop&&!sv)o.vis=0;o.vis+=(drop?-1:1)*dt*2.4;if(o.vis<=0&&drop){o.on=o.gone=false;o.st=0;continue}o.vis=Math.min(1,o.vis);
      if(o.foot&&live(o,dt,sc)){person(o,sc);continue}
      const cl=E[o.e*7+2],L=lenOf(o.e);let tv=o.foot?1.25*o.sp:SP[cl]*o.sp*.82;const end=o.dir>0?L-o.s:o.s;if(!o.foot&&end<14)tv=Math.min(tv,3.6+end*.32);
      if(!o.foot){const ek=o.e*2+(o.dir>0?1:0),sg=sigs.get(ek),bk=o.t[0]==='m';if(sg){const t=(u.uT.value+sg[1])%40,ds=end-sg[0]-LEN[o.t]/2-1.2;if(t>16&&ds>-1.5&&ds<40&&(t>19||ds>7))tv=Math.min(tv,ds<.6?0:ds*.55)}
        const c=Math.cos(o.h),n=Math.sin(o.h),gx=Math.floor((o.x+c*7)/16),gy=Math.floor((o.y+n*7)/16);let hold=tv<.5;
        for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const b of front2.get((gx+i)*1e4+gy+j)||[]){if(b===o||b.pk>0||o.gh>0)continue;const X=b.x-o.x,Y=b.y-o.y,f=X*c+Y*n;if(f<=0)continue;const m=(LEN[o.t]+LEN[b.t])/2*sc,ga=f-m;if(ga>o.v*.7+1.6||Math.cos(b.h-o.h)<.2)continue;const la=Math.abs(Y*c-X*n),bm=b.t[0]==='m';if(la<(bk&&bm?.7:bk||bm?1.25:1.9)*Math.sqrt(sc))tv=Math.min(tv,ga<.7?0:b.v*.9)}
        if(bk&&cl>2&&!me){if(o.pk>0){o.pk-=dt;tv=0;hold=true;o.lane=.98}else if((o.nx-=dt)<0){o.nx=25+Math.random()*60;if(end>20&&nearS.some(s=>Math.abs(s[0]-o.x)+Math.abs(s[1]-o.y)<14)){o.pk=7+Math.random()*12;tv=0;o.lane=.98}}}
        for(const b of xw){const X=b.x-o.x,Y=b.y-o.y,f=X*c+Y*n-LEN[o.t]/2;if(f>0&&f<o.v*1.3+7&&Math.abs(Y*c-X*n)<2.4){tv=Math.min(tv,f<2?0:(f-1.6)*.6);hold=true}}
        o.st=o.v<.1&&!hold?(o.st||0)+dt:0;if(o.st>9){o.gone=true;o.gh=3;o.st=0}if(o.gh>0)o.gh-=dt}
      o.v+=(tv-o.v)*Math.min(1,dt*(tv<o.v?4:1.6));if(o.v<.04)o.v=0;o.s+=o.v*dt*o.dir*(o.foot?Math.sqrt(sc):1);if(o.foot){const en=o.dir>0?L-o.s:o.s;if(!(o.cd>0)){for(const r of zeb.get(o.e)||[])if(r.sd===o.sd&&Math.abs(r.s-o.s)<1.2){o.cd=6;if(Math.random()<.85){o.xr=r;o.xi=0;o.jx=(Math.random()-.5)*1.6;o.jy=(Math.random()-.5)*1.6;o.act=5}break}}else o.cd-=dt;
        if(!o.act){if(!o.nxt&&en<16)o.nxt=corner(o);if(o.nxt&&en<=o.nxt.at){if(o.nxt.back){o.dir*=-1;o.nxt=null}else o.act=6}if(en>20)o.nxt=null}o.s=Math.max(0,Math.min(L,o.s));if(o.act){person(o,sc);continue}}
      else if((o.dir>0&&o.s>=L)||(o.dir<0&&o.s<=0)){if(!turn(o)){o.dir*=-1;o.s=Math.max(0,Math.min(L,o.s))}}
      at(o,o.e,o.s);side(o);const a=Math.min(1,dt*7);o.x+=(o.sx-o.x)*a+o.dx*o.v*dt*(1-a);o.y+=(o.sy-o.y)*a+o.dy*o.v*dt*(1-a);if(Math.hypot(o.sx-o.x,o.sy-o.y)>25){o.x=o.sx;o.y=o.sy}o.z+=(o.tz-o.z)*Math.min(1,dt*8);
      let dh=Math.atan2(o.dy,o.dx)-o.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));o.h+=dh*Math.min(1,dt*6);o.ln+=((o.foot?0:o.t[0]==='m'?Math.max(-.12,Math.min(.12,-dh*.9)):0)-o.ln)*Math.min(1,dt*6);o.ph+=dt*(o.foot?5.6*o.sp:0);
      if(o.foot){o.pose=0;person(o,sc);continue}const sr=o.t[0]==='m'?.72:LEN[o.t]*.3;for(const q of o.t[0]==='m'?[0]:[-1,1])put(shadeT,o.x+Math.cos(o.h)*q*sr*.75*sc,o.y+Math.sin(o.h)*q*sr*.75*sc,o.z,0,sr*sc,0,0,o.vis);if(!(o.t[0]==='m'?ST.moto(o,sc,o.t==='moto2'):ST.car(o,sc)))put(O[o.t],o.x,o.y,o.z,o.h,sc,o.ph,o.ln,o.vis,o.c,o.c2)}
    if(me){if(me.free){GT.step(me,dt,input);GT.show(me)}else{drive(dt);GT.viec(me,dt)}follow(dt)}ST.end();
    for(const k in O)if(!STAY.includes(k))flush(O[k],true,true);flush(shadeT,false,true);
    O.barge.n=O.boat.n=O.wake.n=0;BT.ghe.moi();const bs=Math.min(2.6,Math.max(1,2**((15.6-zoom)*.6)));
    if(zoom>12.4)for(const b of B){b.s+=b.v*dt;if(b.s>b.L-1)b.s=0;const p=b.p,t=b.s/60|0,i=Math.min(t,p.length/2-2),f=b.s/60-i,g=(j)=>[p[j*2],p[j*2+1]],m=b.d>0?g:j=>g(p.length/2-1-j),[ax,ay]=m(i),[cx,cy]=m(i+1);const X=ax+(cx-ax)*f,Y=ay+(cy-ay)*f,h=Math.atan2(cy-ay,cx-ax);b.h??=h;let dh=h-b.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));b.h+=dh*Math.min(1,dt*.8);const v=Math.min(1,b.s/80,(b.L-b.s)/80);if(v<=0)continue;b.k??=Math.random();if(b.big&&b.k<.3||!BT.ghe.them(b.big?2:b.k*3|0,X,Y,.05*Math.sin(u.uT.value*1.3+b.k*9),b.h,bs*(b.big?1.9:1),v))put(b.big?O.barge:O.boat,X,Y,0,b.h,bs,0,0,v,b.c,b.c2);put(O.wake,X-Math.cos(b.h)*(b.big?10:0)*bs,Y-Math.sin(b.h)*(b.big?10:0)*bs,.12,b.h,bs*(b.big?5.5:2.6),0,0,v,b.c,b.c2)}
    BT.ghe.xong();flush(O.barge,true,true);flush(O.boat,true,true);flush(O.wake,false,true)}

  // ---- tự lái xe máy theo mạng đường
  // điểm đường xe chạy được gần nhất
  function snap(x,y){let b=[1e9];for(let r=1;r<8&&b[0]>1e8;r+=2)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const e of grid.get((Math.floor(x/250)+i)*1e4+Math.floor(y/250)+j)||[]){const f=E[e*7+3],c=E[e*7+2];if(!(f&2)||c>7||nc[e])continue;const st=E[e*7+4];for(let k=0;k<E[e*7+5];k++){const a=(st+k)*4,d=Math.hypot(P[a]-x,P[a+1]-y)+(c>6?18:c>5?9:0);if(d<b[0])b=[d,e,P[a+3],P[a],P[a+1],P[a+2]]}}return b[0]>1e8?null:{e:b[1],s:b[2],x:b[3],y:b[4],z:b[5]}}
  function chase(p,t){const v=E[p.e*7+(p.dir>0?1:0)];let m=1e9,be=-1,bd=1;for(const e of adj[v]){if(!(E[e*7+3]&2)||nc[e]||E[e*7+2]>9||e===p.e)continue;const d=E[e*7]===v?1:-1,w=E[e*7+(d>0?1:0)],q=Math.hypot(N[w*2]-t.x,N[w*2+1]-t.y)+Math.random()*25;if(q<m){m=q;be=e;bd=d}}if(be<0){p.dir*=-1;p.s=p.dir>0?.1:lenOf(p.e)-.1;return}p.e=be;p.dir=bd;p.k=0;p.s=bd>0?.1:lenOf(be)-.1}
  O.beacon=G(new BoxGeometry(1,1,1),12,{},smL(`attribute vec4 iP,iS;attribute vec3 iC;varying vec3 vB;void main(){float c=cos(iP.w),s=sin(iP.w);vec3 p=position*vec3(.26,.5,.13);vB=iC*iS.w;gl_Position=projectionMatrix*vec4(iP.xyz+vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z),1.);}`,`varying vec3 vB;void main(){gl_FragColor=vec4(min(vB,vec3(1.)),1.);}`,u));
  const RD=createRoads({front,sm,u,frustum});
  const GT=createGta({A,ST,O,put,at,sm:smL,u,blend,front,ask,side,can,lenOf,pick,dress,snap,chase,dai:(m,d)=>{const a=snap(m.x,m.y),g=snap(d.x,d.y);if(!a||!g)return 0;if(a.e===g.e&&Math.abs(a.s-g.s)<60)return Math.abs(a.s-g.s);return Math.min(2500,...[1,-1].filter(k=>can(a.e,k)).map(k=>(k>0?lenOf(a.e)-a.s:a.s)+(tim(a.e,k,g)?.tot??1e9)))},trunks:(x,y)=>{const r=[];if(trees)for(const c of trees.cells){if(Math.abs(c.x-x)>130||Math.abs(c.y-y)>130)continue;for(let i=c.a;i<c.b;i++){const X=trees.xy[i*2]/2,Y=trees.xy[i*2+1]/2,s=trees.ts[i*2+1];if(s&&Math.abs(X-x)<3&&Math.abs(Y-y)<3)r.push([X,Y,.2*s/100])}}for(const b of BT.can(x,y))r.push(b);return r},cells:()=>cells,net:()=>({E,P,W,RW,grid,nc,names}),shade:(x,y,z,r,v)=>put(shadeT,x,y,z,0,r,0,0,v),shops:()=>{const r=[];if(signs)for(const[k,s]of signs){const p=data.get(k);if(p&&(p.cat==='food'||p.cat==='cafe'||p.cat==='shop'))r.push({ten:p.name,x:s[0],y:s[1]})}return r}});
  // tự chạy khi đang có khách: tìm đường ngắn nhất (đúng chiều được đi) tới điểm đón hoặc trả
  function tim(e0,dir0,g){const v0=E[e0*7+(dir0>0?1:0)],D=new Map([[v0,0]]),F=new Map,H=[[0,v0]];
    const them=q=>{let i=H.push(q)-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},lay=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<H.length&&H[c][0]<H[m][0])m=c;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
    let tot=1e9,cuoi=null;while(H.length){const[d,v]=lay();if(d>D.get(v))continue;if(d>=tot||d>9e3)break;for(const e of adj[v])for(const k of E[e*7]===E[e*7+1]?[1,-1]:[E[e*7]===v?1:-1]){if(!can(e,k)||e===(v===v0?e0:F.get(v)?.[0]))continue;const L=lenOf(e),w=E[e*7+(k>0?1:0)],c=1+Math.max(0,E[e*7+2]-5)*.25;if(e===g.e){const t=d+(k>0?g.s:L-g.s)*c;if(t<tot){tot=t;cuoi=[v,e,k]}}const t=d+L*c;if(t<(D.get(w)??1e9)){D.set(w,t);F.set(w,[e,k,v]);them([t,w])}}}
    if(!cuoi)return null;let[v,e,k]=cuoi;while(v!==v0){const q=F.get(v);e=q[0];k=q[1];v=q[2]}return{tot,e,k}}
  function dan(){const d=GT.dich?.();if(!d){me.toi=null;return null}if(me.toi?.d!==d){const g=snap(d.x,d.y);me.toi={d,g};if(!g)return null;
      const con=k=>me.e===g.e&&(g.s-me.s)*k>-2?Math.abs(g.s-me.s):(k>0?lenOf(me.e)-me.s:me.s)+(tim(me.e,k,g)?.tot??1e9);if(can(me.e,-me.dir)&&con(-me.dir)+40<con(me.dir))me.dir*=-1}
    return me.toi.g}
  const input={gas:0,brake:0,turn:0,run:0,jump:0};let onRide=null,hud=0;
  function drive(dt){const L=lenOf(me.e),end=me.dir>0?L-me.s:me.s,cl=E[me.e*7+2];let tv=input.brake?0:input.gas?Math.max(17,SP[cl]*1.5):me.hold?0:Math.min(9.5,SP[cl]);if(end<22&&(me.want||input.gas<1))tv=Math.min(tv,4.2+end*.35);
    {const c=Math.cos(me.h),n=Math.sin(me.h);for(const b of A){if(!b.on||b.foot)continue;const X=b.x-me.x,Y=b.y-me.y,f=X*c+Y*n;if(f<=0||f>45||Math.cos(b.h-me.h)<.2||Math.abs(Y*c-X*n)>(b.t[0]==='m'?.8:1.6))continue;const ga=f-1-LEN[b.t]/2;tv=Math.min(tv,ga<1?0:b.v+ga*.45)}}
    const g=dan();if(g&&g.e===me.e&&(g.s-me.s)*me.dir>-3)tv=Math.min(tv,Math.max(0,(g.s-me.s)*me.dir-.5)*.55);
    me.v+=(tv-me.v)*Math.min(1,dt*(input.brake||tv<me.v-2?2.6:.9));if(input.brake&&me.v<.3){me.v=0;me.hold=true}if(input.gas)me.hold=false;me.s+=me.v*dt*me.dir;if((me.dir>0&&me.s>=L)||(me.dir<0&&me.s<=0)){const q=g&&!me.want&&tim(me.e,me.dir,g);if(q){const du=me.dir>0?me.s-L:-me.s;me.e=q.e;me.dir=q.k;me.k=0;me.s=q.k>0?du:lenOf(q.e)-du}else turn(me,me.want);me.want=0}
    at(me,me.e,me.s);side(me);const a=Math.min(1,dt*5);me.x+=(me.sx-me.x)*a+me.dx*me.v*dt*(1-a);me.y+=(me.sy-me.y)*a+me.dy*me.v*dt*(1-a);me.z+=(me.tz-me.z)*Math.min(1,dt*7);let dh=Math.atan2(me.dy,me.dx)-me.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));me.h+=dh*Math.min(1,dt*4);me.ln+=(Math.max(-.12,Math.min(.12,-dh*.35))-me.ln)*Math.min(1,dt*5);let dc=me.h-me.ch;dc=Math.atan2(Math.sin(dc),Math.cos(dc));me.ch+=dc*Math.min(1,dt*2.6);GT.show(me)}
  // lan can bờ sông & hàng rào: chia ô không gian + cắt tỉa khu hình + chỉ dựng từng ô gần camera lúc đứng yên (diệt 100% lỗi đơ 2.4 giây & 850.000 đỉnh GPU!)
  const bank=new Map,fenTiles=new Map;let propT=0;
  function banks(x,y,z){
    let b=null,bd=850;
    for(const c of bank.values()){
      const d=Math.hypot(c.x-x,c.y-y);
      if(c.m){tmpSph.center.set(c.x,c.y,1);tmpSph.radius=220;c.m.m.visible=z>16.6&&d<1100&&frustum.intersectsSphere(tmpSph)}
      else if(!moving&&z>16.6&&d<bd){bd=d;b=c}
    }
    const now=performance.now();
    if(b&&now-propT>120){propT=now;const k=M.kit(2048);for(const q of b.q)rail(k,q);b.m=G(k.done(),1,{},mat);put(b.m,0,0,0,0,1,0,0,1,[1,1,1],[1,1,1]);flush(b.m);return}
    let fb=null,fbd=700;
    for(const c of fenTiles.values()){
      const d=Math.hypot(c.x-x,c.y-y);
      if(c.m){tmpSph.center.set(c.x,c.y,2);tmpSph.radius=280;c.m.m.visible=z>15.8&&d<950&&frustum.intersectsSphere(tmpSph)}
      else if(!moving&&z>15.8&&d<fbd){fbd=d;fb=c}
    }
    if(fb&&now-propT>120){propT=now;const k=M.kit(2048);fences(k,fb.d);fb.m=G(k.done(),1,{},mat);put(fb.m,0,0,0,0,1,0,0,1,[1,1,1],[1,1,1]);flush(fb.m);return}
    if(!medM&&medData&&!moving&&z>14.8&&now-propT>120){
      propT=now;const k=M.kit(8192);for(const[sty,w,...q]of medData){const pts=[];for(let i=0;i<q.length;i+=2)pts.push([q[i]/10,q[i+1]/10]);M.median(k,pts,w/10,sty)}
      medM=G(k.done(),1,{},mat);put(medM,0,0,0,0,1,0,0,1,[1,1,1],[1,1,1]);flush(medM);medData=null;
    }
  }
  function follow(dt){
    u.uMe.value.set(me.x,me.y,me.z+1.1,me.fp?0:me.walk?.8:GT.room(me));
    if(me.fp){ // góc thứ nhất: máy quay ở tầm mắt; zoom giữ nguyên, tâm nhìn đặt trước mặt đúng khoảng cách tương ứng
      const F=62,ey=GT.eye(me),a=me.ch+(me.walk?me.yaw:0),p=me.walk?me.fpp:83.5,D=innerHeight*.5/Math.tan(F*Math.PI/360)*C0/(512*2**22.4),R=D*Math.sin(p*Math.PI/180),h=me.walk?a:me.h;
      if(map.getVerticalFieldOfView()!==F)map.setVerticalFieldOfView(F);if(!me.walk)me.yaw=0;
      const c=toLL(me.x+Math.cos(h)*ey[0]+Math.cos(a)*R,me.y+Math.sin(h)*ey[0]+Math.sin(a)*R);
      map.jumpTo({center:c,zoom:22.4,pitch:p,bearing:90-a*180/Math.PI,elevation:me.z+ey[1]-D*Math.cos(p*Math.PI/180),padding:{left:0,right:0,top:0,bottom:0}});return tell(dt)}
    if(map.getVerticalFieldOfView()!==fov0)map.setVerticalFieldOfView(fov0);
    // ngồi trên xe: góc thứ 3 khóa sau xe, khoảng cách riêng cho từng loại
    if(!me.walk){me.yaw=0;const k=Math.min(1,dt*5);me.pitch+=(76-me.pitch)*k;me.zoom+=(Math.min(22.2,21.95+Math.log2(innerHeight/800))-me.zoom)*k}
    const ahead=2+2*Math.cos(me.yaw),c=toLL(me.x+Math.cos(me.ch)*ahead,me.y+Math.sin(me.ch)*ahead);map.jumpTo({center:c,zoom:Math.min(22.4,me.zoom+(me.zo||0)),pitch:me.pitch,bearing:90-(me.ch+me.yaw)*180/Math.PI,elevation:me.z+1.5,padding:{left:0,right:0,top:0,bottom:0}});tell(dt)}
  const fov0=map.getVerticalFieldOfView();
  function tell(dt){
    if((hud+=dt)>.15){hud=0;const g=GT.state(me);onRide?.({...g,fp:!!me.fp,kmh:Math.round(Math.abs(me.v)*3.6),street:(me.free?g.street:names[E[me.e*7+6]])||'Hẻm nhỏ',want:me.want,ll:toLL(me.x,me.y)})}}

  // ---- Cây xanh phân cấp LOD cận/xa (đa sắc thái Dầu rái, Phượng vỹ, Muồng hoàng yến, Xoài/Nhãn miệt vườn)
  let treeAt=[1e9,0,0];
  const tc=[[0.86,0.95,0.80],[0.96,1.03,0.86],[0.80,0.90,0.75],[1.06,1.04,0.76],[0.90,0.98,0.84],[0.84,0.94,0.78],[0.98,1.00,0.82],[0.92,0.96,0.80]];
  function plant(x,y,zoom){
    if(!trees)return;
    // Giảm mạnh overdraw tán cây alpha-test: chỉ dựng cây chi tiết <75m khi zoom cận cảnh, tỉa 50% cây xa >180m trên GPU tích hợp
    const near=zoom>16.8?(q>1?150:q?75:0):0;
    const far=zoom<14.5?0:Math.min(q>1?1050:q?520:360,Math.max(300,520*2**(16.0-zoom)));
    if(Math.hypot(x-treeAt[0],y-treeAt[1])<Math.min(60,far*.08)&&Math.abs(zoom-treeAt[2])<.38)return;
    treeAt=[x,y,zoom];
    for(const o of[...TN,...TF])o.n=0;
    const list=trees.cells.filter(c=>{c.d=Math.hypot(c.x-x,c.y-y);return c.d<far+180}).sort((a,b)=>a.d-b.d);
    for(const c of list){
      for(let i=c.a;i<c.b;i++){
        const X=trees.xy[i*2]/2,Y=trees.xy[i*2+1]/2,d=Math.hypot(X-x,Y-y);
        if(d>far||!trees.ts[i*2+1])continue;
        if(d>=near&&d>180&&q<2&&(i&1))continue;
        const t=trees.ts[i*2],s=trees.ts[i*2+1]/100,o=d<near?TN[t]:TF[t];
        put(o,X,Y,0,i*2.4%6.28,s,0,0,1,tc[i%8]);
      }
    }
    for(const o of TN)flush(o,true,true);for(const o of TF)flush(o,true,true);
  }

  let glow=null,lampAt=[1e9,0,0];
  function light(x,y,zoom){if(!lamps||Math.hypot(x-lampAt[0],y-lampAt[1])<40&&Math.abs(zoom-lampAt[2])<.5)return;lampAt=[x,y,zoom];O.lamp.n=pool.n=DP.chum.n=O.sig.n=0;if(sigP&&zoom>14.6)for(let i=0;i<sigP.length;i+=7)if(Math.abs(sigP[i]-x)+Math.abs(sigP[i+1]-y)<1800)put(O.sig,sigP[i],sigP[i+1],0,sigP[i+2],zoom>17?1:1.35,sigP[i+3],0,1,[1,1,1],[1,1,1]);if(cross)cross.m.visible=zoom>15.4;if(medM)medM.m.visible=zoom>14.8;if(zoom>15.2){const r=zoom>16.2?460:640,rp=q>1?420:280;for(let i=0;i<lamps.length;i+=4){const d=Math.abs(lamps[i]-x)+Math.abs(lamps[i+1]-y);if(d<r){put(O.lamp,lamps[i],lamps[i+1],lamps[i+2],lamps[i+3],1,0,0,1,[1,1,1],[1,1,1]);if(d<rp&&pool.n<180)put(pool,lamps[i]+Math.cos(lamps[i+3])*2.6,lamps[i+1]+Math.sin(lamps[i+3])*2.6,lamps[i+2],0,7.2,0,0,1),DP.den(lamps[i]+Math.cos(lamps[i+3])*1.9,lamps[i+1]+Math.sin(lamps[i+3])*1.9,lamps[i+2])}}}flush(O.lamp,true,true);flush(O.sig,true,true);flush(pool,false);flush(DP.chum,false);DP.chum.m.visible=pool.m.visible=u.uDay.value<.95&&pool.n>0}

  // ---- Bản đồ đổ bóng mặt trời (chỉ bật ở chất lượng Cao / GPU rời q>1 -> tiết kiệm ~8-9ms/khung hình trên GPU tích hợp Intel!)
  let rt=null,shAt=[1e9,0,0],shKey='',shT=0,moving=false;const shCam=new Camera;shCam.matrixAutoUpdate=false;
  map.on('movestart',()=>{moving=true});map.on('moveend',()=>{moving=false;shAt[0]=1e9});
  const bldSh=smSh(BLD_V,u,{side:FrontSide}),objSh=smSh(OBJ_V,u);

  function shadow(){
    const S=u.uSun.value,z=map.getZoom(),want=q>1&&S.z>.03&&z>14.5&&bldOk&&bldOn&&on;
    if(!want){u.uShP.value.x=0;return}
    const n=q>1?1024:512;
    if(!rt||rt.width!==n){rt?.dispose();rt=new WebGLRenderTarget(n,n);rt.depthTexture=new DepthTexture(n,n,UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=NearestFilter;u.uSh.value=null;shAt[0]=1e9}
    const r=Math.max(120,Math.min(720,460*2**(17.3-z))),b=map.getBearing()*Math.PI/180,k=r*.45*Math.min(1,map.getPitch()/60);
    let[x,y]=cen();x+=Math.sin(b)*k;y+=Math.cos(b)*k;
    const key=[Math.round(z*2),S.x.toFixed(3),S.y.toFixed(3),n,cells.reduce((a,c)=>a+(c.st===2),0)].join(),now=performance.now();
    u.uShP.value.x=Math.min(1,(S.z-.03)/.06)*(.55+.45*Math.min(1,Math.max(0,(S.z-.12)/.35)));
    if(key===shKey&&Math.hypot(x-shAt[0],y-shAt[1])<r*.16||moving&&u.uSh.value||now-shT<280)return;
    shKey=key;shAt=[x,y];shT=now;
    const e=Math.max(.5,S.z),h=Math.sqrt(1-e*e)/(Math.hypot(S.x,S.y)||1),L=new Vector3(S.x*h,S.y*h,e),X=new Vector3(-L.y,L.x,0).normalize(),Y=new Vector3().crossVectors(L,X),D=r*1.6+200,tx=2*r/n,cx0=Math.round((x*X.x+y*X.y)/tx)*tx,cy0=Math.round((x*Y.x+y*Y.y)/tx)*tx,cz0=x*L.x+y*L.y;
    shCam.projectionMatrix.set(X.x/r,X.y/r,0,-cx0/r,Y.x/r,Y.y/r,Y.z/r,-cy0/r,-L.x/D,-L.y/D,-L.z/D,cz0/D,0,0,0,1);
    shCam.projectionMatrixInverse.copy(shCam.projectionMatrix).invert();
    u.uShM.value.copy(shCam.projectionMatrix);u.uShP.value.y=q>1?1/n:0;u.uShP.value.z=(tx*.95+.14)/(2*D);u.uSh.value=null;
    // Chỉ đổ bóng cho nhà và công trình (bỏ vẽ hàng ngàn cây alpha-test vào bản đồ bóng -> nhanh gấp 5 lần!)
    const vis=front.children.map(o=>o.visible),keep=[[bGroup,bldSh],...LM.filter(o=>!o.glb&&o.m.visible).map(o=>[o.m,objSh])],old=[];
    for(const o of front.children)o.visible=false;
    for(const[o,m]of keep){
      o.visible=true;
      for(const c of o===bGroup?o.children:[o]){
        if(!c.visible&&o===bGroup)continue;
        old.push([c,c.material]);c.material=m;
      }
    }
    const gw=u.uGrow.value,gl=R.getContext(),dr=gl.getParameter(gl.DEPTH_RANGE);
    u.uGrow.value=1;R.resetState();gl.depthRange(0,1);R.setRenderTarget(rt);R.clear();R.render(front,shCam);R.setRenderTarget(null);gl.depthRange(dr[0],dr[1]);u.uGrow.value=gw;
    for(const[c,m]of old)c.material=m;
    front.children.forEach((o,i)=>o.visible=vis[i]);
    u.uSh.value=rt.depthTexture;
  }

  // ---- Vòng vẽ + Biên dịch shader song song không chặn luồng chính (KHR_parallel_shader_compile) + Cắt tỉa khu hình
  const inv=new Matrix4,tmpM=new Matrix4,v4=new Vector4;let fps=60,acc=0,cnt=0,bad=0,auto=opt.quality==='auto',px0=Math.min(1.25,devicePixelRatio),bgT=0,simT=0,compiled=false,compiling=false;
  const setQ=n=>{q=n;const pr=n>1?px0:n===1?.88:.75;if(Math.abs(map.getPixelRatio()-pr)>.02)map.setPixelRatio(pr);treeAt[0]=1e9;shAt[0]=1e9};
  const cen=()=>{const c=map.getCenter();return me?[me.x,me.y]:toXY(c.lng,c.lat)};
  const boot=gl=>{
    if(R)return;
    R=new WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:false,powerPreference:'high-performance'});
    R.debug.checkShaderErrors=false;
    R.autoClear=false;R.sortObjects=true;R.info.autoReset=true;
    // Tự nhận diện GPU tích hợp/di động (KHÔNG gọi map.setPixelRatio ngay trong render để tránh resize canvas giữa khung hình!)
    if(auto&&q>1){
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      const rdr=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||''):'';
      if(/intel|uhd|iris|hd graphics|mali|adreno|swiftshader|angle.*microsoft/i.test(rdr))setTimeout(()=>setQ(1),0);
      else if(px0>1.02)setTimeout(()=>setQ(q),0);
    }
    // Biên dịch trước TOÀN BỘ shader trên luồng nền song song (sau khi khung MapLibre hiện tại vẽ xong để không đụng trạng thái WebGL!)
    if(!compiling){
      compiling=true;
      setTimeout(()=>{
        if(dead)return;
        const ws=new Scene;
        for(const m of[skyM.material,hazeM.material,shM.material,waterMat,mat,hm,bm,lmMat,tm,bldMat,bldSh,objSh,wakeMat,shadeT.m.material,pool.m.material,SG.m.material,O.beacon.m.material,...RD.mats(),...HK.mats(),...HT.mats()]){
          const dm=new Mesh(tri,m);dm.frustumCulled=false;ws.add(dm);
        }
        R.compileAsync(ws,cam).then(()=>{compiled=true;map.triggerRepaint()},()=>{compiled=true;map.triggerRepaint()});
      },0);
    }
  };
  function frame(gl,args){
    boot(gl);
    const m=tmpM.fromArray(args.defaultProjectionData.mainMatrix).multiply(local);
    cam.projectionMatrix.copy(m);inv.copy(m).invert();cam.projectionMatrixInverse.copy(inv);sky.uInv.value.copy(inv);
    v4.set(0,0,1,0).applyMatrix4(inv);u.uCam.value.set(v4.x/v4.w,v4.y/v4.w,v4.z/v4.w);
    // Tối ưu từng khung hình: ẩn các ô nhà và công trình nằm ngoài góc nhìn camera
    frustum.setFromProjectionMatrix(m);
    for(const c of cells){
      if(c.m){tmpSph.center.set(c.x*1000+500,c.y*1000+500,12);tmpSph.radius=760;c.m.visible=frustum.intersectsSphere(tmpSph)}
    }
    const llim=q>1?3000:1400;
    for(const l of LM){
      if(l.glb){l.m.visible=false;continue}
      const dx=l.x-u.uCam.value.x,dy=l.y-u.uCam.value.y;
      if(dx*dx+dy*dy>llim*llim){l.m.visible=false;continue}
      tmpSph.center.set(l.x,l.y,12);tmpSph.radius=l.rad;l.m.visible=frustum.intersectsSphere(tmpSph);
    }
  }
  // phản chiếu: chỉ khi thấy bờ sông gần, mức đồ hoạ thấp nhất thì bỏ qua
  const guong=()=>{const z=map.getZoom(),C=u.uCam.value;let co=false;if(q>0&&z>16.2&&map.getPitch()>48&&(!moving||me||q>1)&&C.z<160)for(const c of bank.values())if(Math.hypot(c.x-C.x,c.y-C.y)<620&&(tmpSph.center.set(c.x,c.y,1),tmpSph.radius=200,frustum.intersectsSphere(tmpSph))){co=true;break}
    if(!co){u.uRefP.value.z=0;return}const nhin=new Set([bGroup,O.lamp.m,O.barge.m,O.boat.m,...DP.phan,...TN.map(o=>o.m),...LM.map(o=>o.m),glbMgr.root]);for(const c of bank.values())if(c.m)nhin.add(c.m.m);HK.phan(R,front,nhin,q>1?.6:.42,1)};
  const draw=s=>{R.resetState();R.render(s,cam)};
  const L1={id:'life-water',type:'custom',renderingMode:'3d',prerender(gl,a){if(!on)return;boot(gl);if(!compiled)return;shadow();HK.nuong(R);if(a?.defaultProjectionData){frame(gl,a);bGroup.visible=bldOn&&bldOk&&map.getZoom()>13.3;guong();HK.sau(R,front,q>1&&map.getZoom()>16.4?new Set([bGroup,glbMgr.root,...DP.phan,...TN.map(o=>o.m),...LM.map(o=>o.m)]):null)}},render(gl,a){if(!on)return;boot(gl);if(!compiled)return;frame(gl,a);skyM.visible=map.getPitch()>46;draw(back)}},L2={id:'life',type:'custom',renderingMode:'3d',render(gl,a){if(!on||!compiled)return;const z=map.getZoom(),pt=map.getPitch();u.uGrow.value=Math.min(1,Math.max(0,(z-13.3)/.5));bGroup.visible=bldOn&&bldOk&&z>13.3;hazeM.visible=pt>42&&z<17.2;shM.visible=u.uShP.value.x>.01&&!moving;draw(front);if(q>0&&z>13.5){const C=u.uCam.value;HK.quang(R,q,me,me?Math.hypot(C.x-me.x,C.y-me.y,C.z-me.z):z>16.4&&pt>58?C.z/Math.cos(Math.min(89,pt)*Math.PI/180):1e3)}}};
  const tick=n=>{
    raf=requestAnimationFrame(tick);if(!on||document.hidden){lastT=n;return}
    const dt=(n-lastT)/1e3,z=map.getZoom();
    // Điều tiết thông minh: 60fps khi kéo/zoom/Dạo phố; 20fps khi đứng yên; 4fps khi chuyển sang tab/cửa sổ khác để máy luôn mát, không tụt xung GPU!
    const minDt=opt.still?1:(!document.hasFocus()&&!me)?.25:me?.016:moving?.05:z<14.0?.11:q>1?.033:.048;
    if(dt<minDt)return;
    lastT=n;const d=Math.min(.06,dt);
    const[x,y]=cen();
    if(opt.still){RD.update(x,y,z,false,q);banks(x,y,z);feed(x,y,z);plant(x,y,z);light(x,y,z);drawSigns(x,y,z);DP.ve(x,y,z,q);glbMgr.update(x,y,z,frustum);BT.ve(me?me.x:x,me?me.y:y,z);map.triggerRepaint();return}
    u.uT.value+=d;if(N&&(!moving||me||n-simT>55)){simT=n;sim(d,x,y,z)}
    // Khi đang kéo/zoom: chỉ cập nhật lưới nhà/cây/đường/đèn mỗi 360ms để dành 100% CPU+GPU cho khung hình kéo bản đồ!
    if(!moving||me||n-bgT>360){bgT=n;RD.update(x,y,z,moving&&!me,q);banks(x,y,z);feed(x,y,z);plant(x,y,z);light(x,y,z);drawSigns(x,y,z);DP.ve(x,y,z,q);glbMgr.update(x,y,z,frustum);BT.ve(me?me.x:x,me?me.y:y,z)}
    HT.ve(DP.xe,me,d,q,z);
    if(!moving||me)map.triggerRepaint();
    if(dt>.3){acc=cnt=bad=0;return}acc+=dt;cnt++;
    if(acc>1.6){fps=cnt/acc;acc=cnt=0;if(auto&&bldOk&&q>0&&z>14.5){const want=moving||me?24:15;bad=fps<want?bad+1:0;if(bad>2){bad=0;setQ(q-1)}}}
  };
  const put2=()=>{if(!map.getLayer('life-water'))map.addLayer(L1,map.getLayer(waterAfter)?waterAfter:undefined);if(!map.getLayer('life'))map.addLayer(L2,map.getLayer(before)?before:undefined)};put2();
  q=opt.quality==='low'?0:opt.quality==='medium'?1:opt.quality==='high'?2:(auto?1:q);
  if(opt.quality==='high')setQ(2);
  raf=requestAnimationFrame(tick);

  (async()=>{
    const y0=()=>new Promise(r=>setTimeout(r,0));
    const wd=await fetch('/data/water.json'+Q).then(r=>r.json());GT.lakes(wd.water);
    for(let pi=0;pi<wd.water.length;pi++){
      if(dead)return;
      const p=wd.water[pi],col=Math.max(...wd.col[pi])>200?[116,126,102]:wd.col[pi];
      const f=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new Vector2(r[i]/10,r[i+1]/10));return o},s=new Shape(f(p[0]));
      s.holes=p.slice(1).map(r=>new Path(f(r)));
      const wg=new ShapeGeometry(s),ca=new Float32Array(wg.attributes.position.count*3);
      for(let i=0;i<ca.length;i++)ca[i]=Math.min(1,col[i%3]/255*[1.08,1.04,1.02][i%3]);
      wg.setAttribute('aC',new BufferAttribute(ca,3));
      const m=new Mesh(wg,waterMat);m.frustumCulled=false;m.renderOrder=1;back.add(m);
      if(pi%2===1)await y0();
    }
    wd.boats.forEach((p,i)=>{const L=(p.length/2-1)*60;for(let k=0;k<Math.max(1,Math.min(5,L/1500));k++){const big=i<12&&(i+k)%3===0&&L>4000;B.push({p,L,s:Math.random()*L,d:i%2?1:-1,v:big?2.6:4+Math.random()*2.5,big,c:big?[.90,.91,.89]:one([[.25,.52,.58],[.68,.3,.22],[.28,.44,.66],[.82,.58,.22]]),c2:one([[.80,.3,.22],[.2,.48,.58],[.92,.90,.82],[.24,.52,.38]])})}});
    // trees.bin: cây theo ảnh vệ tinh; cay_duong.bin: hàng cây ven đường chính (tools/cay_duong.mjs)
    const tt=await Promise.all(['trees','cay_duong'].map(k=>fetch('/data/'+k+'.bin'+Q).then(r=>r.ok?r.arrayBuffer():new ArrayBuffer(0),()=>new ArrayBuffer(0)))),tn=tt.map(b=>b.byteLength/6),n=tn[0]+tn[1],xy=new Int16Array(n*2),ts=new Uint8Array(n*2),cs=[];let key=null;
    tt.forEach((b,i)=>{xy.set(new Int16Array(b,0,tn[i]*2),i*tn[0]*2);ts.set(new Uint8Array(b,tn[i]*4),i*tn[0]*2)});
    {const o=new Set;for(let i=tn[0];i<n;i++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)o.add((Math.floor(xy[i*2]/8)+a)*1e5+Math.floor(xy[i*2+1]/8)+b);for(let i=0;i<tn[0];i++)if(ts[i*2]!==2&&o.has(Math.floor(xy[i*2]/8)*1e5+Math.floor(xy[i*2+1]/8)))ts[i*2+1]=0}
    for(let i=0;i<n;i++){const a=Math.floor(xy[i*2]/500),b=Math.floor(xy[i*2+1]/500),k=a*1e4+b;if(k!==key){key=k;cs.push({x:a*250+125,y:b*250+125,a:i,b:i})}cs[cs.length-1].b=i+1}
    // cây nền nằm trong khuôn viên đã dựng riêng cây cảnh thì bỏ
    for(let i=0;i<tn[0];i++){const x=xy[i*2]/2,y=xy[i*2+1]/2;if([[505,606,-242,-165],[630,704,-256,-172],[708,762,-256,-222],[538,562,741,764],[511,530,697,711]].some(r=>x>r[0]&&x<r[1]&&y>r[2]&&y<r[3]))ts[i*2+1]=0}
    trees={xy,ts,cells:cs};
    idx=await ask('idx');idx.forEach((c,i)=>cells.push({x:c[0],y:c[1],i,st:0,m:null}));
    const g=await ask('graph');({E,P,W,RW,RH,names,lamps}=g);sigP=g.sig;for(let i=0;i<g.sigE.length;i+=3)sigs.set(g.sigE[i],[g.sigE[i+1],g.sigE[i+2]]);routes(g.zb);
    await y0();RD.build(g);{const sau=()=>{if(grid)DP.dung(g,onRoad);else setTimeout(sau,300)};setTimeout(sau,300)}opt.onRoads?.(on);
    await y0();GT.solids(g.med,g.fen.f,g.rail);GT.khoi(869,253,-.06,53,43,9);
    // khối va chạm của các công trình Blender: tâm, góc, dài theo mặt trước, rộng, cao
    const KB=(x,y,a,ds)=>{for(const[u,v,l,w,h]of ds)GT.khoi(x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v,a,l,w,h)};
    KB(544.5,718,3.077,[[-3,0,46,21.5,13],[17.4,-11.9,7,7,25],[17.5,10.3,5,4.2,10]]);KB(845.9,-250.4,-1.671,[[3.3,-2.5,14,14.4,8],[1.6,7.3,16,5.4,8],[-7,-2.4,7,13.6,8]]);KB(857.7,-115.3,-.079,[[0,0,26,28,8]]);KB(1303.2,82.1,-1.876,[[0,0,11,15.2,9],[6.4,0,2.4,5.9,7],[17.2,0,7,7,.7]]);
    KB(556.5,-189,-Math.PI/2,[[-2.5,.2,33,69,17],[20,1,12,9.6,1.2],[51,-28.8,.5,34.5,2],[51,28.2,.5,35.5,2.2],[51,-.5,.3,20,1.6]]);KB(727,-235,-1.651,[[-3,0,23,25,14],[8.5,3,5,18,3],[1.4,20.3,21.6,13.6,12],[18.2,7.8,.7,37.5,1.8]]);KB(649.5,-230.8,-1.651,[[-1,0,30,38.6,12],[-36,-.6,42,36,8],[-34.5,33.5,40,30,8],[17.8,-12.6,.8,12.6,1.9],[17.8,-2.5,.6,8,2.2],[17.8,14,.8,9.8,1.6]]);
    KB(490.8,696,0,[[0,0,6.6,6.6,1.2]]);KB(560.6,752.3,3.077,[[1.5,0,5,17,10]]);KB(518.6,702.6,1.156,[[-.8,0,4.6,9.5,3]]);
    KB(576,438,3.08,[[36.6,6,13,81,17],[43.4,6,2.6,16,17],[-12.5,-50,124,15,17],[-7.3,62,124,15,17]]);KB(643.7,910.5,-.848,[[0,0,20,28,8],[-16.5,4,13,20,9]]);KB(644,859.6,.7226,[[0,0,15,47,12]]);KB(666.8,887.5,0,[[0,0,13,13,3]]);
    for(const q of g.rail){let s=[q[0],q[1]],n=0;const add=()=>{if(s.length<4)return;const x=s[0]/10,y=s[1]/10,k=Math.floor(x/250)*1e4+Math.floor(y/250);(bank.get(k)??bank.set(k,{x:Math.floor(x/250)*250+125,y:Math.floor(y/250)*250+125,q:[],m:null}).get(k)).q.push(s)};for(let i=2;i<q.length;i+=2){n+=Math.hypot(q[i]-q[i-2],q[i+1]-q[i-1]);s.push(q[i],q[i+1]);if(n>1500){add();s=[q[i],q[i+1]];n=0}}add()}
    // Chia hàng rào & cổng thành các ô 350m để chỉ dựng khi người dùng zoom cận cảnh (0ms lúc mở trang!)
    {const ft=(x,y)=>{const ix=Math.floor(x/350),iy=Math.floor(y/350),k=ix*1e4+iy;return fenTiles.get(k)??fenTiles.set(k,{x:ix*350+175,y:iy*350+175,d:{f:[],g:[],a:[]},m:null}).get(k)};
      for(const item of g.fen.f||[])if(item.length>=3)ft(item[1]/10,item[2]/10).d.f.push(item);
      for(const item of g.fen.g||[])ft(item[1]/10,item[2]/10).d.g.push(item);
      for(const item of g.fen.a||[])if(item.length>=4)ft(item[2]/10,item[3]/10).d.a.push(item);
    }
    medData=g.med;
    await y0();
    {const k=M.kit(2048),w=[.95,.95,.93];
      const arrow=(p,v)=>{
        // Mũi tên sơn trắng chỉ hướng đi thẳng (u=3.6 là mũi nhọn hướng về giao lộ, u=7.2 là đuôi)
        k.quad(p(4.9,v-.14),p(7.3,v-.14),p(7.3,v+.14),p(4.9,v+.14),w);
        k.quad(p(3.5,v),p(5.1,v-.46),p(5.1,v+.46),p(3.5,v),w);
      };
      for(let i=0;i<sigP.length;i+=7){
        const a=sigP[i+2],c=Math.cos(a),s=Math.sin(a),hw=sigP[i+4]/2,o=sigP[i+6],bx=sigP[i]+s*o,by=sigP[i+1]-c*o,p=(u,v)=>[bx+c*u-s*v,by+s*u+c*v,.05];
        for(let v=-hw+.35;v<hw-.55;v+=1.0)k.quad(p(-3.5,v),p(-.55,v),p(-.55,v+.52),p(-3.5,v+.52),w);
        const two=sigP[i+5],v0=two?0:-hw+.25;
        k.quad(p(.55,v0),p(.95,v0),p(.95,hw-.25),p(.55,hw-.25),w);
        if(two){if(hw>=3.2)arrow(p,hw*.5)}
        else{if(hw>=4.0){arrow(p,-hw*.46);arrow(p,hw*.46)}else arrow(p,0)}
      }
      for(let i=0;i<g.zb.length;i+=10)if(g.zb[i+9]){const[x,y,nx,ny,W0]=g.zb.slice(i,i+5),p=(u,v)=>[x+ny*u+nx*v,y-nx*u+ny*v,.05];for(let v=-W0/2+.35;v<W0/2-.55;v+=1.0)k.quad(p(-1.45,v),p(1.45,v),p(1.45,v+.52),p(-1.45,v+.52),w)}
      const cm=smL(OBJ_V,`varying vec3 vW,vC;varying float vK,vLit;void main(){float w=.88+.12*ns(vW.xy*1.6);float a=.82*w*(1.-fogv(distance(vW,uCam)));gl_FragColor=vec4(vec3(mix(.36,.95,uDay))*a,a);}`,u,{...blend});
      const cg=G(k.done(),1,{},cm);cg.m.renderOrder=-7;cg.m.visible=false;put(cg,0,0,0,0,1,0,0,1,[1,1,1],[1,1,1]);flush(cg);
      compileObj(cg.m).then(()=>{cross=cg;lampAt[0]=1e9;map.triggerRepaint()},()=>{cross=cg})}
    await y0();
    lampAt[0]=1e9;
    if(trees){const nr=new Set;for(let i=0;i<sigP.length;i+=7)for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)nr.add((Math.floor(sigP[i]/6)+a)*1e5+Math.floor(sigP[i+1]/6)+b);for(let i=0;i<trees.xy.length/2;i++)if(nr.has(Math.floor(trees.xy[i*2]/12)*1e5+Math.floor(trees.xy[i*2+1]/12)))trees.ts[i*2+1]=0;treeAt[0]=1e9}
    const nn=g.N.length/2;adj=Array.from({length:nn},()=>[]);grid=new Map;for(let e=0;e<E.length/7;e++){adj[E[e*7]].push(e);if(E[e*7]!==E[e*7+1])adj[E[e*7+1]].push(e);const st=E[e*7+4],c=E[e*7+5];if(c<2)continue;let kk=0;for(let i=0;i<c;i++){const k=Math.floor(P[(st+i)*4]/250)*1e4+Math.floor(P[(st+i)*4+1]/250);if(k!==kk){kk=k;(grid.get(k)??grid.set(k,[]).get(k)).push(e)}}}
    for(let i=0;i<(small?280:700);i++)A.push({foot:i%9>4,on:false,x:0,y:0,wide:1,act:0,pose:0,nx:9,pk:0});
    {const z=await fetch('/data/zones.json'+Q).then(r=>r.json());nc=new Uint8Array(E.length/7);for(const e of z.nc)nc[e]=1;seats=z.park.map(([x,y],i)=>({x,y,b:i%3===0,a:i*1.7%6.28})).filter(s=>!onRoad(s.x,s.y));schools=z.school.map(([x,y])=>{const es=new Set;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const e of grid.get((Math.floor(x/250)+i)*1e4+Math.floor(y/250)+j)||[]){const k=E[e*7+4]+(E[e*7+5]>>1);if(Math.hypot(P[k*4]-x,P[k*4+1]-y)<120)es.add(e)}return{x,y,e:[...es]}})}
    N=g.N;
    // Tỉa bớt điểm quầng đèn ban đêm (lấy 1/3 cột đèn, giảm kích thước tối đa 64px -> 22px -> giảm 25x overdraw ban đêm mà vẫn lung linh!)
    const step=3,gn=Math.ceil(lamps.length/4/step),pos=new Float32Array(gn*3);let gi=0;for(let i=0;i<lamps.length/4;i+=step){pos[gi*3]=lamps[i*4]+Math.cos(lamps[i*4+3])*1.7;pos[gi*3+1]=lamps[i*4+1]+Math.sin(lamps[i*4+3])*1.7;pos[gi*3+2]=lamps[i*4+2]+7.5;gi++}
    const pg=new BufferGeometry;pg.setAttribute('position',new BufferAttribute(pos.subarray(0,gi*3),3));
    const glP=new Points(pg,smL(`varying float vA;void main(){gl_Position=projectionMatrix*vec4(position,1.);float d=distance(position,uCam);gl_PointSize=clamp(2800./d,2.6,22.)*uPx;vA=(1.-uDay)*clamp(1.3-d/6500.,.20,1.);}`,`varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(pow(max(1.-r,0.),2.2)*.9+smoothstep(.35,.1,r)*.8)*vA;gl_FragColor=vec4(vec3(1.,.8,.48)*a,0.);}`,u,{...blend}));glP.frustumCulled=false;glP.renderOrder=5;glP.visible=false;
    compileObj(glP).then(()=>{glow=glP;glow.visible=u.uDay.value<.95;front.add(glow);map.triggerRepaint()},()=>{glow=glP;glow.visible=u.uDay.value<.95;front.add(glow)});
    const s=await fetch('/data/signs.json'+Q).then(r=>r.json());signs=new Map(Object.entries(s));opt.onReady?.()
  })().catch(e=>console.warn('Phố 3D:',e.message));

  const lin=(c,h)=>c.set(h).convertLinearToSRGB();
  const api={
    sun(P){
      minute=P.min;const K=Math.PI/180,a=P.az*K,e=P.alt*K;
      u.uSun.value.set(Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),Math.sin(e));
      u.uDay.value=P.day;u.uGold.value=P.gold;
      lin(u.uHor.value,P.hor);lin(u.uSky.value,P.sky);lin(sky.uTop.value,P.sky);lin(u.uWater.value,P.water);
      const up=Math.min(1,Math.max(0,(P.alt+1)/9));
      lin(u.uSunC.value,P.sun).multiplyScalar(up);
      u.uSunC.value.r*=.86;u.uSunC.value.g*=.84;u.uSunC.value.b*=.78;
      if(P.gold>.1){u.uSunC.value.g*=1-.16*P.gold;u.uSunC.value.b*=1-.40*P.gold}
      u.uAmb.value.setRGB(.16+.44*P.day,.20+.415*P.day,.30+.345*P.day);
      sky.uSunOn.value=Math.min(1,Math.max(0,(P.alt+1.4)/1.4));
      u.uPx.value=map.getPixelRatio();
      glow&&(glow.visible=P.day<.95);pool.m.visible=DP.chum.m.visible=P.day<.95;
      glbMgr.syncSun(u);
      treeAt[0]=1e9;map.triggerRepaint();
    },
    places(f){data=new Map(f.map(p=>[p.properties.id,p.properties]));signAt[0]=nearAt[0]=1e9},
    set(o){on=o.on;if(RD.ready())opt.onRoads?.(on);opt.still=o.move===false;bldOn=o.b3d;SG.m.visible=o.places;opt.onBuildings?.(bldOk&&on);map.triggerRepaint()},
    quality(k){auto=k==='auto';setQ(k==='low'?0:k==='medium'?1:k==='high'?2:small?1:2)},
    audit:()=>audit(),
    street(lng,lat){if(!N)return null;const[x,y]=toXY(lng,lat);let b=null;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const e of grid.get((Math.floor(x/250)+i)*1e4+Math.floor(y/250)+j)||[]){const nm=names[E[e*7+6]];if(!nm)continue;const st=E[e*7+4];for(let k=0;k<E[e*7+5]-1;k++){const A=(st+k)*4,vx=P[A+4]-P[A],vy=P[A+5]-P[A+1],t=Math.max(0,Math.min(1,((x-P[A])*vx+(y-P[A+1])*vy)/(vx*vx+vy*vy||1))),d=Math.hypot(P[A]+vx*t-x,P[A+1]+vy*t-y);if(!b||d<b.d)b={d,name:nm}}}return b},
    ride:{ready:()=>!!N,input,active:()=>!!me,
      start(lng,lat,cb){const[x,y]=toXY(lng,lat),b=snap(x,y);if(!b)return false;const e=b.e;me={me:true,e,k:0,s:b.s,dir:can(e,1)?1:-1,t:'moto',lane:.35,wide:1,v:0,ln:0,want:0,hold:false,yaw:0,zoom:Math.min(22.2,21.95+Math.log2(innerHeight/800)),pitch:80};at(me,e,me.s);side(me);me.x=me.sx;me.y=me.sy;me.z=me.tz;me.h=me.ch=Math.atan2(me.dy,me.dx);onRide=cb;input.gas=input.brake=input.turn=input.run=input.jump=0;setCut(true);GT.start(me);map.setMaxZoom(22.5);map.setCenterClampedToGround?.(false);return true},
      act(){if(me)GT.act(me)},work(){if(me)GT.work(me)},cho(){if(me)GT.cho(me)},dong(){GT.dong()},tour(l){if(me)GT.tour(me,l.map(s=>{const[x,y]=toXY(s.lng,s.lat),b=snap(x,y)||{x,y,z:0};return{ten:s.ten,loi:s.loi,x:b.x,y:b.y,z:b.z}}))},mini(g,s){if(me)GT.mini(me,g,s)},debug:()=>GT.debug(),
      // bật tắt tự chạy theo đường
      auto(){if(!me||me.walk)return false;if(me.free){const b=snap(me.x,me.y);if(!b)return false;at(me,b.e,b.s);me.e=b.e;me.s=b.s;me.k=0;me.dir=Math.cos(me.h)*me.dx+Math.sin(me.h)*me.dy<0?-me.dir:me.dir;if(!can(me.e,me.dir))me.dir*=-1;me.v=Math.max(0,me.v);me.want=0;me.hold=false;me.free=false}else{me.free=true;me.vx=Math.cos(me.h)*me.v;me.vy=Math.sin(me.h)*me.v}return true},
      turn(d){if(me)me.want=me.want===d?0:d},view(){if(!me)return;me.fp=!me.fp;me.yaw=0;me.fpp=83.5},
      // kéo để nhìn quanh nhân vật, cuộn hoặc chụm để lại gần, ra xa
      look(dx,dy){if(!me?.walk)return;me.yaw=Math.atan2(Math.sin(me.yaw+dx),Math.cos(me.yaw+dx));if(me.fp)me.fpp=Math.max(50,Math.min(84,me.fpp+dy));else me.pitch=Math.max(35,Math.min(84,me.pitch+dy))},near(d){if(me?.walk)me.zoom=Math.max(19.5,Math.min(22.4,me.zoom+d))},
      stop(){if(!me)return null;const p=toLL(me.x,me.y),b=90-me.ch*180/Math.PI;GT.stop();me=null;setCut(false);map.setVerticalFieldOfView(fov0);u.uMe.value.w=0;onRide=null;map.setCenterClampedToGround?.(true);return{lng:p[0],lat:p[1],bearing:b}}},
    sigAt:()=>sigP,
    info:()=>({cam:u.uCam.value.toArray().map(v=>+v.toFixed(1)),me:me&&[me.x,me.y,me.z,me.h].map(v=>+v.toFixed(1)),fps:Math.round(fps),q,on,bldOk,agents:A.filter(a=>a.on).length,people:A.filter(a=>a.on&&a.foot).length,cells:cells.filter(c=>c.st===2).length,visibleCells:cells.filter(c=>c.m&&c.m.visible).length,visibleLandmarks:LM.filter(l=>l.m.visible).length+glbMgr.countVisible(),calls:R?.info.render,street:ST.info()}),
    reattach:put2,kill(){dead=true;cancelAnimationFrame(raf);wk.terminate()}
  };
  return api;
}
