import {CATS,I,WARD_COLORS,svg,h,fold,num,dist,dur,metres} from './common.js';
import {createOpen} from './engine-open.js';
import {createTour} from './tour.js';
import {palette,sunAt,riseSet,nowMin,clock} from './sun.js';
const $=s=>document.querySelector(s),body=$('#body'),q=$('#q'),mobile=()=>innerWidth<=760;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const HOME={lng:106.3646,lat:10.3548,zoom:15.85,pitch:66,bearing:-28};
// Công trình 3D tiêu biểu với góc máy tuyển chọn ([id, tên ngắn, góc xoay, lng dự phòng, lat dự phòng, zoom, mô tả ngắn])
const MARKS=[
  ['w366901565','Nhà thờ Chánh tòa',66,106.36495,10.36145,18.7,'Phục Hưng 1906 · 32 Hùng Vương'],
  ['w695981299','Chùa Vĩnh Tràng',18,106.37352,10.36264,18.3,'Kiến trúc Á-Âu · 3 tượng Phật'],
  ['','Vincom Plaza',-42,106.36370,10.35769,18.5,'Tân cổ điển · 1A Hùng Vương'],
  ['','THPT Nguyễn Đình Chiểu',72,106.36518,10.35896,17.8,'Collège de Mytho 1879 · Hùng Vương'],
  ['','Chợ Mỹ Tho & Cầu Quay',-28,106.36795,10.35680,17.8,'Nhà lồng chợ · Kênh Bảo Định'],
  ['','Nhà Bạch Công Tử',-48,106.37188,10.35575,19.0,'Di tích 1925 · 62 Đinh Bộ Lĩnh'],
  ['','Nhà cổ 30/4 – Huyện Toại',20,106.36769,10.35274,19.2,'Nhà kiểu Pháp hai tầng · Góc Huyện Toại'],
  ['','Rạp Định Tường xưa',-125,106.36780,10.35396,19.2,'Góc Trưng Trắc – Rạch Gầm'],
  ['','Ngân hàng Nhà nước & Bảo Việt',-28,106.36664,10.35284,19.0,'Góc Lê Lợi – 30/4'],
  ['','Bưu điện thành phố Mỹ Tho',-30,106.36593,10.35284,18.8,'Đường 30/4'],
  ['','Bảo tàng Tiền Giang',36,106.36597,10.36289,18.3,'Dinh Đốc Phủ Sứ · 2A Trương Vĩnh Ký'],
  ['','UBND & Bến tàu 30/4',16,106.36380,10.35305,17.9,'Hành chính tỉnh · Đường 30/4'],
  ['','Cảng Du Thuyền Mỹ Tho',12,106.36017,10.35195,18.5,'My Tho Marina · 1 Hoàng Sa'],
  ['n4261054307','Tượng Thủ Khoa Huân',66,106.36785,10.35245,19.0,'Công viên Lạc Hồng · Sông Tiền'],
  ['','Quảng trường Hùng Vương',-18,106.36611,10.38041,17.4,'Đài nhạc nước · Phường Đạo Thạnh'],
  ['','Cầu Rạch Miễu',-58,106.3445,10.3452,15.6,'Cầu dây văng sông Tiền'],
];
const layers={b3d:true,wards:true,places:true,traffic:false,sat:false,life:true,move:true,quality:'auto',...store.get('layers',{}),night:false};
const T={min:nowMin(),live:true,play:0,...riseSet()};
// Tìm đường chạy ở luồng riêng để bản đồ không khựng
let rw,rid=0;const jobs=new Map;function router(m){if(!rw){rw=new Worker('/js/router-worker.js',{type:'module'});rw.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);e.data.error?j.no(Error(e.data.error)):j.ok(e.data.r)};rw.onerror=()=>{for(const j of jobs.values())j.no(Error('Không tải được mạng đường.'));jobs.clear();rw=null}}return new Promise((ok,no)=>{jobs.set(++rid,{ok,no});rw.postMessage({id:rid,base:location.origin,...m})})}
const ownRoute=(a,b,mode)=>router({a,b,mode});
let E,cfg={},admin=false,me=null,osmAt=0,wards=[],base=[],managed=[],places=new Map,view='home',cur=null,cat=null,pick=null,busy=0,switching=false;
const D={from:null,to:null,mode:store.get('mode','moto'),routes:[],on:0,src:''};
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3600)};
const api=async(p,o={})=>{const r=await fetch('/api/'+p,{...o,headers:o.body?{'content-type':'application/json'}:{},body:o.body&&JSON.stringify(o.body)}),j=await r.json().catch(()=>({}));if(r.status===401&&admin&&!p.startsWith('login')){admin=false;me=null;tools()}if(!r.ok)throw Error(j.error||'Không kết nối được máy chủ.');return j};
const pad=()=>mobile()?{left:20,right:20,top:66,bottom:Math.min(innerHeight*.5,$('#panel').offsetHeight+20)}:{left:document.body.classList.contains('nopanel')?60:340,right:60,top:64,bottom:48};
const btn=(t,fn,c='')=>h('button',{type:'button',class:'btn '+c,onclick:fn},t);
const act=(i,t,fn)=>h('button',{type:'button',class:'act',onclick:fn},svg(I[i]),t);
const link=(i,t,u)=>h('a',{class:'act',href:u,target:'_blank',rel:'noopener'},svg(I[i]),t);
const safe=u=>/^https?:\/\//i.test(u||'')?u:null;

// ---------- dữ liệu
function merge(){
  const gone=new Set(managed.map(m=>m.base_id).filter(Boolean));places=new Map;
  for(const p of base)if(!gone.has(p.id))places.set(p.id,p);
  for(const m of managed)if(!m.hidden)places.set(m.id,{...m,own:1,rank:1,sub:CATS[m.cat][0],key:fold(m.name+' '+m.addr+' '+m.note)});
  draw();
}
function draw(){E?.setPlaces({type:'FeatureCollection',features:[...places.values()].filter(p=>!cat||p.cat===cat).map(p=>({type:'Feature',properties:{id:p.id,name:p.name,cat:p.cat,rank:cat||p.own?0:p.rank,own:p.own||0},geometry:{type:'Point',coordinates:[p.lng,p.lat]}}))})}
function localSearch(s,n=30){
  const w=fold(s).split(' ').filter(Boolean);if(!w.length)return[];const c=E.getView(),f=w.join(' '),out=[];
  for(const p of places.values()){if(!w.every(x=>p.key.includes(x)))continue;const nm=p.nkey??=fold(p.name);out.push([(nm===f?0:nm.startsWith(f)?1:nm.includes(f)?2:4)+p.rank*.35-(p.own?2:0)+Math.min(3,metres([c.lng,c.lat],[p.lng,p.lat])/4000),p])}
  return out.sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
}
const ownOnly=s=>localSearch(s,200).filter(p=>p.own).slice(0,5);
async function search(s){
  const m=/^\s*(-?\d+[.,]\d+)\s*[,; ]\s*(-?\d+[.,]\d+)\s*$/.exec(s);if(m){const lat=+m[1].replace(',','.'),lng=+m[2].replace(',','.');if(lng>106.2&&lng<106.5&&lat>10.25&&lat<10.47)return[{name:'Vị trí đã nhập',addr:`${lat}, ${lng}`,lng,lat,cat:'service',sub:'Tọa độ'}]}
  if(E.kind==='google')return[...ownOnly(s),...await E.search(s)];
  return localSearch(s);
}

