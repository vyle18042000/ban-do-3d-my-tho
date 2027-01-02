// Vị trí mặt trời tại Mỹ Tho và bảng màu tự nhiên sắc nét (đảm bảo đường xá nổi rõ ở mọi mức zoom).
const LAT=10.36*Math.PI/180,LNG=106.36,R=Math.PI/180;
export const nowMin=()=>{const d=new Date(Date.now()+7*36e5);return d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60};
const midnight=()=>{const d=new Date(Date.now()+7*36e5);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-7*36e5};
export function sunAt(min){
  const d=(midnight()+min*6e4)/864e5+2440587.5-2451545,g=(357.529+.98560028*d)*R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R;
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),H=((280.46062+360.98564737*d+LNG)*R)-ra;
  const alt=Math.asin(Math.sin(LAT)*Math.sin(dec)+Math.cos(LAT)*Math.cos(dec)*Math.cos(H)),az=Math.atan2(-Math.sin(H),Math.tan(dec)*Math.cos(LAT)-Math.sin(LAT)*Math.cos(H));
  return{alt:alt/R,az:((az/R)+360)%360};
}
export function riseSet(){let rise=0,set=0;for(let m=1;m<1440;m++){const a=sunAt(m-1).alt,b=sunAt(m).alt;if(a<-.833&&b>=-.833)rise=m;if(a>=-.833&&b<-.833)set=m}return{rise,set}}
export const clock=m=>{m=((Math.round(m)%1440)+1440)%1440;return`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
// Bảng màu đất, đường nhựa, vỉa hè, cầu Rạch Miễu và sông Tiền sắc nét, phân cấp rõ ràng ở mọi độ cao
const DAY={bg:'#d8ded2',tree:'#567445',farm:'#829a5e',park:'#64844c',cemetery:'#9ca494',civic:'#d3cec4',built:'#cfcabe',water:'#46666d',wl:'#54767d',case:'#969a9f',minor:'#f7f5f0',mid:'#f7ebd0',big:'#eab958',text:'#1c2e38',halo:'#f8f9f7',wt:'#2a4146',b1:'#eae4d8',b2:'#e4d8c4',b3:'#d8c8b0',lit:'#e2d8c8',mask:'#c4cac0',deck:'#5a6169',pier:'#e4e1d8'};
const NIGHT={bg:'#0c151c',tree:'#10201d',farm:'#111e1b',park:'#132620',cemetery:'#152024',civic:'#182228',built:'#141e24',water:'#0a2234',wl:'#0d293b',case:'#0e171e',minor:'#31414d',mid:'#4d4a40',big:'#846c3e',text:'#dce7ee',halo:'#0c151c',wt:'#7cb0c4',b1:'#223039',b2:'#2b3a44',b3:'#3a4750',lit:'#d9a054',mask:'#091116',deck:'#363f47',pier:'#848e96'};
const SKY=[[-14,'#060d1b','#132234','#d4e0f4',.16,0],[-6,'#162646','#584962','#e0d6e8',.18,.12],[-1,'#364d7c','#e28658','#ffd9be',.22,.46],[4,'#598ec4','#efc08a','#ffe3c2',.28,.38],[14,'#4b92d4','#cfe2f0','#fff4e4',.36,.08],[35,'#3c84cc','#c8e0f0','#fffaf2',.42,0]];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
export const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*t))};
export function palette(min){
  const s=sunAt(min),a=Math.max(-14,Math.min(35,s.alt));let i=0;while(i<SKY.length-2&&a>SKY[i+1][0])i++;
  const p=SKY[i],q=SKY[i+1],t=(a-p[0])/(q[0]-p[0]),lin=k=>p[k]+(q[k]-p[k])*t;let d=Math.max(0,Math.min(1,(s.alt+8)/13));d=d*d*(3-2*d);
  const o={},gold=lin(5);
  for(const k in DAY){o[k]=mix(NIGHT[k],DAY[k],d);if(!['text','halo','lit','wt'].includes(k))o[k]=mix(o[k],k==='water'||k==='wl'?'#cc8e62':['bg','built','civic','case','cemetery'].includes(k)?'#8a6448':'#c98a5e',gold*(k==='water'?.45:k==='bg'||k==='built'||k==='civic'?1.15:.4))}
  // mặt đất nằm ngang nhận ít nắng khi mặt trời thấp: làm tối theo cho khớp mặt đường 3D
  const dat=1-.45*d*Math.max(0,Math.min(1,1-s.alt/11));for(const k of['bg','built','civic','tree','farm','park','cemetery'])o[k]=mix('#1a2028',o[k],dat);
  const dark=d<.5,T=dark?NIGHT:DAY;o.text=T.text;o.halo=T.halo;o.wt=T.wt;
  return{...s,...o,min,sky:mix(p[1],q[1],t),hor:mix(p[2],q[2],t),sun:mix(p[3],q[3],t),power:lin(4),gold,day:d,dark,dat};
}
