Shader "MyTho/Pho"{
Properties{[NoScaleOffset]_Anh("Ảnh",2D)="white"{}[NoScaleOffset]_Mai("Mái",2D)="white"{}[NoScaleOffset]_Mat("Mặt đá",2D)="white"{}[NoScaleOffset]_La("Lá",2D)="white"{}[NoScaleOffset]_Dua("Dừa",2D)="white"{}[NoScaleOffset]_Vo("Vỏ",2D)="white"{}_Mau("Màu",Color)=(1,1,1,1)_Xanh("Xanh ngọc: 1 xe, 2 tài xế",Float)=0 _Chi("Hạt vữa, bụi theo mét",Float)=0[KeywordEnum(Nha,Vat,Duong,Viahe,Mau,Dat,Nuoc)]_L("Loại",Float)=0}
SubShader{Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}Cull Off
Pass{Tags{"LightMode"="UniversalForward"}
HLSLPROGRAM
#pragma target 3.0
#pragma vertex dinh
#pragma fragment f
#pragma shader_feature_local _L_NHA _L_VAT _L_DUONG _L_VIAHE _L_MAU _L_DAT _L_NUOC
#pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
#pragma multi_compile_fragment _ _SHADOWS_SOFT
#include "Phu.hlsl"
half4 f(FA i):SV_Target{
 float3 W=i.w.xzy,c=i.c.rgb,n;float rough=.8,ao=1,D=distance(i.w,_WorldSpaceCameraPos);float2 p=W.xy;
#if defined(_L_NHA)
 n=phang(i.w);float kk=floor(i.u.z+.5),k=floor(kk/32),sd=kk-k*32;float2 U=i.u.xy;float r=h1(sd*1.7+floor(c.r*16)*3.1+floor(c.g*16)*7.3);
 if(k<1.5){
  bool front=k>.5;float st=floor(fmod(sd+floor(r*4),4));float2 q=U/float2(3.6,3.45),fq=frac(q);bool g=front&&U.y<3.45;float3 tx;
  if(front)tx=o(TEXTURE2D_ARGS(_Anh,sampler_Anh),q,float2(st*.25,g?0:.5),float2(.25,.5)).rgb;
  else{float sc=fmod(st,2)<.5?0:3;float3 v=o(TEXTURE2D_ARGS(_Anh,sampler_Anh),U*.16,float2(sc*.25,.52),float2(.04,.08)).rgb,s=o(TEXTURE2D_ARGS(_Anh,sampler_Anh),q,float2(sc*.25,.5),float2(.25,.5)).rgb;tx=lerp(v,s,step(.8,h2(floor(U/float2(4.4,3.45))+sd*2.3))*.85);st=sc;}
  c=tx*lerp(1,c*1.04,.38)*(.93+.13*ns(p*.065+sd));ao=lerp(.64,1,smoothstep(0,2.4,U.y))*lerp(.86,1,smoothstep(0,.14,1-fq.y));
  float kinh=front&&(st>.5&&st<2.5)?step(.15,fq.x)*step(fq.x,.86)*step(g?.06:.24,fq.y)*step(fq.y,.78):0;if(g&&st>1.5)kinh=0;rough=lerp(.82,.2,kinh);
 }else if(k<2.5){c=o(TEXTURE2D_ARGS(_Anh,sampler_Anh),U/float2(5.2,4.8),float2(.75,0),float2(.25,.5)).rgb*lerp(1,c,.28)*(.92+.14*ns(p*.05));rough=.48;ao=lerp(.7,1,smoothstep(0,2.2,U.y));}
 else if(k<3.5){float3 tx=o(TEXTURE2D_ARGS(_Mai,sampler_Mai),(fmod(sd,2)>.5?U.yx:U)*.11+sd*float2(.17,.29),float2(.5,0),.5).rgb;tx=lerp(dot(tx,float3(.3,.59,.11)),tx,.62)*(.86+.24*ns(p*.048+sd)+.09*ns(p*.19));c=tx*lerp(1,c,.38);rough=.88;}
 else if(k<4.5){bool xanh=c.b>c.r*1.05,ngoi=c.r>c.b*1.22&&c.g>c.b*1.02,dor=c.r>c.b*1.12&&!ngoi;float2 g=xanh?float2(.5,.5):ngoi?float2(0,.5):dor?float2(0,0):float2(.5,.5);float3 tx=o(TEXTURE2D_ARGS(_Mai,sampler_Mai),U*.34,g,.5).rgb;
  if(!xanh&&!ngoi&&!dor)tx=dot(tx,float3(.3,.59,.11))*lerp(float3(.92,.94,.96),c*1.1,.45);else tx=lerp(tx,tx*lerp(.88,c*1.22,.35),.4);c=tx*(.91+.16*ns(p*.085+sd));rough=ngoi?.62:.38;}
 else{c*=lerp(.85,1.12,abs(n.x));rough=.22;}
c=lerp(c,dot(c,float3(.3,.59,.11))*float3(1.05,1,.93),.34)*(.9+.12*ns(float2(p.x+p.y,W.z*.35)*.9))*lerp(.84,1,smoothstep(0,1.2,W.z+.5*ns(p*1.3)));
#elif defined(_L_VAT)
 n=phang(i.w);float k=floor(i.u.z+.5);float2 U=i.u.xy;float3 them=0;
 if(k>20.5&&k<22.5){float4 t=k<21.5?SAMPLE_TEXTURE2D(_La,sampler_La,U):SAMPLE_TEXTURE2D(_Dua,sampler_Dua,U);clip(t.a-.42);c=t.rgb*c*1.12;float3 m=normalize(i.n.xzy);n=normalize(lerp(n,dot(m,m)>.1?m:float3(0,0,1),.8));n.z=abs(n.z);rough=.9;ao=.95;}
 else if(k>18.5&&k<20.5){c=SAMPLE_TEXTURE2D(_Vo,sampler_Vo,float2(frac(U.x)*.48+(k>19.5?.51:.01),U.y)).rgb*c;rough=.9;}
 else if(k>9.5&&k<18.5){float3 t;if(k<10.5)t=o(TEXTURE2D_ARGS(_Mat,sampler_Mat),U,float2(0,.5),.5).rgb;else if(k<11.5)t=o(TEXTURE2D_ARGS(_Mat,sampler_Mat),U,.5,.5).rgb;else if(k<12.5)t=o(TEXTURE2D_ARGS(_Mat,sampler_Mat),U,0,.5).rgb;else if(k<13.5)t=o(TEXTURE2D_ARGS(_Mat,sampler_Mat),U,float2(.5,.25),float2(.5,.25)).rgb;else if(k<14.5)t=o(TEXTURE2D_ARGS(_Mat,sampler_Mat),U,float2(.5,0),float2(.5,.25)).rgb;else if(k<15.5)t=o(TEXTURE2D_ARGS(_Mai,sampler_Mai),U*1.35,float2(0,.5),.5).rgb;else if(k<16.5)t=o(TEXTURE2D_ARGS(_Mai,sampler_Mai),U*1.35,.5,.5).rgb;else if(k<17.5)t=o(TEXTURE2D_ARGS(_Mai,sampler_Mai),U*1.35,0,.5).rgb;else t=o(TEXTURE2D_ARGS(_Mai,sampler_Mai),U*.7,float2(.5,0),.5).rgb;c*=t;rough=.7;ao=lerp(.74,1,smoothstep(0,2,W.z));}
 else if(k>3.5&&k<4.5)rough=.12;
 if(W.z<.06&&n.z<.5){float v=ns(float2(p.x+p.y,W.z*.8)*1.9),am=1-smoothstep(-1.25,-.45,W.z+v*.5);c*=lerp(1,.45,am);c=lerp(c,float3(.17,.20,.11),am*smoothstep(.35,.7,v)*.8);c*=.82+.2*v;rough=lerp(rough,.35,am);}
 else if(k>1.5&&k<3.5)them=lin(c)*.35;
#elif defined(_L_DUONG)
 n=float3(0,0,1);{float near=1-smoothstep(18,70,D),mid=1-smoothstep(60,260,D),aa=clamp(D*.0016,.012,.35),cl=floor(i.q.x),rnd=frac(i.q.x),u=i.u.x,s=i.u.y,hw=i.u.z,L=i.u.w,e=hw-abs(u);bool con=cl>7.5||(cl>5.5&&rnd>.45);
 float big=ns(p*.07)*.6+ns(p*.31)*.4,gr=lerp(.5,h2(floor(p*118)),1-smoothstep(4,13,D))*.55+ns(p*27)*.45,dust=smoothstep(.9,0,e)*(.55+.45*ns(p*1.7));
 if(con){c=lerp(float3(.455,.445,.42),float3(.545,.53,.50),big)*(1+(gr-.5)*.13*near);float m=max(1,floor(L/4+.5)),q=s/max(L,.01)*m,j=min(frac(q),1-frac(q))*L/m;c*=1-.33*ln(j,.018,aa)*mid*step(1,L);c*=1-.13*smoothstep(.52,.78,ns(p*.8+4));c=lerp(c,float3(.40,.41,.36),smoothstep(.45,0,e)*.45);}
 else{c=lerp(float3(.315,.315,.312),float3(.405,.40,.388),big)+(cl>4.5?.018:0);c*=1+(gr-.5)*lerp(.04,.30,near);n=normalize(float3((float2(ns(p*41),ns(p*41+17))-.5)*.34*near,1));float lane=hw>3?hw*.5:0,lu=abs(abs(u)-lane);c*=1+.05*ln(lu-.78,.28,.3)*mid-.05*ln(lu,.24,.35)*ns(float2(s*.23,u))*mid;
  float2 g=float2(floor(s/9),floor((u+hw)/2.6)),fr=float2(frac(s/9)*9,frac((u+hw)/2.6)*2.6);float h=h2(g+floor(rnd*91)+cl);if(h>.9&&e>.2){float2 sz=float2(1.2+h2(g+3)*4,.8+h2(g+5)*1.2),b=step(float2(.5,.2),fr)*step(fr,sz+float2(.5,.2));float mep=b.x*b.y*(1-step(float2(.56,.26),fr).x*step(float2(.56,.26),fr).y*step(fr.x,sz.x+.44)*step(fr.y,sz.y+.14));c=lerp(c,float3(.285,.288,.292)*(1+(gr-.5)*.16*near),b.x*b.y*(.28+.3*h2(g+9)));c*=1-.1*mep*mid*ns(p*3.1);}
  float k=abs(ns(p*.55+7)-.5)+.35*abs(ns(p*2.3)-.5);c*=1-.24*(1-smoothstep(.004,.022,k))*near*step(.42,ns(p*.045+2));c=lerp(c,float3(.56,.53,.47),dust*.35);
  float en=min(s-i.q.z,L-s-i.q.w),ok=step(0,en),wear=lerp(1,.55+.45*smoothstep(.22,.55,ns(p*2.6)+.25*gr),mid),m=0,per=L/max(1,floor(L/6+.5)),da=step(frac(s/max(per,.01)),.42);
  if(cl<5.5&&L>3){if(i.q.y<.5){float mm=ln(u,.075,aa)*((i.q.z+i.q.w>.5&&en<16)?1:da)*ok*wear;c=lerp(c,float3(.93,.70,.16),mm*.92);if(hw>6.5)m=ln(abs(u)-hw*.52,.065,aa)*da;}else m=ln(u,.07,aa)*da;if(cl<3.5)m=max(m,ln(e-.32,.075,aa));c=lerp(c,float3(.9,.9,.87),m*ok*wear*.9);}}
 rough=.86;}
#elif defined(_L_VIAHE)
 n=float3(0,0,1);{float near=1-smoothstep(14,60,D),k=abs(i.u.x)-i.u.z,s=i.u.y,big=ns(p*.19);if(k<.24){c=float3(.66,.65,.62)*(.92+.12*big);c*=1-.42*ln(k-.02,.03,.03);}
 else{float mt=i.q.y;
 if(mt<.5){float2 q=float2(s,k)/float2(.24,.12);q.x+=.5*fmod(floor(q.y),2);float2 a=floor(q),g=frac(q);float3 t=lerp(float3(.50,.33,.30),float3(.60,.42,.37),h2(a));c=lerp(float3(.545,.375,.335),t,near);float j=min(min(g.x,1-g.x)*2,min(g.y,1-g.y));c*=1-.28*(1-smoothstep(.04,.12,j))*near;}
 else if(mt<1.5){float2 q=float2(s,k)/.4,a=floor(q),g=frac(q);c=lerp(float3(.66,.62,.55),float3(.66,.62,.55)*(.9+.2*h2(a)),near);float j=min(min(g.x,1-g.x),min(g.y,1-g.y));c*=1-.24*(1-smoothstep(.02,.07,j))*near;}
 else{c=float3(.57,.56,.525)*(1+(ns(p*48)-.5)*.16*near);float j=min(frac(s/2),1-frac(s/2))*2;c*=1-.3*ln(j,.015,.02)*near;}
 c*=.78+.3*big;c*=1-.22*smoothstep(.5,.8,ns(p*1.1+3));}rough=.84;}
#elif defined(_L_MAU)
 n=normalize(i.n.xzy);if(dot(n,_WorldSpaceCameraPos.xzy-W)<0)n=-n;c=SAMPLE_TEXTURE2D(_Anh,sampler_Anh,i.u.xy).rgb*_Mau.rgb;rough=_Mau.a;
 if(_Chi>.5){float2 w2=abs(n.z)>.6?p:float2(abs(n.x)>abs(n.y)?p.y:p.x,W.z);float gan=1-smoothstep(5,26,D),g1=ns(w2*34),g2=ns(w2*11+3);c*=1+((g1-.5)*.1+(g2-.5)*.09)*gan;c*=lerp(.80,1,smoothstep(.15,.95,W.z+ns(w2*2.1)*.5));c=lerp(c,c*float3(.86,.83,.76),smoothstep(.55,.9,ns(float2(w2.x*1.7,w2.y*.22)))*.45);rough+=(g2-.5)*.12;}
 if(_Xanh>.5){float l=dot(c,float3(.3,.59,.11)),y=mul(unity_WorldToObject,float4(i.w,1)).y,k=_Xanh<1.5?smoothstep(.3,.55,l):max(smoothstep(.02,.05,y)*(1-smoothstep(.50,.53,y)),smoothstep(.68,.71,y));c=lerp(c,float3(0,.72,.69)*(.72+.34*l),k);}
#elif defined(_L_DAT)
 n=float3(0,0,1);{float a=ns(p*.045),b=ns(p*.35),gan=1-smoothstep(5,20,D),g=ns(p*52)*.6+ns(p*19)*.4;float3 xm=lerp(float3(.43,.42,.39),float3(.505,.495,.46),b),co=lerp(float3(.33,.39,.24),float3(.42,.46,.31),b);float la=smoothstep(.9,.97,a)*.6;
  float2 q=p/2.4,f2=min(frac(q),1-frac(q))*2.4;float2 id=floor(q);xm*=.95+.09*h2(id);xm*=1-.34*(1-smoothstep(.008,.02+D*.0012,min(f2.x,f2.y)))*(1-smoothstep(30,90,D));xm*=1-.16*smoothstep(.5,.85,ns(p*1.3+9));xm=lerp(xm,float3(.40,.36,.30),smoothstep(.55,.9,ns(p*.5+3))*.3);
  c=lerp(xm,co,la)*(1+(g-.5)*.2*gan);n=normalize(float3((float2(ns(p*33),ns(p*33+11))-.5)*.16*gan,1));rough=.92;}
#else
 {float t=_Time.y;float2 a=p*.32+float2(t*.22,t*.1),b=p*.9-float2(t*.3,-t*.16);float e=.06,x=ns(a)+.5*ns(b);float2 g=float2(ns(a+float2(e,0))+.5*ns(b+float2(e,0))-x,ns(a+float2(0,e))+.5*ns(b+float2(0,e))-x)/e;float fa=1-smoothstep(30,260,D);n=normalize(float3(-g*.13*fa,1));
 float3 V=normalize(W-_WorldSpaceCameraPos.xzy),r=reflect(V,n);float fr=.04+.96*pow(1-saturate(-dot(V,n)),5);Light l=GetMainLight(TransformWorldToShadowCoord(i.w));
 float ph=saturate(r.z*2.2);float3 day=lin(lerp(float3(.335,.33,.235),float3(.37,.385,.29),ns(p*.045)))*(.42+.62*l.shadowAttenuation);
 // phản xạ: sát đường chân trời là bóng dãy nhà hai bờ, lên cao mới là trời
 float3 tr=lin(lerp(float3(.50,.51,.47),lerp(CHAN,TROI,saturate(r.z*1.3)),smoothstep(.05,.34,r.z+(ns(p*.7)-.5)*.1)));
 return xong(lerp(day,tr*.8,saturate(fr*.62))+pow(max(dot(r,l.direction.xzy),0),220)*1.1*l.shadowAttenuation,i.w);}
#endif
 float3 L=sang(c,n,i.w,rough,ao);
#if defined(_L_VAT)
 L+=them;if(k>3.5&&k<4.5){float3 V=normalize(W-_WorldSpaceCameraPos.xzy),r=reflect(V,n);L=lerp(L,lin(lerp(CHAN,TROI,saturate(r.z*1.4))),.45);}
#endif
 return xong(L,i.w);}
ENDHLSL}
Pass{Tags{"LightMode"="ShadowCaster"}ColorMask 0
HLSLPROGRAM
#pragma vertex v
#pragma fragment f
#pragma shader_feature_local _L_NHA _L_VAT _L_DUONG _L_VIAHE _L_MAU _L_DAT _L_NUOC
#include "Phu.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
float3 _LightDirection;
struct O{float4 p:SV_POSITION;float3 u:TEXCOORD0;};
O v(VA a){O o;float3 w=TransformObjectToWorld(a.p);o.p=TransformWorldToHClip(ApplyShadowBias(w,_LightDirection,_LightDirection));o.p=ApplyShadowClamping(o.p);o.u=a.u.xyz;return o;}
half4 f(O i):SV_Target{
#if defined(_L_VAT)
 if(i.u.z>20.5&&i.u.z<22.5)clip((i.u.z<21.5?SAMPLE_TEXTURE2D(_La,sampler_La,i.u.xy).a:SAMPLE_TEXTURE2D(_Dua,sampler_Dua,i.u.xy).a)-.42);
#endif
 return 0;}
ENDHLSL}
}}