// ---------- khung hiển thị
function panel(on,keep){document.body.classList.toggle('nopanel',!on);if(keep)store.set('panel',on?null:'0')}
function show(name,...kids){if(name!=='home')panel(true);if(view==='dir'&&name!=='dir'){D.from=D.to=null;D.routes=[];ends();E.setRoute([])}view=name;body.replaceChildren(...kids.flat(9).filter(Boolean));body.scrollTop=0;$('#panel').classList.remove('min');const b=$('#back');b.hidden=name==='home';$('#dir').hidden=name==='dir'}
const row=(p,on)=>{const c=CATS[p.cat]||CATS.service,v=E.getView();return h('button',{type:'button',class:'row',onclick:on},h('span',{class:'dot',style:`--c:${c[1]}`},svg(c[2])),h('span',{},h('b',{},p.name),h('small',{},[p.rating&&`★ ${num.format(p.rating)} (${num.format(p.ratings||0)})`,p.sub,p.addr].filter(Boolean).join(' · ')),h('small',{},GPS.p?`Cách bạn ${dist(metres([GPS.p.lng,GPS.p.lat],[p.lng,p.lat]))}`:`Cách tâm bản đồ ${dist(metres([v.lng,v.lat],[p.lng,p.lat]))}`)))};
function home(){
  cur=null;E.setPin('cur');E.selectWard(null);
  const pop=wards.reduce((s,w)=>s+w.pop,0);
  show('home',
    h('div',{class:'hero'},
      h('div',{class:'hero-top'},h('span',{class:'badge'},h('i',{}),'3D PBR · Tối ưu máy yếu')),
      h('h1',{},'Mỹ Tho 3D'),
      h('p',{},`${num.format(pop)} dân · 5 phường bên sông Tiền`)
    ),
    h('div',{class:'btns pad'},btn('Tham quan Mỹ Tho',()=>tour.open(),'pri')),
    h('div',{class:'sec-h'},'Phường trực thuộc'),
    h('div',{class:'wards'},wards.map(w=>h('button',{type:'button',style:`--w:${WARD_COLORS[w.id]}`,onclick:()=>ward(w)},h('i',{}),w.name))),
    h('div',{class:'sec-h'},'Công trình 3D tiêu biểu'),
    h('div',{class:'spots'},MARKS.map(m=>h('button',{type:'button',class:'spot-card',onclick:()=>spot(m)},h('b',{},m[1]),h('small',{},m[6]||'')))),
    h('p',{class:'mute tip'},mobile()?'Chạm công trình để bay tới góc nhìn 3D. Nhấn giữ để chỉ đường. Kéo 2 ngón để xoay, nghiêng.':'Bấm công trình để xem cận cảnh 3D. Chuột phải để chỉ đường. Giữ Ctrl + kéo chuột để xoay, nghiêng.')
  );
}
function spot(m){
  const p=(m[0]?places.get(m[0]):null)||{name:m[1],sub:m[6]||'Công trình tiêu biểu',lng:m[3],lat:m[4],cat:'sight'};
  place(p,false);E.setPin('cur');
  E.fly({lng:p.lng,lat:p.lat,zoom:m[5]??18.2,pitch:68,bearing:m[2]},pad());
}
function ward(w){
  cur=null;E.selectWard(w.id);E.fit(w.bbox,pad(),55);const n=[...places.values()].filter(p=>p.ward===w.id).length;
  show('ward',h('div',{class:'pad'},h('h1',{},`Phường ${w.name}`),h('div',{class:'facts'},[[num.format(w.area)+' km²','Diện tích'],[num.format(w.pop),'Dân số'],[num.format(Math.round(w.pop/w.area)),'Người/km²']].map(([a,b])=>h('div',{},h('b',{},a),h('span',{},b)))),
    h('p',{},`Thành lập ngày 1/7/2025 từ ${w.from}.`),E.kind==='open'&&h('p',{class:'mute'},`${num.format(n)} địa điểm trên bản đồ. Diện tích, dân số: Wikipedia tiếng Việt, theo đề án sắp xếp năm 2025.`)),
    h('div',{class:'btns pad'},btn('Bay vòng quanh',()=>{E.fly({lng:w.c[0],lat:w.c[1],zoom:15.4,pitch:62},pad());setTimeout(()=>E.spin(true),3300)},'pri'),btn('Chỉ đường đến đây',()=>directions({name:`Phường ${w.name}`,lng:w.c[0],lat:w.c[1]}))));
}
const gUrl=(p)=>`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}${p.gid?`&query_place_id=${encodeURIComponent(p.gid)}`:''}`;
const gStreet=p=>`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${p.lat},${p.lng}`;
async function place(p,fly=true){
  cur=p;E.setPin('cur',[p.lng,p.lat],(CATS[p.cat]||CATS.service)[1]);if(fly)E.fly({lng:p.lng,lat:p.lat,zoom:Math.max(16.6,E.getView().zoom)},pad());
  const w=wards.find(w=>w.id===(p.ward||inWard(p)));history.replaceState(null,'',p.id?`#p=${p.id}`:`#@${p.lat.toFixed(6)},${p.lng.toFixed(6)}`);
  const web=safe(p.web);
  show('place',p.photo&&h('img',{class:'photo',src:p.photo,alt:`Ảnh ${p.name}`}),h('div',{class:'pad'},h('h1',{},p.name),h('p',{class:'mute'},[p.rating&&`★ ${num.format(p.rating)} (${num.format(p.ratings||0)} đánh giá)`,p.sub].filter(Boolean).join(' · ')),p.credit&&h('p',{class:'mute'},`Ảnh: ${p.credit}`),p.note&&h('div',{class:'note'},p.note)),
    h('div',{class:'acts'},act('dir','Chỉ đường',()=>directions(p)),act('person','Street View',()=>street(p)),act('share','Chia sẻ',share),link('out','Google Maps',safe(p.uri)||gUrl(p))),
    h('div',{class:'pad'},p.addr&&h('p',{},p.addr),w&&h('p',{class:'mute'},`Phường ${w.name}, tỉnh Đồng Tháp`),p.phone&&h('p',{},h('a',{href:'tel:'+p.phone.replace(/[^\d+]/g,'')},p.phone)),web&&h('p',{},h('a',{href:web,target:'_blank',rel:'noopener'},new URL(web).hostname.replace(/^www\./,''))),p.hours?.length>0&&h('details',{},h('summary',{},'Giờ mở cửa'),p.hours.map(x=>h('p',{class:'mute'},x))),h('p',{class:'mute'},`${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`)),
    admin&&p.gid&&h('div',{class:'btns pad'},btn('Thêm địa điểm của tôi',()=>addNew())),admin&&!p.gid&&h('div',{class:'btns pad'},p.id?[btn('Sửa',()=>editor(p),'pri'),btn(p.own?'Xóa':'Ẩn khỏi bản đồ',()=>remove(p),'bad')]:btn('Thêm địa điểm tại đây',()=>editor({lng:p.lng,lat:p.lat}),'pri')));
}
function inWard(p){for(const w of wards){let c=false;for(const poly of w.poly){const r=poly[0];for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p.lat)!==(r[j][1]>p.lat)&&p.lng<(r[j][0]-r[i][0])*(p.lat-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c}if(c)return w.id}}
async function street(p){if(E.kind==='google'){try{if(await E.street([p.lng,p.lat]))return}catch{}toast('Google chưa có ảnh Street View gần đây.')}else window.open(gStreet(p),'_blank','noopener')}
async function share(){try{if(navigator.share&&mobile())await navigator.share({title:cur?.name,url:location.href});else{await navigator.clipboard.writeText(location.href);toast('Đã sao chép liên kết.')}}catch(e){if(e.name!=='AbortError')toast('Không sao chép được. Hãy chép địa chỉ trên thanh trình duyệt.')}}
async function google(id,at){const n=++busy;show('place',h('p',{class:'pad mute'},'Đang tải thông tin từ Google…'));try{const p=await E.details(id);if(n===busy)place({...p,cat:'service'},false)}catch{if(n===busy)place({name:'Địa điểm trên Google Maps',gid:id,...at,cat:'service'},false)}}

