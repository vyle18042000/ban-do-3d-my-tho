// Cách tô chung, chuyển từ GLSL của bản đồ web (web/life.js, web/roads.js). Tính trong hệ bản đồ: x đông, y bắc, z lên.
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
TEXTURE2D(_Anh);SAMPLER(sampler_Anh);TEXTURE2D(_Mai);SAMPLER(sampler_Mai);TEXTURE2D(_Mat);SAMPLER(sampler_Mat);TEXTURE2D(_La);SAMPLER(sampler_La);TEXTURE2D(_Dua);SAMPLER(sampler_Dua);TEXTURE2D(_Vo);SAMPLER(sampler_Vo);
CBUFFER_START(UnityPerMaterial)
half4 _Mau;float _Xanh,_Chi;
CBUFFER_END
static const float3 CHAN=float3(.80,.875,.915),TROI=float3(.47,.69,.89);
float h1(float n){return frac(sin(n)*43758.5453);}
float h2(float2 p){p=frac(p*float2(.1031,.1030));p+=dot(p,p.yx+33.33);return frac((p.x+p.y)*p.x*19.19+p.y*7.7);}
float ns(float2 p){float2 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(h2(i),h2(i+float2(1,0)),f.x),lerp(h2(i+float2(0,1)),h2(i+1),f.x),f.y);}
float3 lin(float3 c){return pow(max(c,0),2.2);}
float3 aces(float3 x){return saturate((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
float ln(float d,float w,float a){return 1-smoothstep(w-a,w+a,abs(d));}
// lấy ô trong ảnh ghép, giữ đạo hàm liên tục để không lộ đường mạch
float4 o(TEXTURE2D_PARAM(t,s),float2 uv,float2 g,float2 sz){float2 b=sz-.016;return SAMPLE_TEXTURE2D_GRAD(t,s,g+.008+frac(uv)*b,ddx(uv)*b,ddy(uv)*b);}
float3 sang(float3 c,float3 n,float3 ws,float rough,float ao){
 Light l=GetMainLight(TransformWorldToShadowCoord(ws));float3 V=normalize(_WorldSpaceCameraPos-ws).xzy,S=l.direction.xzy;
 float ndl=max(dot(n,S),0),sh=l.shadowAttenuation;sh=lerp(sh,1,GetMainLightShadowFade(ws));
 float3 amb=lin(float3(.62,.66,.74))*.92,sun=lin(float3(1,.93,.80))*1.72;
 float3 d=lin(c)*(lerp(amb*float3(.62,.58,.5),amb*float3(.9,1.02,1.2),n.z*.5+.5)*ao+sun*sh*ndl);
 float3 H=normalize(S+V);float sp=pow(max(dot(n,H),0),lerp(88,10,rough))*lerp(.55,.025,rough)*sh*smoothstep(0,.14,ndl),fr=pow(1-max(dot(n,V),0),4.5)*(1-rough)*.2;
 return d+sun*sp+lin(lerp(CHAN,TROI,.6))*fr;}
half4 xong(float3 c,float3 ws){float d=distance(ws,_WorldSpaceCameraPos),f=1-exp(-max(0,d-90)*.0034);c=lerp(c,dot(c,float3(.25,.62,.13)),.14);return half4(lerp(aces(c),lin(CHAN),f*.96),1);}
struct VA{float3 p:POSITION;float3 n:NORMAL;float4 u:TEXCOORD0;float4 q:TEXCOORD1;half4 c:COLOR;};
struct FA{float4 p:SV_POSITION;float3 w:TEXCOORD0;float3 n:TEXCOORD1;float4 u:TEXCOORD2;float4 q:TEXCOORD3;half4 c:COLOR;};
FA dinh(VA v){FA o;o.w=TransformObjectToWorld(v.p);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(v.n);o.u=v.u;o.q=v.q;o.c=v.c;return o;}
float3 phang(float3 ws){float3 w=ws.xzy,n=normalize(cross(ddx(w),ddy(w)));return dot(n,_WorldSpaceCameraPos.xzy-w)<0?-n:n;}
