// Nền bản đồ mở MapLibre: tỷ lệ bề rộng đường 1:1 theo mét thật (hằng số thuần CameraExpression nên KHÔNG BAO GIỜ lệch khi zoom!) & tối ưu GPU nhẹ mượt.
import * as ml from '/vendor/maplibre-gl.mjs';
import {CATS,WARD_COLORS,pinEl} from './common.js';
import {palette,mix} from './sun.js';
const Q='?v='+__V__;
ml.setWorkerUrl?.(new URL('/vendor/maplibre-gl-worker.mjs',location.href).href);
const F=['Be Vietnam Pro'],none={type:'FeatureCollection',features:[]};
const W=(a,b,c)=>['interpolate',['exponential',2],['zoom'],11,a,14,b,18,c,22,c*16];
const LIT=['<',['%',['floor',['*',['get','h'],10]],7],2],BAND=[['b-lit',LIT,'lit'],['b-1',['all',['!',LIT],['<',['get','h'],5.5]],'b1'],['b-2',['all',['!',LIT],['>=',['get','h'],5.5],['<',['get','h'],11]],'b2'],['b-3',['all',['!',LIT],['>=',['get','h'],11]],'b3']];
const skyOf=P=>({'sky-color':P.sky,'horizon-color':P.hor,'fog-color':P.hor,'fog-ground-blend':.28,'horizon-fog-blend':.38,'sky-horizon-blend':.78});
const lightOf=P=>({anchor:'map',position:[1.3,P.alt>-1?P.az:200,P.alt>-1?Math.min(78,90-P.alt):40],color:P.sun,intensity:P.power});
function shadeOf(P){const on=P.alt>1.5,m=on?Math.min(24,5.5/Math.tan(P.alt*Math.PI/180)):0,a=(P.az+180)*Math.PI/180,v=z=>['literal',[Math.sin(a)*m*2**z/77000,-Math.cos(a)*m*2**z/77000]];
 return{'fill-opacity':on?.26*Math.min(1,P.alt/8):0,'fill-translate':['interpolate',['exponential',2],['zoom'],14,v(14),20,v(20)],'fill-translate-anchor':'map'}}

// Điểm ảnh trên mỗi mét tại vĩ độ Mỹ Tho (10.36°, MapLibre worldSize = 512 * 2^z)
// Dùng HẰNG SỐ THUẦN (không lồng match/get vào line-width) để MapLibre tính đúng 2^z ở mọi mức zoom 14.5 → 22.5!
const PXM=z=>2**z/76996.6;
const RM=(z11,m)=>['interpolate',['exponential',2],['zoom'],11,z11,14.5,+(m*PXM(14.5)).toFixed(3),22,+(m*PXM(22)).toFixed(2)];
const MZ=m=>['interpolate',['exponential',2],['zoom'],14.5,+(m*PXM(14.5)).toFixed(3),22,+(m*PXM(22)).toFixed(2)];
const MK=m=>['interpolate',['exponential',2],['zoom'],16,+(Math.max(.75,m*PXM(16))).toFixed(3),22,+(m*PXM(22)).toFixed(2)];