// ---------- tìm kiếm
async function results(s,title){
  const n=++busy;show('list',h('p',{class:'pad mute'},'Đang tìm…'));
  try{const r=await search(s);if(n!==busy)return;list(r,title||`Kết quả cho “${s}”`);if(r.length===1)place(r[0])}
  catch(e){if(n===busy)show('list',h('p',{class:'pad err'},E.kind==='google'?'Google chưa trả kết quả. Hãy kiểm tra khóa API đã bật Places API (New).':e.message))}
}
function list(r,title){show('list',h('h2',{class:'pad'},title),r.length?r.map(p=>row(p,()=>p.gid?google(p.gid,p):place(p))):h('p',{class:'pad mute'},'Không tìm thấy địa điểm nào. Hãy thử tên ngắn hơn, có dấu hoặc không dấu đều được.'))}
let typeT;q.addEventListener('input',()=>{clearTimeout(typeT);const s=q.value.trim();if(!s){home();return}if(E.kind==='open')typeT=setTimeout(()=>list(localSearch(s,12),'Gợi ý'),110);else typeT=setTimeout(()=>{const r=ownOnly(s);if(r.length)list(r,'Địa điểm của bản đồ này')},150)});
$('#search').addEventListener('submit',e=>{e.preventDefault();clearTimeout(typeT);if(q.value.trim())results(q.value.trim());q.blur()});
$('#back').onclick=()=>{busy++;endPick();history.replaceState(null,'',location.pathname);q.value='';setCat(null);home()};
$('#dir').onclick=()=>directions(cur);
$('#hide').append(svg(I.hide));$('#hide').onclick=()=>{q.blur();panel(false,true);$('#unhide').focus({preventScroll:true})};
$('#unhide').append(svg(I.search),h('span',{},'Khám phá'));$('#unhide').onclick=()=>{panel(true,true);if(mobile())$('#panel').classList.remove('min')};
if(store.get('panel')==='0')panel(false);
$('#bar').addEventListener('pointerdown',()=>$('#panel').classList.remove('min'));
function setCat(c){cat=c;for(const b of $('#chips').children)b.setAttribute('aria-pressed',b.dataset.c===c);draw()}
for(const[k,v]of Object.entries(CATS))$('#chips').append(h('button',{type:'button',class:'chip','data-c':k,style:`--c:${v[1]}`,'aria-pressed':'false',onclick:()=>{if(cat===k){setCat(null);home();return}setCat(k);
  if(E.kind==='google')results(v[0]+' ở Mỹ Tho',v[0]);else{const c=E.getView();if(c.zoom<13.6)E.fly({...c,zoom:14.4});list([...places.values()].filter(p=>p.cat===k).map(p=>[metres([c.lng,c.lat],[p.lng,p.lat])*(p.rank<3?.4:1),p]).sort((a,b)=>a[0]-b[0]).slice(0,60).map(x=>x[1]),`${v[0]} gần đây`)}}},svg(v[2]),v[0]));

// ---------- chỉ đường
const MODES=[['moto','Xe máy'],['car','Ô tô'],['foot','Đi bộ']];
function directions(to,from){if(to)D.to=to;if(from)D.from=from;setCat(null);E.setPin('cur');router({}).catch(()=>{});paintDir();calc()}
function ends(){E.setPin('a',D.from&&[D.from.lng,D.from.lat],'#1d8f74',p=>{D.from=pt(p);paintDir();calc()});E.setPin('b',D.to&&[D.to.lng,D.to.lat],'#c65b36',p=>{D.to=pt(p);paintDir();calc()})}
const pt=p=>({name:`${p[1].toFixed(5)}, ${p[0].toFixed(5)}`,lng:p[0],lat:p[1]});
function paintDir(){
  const out=h('div',{id:'dirout'}),sug=h('div'),inp=(k,ph)=>{const i=h('input',{value:D[k]?.name||'',placeholder:ph,'aria-label':ph,autocomplete:'off'});let t;
    const find=async()=>{const s=i.value.trim();out.hidden=!!s;if(!s){sug.replaceChildren();return}const n=++busy;let r=[];try{r=await search(s)}catch(e){toast(e.message)}if(n!==busy)return;sug.replaceChildren(...(r.length?r.slice(0,8).map(p=>row(p,()=>{D[k]=p;paintDir();calc()})):[h('p',{class:'pad mute'},'Không tìm thấy. Bạn có thể bấm lên bản đồ để chọn điểm.')]))};
    i.addEventListener('focus',()=>{i.select();out.hidden=true;sug.replaceChildren(h('button',{type:'button',class:'row',onclick:()=>locate(p=>{D[k]={...pt(p),name:'Vị trí của tôi'};paintDir();calc()})},h('span',{class:'dot',style:'--c:#1f78d1'},svg(I.locate)),h('span',{},h('b',{},'Vị trí của tôi'))),h('button',{type:'button',class:'row',onclick:()=>startPick('Bấm lên bản đồ để chọn '+(k==='from'?'điểm đi':'điểm đến'),p=>{D[k]=pt(p);paintDir();calc()})},h('span',{class:'dot',style:'--c:#c65b36'},svg(I.end)),h('span',{},h('b',{},'Chọn trên bản đồ'))))});
    i.addEventListener('input',()=>{clearTimeout(t);if(E.kind==='open')t=setTimeout(find,130)});i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(t);find()}});return i};
  show('dir',h('div',{class:'modes'},MODES.map(([k,n])=>h('button',{type:'button','aria-pressed':String(D.mode===k),onclick:()=>{D.mode=k;store.set('mode',k);paintDir();calc()}},svg(I[k==='foot'?'walk':k]),n))),
    h('div',{class:'ends'},h('div',{},inp('from','Điểm đi'),inp('to','Điểm đến')),h('button',{type:'button',class:'ic','aria-label':'Đổi chiều',onclick:()=>{[D.from,D.to]=[D.to,D.from];paintDir();calc()}},svg(I.swap))),sug,out);
  ends();paintRoutes();
}
async function calc(){
  D.routes=[];D.on=0;E.setRoute([]);if(!D.from||!D.to){paintRoutes();return}
  const n=++busy,a=[D.from.lng,D.from.lat],b=[D.to.lng,D.to.lat];paintRoutes('Đang tìm đường…');
  try{let r;if(E.kind==='google')try{r=await E.route(a,b,D.mode);D.src='Google Maps, có tính tình trạng giao thông'}catch(e){console.warn('google route',e)}
    if(!r){r=await ownRoute(a,b,D.mode);D.src='Tính trên dữ liệu đường OpenStreetMap, không có tình trạng giao thông và biển cấm rẽ'}
    if(n!==busy||view!=='dir')return;D.routes=r;E.setRoute(r,0);const xs=r[0].path.map(p=>p[0]),ys=r[0].path.map(p=>p[1]);paintRoutes();E.fit([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],pad(),40)}
  catch(e){if(n===busy)paintRoutes(e.message,true)}
}
function paintRoutes(msg,err){const o=$('#dirout');if(!o)return;const r=D.routes[D.on];
  if(!r){o.replaceChildren(h('p',{class:'pad '+(err?'err':'mute')},msg||(D.to?'Chọn điểm đi để xem đường.':'Nhập hai điểm, hoặc bấm chuột phải lên bản đồ.')));return}
  const gm=`https://www.google.com/maps/dir/?api=1&origin=${D.from.lat},${D.from.lng}&destination=${D.to.lat},${D.to.lng}&travelmode=${{car:'driving',moto:'two-wheeler',foot:'walking'}[D.mode]}`;
  o.replaceChildren(...D.routes.map((x,i)=>h('button',{type:'button',class:'opt','aria-pressed':String(i===D.on),onclick:()=>pickRoute(i)},h('b',{},dur(x.t)),` · ${dist(x.d)}`,x.via&&h('div',{class:'mute'},`Qua ${x.via}`))),
    h('ol',{class:'steps'},r.steps.map(s=>h('li',{},h('button',{type:'button',onclick:()=>E.fly({lng:s.at[0],lat:s.at[1],zoom:17,pitch:60},pad())},svg(s.icon),h('span',{},s.text,s.d>0&&h('div',{class:'mute'},dist(s.d))))))),
    h('div',{class:'pad'},h('p',{class:'mute'},D.src+'.'),h('a',{href:gm,target:'_blank',rel:'noopener'},'Dẫn đường bằng Google Maps')))}
function pickRoute(i){D.on=i;E.setRoute(D.routes,i);paintRoutes()}

// ---------- định vị GPS
const GPS={id:null,p:null,follow:false,fns:[],head:null,since:0};
const inMap=p=>p.lng>106.24&&p.lng<106.46&&p.lat>10.28&&p.lat<10.44;
function gpsUi(){const b=$('#locate');b?.setAttribute('aria-pressed',GPS.id!=null);b?.toggleAttribute('data-follow',GPS.follow)}
function gpsStop(){if(GPS.id!=null)navigator.geolocation.clearWatch(GPS.id);removeEventListener('deviceorientationabsolute',compass);removeEventListener('deviceorientation',compass);GPS.id=GPS.p=GPS.head=null;GPS.follow=false;GPS.fns=[];E?.setMe(null);gpsUi();if(view==='me')home()}
let compT=0;function compass(e){const a=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(a==null||!GPS.p||performance.now()-compT<120)return;compT=performance.now();GPS.head=(a+(screen.orientation?.angle||0)+360)%360;E.setMe({...GPS.p,head:GPS.head})}
function gpsOk(r){const c=r.coords,n={lng:c.longitude,lat:c.latitude,acc:Math.max(3,c.accuracy||50),at:Date.now()},o=GPS.p;
  if(!inMap(n)){const d=metres([n.lng,n.lat],[106.36,10.355]);gpsStop();return toast(`Bạn đang ở ngoài vùng bản đồ, cách trung tâm Mỹ Tho khoảng ${dist(d)}.`)}
  if(o&&n.at-o.at<15000&&n.acc>o.acc*2.5)return;
  if(o&&metres([o.lng,o.lat],[n.lng,n.lat])<Math.max(o.acc,n.acc)*.6&&!(c.speed>1.2)){const k=Math.max(.15,o.acc**2/(o.acc**2+n.acc**2));n.lng=o.lng+(n.lng-o.lng)*k;n.lat=o.lat+(n.lat-o.lat)*k;n.acc=Math.max(3,Math.min(n.acc,o.acc+1))}
  GPS.p=n;if(c.speed>1&&c.heading!=null&&!isNaN(c.heading))GPS.head=c.heading;E.setMe({...n,head:GPS.head});
  const f=GPS.fns;GPS.fns=[];f.forEach(g=>g([n.lng,n.lat]));if(GPS.follow&&!rideKey)E.fly({lng:n.lng,lat:n.lat,zoom:o?E.getView().zoom:n.acc>250?15.4:17.4},pad());if(view==='me')meCard()}
function gpsErr(e){if(GPS.p&&e.code!==1)return;gpsStop();toast(e.code===1?'Trình duyệt đang chặn định vị. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, chọn Cho phép Vị trí.':'Chưa bắt được vị trí. Hãy bật định vị của máy, ra chỗ thoáng rồi thử lại.')}
function gpsStart(){if(!navigator.geolocation){toast('Trình duyệt không hỗ trợ định vị.');return false}if(GPS.id==null){toast('Đang xác định vị trí…');GPS.id=navigator.geolocation.watchPosition(gpsOk,gpsErr,{enableHighAccuracy:true,maximumAge:2000,timeout:25000});
  const on=()=>{addEventListener('deviceorientationabsolute',compass);addEventListener('deviceorientation',compass)},D0=window.DeviceOrientationEvent;if(D0?.requestPermission)D0.requestPermission().then(r=>r==='granted'&&on()).catch(()=>{});else on()}gpsUi();return true}
function locate(fn){if(GPS.p)return fn([GPS.p.lng,GPS.p.lat]);GPS.fns.push(fn);gpsStart()}
function whereAmI(){if(GPS.id!=null&&GPS.follow&&GPS.p)return gpsStop();GPS.follow=true;if(!gpsStart())return;gpsUi();const go=()=>{setCat(null);E.fly({lng:GPS.p.lng,lat:GPS.p.lat,zoom:GPS.p.acc>250?15.4:17.4},pad());meCard()};GPS.p?go():GPS.fns.push(go)}
function meCard(){const p=GPS.p;if(!p)return;const s=E.life?.street?.(p.lng,p.lat),w=wards.find(w=>w.id===inWard(p)),acc=Math.round(p.acc),here={name:'Vị trí của tôi',lng:p.lng,lat:p.lat,cat:'service'};
  const near=[...places.values()].map(q=>[metres([p.lng,p.lat],[q.lng,q.lat]),q]).filter(a=>a[0]<400).sort((a,b)=>a[0]-b[0]).slice(0,5),re=view==='me',top=re?body.scrollTop:0,mn=re&&$('#panel').classList.contains('min'),np=re&&document.body.classList.contains('nopanel');
  show('me',h('div',{class:'pad'},h('h1',{},'Bạn đang ở đây'),h('p',{},[s&&s.d<80&&`Gần đường ${s.name.replace(/^đường /i,'')}`,w?`phường ${w.name}`:'ngoài 5 phường'].filter(Boolean).join(', ').replace(/^p/,'P').replace(/^n/,'N')),h('p',{class:'mute'},`Sai số khoảng ${num.format(acc)} m · ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`),acc>100&&h('div',{class:'note'},'Máy tính thường định vị theo Wi-Fi nên lệch nhiều. Mở trang trên điện thoại có bật GPS sẽ chính xác hơn.')),
    h('div',{class:'acts'},act('dir','Đi từ đây',()=>directions(null,here)),act('person','Street View',()=>street(here)),act('share','Gửi vị trí',async()=>{const url=gUrl(here);try{if(navigator.share&&mobile())await navigator.share({title:'Vị trí của tôi',url});else{await navigator.clipboard.writeText(url);toast('Đã sao chép liên kết vị trí.')}}catch(e){if(e.name!=='AbortError')toast('Không sao chép được.')}}),link('out','Google Maps',gUrl(here))),
    near.length>0&&h('h2',{class:'near'},'Gần bạn'),near.map(([,q])=>row(q,()=>place(q))),h('div',{class:'btns pad'},btn('Tắt định vị',gpsStop)));body.scrollTop=top;if(mn)$('#panel').classList.add('min');if(np)panel(false)}
for(const n of['pointerdown','wheel'])$('#stage').addEventListener(n,()=>{if(GPS.follow){GPS.follow=false;gpsUi()}},{passive:true,capture:true});