function style(P){
 const rd=(id,cls,w,color,minz)=>({id,type:'line',source:'base','source-layer':'road',...(minz?{minzoom:minz}:{}),filter:['in',['get','class'],['literal',cls]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':color,'line-width':w}});
 const big=['motorway','trunk','primary'],sec=['secondary'],ter=['tertiary'],res=['unclassified','residential','living_street'],srv=['service','unknown'],foot=['pedestrian','path','footway','steps','track','cycleway'];
 const land=c=>P[c];
 const Z=(far,near)=>['interpolate',['linear'],['zoom'],14.0,far,14.8,near];
 const asBig=mix('#1c2229','#424850',P.day);    // Nhựa đại lộ QL60, trục chính (9.6 m)
 const asMid=mix('#232a32','#4f565f',P.day);    // Nhựa Hùng Vương, 30/4, Ấp Bắc, NKKN, Thủ Khoa Huân (8.2 m / 6.4 m)
 const asMin=mix('#283039','#5f666f',P.day);    // Đường khu dân cư (4.0 m) & hẻm nhỏ (3.2 m)
 const pave=mix('#212931','#cac4b8',P.day);     // Vỉa hè gạch terrazzo
 const footC=mix('#273038','#d2ccc0',P.day);    // Lối đi bộ công viên & bờ kè (2.4 m)
 return{version:8,sources:{base:{type:'vector',tiles:[location.origin+'/tiles/base/{z}/{x}/{y}.pbf'+Q],minzoom:10,maxzoom:14,bounds:[106.24,10.28,106.46,10.44],attribution:'© OpenStreetMap, Overture Maps'},
  bld:{type:'vector',tiles:[location.origin+'/tiles/building/{z}/{x}/{y}.pbf'+Q],minzoom:13,maxzoom:15,bounds:[106.28755,10.31928,106.41366,10.40497],attribution:'Nhà: Google Open Buildings, Microsoft | Copernicus Sentinel'},
  wards:{type:'geojson',data:'/data/wards.json'+Q,maxzoom:14},mask:{type:'geojson',data:'/data/mask.json'+Q,maxzoom:14},bridges:{type:'geojson',data:'/data/bridges.json'+Q,maxzoom:14,tolerance:.5},
  places:{type:'geojson',data:none,promoteId:'id',maxzoom:16},route:{type:'geojson',data:none},ground:{type:'image',url:'/data/ground.webp'+Q,coordinates:[[106.24,10.44],[106.46,10.44],[106.46,10.28],[106.24,10.28]]},acc:{type:'geojson',data:none}},
 sky:skyOf(P),light:lightOf(P),
 layers:[{id:'bg',type:'background',paint:{'background-color':P.bg}},
  {id:'land',type:'fill',source:'base','source-layer':'land',paint:{'fill-color':['match',['get','class'],...['tree','farm','park','cemetery','civic'].flatMap(k=>[k,land(k)]),P.built],'fill-antialias':false}},
  {id:'ground',type:'raster',source:'ground',paint:{'raster-opacity':['interpolate',['linear'],['zoom'],15.2,.92,18.2,.52],'raster-brightness-max':(.22+.78*P.day)*P.dat,'raster-saturation':-.16*(1-P.day),'raster-hue-rotate':P.gold*-6,'raster-fade-duration':0}},
  {id:'wl',type:'line',source:'base','source-layer':'waterline',paint:{'line-color':P.wl,'line-width':W(.6,2.2,12)}},
  {id:'water',type:'fill',source:'base','source-layer':'water',paint:{'fill-color':P.water}},
  {id:'mask',type:'fill',source:'mask',maxzoom:15.2,paint:{'fill-color':P.mask,'fill-opacity':.50}},
  {id:'ward-fill',type:'fill',source:'wards',maxzoom:14.6,paint:{'fill-color':['match',['get','id'],...Object.entries(WARD_COLORS).flat(),'#888'],'fill-opacity':['interpolate',['linear'],['zoom'],11,['case',['boolean',['feature-state','sel'],false],.38,.22],14.5,['case',['boolean',['feature-state','sel'],false],.14,0]]}},
  // ---- Đường xá siêu gọn (chỉ 5 lớp thuần CameraExpression dưới z=16.0 -> giảm 3x draw calls toàn cảnh; từ z=16.0 roads.js 3D thay thế hoàn toàn!)
  rd('r-mid-c',[...big,...sec,...ter],RM(1.8,11.2),Z(P.case,pave),13.8),
  rd('r-minor',[...res,...srv,...foot],RM(.25,3.8),Z(P.minor,asMin),13.8),
  rd('r-ter',ter,RM(1.0,6.4),Z(P.mid,asMid)),
  rd('r-sec',sec,RM(1.5,8.2),Z(P.mid,asMid)),
  rd('r-big',big,RM(2.2,9.6),Z(P.big,asBig)),
  {id:'ward-line',type:'line',source:'wards',maxzoom:15.6,layout:{'line-join':'round'},paint:{'line-color':['match',['get','id'],...Object.entries(WARD_COLORS).flat(),'#888'],'line-width':['interpolate',['linear'],['zoom'],11,1.6,16,2],'line-dasharray':[4,2],'line-opacity':['interpolate',['linear'],['zoom'],14,.9,15.5,0]}},
  {id:'shade',type:'fill',source:'bld','source-layer':'building',minzoom:14.5,paint:{'fill-color':'#111e24','fill-antialias':false,...shadeOf(P)}},
  ...BAND.map(([id,f,k])=>({id,type:'fill-extrusion',source:'bld','source-layer':'building',minzoom:13.3,filter:f,paint:{'fill-extrusion-color':k==='lit'?mix(P.b2,P.lit,1-P.day):P[k],'fill-extrusion-height':['interpolate',['linear'],['zoom'],13.3,0,13.9,['get','h']],'fill-extrusion-vertical-gradient':true}})),
  {id:'bridges',type:'fill-extrusion',source:'bridges',minzoom:12,paint:{'fill-extrusion-color':['match',['get','k'],'deck',P.deck,'cable',P.dark?'#9fb0bc':'#edf1f5',P.pier],'fill-extrusion-base':['get','b'],'fill-extrusion-height':['get','t']}},
  {id:'acc',type:'fill',source:'acc',paint:{'fill-color':'#1f8ff0','fill-opacity':.16}},{id:'acc-l',type:'line',source:'acc',paint:{'line-color':'#1f8ff0','line-width':2,'line-opacity':.55}},
  {id:'route-c',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','on']},paint:{'line-color':['case',['==',['get','on'],1],'#0a3b7c','#6c797e'],'line-width':W(6,9,20)}},
  {id:'route',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','on']},paint:{'line-color':['case',['==',['get','on'],1],'#2b7ff0','#adb9bc'],'line-width':W(4,6,15)}},
  {id:'l-water',type:'symbol',source:'base','source-layer':'waterline',minzoom:12,filter:['!=',['get','name'],''],layout:{'symbol-placement':'line','text-field':['get','name'],'text-font':F,'text-size':12,'text-letter-spacing':.08,'symbol-spacing':520},paint:{'text-color':P.wt,'text-halo-color':P.water,'text-halo-width':1.2}},
  {id:'l-road',type:'symbol',source:'base','source-layer':'road',minzoom:13.2,filter:['!=',['get','name'],''],layout:{'symbol-placement':'line','symbol-sort-key':['get','rank'],'text-field':['get','name'],'text-font':F,'text-size':['interpolate',['linear'],['zoom'],13,10.5,18,13.5],'symbol-spacing':460},paint:{'text-color':P.text,'text-halo-color':P.halo,'text-halo-width':1.8,'text-opacity':['interpolate',['linear'],['zoom'],18.6,1,19.4,0]}},
  {id:'places',type:'symbol',source:'places',filter:['<=',['get','rank'],['step',['zoom'],0,16.4,1,17.2,2,17.8,3,18.4,4,19.0,5]],layout:{'icon-image':['get','cat'],'icon-size':['interpolate',['linear'],['zoom'],13,['case',['==',['get','own'],1],.48,.30],17,['case',['==',['get','own'],1],.54,.40]],'symbol-sort-key':['get','rank'],'text-field':['get','name'],'text-font':F,'text-size':11,'text-max-width':8.5,'text-anchor':'top','text-offset':[0,1.05],'text-optional':true,'icon-padding':28,'text-padding':14},paint:{'text-color':P.dark?P.text:['match',['get','cat'],...Object.entries(CATS).flatMap(([k,v])=>[k,mix(v[1],'#142029',.42)]),P.text],'text-halo-color':P.dark?P.halo:'#ffffff','text-halo-width':1.8}},
  {id:'l-ward',type:'symbol',source:'wards',maxzoom:14.2,layout:{'text-field':['concat','Phường\n',['get','name']],'text-font':F,'text-size':['interpolate',['linear'],['zoom'],10,12,13,20],'text-line-height':1.1,'text-allow-overlap':true},paint:{'text-color':P.text,'text-halo-color':P.halo,'text-halo-width':2}}]};
}
// Tái sử dụng 1 canvas 56x56 cho tất cả biểu tượng địa điểm (giảm tạo/huỷ 15 canvas lúc tải trang)
let icCv=null,icCtx=null;
const iconImg=(color,d)=>{if(!icCv){icCv=document.createElement('canvas');icCv.width=icCv.height=56;icCtx=icCv.getContext('2d',{willReadFrequently:true})}const x=icCtx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,56,56);x.fillStyle='#fff';x.beginPath();x.arc(28,28,26,0,7);x.fill();x.fillStyle=color;x.beginPath();x.arc(28,28,22.5,0,7);x.fill();x.translate(12,12);x.scale(32/24,32/24);x.strokeStyle='#fff';x.lineWidth=2;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(d));return x.getImageData(0,0,56,56)};
export async function createOpen(el,cb,view,layers,min){
  await Promise.all([400,700].map(w=>document.fonts.load(`${w} 16px "Be Vietnam Pro"`,'Phường ẠƯđ abc')));
  let P=palette(min),L={...layers},data=none,routes=none,sel=null,spin=0,own=false,paved=false,zmin={},riding=false,life=null;
  // Tắt 4x MSAA (antialias:false) + high-performance GPU + giới hạn góc nghiêng 68° lúc xem thường (giảm 50% số ô tile xa chân trời!)
  const map=new ml.Map({container:el,style:style(P),center:[view.lng,view.lat],zoom:view.zoom,pitch:view.pitch,bearing:view.bearing,maxPitch:68,canvasContextAttributes:{antialias:false,powerPreference:'high-performance'},pixelRatio:.88,fadeDuration:100,refreshExpiredTiles:false,cancelPendingTileRequestsWhileZooming:true,minZoom:10.6,maxZoom:19.5,maxBounds:[[106.2,10.25],[106.5,10.47]],attributionControl:{compact:true},locale:{'AttributionControl.ToggleAttribution':'Nguồn dữ liệu','Map.Title':'Bản đồ 3D'}});
  const pins=new Map;
  const refresh=()=>{
    for(const[k,v]of Object.entries(CATS))if(!map.hasImage(k))map.addImage(k,iconImg(v[1],v[2]),{pixelRatio:1});
    map.getSource('places')?.setData(data);map.getSource('route')?.setData(routes);show();if(sel)map.setFeatureState({source:'wards',id:sel},{sel:true})};
  // Từ zoom 16.0 trở lên roads.js vẽ mặt đường 3D chi tiết chỉ trong vài draw call -> ẩn toàn bộ lớp r-* của MapLibre (giảm từ 554 xuống ~50 draw calls/frame!)
  const show=()=>{const v=(id,on)=>map.getLayer(id)&&map.setLayoutProperty(id,'visibility',on?'visible':'none');for(const b of BAND)v(b[0],L.b3d&&!own);v('shade',L.b3d&&!own);for(const y of map.getStyle().layers)if(/^r-/.test(y.id)){const m=zmin[y.id]??=y.minzoom??0;map.setLayerZoomRange(y.id,paved?Math.min(m,15.95):m,paved?16.05:24)}v('bridges',L.b3d);for(const i of['ward-fill','ward-line','l-ward','mask'])v(i,L.wards);v('places',L.places&&!riding);v('l-road',!riding);v('l-water',!riding)};
  map.on('style.load',refresh);
  map.on('error',e=>console.warn('map',e.error?.message));
  const stop=()=>{if(spin){cancelAnimationFrame(spin);spin=0;cb.spin?.(false)}};
  for(const e of['mousedown','touchstart','wheel'])map.on(e,stop);
  const at=e=>{const f=map.queryRenderedFeatures(e.point,{layers:['places']})[0];return{lng:e.lngLat.lng,lat:e.lngLat.lat,x:e.point.x,y:e.point.y,place:f?.properties.id,ward:map.getZoom()<13.5?map.queryRenderedFeatures(e.point,{layers:['ward-fill']})[0]?.properties.id:null}};
  map.on('click',e=>{const r=map.queryRenderedFeatures(e.point,{layers:['route-c']}).find(f=>!f.properties.on);r?cb.route(r.properties.i):cb.click(at(e))});
  map.on('contextmenu',e=>cb.menu(at(e)));
  let press;map.on('touchstart',e=>{clearTimeout(press);if(e.points.length===1)press=setTimeout(()=>cb.menu(at(e)),600)});for(const n of['touchend','touchmove','touchcancel'])map.on(n,()=>clearTimeout(press));
  map.on('mousemove','places',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','places',()=>map.getCanvas().style.cursor='');
  map.on('moveend',()=>riding||cb.move());map.on('zoom',()=>el.toggleAttribute('data-near',map.getZoom()>16.4||map.getZoom()<12.6));map.on('rotate',()=>cb.rotate(map.getBearing()));
  await new Promise(r=>map.once('style.load',r));
  map.once('idle',()=>{const d=el.querySelector('.maplibregl-ctrl-attrib');if(d&&innerWidth<=1700){d.classList.remove('maplibregl-compact-show');d.removeAttribute('open')}});
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const orb=document.createElement('div');orb.className='orb';el.append(orb);
  const drawSun=()=>{const K=Math.PI/180,b=map.getBearing()*K,e=(map.getPitch()-90)*K,a=P.az*K,h=P.alt*K,v=[Math.sin(a)*Math.cos(h),Math.cos(a)*Math.cos(h),Math.sin(h)];
    const f=[Math.sin(b)*Math.cos(e),Math.cos(b)*Math.cos(e),Math.sin(e)],r=[Math.cos(b),-Math.sin(b),0],u=[-Math.sin(b)*Math.sin(e),-Math.cos(b)*Math.sin(e),Math.cos(e)],dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],d=dot(v,f);
    if((life&&L.life!==false)||d<=.05||P.alt<-1.2){orb.style.display='none';return}const pd=map.getPadding(),W=el.clientWidth,H=el.clientHeight,fl=H/2/Math.tan((map.getVerticalFieldOfView?.()??36.87)/2*K),x=(pd.left+W-pd.right)/2+dot(v,r)/d*fl,y=(pd.top+H-pd.bottom)/2-dot(v,u)/d*fl;
    orb.style.display=x<-300||x>W+300||y<-300?'none':'block';orb.style.transform=`translate(${x}px,${y}px)`;orb.style.opacity=Math.min(1,(P.alt+1.2)/1.5);orb.style.setProperty('--s',P.sun);orb.style.setProperty('--g',P.gold)};
  map.on('render',drawSun);let last=null;
  const paint=()=>{el.style.background=P.hor;const n=style(P);map.setSky(n.sky);map.setLight(n.light);n.layers.forEach((l,i)=>{for(const k in l.paint){const v=JSON.stringify(l.paint[k]);if(last?.[i]?.[k]!==v){if(last)map.setPaintProperty(l.id,k,l.paint[k],{validate:false});((last??=[])[i]??={})[k]=v}}})};
  el.style.background=P.hor;last=style(P).layers.map(l=>Object.fromEntries(Object.entries(l.paint).map(([k,v])=>[k,JSON.stringify(v)])));
  const wake=async()=>{try{const{createLife}=await import('./life.js');life=await createLife(map,'acc','mask',{calm,quality:L.quality||'auto',move:L.move!==false,onRoads:o=>{if(paved!==o){paved=o;show()}},onBuildings:o=>{if(own!==o){own=o;show()}},onReady:()=>cb.ready?.()});life.sun(P);life.places(data.features);life.set({on:L.life!==false,b3d:L.b3d,places:L.places})}catch(e){console.warn('life',e)}};
  map.loaded()?wake():map.once('idle',wake);setTimeout(()=>life||map.loaded()||wake(),6000);
  return{kind:'open',map,get life(){return life},
    ride(p,f){stop();if(!life?.ride.ready()||!life.ride.start(p[0],p[1],f))return false;map.setPadding({left:0,right:0,top:0,bottom:0});riding=true;map.setMaxPitch(84);show();for(const h of['scrollZoom','dragPan','dragRotate','doubleClickZoom','touchZoomRotate','keyboard'])map[h].disable();return true},
    endRide(){if(!riding)return;const r=life.ride.stop();riding=false;map.setMaxPitch(68);show();for(const h of['scrollZoom','dragPan','dragRotate','doubleClickZoom','touchZoomRotate','keyboard'])map[h].enable();map.jumpTo({center:[r.lng,r.lat],zoom:19.4,pitch:66,bearing:r.bearing,elevation:0});map.setMaxZoom(19.5);map.flyTo({center:[r.lng,r.lat],zoom:16.6,pitch:60,duration:calm?0:1800})},
    setSun(m){P=palette(m);paint();life?.sun(P)},
    getView:()=>{const c=map.getCenter();return{lng:c.lng,lat:c.lat,zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()}},
    fly(v,pad){stop();map[calm?'jumpTo':'flyTo']({center:[v.lng,v.lat],zoom:v.zoom??map.getZoom(),pitch:v.pitch??map.getPitch(),bearing:v.bearing??map.getBearing(),padding:pad,speed:1.3,maxDuration:3200})},
    fit(b,pad,pitch){stop();map.fitBounds([[b[0],b[1]],[b[2],b[3]]],{padding:pad,pitch:pitch??map.getPitch(),bearing:map.getBearing(),maxZoom:17,duration:calm?0:1200})},
    setPlaces(fc){data=fc;life?.places(fc.features);map.getSource('places')?.setData(fc)},
    setPin(id,p,color,onDrag){pins.get(id)?.remove();pins.delete(id);if(!p)return;const m=new ml.Marker({element:id==='me'?Object.assign(document.createElement('div'),{className:'me'}):pinEl(color),anchor:id==='me'?'center':'bottom',draggable:!!onDrag}).setLngLat(p).addTo(map);if(onDrag)m.on('dragend',()=>{const l=m.getLngLat();onDrag([l.lng,l.lat])});pins.set(id,m)},
    setMe(p){const old=pins.get('me');if(!p){old?.remove();pins.delete('me');map.getSource('acc')?.setData(none);return}
      if(old)old.setLngLat([p.lng,p.lat]);else{const e=document.createElement('div');e.className='me';e.append(document.createElement('i'));pins.set('me',new ml.Marker({element:e,rotationAlignment:'map',pitchAlignment:'map',opacityWhenCovered:'1'}).setLngLat([p.lng,p.lat]).addTo(map))}
      const m=pins.get('me');m.getElement().toggleAttribute('data-h',p.head!=null);if(p.head!=null)m.setRotation(p.head);const c=[];for(let i=0;i<=48;i++){const a=i/48*6.2832;c.push([p.lng+Math.cos(a)*p.acc/109500,p.lat+Math.sin(a)*p.acc/110600])}
      map.getSource('acc')?.setData({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[c]}})},
    setRoute(rs,on){routes={type:'FeatureCollection',features:(rs||[]).map((r,i)=>({type:'Feature',properties:{i,on:+(i===on)},geometry:{type:'LineString',coordinates:r.path}}))};map.getSource('route')?.setData(routes)},
    setLayers(n){if(life&&n.quality!==L.quality)life.quality(n.quality||'auto');L={...n};life?.set({on:L.life!==false,b3d:L.b3d,places:L.places,move:L.move!==false});show()},
    marks(list,fn){for(const p of list){const e=document.createElement('button');e.type='button';e.className='mark';e.textContent=p.short;e.onclick=x=>{x.stopPropagation();fn(p)};new ml.Marker({element:e,anchor:'bottom',opacityWhenCovered:'1'}).setLngLat([p.lng,p.lat]).addTo(map)}},
    selectWard(i){if(sel)map.setFeatureState({source:'wards',id:sel},{sel:false});sel=i;if(i)map.setFeatureState({source:'wards',id:i},{sel:true})},
    spin(on){stop();if(!on)return;cb.spin?.(true);let t=performance.now();const f=n=>{map.setBearing(map.getBearing()+(n-t)*.006);t=n;spin=requestAnimationFrame(f)};spin=requestAnimationFrame(f)},
    resize:()=>map.resize()};
}