// ---------- chọn điểm và bản đồ
function startPick(text,fn){pick=fn;if(mobile())$('#panel').classList.add('min');$('#hint').replaceChildren(text,h('button',{type:'button',onclick:endPick},'Hủy'));$('#hint').hidden=false}
function endPick(){pick=null;$('#hint').hidden=true;$('#panel').classList.remove('min')}
const menu=$('#menu');addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.hidden=true});addEventListener('keydown',e=>{if(e.key==='Escape'){menu.hidden=true;if(pick)endPick()}});
const cb={
  click(e){if(!menu.hidden){menu.hidden=true;return}if(pick){const f=pick;endPick();f([e.lng,e.lat]);return}
    if(e.place&&places.has(e.place))return place(places.get(e.place),false);if(e.googleId)return google(e.googleId,{lng:e.lng,lat:e.lat});if(view==='dir')return;
    if(e.ward)return ward(wards.find(w=>w.id===e.ward));if(cur){cur=null;history.replaceState(null,'',location.pathname);home()}},
  menu(e){const p=pt([e.lng,e.lat]),it=(t,f)=>h('button',{type:'button',role:'menuitem',onclick:()=>{menu.hidden=true;f()}},t);
    menu.replaceChildren(it('Chỉ đường từ đây',()=>directions(null,p)),it('Chỉ đường đến đây',()=>directions(p)),it('Đây là đâu?',()=>place({...p,name:'Vị trí đã chọn',cat:'service'},false)),it('Xem Street View',()=>street(p)),...(admin?[it('Thêm địa điểm tại đây',()=>editor({lng:e.lng,lat:e.lat}))]:[]));
    menu.hidden=false;menu.style.left=Math.min(e.x,innerWidth-menu.offsetWidth-8)+'px';menu.style.top=Math.min(e.y,innerHeight-menu.offsetHeight-8)+'px'},
  route:pickRoute,rotate(b){const s=$('#compass svg');if(s)s.style.transform=`rotate(${-b}deg)`},move(){if(E)store.set('view',E.getView())},spin(on){$('#spin')?.setAttribute('aria-pressed',on)}
};
function tools(){
  const t=(id,i,l,fn,p)=>h('button',{type:'button',class:'ic',id,title:l,'aria-label':l,'aria-pressed':p==null?null:String(p),onclick:fn},svg(I[i])),z=d=>()=>{const v=E.getView();E.fly({...v,zoom:v.zoom+d})};
  $('#tools').replaceChildren(h('div',{class:'grp'},t('layers','layers','Đồ họa & lớp bản đồ',layerDlg),t('admin','admin',admin?'Quản trị':'Đăng nhập quản trị',adminOpen,admin)),
    h('div',{class:'grp'},t('compass','compass','Về hướng bắc',()=>E.fly({...E.getView(),bearing:0})),t('tilt','tilt','Nghiêng 3D hoặc nhìn thẳng',()=>{const v=E.getView();E.fly({...v,pitch:v.pitch>15?0:66})}),t('spin','spin','Xoay quanh',()=>E.spin($('#spin').getAttribute('aria-pressed')!=='true'),false),t('locate','locate','Vị trí của tôi',whereAmI,false),t('zin','plus','Phóng to',z(1)),t('zout','minus','Thu nhỏ',z(-1))));
  gpsUi();$('#go-ride').hidden=E?.kind!=='open';
}
const dlg=$('#dlg');dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const modal=(...k)=>{dlg.replaceChildren(...k.flat(9).filter(Boolean));if(!dlg.open)dlg.showModal()};
function layerDlg(){
  const g=E.kind==='google',sw=(k,t)=>h('label',{class:'sw'},t,h('input',{type:'checkbox',checked:!!layers[k],onchange:e=>{layers[k]=e.target.checked;store.set('layers',layers);applyLayers(k)}}));
  const inf=E.life?.info?.();
  modal(
    h('h1',{},'Đồ họa & Lớp bản đồ'),
    inf&&h('div',{class:'perf-box'},h('span',{},'Hiệu năng: ',h('strong',{},`${inf.fps} FPS`)),h('span',{},'· Ô nhà: ',h('strong',{},`${inf.visibleCells}/${inf.cells}`)),h('span',{},'· Công trình: ',h('strong',{},String(inf.visibleLandmarks))),inf.calls&&h('span',{},'· Draw calls: ',h('strong',{},String(inf.calls.calls)))),
    h('label',{class:'f'},'Nền bản đồ',h('select',{onchange:e=>{dlg.close();engine(e.target.value)}},h('option',{value:'google',selected:g,disabled:!cfg.googleKey},cfg.googleKey?'Google Maps':'Google Maps (chưa có khóa API)'),h('option',{value:'open',selected:!g},'Bản đồ 3D PBR chân thực'))),
    h('div',{style:'margin-top:10px'},
      !g&&sw('life','Cảnh 3D PBR (texture, cây alpha-card, nước)'),
      !g&&sw('move','Người, xe, ghe mô phỏng'),
      !g&&h('label',{class:'f',style:'margin:4px 0 8px'},'Chất lượng hình ảnh & tối ưu máy',h('select',{onchange:e=>{layers.quality=e.target.value;store.set('layers',layers);E.setLayers(layers)}},[['auto','Tự động theo máy'],['high','Chân thực (Cao · Bóng 2K)'],['medium','Cân bằng (Trung bình)'],['low','Siêu nhẹ (Máy yếu)']].map(([k,t])=>h('option',{value:k,selected:layers.quality===k},t)))),
      sw('b3d','Nhà và cầu 3D'),
      sw('wards','Ranh giới 5 phường'),
      sw('places',g?'Địa điểm do quản trị thêm':'Nhãn địa điểm'),
      g&&sw('traffic','Tình trạng giao thông'),
      g&&sw('sat','Ảnh vệ tinh')
    ),
    h('p',{class:'mute'},'Hơn 24 cụm công trình kiến trúc Mỹ Tho dựng chuẩn tỷ lệ ảnh vệ tinh Google Maps & Street View (kết hợp mô hình Meshy, texture PBR WebP ~450 KB và cắt tỉa khu hình tối ưu máy yếu).'),
    h('div',{class:'btns'},btn('Xong',()=>dlg.close(),'pri'))
  );
}
async function applyLayers(k){E.setLayers(layers);if(k==='places')draw()}

// ---------- quản trị
function adminOpen(){if(admin)return manage();
  const em=h('input',{type:'email',autocomplete:'email',required:true,placeholder:'ten@gmail.com'}),er=h('p',{class:'err',role:'alert'}),go=h('button',{class:'btn pri'},'Gửi mã đăng nhập');
  const send=async()=>{er.textContent='';go.disabled=true;go.textContent='Đang gửi…';try{await api('login/code',{method:'POST',body:{email:em.value}});step2(em.value.trim())}catch(x){er.textContent=x.message}finally{go.disabled=false;go.textContent='Gửi mã đăng nhập'}};
  modal(h('form',{onsubmit:e=>{e.preventDefault();send()}},h('h1',{},'Đăng nhập quản trị'),h('p',{class:'mute'},'Nhập email đã được cấp quyền. Mã đăng nhập sẽ được gửi vào hộp thư của bạn.'),h('label',{class:'f'},'Email',em),er,h('div',{class:'btns'},go,btn('Đóng',()=>dlg.close()))));em.focus()}
function step2(email){const c=h('input',{class:'code',inputmode:'numeric',autocomplete:'one-time-code',maxLength:6,pattern:'[0-9]{6}',required:true}),er=h('p',{class:'err',role:'alert'});
  modal(h('form',{onsubmit:async e=>{e.preventDefault();er.textContent='';try{me=(await api('login/verify',{method:'POST',body:{email,code:c.value}})).user;admin=true;dlg.close();tools();await reload();manage();toast(me.role==='super'?'Xin chào Super Admin.':'Đã đăng nhập.')}catch(x){er.textContent=x.message;c.select()}}},h('h1',{},'Nhập mã 6 số'),h('p',{class:'mute'},`Nếu ${email} có quyền quản trị, mã đã được gửi tới đó. Mã có hiệu lực 10 phút.`),h('label',{class:'f'},'Mã đăng nhập',c),er,h('div',{class:'btns'},h('button',{class:'btn pri'},'Đăng nhập'),btn('Đổi email',adminOpen))));c.focus()}
async function people(){let l=[];try{l=await api('admins')}catch(e){return toast(e.message)}
  const em=h('input',{type:'email',required:true,placeholder:'ten@gmail.com'}),er=h('p',{class:'err',role:'alert'}),run=async(method,email)=>{try{await api('admins',{method,body:{email}});people()}catch(x){er.textContent=x.message}};
  modal(h('h1',{},'Người quản trị'),h('p',{class:'mute'},'Quản trị viên được thêm, sửa, ẩn và xóa địa điểm. Chỉ Super Admin cấp quyền và đổi cài đặt.'),h('div',{class:'who'},h('span',{},me.email),h('span',{class:'tag'},'Super Admin')),l.map(a=>h('div',{class:'who'},h('span',{},a.email),btn('Gỡ quyền',()=>run('DELETE',a.email),'bad'))),h('form',{onsubmit:e=>{e.preventDefault();run('POST',em.value)}},h('label',{class:'f'},'Thêm quản trị viên',em),er,h('div',{class:'btns'},h('button',{class:'btn pri'},'Cấp quyền'),btn('Xong',()=>dlg.close()))))}
async function refreshNow(b){b.disabled=true;b.textContent='Đang tải…';try{const r=await api('osm',{method:'POST',body:{}});await loadOsm(true);merge();manage();toast(`Đã cập nhật ${num.format(r.count)} địa điểm từ OpenStreetMap.`)}catch(e){toast(e.message);b.disabled=false;b.textContent='Cập nhật dữ liệu mở'}}
async function reload(){managed=await api('places');merge()}
const addNew=()=>startPick('Bấm lên bản đồ để đặt địa điểm mới',p=>editor({lng:p[0],lat:p[1]}));
function manage(){
  cur=null;E.setPin('cur');const own=managed.filter(m=>!m.hidden).sort((a,b)=>b.updated_at-a.updated_at),hid=managed.filter(m=>m.hidden),wait=managed.filter(m=>!m.synced).length;
  show('admin',h('div',{class:'pad'},h('h1',{},'Quản trị địa điểm'),h('p',{class:'mute'},me.email,' ',h('span',{class:'tag'},me.role==='super'?'Super Admin':'Quản trị viên')),h('p',{class:'mute'},`${own.length} địa điểm đã thêm hoặc sửa. Để sửa hay ẩn địa điểm có sẵn, bấm vào địa điểm đó trên bản đồ.`,wait?` ${wait} mục đang chờ ghi sang Google Sheet.`:''),h('div',{class:'btns'},btn('Thêm địa điểm',addNew,'pri'),me.role==='super'&&[btn('Người quản trị',people),btn('Cài đặt Google',settings),btn('Cập nhật dữ liệu mở',e=>refreshNow(e.currentTarget))],btn('Đăng xuất',async()=>{await api('logout',{method:'POST'}).catch(()=>{});admin=false;me=null;tools();home()})),h('p',{class:'mute'},osmAt?`Dữ liệu mở cập nhật lúc ${new Date(osmAt).toLocaleString('vi-VN')}. Tự cập nhật ngày 15 và 29 hằng tháng.`:'Dữ liệu mở tự cập nhật ngày 15 và 29 hằng tháng.')),
    own.map(m=>row(places.get(m.id),()=>place(places.get(m.id)))),hid.length>0&&[h('h2',{class:'pad'},'Đang ẩn'),hid.map(m=>h('div',{class:'row'},h('span',{},h('b',{},m.name)),btn('Hiện lại',async()=>{try{await api('places/'+m.id,{method:'DELETE'});await reload();manage()}catch(e){toast(e.message)}})))]);
}
function editor(p){
  const isNew=!p.id,at=[p.lng,p.lat],id=p.own?p.id:crypto.randomUUID();let pos=at;
  const f=(k,l,e)=>{e.name=k;return h('label',{class:'f'},l,e)},er=h('p',{class:'err',role:'alert'}),coord=h('span',{class:'mute'},`${at[1].toFixed(6)}, ${at[0].toFixed(6)}`);
  const move=n=>{pos=n;coord.textContent=`${n[1].toFixed(6)}, ${n[0].toFixed(6)}`;E.setPin('cur',n,'#c65b36',move)};
  const name=h('input',{value:p.own||p.id?p.name:'',maxLength:160,required:true,placeholder:'Ví dụ: Hủ tiếu Mỹ Tho cô Ba'}),save=h('button',{class:'btn pri'},isNew?'Thêm địa điểm':'Lưu thay đổi');
  cur=p;
  show('edit',h('form',{class:'pad',onsubmit:async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(d.web&&!/^https?:/i.test(d.web))d.web='https://'+d.web;save.disabled=true;er.textContent='';
      try{await api('places/'+id,{method:'PUT',body:{...d,lng:pos[0],lat:pos[1],base_id:p.own?p.base_id:p.id||''}});await reload();toast(isNew?'Đã thêm địa điểm.':'Đã lưu thay đổi.');place(places.get(id),false)}catch(x){er.textContent=x.message;save.disabled=false}}},
    h('h1',{},isNew?'Thêm địa điểm':'Sửa địa điểm'),f('name','Tên địa điểm',name),f('cat','Loại',h('select',{},Object.entries(CATS).map(([k,v])=>h('option',{value:k,selected:k===(p.cat||'sight')},v[0])))),
    f('note','Ghi chú',h('textarea',{rows:4,maxLength:4000,placeholder:'Mô tả, giờ mở cửa, lưu ý…'},p.note||'')),f('addr','Địa chỉ',h('input',{value:p.addr||'',maxLength:300})),f('phone','Điện thoại',h('input',{type:'tel',value:p.phone||'',maxLength:40})),f('web','Trang web',h('input',{value:p.web||'',maxLength:500,inputmode:'url'})),
    h('p',{},'Vị trí: ',coord,h('br'),h('span',{class:'mute'},'Kéo ghim trên bản đồ để chỉnh lại.')),er,h('div',{class:'btns'},save,btn('Hủy',()=>isNew?manage():place(p,false)))));
  move(at);name.focus();
}
function remove(p){modal(h('h1',{},p.own?'Xóa địa điểm này?':'Ẩn địa điểm này?'),h('p',{},p.own&&p.base_id?`“${p.name}” sẽ trở về thông tin gốc.`:p.own?`“${p.name}” sẽ biến mất khỏi bản đồ.`:`“${p.name}” sẽ không hiện với người xem. Bạn có thể hiện lại trong mục Quản trị.`),h('div',{class:'btns'},btn(p.own?'Xóa':'Ẩn',async()=>{try{if(p.own)await api('places/'+p.id,{method:'DELETE'});else await api('places/'+crypto.randomUUID(),{method:'PUT',body:{name:p.name,lng:p.lng,lat:p.lat,cat:p.cat,addr:p.addr,phone:p.phone,base_id:p.id,hidden:1}});dlg.close();await reload();toast(p.own?'Đã xóa.':'Đã ẩn.');manage()}catch(e){toast(e.message)}},'bad'),btn('Giữ lại',()=>dlg.close())))}
function settings(){const k=h('input',{value:cfg.googleKey||'',autocomplete:'off',spellcheck:'false'}),m=h('input',{value:cfg.mapId||'',autocomplete:'off'}),er=h('p',{class:'err',role:'alert'});
  modal(h('form',{onsubmit:async e=>{e.preventDefault();try{await api('config',{method:'PUT',body:{googleKey:k.value,mapId:m.value}});store.set('engine',null);store.set('cfg',null);location.reload()}catch(x){er.textContent=x.message}}},h('h1',{},'Cài đặt Google Maps'),h('p',{class:'mute'},'Khóa này hiện trong trình duyệt của người xem, vì vậy hãy giới hạn khóa theo tên miền của trang trong Google Cloud. Cần bật Maps JavaScript API, Places API (New) và Routes API.'),h('label',{class:'f'},'Khóa API',k),h('label',{class:'f'},'Map ID kiểu Vector (không bắt buộc)',m),er,h('div',{class:'btns'},h('button',{class:'btn pri'},'Lưu và tải lại'),btn('Đóng',()=>dlg.close()))))}

// ---------- mặt trời & chọn nhanh ánh sáng
let paintT=0,pend=false,dock;
function setTime(m,force){
  T.min=((m%1440)+1440)%1440;const P=palette(T.min),n=T.min;
  if(dock){dock.r.value=Math.round(n);dock.t.textContent=clock(n);dock.r.setAttribute('aria-valuetext',clock(n));const a=P.alt;dock.s.textContent=a<-6?'Ban đêm':a<-.833?(n<720?'Rạng sáng':'Chạng vạng'):a<7?(n<720?'Bình minh':'Hoàng hôn'):n<660?'Buổi sáng':n<800?'Giữa trưa':'Buổi chiều'}
  document.documentElement.toggleAttribute('data-night',P.dark);document.querySelector('meta[name=theme-color]').content=P.dark?'#0c1824':'#0e5b7a';
  const flip=layers.night!==P.dark;layers.night=P.dark;
  if(!E)return;if(flip&&E.kind==='google'){clearTimeout(paintT);paintT=setTimeout(()=>engine('google',true),700);return}
  if(!pend||force){pend=true;setTimeout(()=>{pend=false;E?.setSun(T.min)},force?0:40)}
}
const live=on=>{T.live=on;dock.now.setAttribute('aria-pressed',on)};
function stopPlay(){if(T.play){cancelAnimationFrame(T.play);T.play=0;dock.play.replaceChildren(svg(I.play));dock.play.setAttribute('aria-label','Chạy một ngày')}}
function play(){if(T.play)return stopPlay();live(false);let t=performance.now();dock.play.replaceChildren(svg(I.pause));dock.play.setAttribute('aria-label','Dừng');const f=n=>{setTime(T.min+Math.min(100,n-t)*.03);t=n;T.play=requestAnimationFrame(f)};T.play=requestAnimationFrame(f)}

// ---------- chạy xe máy
let rideKey=null;
function ride(stops,cho){
  const v=E.getView(),p=stops?.[0]||cur||v;if(!E.life?.ride?.ready())return toast('Phố 3D đang tải, đợi vài giây rồi bấm lại.');
  if(layers.life===false||layers.move===false){layers.life=layers.move=true;store.set('layers',layers);E.setLayers(layers)}
  const kmh=h('b',{},'0'),unit=h('span',{},'km/h'),st=h('strong',{},''),G=E.life.ride,inp=G.input,cv=h('canvas',{width:320,height:320,'aria-label':'Bản đồ nhỏ'}),cx=cv.getContext('2d'),star=h('div',{class:'stars',role:'img'}),cash=h('div',{class:'cash'}),job=h('div',{class:'job',hidden:true}),msg=h('div',{class:'msg','aria-live':'polite'}),ket=h('div',{class:'ket',role:'dialog','aria-label':'Kết quả ca chở khách',hidden:true});const cap=(k,t)=>[h('kbd',{},k),h('span',{},t)],lab=(e,t)=>say(e.lastChild,t);let S={free:true},Z,Y,L,R,F,A,W,U,D,X,V;const say=(e,t)=>{if(e.textContent!==t)e.textContent=t};
  if(!E.ride([p.lng,p.lat],s=>{S=s;say(kmh,String(s.kmh));say(st,s.street);G.mini(cx,320);
    L.setAttribute('aria-pressed',!s.free&&s.want===1);R.setAttribute('aria-pressed',!s.free&&s.want===-1);lab(U,s.walk?'Tiến':'Ga');lab(D,s.walk?'Lùi':'Phanh');lab(X,s.walk?'Nhảy':'Phanh gấp');X.hidden=!s.free;Y.hidden=!s.walk;lab(V,s.fp?'Góc thứ 3':'Góc thứ nhất');
    F.hidden=!s.free||s.walk&&!s.xe;lab(F,s.walk?'Lên '+s.xe:'Xuống xe');A.hidden=s.walk;lab(A,s.free?'Tự chạy':'Tự lái');W.hidden=!s.free;lab(W,s.job?s.job.tour?'Dừng tour':'Bỏ đơn':'Nhận đơn');
    say(star,'★'.repeat(s.stars)+'☆'.repeat(5-s.stars));star.hidden=!s.stars;star.setAttribute('aria-label','Truy nã '+s.stars+' sao');say(cash,s.money);veKet(s.ca?.het?s.ca:null);lab(Z,s.ca&&!s.ca.het?'Nghỉ ca':'Chở khách');Z.hidden=!s.free;W.hidden=!s.free||!!s.ca&&!s.ca.het;job.hidden=!s.job&&!(s.ca&&!s.ca.het);if(s.ca&&!s.ca.het){job.classList.toggle('gap',s.ca.gio<11);say(job,(s.ca.pha==='don'?'Đón khách: ':'Chở tới: ')+s.ca.ten+' · '+(['',s.ca.d>8?'sắp tới, chạy chậm lại · ':'thả ga để dừng lại · ',s.ca.pha==='don'?'khách đang lên xe · ':'khách đang xuống xe · ','khách ở phía bên kia, vòng lại nhé · '][s.ca.goi]||'')+s.ca.d+' m · chuyến '+(s.ca.n+1)+'/'+s.ca.tong+' · còn '+s.ca.gio+' giây')}else if(s.job)say(job,s.job.tour?'Tour '+s.job.tour.join('/')+': '+s.job.ten+' · '+s.job.d+' m':(s.job.lay?'Lấy hàng: ':'Giao tới: ')+s.job.ten+' · '+s.job.d+' m'+(s.job.lay?'':' · còn '+s.job.con+' giây'));say(msg,s.msg);msg.hidden=!s.msg}))return toast('Không có đường xe máy gần đây. Hãy di chuyển bản đồ rồi thử lại.');
  if(stops&&!cho)G.tour(stops);if(cho)G.cho();
  let ketCu=false;function veKet(k){if(!k===!ketCu)return;ketCu=!!k;ket.hidden=!k;if(!k)return;const lai=h('button',{type:'button',class:'chinh',onclick:()=>G.cho()},'Chạy ca mới');ket.replaceChildren(h('h2',{},k.xong?'Xong ca!':'Hết giờ'),h('div',{class:'sao',role:'img','aria-label':k.sao+' trên 3 sao'},[1,2,3].map(i=>h('span',{class:i<=k.sao?'co':''},'★'))),h('p',{},'Chở '+k.n+' khách, được '+k.tien.toLocaleString('vi-VN')+'đ, va quẹt '+k.va+' lần.'),h('div',{class:'hang'},lai,h('button',{type:'button',onclick:()=>G.dong()},'Dạo tiếp')));lai.focus({preventScroll:true})}
  const hold=(k,t,c,v=1)=>h('button',{type:'button',class:c,onpointerdown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);if(k==='turn'&&!S.free)return G.turn(v);inp[k]=v},onpointerup:()=>inp[k]=0,onpointercancel:()=>inp[k]=0,oncontextmenu:e=>e.preventDefault()},...t);
  L=hold('turn',[h('kbd',{},'A'),svg(I.left)],'kl',1);R=hold('turn',[h('kbd',{},'D'),svg(I.right)],'kr',-1);L.setAttribute('aria-label','Rẽ trái');R.setAttribute('aria-label','Rẽ phải');U=hold('gas',cap('W','Ga'),'gas');D=hold('brake',cap('S','Phanh'),'brake');X=hold('jump',cap('Cách','Phanh gấp'),'ks');Y=hold('run',cap('Shift','Chạy'),'kf');const b=(k,t,f)=>h('button',{type:'button',onclick:e=>{e.currentTarget.blur();f()}},...cap(k,t));F=b('F','Xuống xe',()=>G.act());A=b('T','Tự chạy',()=>G.auto());W=b('M','Nhận đơn',()=>G.work());Z=b('G','Chở khách',()=>G.cho());
  $('#ride').replaceChildren(h('div',{class:'where'},svg(I.moto),st),h('div',{class:'hud'},star,cash,job),msg,h('div',{class:'mini'},cv),h('div',{class:'acts'},Z,F,W,A),h('div',{class:'pad4'},L,D,h('div',{class:'spd'},kmh,unit),U,X,Y,R),h('div',{class:'more'},V=b('C','Góc thứ nhất',()=>G.view()),h('button',{type:'button',class:'up',onclick:endRide},...cap('Esc','Bay lên'))),ket);
  $('#ride').hidden=false;document.body.classList.add('riding');if(!mobile()&&!store.get('gtaTip')){store.set('gtaTip',1);toast('W A S D để đi và lái, F lên xuống xe, Shift chạy nhanh, Cách để nhảy hoặc phanh gấp, G chở khách, M nhận đơn, T tự chạy, Esc bay lên.')}
  const dn=new Set,key=d=>e=>{const k=e.key.toLowerCase();if(e.target.matches('input,textarea')||e.metaKey||e.ctrlKey)return;if(k==='shift')inp.run=d;else if(k==='w'||k==='arrowup')inp.gas=d;else if(k==='s'||k==='arrowdown')inp.brake=d;else if(k===' '){if(S.free)inp.jump=d;else inp.brake=d}
    else if(['a','arrowleft','d','arrowright'].includes(k)){const v=k==='a'||k==='arrowleft'?1:-1;if(!S.free){if(d&&!e.repeat)G.turn(v)}else{d?dn.add(v):dn.delete(v);inp.turn=(dn.has(1)?1:0)-(dn.has(-1)?1:0)}}
    else if(d&&!e.repeat&&k==='f')G.act();else if(d&&!e.repeat&&k==='m')G.work();else if(d&&!e.repeat&&k==='g')G.cho();else if(d&&!e.repeat&&k==='t')G.auto();else if(d&&k==='c')G.view();else if(d&&k==='escape')return endRide();else return;e.preventDefault()};
  const off=()=>{dn.clear();inp.gas=inp.brake=inp.turn=inp.run=inp.jump=0};rideKey=[key(1),key(0),off];addEventListener('keydown',rideKey[0]);addEventListener('keyup',rideKey[1]);addEventListener('blur',off);
  const box=$('#ride'),pt=new Map,gap=()=>{const[a,b]=[...pt.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  box.onpointerdown=e=>{if(e.target.closest('button,.pad4,.mini'))return;box.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY])};
  box.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const g=pt.size===2&&gap(),n=[e.clientX,e.clientY];pt.set(e.pointerId,n);if(g)E.life.ride.near(Math.log2(gap()/g));else if(pt.size===1)E.life.ride.look((o[0]-n[0])*-.006,(o[1]-n[1])*.12)};
  box.onpointerup=box.onpointercancel=e=>pt.delete(e.pointerId);box.onwheel=e=>{e.preventDefault();E.life.ride.near(-e.deltaY*.0025)};
}
function endRide(){if(!rideKey)return;removeEventListener('keydown',rideKey[0]);removeEventListener('keyup',rideKey[1]);removeEventListener('blur',rideKey[2]);rideKey=null;$('#ride').hidden=true;document.body.classList.remove('riding');E.endRide()}
$('#go-ride').append(svg(I.moto),'Dạo phố');$('#go-ride').onclick=()=>ride();

function setQuickTime(min){stopPlay();live(false);setTime(min,true)}
function watchSun(min){if(!E)return;setQuickTime(min);const s=sunAt(min),v=E.getView();if(E.kind==='open')E.fly({lng:v.lng,lat:v.lat,zoom:Math.min(16.0,Math.max(15.0,v.zoom)),pitch:78,bearing:s.az},pad())}
function skyDock(){
  const pc=m=>(m/1440*100).toFixed(2)+'%',r=h('input',{type:'range',min:'0',max:'1439',step:'1','aria-label':'Giờ trong ngày',style:`--a:${pc(T.rise-45)};--b:${pc(T.rise+45)};--c:${pc(T.set-45)};--d:${pc(T.set+45)}`,oninput:e=>{stopPlay();live(false);setTime(+e.target.value)}});
  dock={r,t:h('b'),s:h('span'),play:h('button',{type:'button',class:'ic','aria-label':'Chạy một ngày',onclick:play},svg(I.play)),now:h('button',{type:'button',class:'mini','aria-pressed':'true',onclick:()=>{stopPlay();live(true);setTime(nowMin(),true)}},'Bây giờ')};
  $('#sky').append(dock.play,h('div',{class:'when'},dock.t,dock.s),h('div',{class:'track'},r,h('div',{class:'marks'},
    h('button',{type:'button',class:'mini',onclick:()=>watchSun(T.rise+18)},svg(I.rise),'Bình minh'),
    h('button',{type:'button',class:'mini',onclick:()=>setQuickTime(630)},svg(I.sun),'Nắng đẹp'),
    dock.now,
    h('button',{type:'button',class:'mini',onclick:()=>watchSun(T.set-18)},svg(I.set),'Hoàng hôn')
  )));
  setInterval(()=>{if(T.live&&!document.hidden)setTime(nowMin(),true)},30000);
}

// ---------- đổi nền bản đồ
async function engine(kind,force){
  if(switching||(E?.kind===kind&&!force))return;switching=true;let v={...HOME,...store.get('view',{})};v.pitch=Math.min(v.pitch,66);try{if(E)v=E.getView()}catch{}const old=E;
  const g=$('#map-google'),o=$('#map-open');
  try{let n;if(kind==='google'){g.replaceChildren();const el=h('div',{style:'position:absolute;inset:0'});g.append(el);g.hidden=false;o.hidden=true;toast('Đang mở Google Maps…');const{createGoogle}=await import('./engine-google.js');n=await createGoogle(el,cb,v,layers,cfg,T.min)}
    else{g.hidden=true;o.hidden=false;if(cb.open){n=cb.open;n.resize();n.setLayers(layers);n.setSun(T.min);n.fly(v)}else n=cb.open=await createOpen(o,cb,v,layers,T.min)}
    try{old?.spin(false)}catch{}E=n;if(old)store.set('engine',kind);setCat(null);tools();cb.rotate(v.bearing);if(old){merge();view==='dir'?(paintDir(),calc()):home()}}
  catch(e){if(kind==='google'){console.warn(e.message);toast(e.message+' Đang dùng bản đồ mở.');switching=false;return engine('open',true)}throw e}
  finally{switching=false}
}
addEventListener('google-auth-fail',()=>{toast('Google từ chối khóa API. Đang dùng bản đồ mở.');const f=()=>switching?setTimeout(f,300):engine('open',true);f()});

// ---------- trang du lịch
const tour=createTour({mobile,fly:(v,p)=>E?.fly(v,p),spin:on=>E?.spin(on),thoi:()=>E?.fly(E.getView(),pad()),mo:id=>{const m=MARKS.find(m=>m[1]===id);if(m)spot(m)},
  time:setQuickTime,nhan:on=>E?.setLayers(on?layers:{...layers,places:false}),ready:()=>!!E?.life?.ride?.ready(),lai:(l,cho)=>ride(l,cho),toast});

// ---------- khởi động
$('#back').append(svg(I.back));$('#go').append(svg(I.search));$('#dir').append(svg(I.dir));
skyDock();setTime(T.min,true);
const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error('Không tải được dữ liệu bản đồ.');return r.json()};
let osmRows=null;async function loadOsm(fresh){const o=await get('/api/osm'+(fresh?'?t='+Date.now():''));if(o.rows.length){osmAt=o.updated_at;osmRows=o.rows;setBase(rawBase)}}
let rawBase=[];
function setBase(rows){rawBase=rows;const seen=new Map,out=[],all=osmRows?[...osmRows,...rows.filter(r=>!/^[nwr]\d+$/.test(r[0]))]:rows;
  for(const[id,name,lng,lat,cat,sub,addr,phone,web,w,rank]of all){const nkey=fold(name),p={id,name,lng,lat,cat,sub,addr,phone,web,rank,nkey};if(nkey.length<2)continue;p.ward=w||inWard(p);if(!p.ward)continue;
    if(osmRows){const l=seen.get(nkey);if(l?.some(q=>Math.abs(q.lng-lng)<.0015&&Math.abs(q.lat-lat)<.0015))continue;l?l.push(p):seen.set(nkey,[p])}
    p.key=fold(`${name} ${sub} ${addr}`);out.push(p)}
  base=out}
(async()=>{
  const cached=store.get('cfg',null),conf=api('config').catch(()=>null),pl=get('/data/places.json?v='+__V__),mg=api('places').catch(()=>null),osm=loadOsm().catch(()=>{});
  const w=await get('/data/wards.json?v='+__V__);wards=w.features.map(f=>({...f.properties,poly:f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates}));
  const test=new URLSearchParams(location.search).has('google-thu')&&/^(localhost|127\.)/.test(location.hostname);
  cfg=cached||await conf||{googleKey:''};
  await engine((cfg.googleKey&&store.get('engine')!=='open')||test?'google':'open');if(/^(localhost|127\.)/.test(location.hostname))window.banDo=E;home();if(mobile())$('#panel').classList.add('min');document.body.classList.add('ready');
  const c=await conf;if(c){const ch=c.googleKey!==cfg.googleKey;cfg=c;me=c.user;admin=!!me;store.set('cfg',{googleKey:c.googleKey,mapId:c.mapId});tools();if(ch)await engine(c.googleKey&&store.get('engine')!=='open'?'google':'open',!!c.googleKey)}
  setBase(await pl);const m=await mg;managed=m||[];merge();if(E.kind==='open')E.marks(MARKS.map(x=>{const p=x[0]?places.get(x[0]):null;return p||x[3]?{short:x[1],lng:p?.lng??x[3],lat:p?.lat??x[4],x}:null}).filter(Boolean),p=>spot(p.x));
  const hs=decodeURIComponent(location.hash);if(!hs)tour.open();else if(hs==='#cho-khach'){history.replaceState(null,'','/');tour.cho()}
  if(hs.startsWith('#p=')){if(!places.has(hs.slice(3)))await osm;const p=places.get(hs.slice(3));if(p)place(p)}
  else{const x=/^#@([\d.]+),([\d.]+)$/.exec(hs);if(x)place({name:'Vị trí được chia sẻ',lat:+x[1],lng:+x[2],cat:'service'})}
  if(!m)toast('Chưa kết nối được máy chủ. Địa điểm do quản trị thêm tạm thời không hiện.');
  await osm;if(osmRows)merge();
})().catch(e=>{console.error(e);body.replaceChildren(h('p',{class:'pad err'},'Không mở được bản đồ. Hãy tải lại trang. '+e.message))});
