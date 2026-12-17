(function(){
const P=window.TS_PRODUCTS,G=window.TS_GROUPS,KI=window.TS_KITIMG;
const $=s=>document.querySelector(s);
const _m={};const MEM={getItem:k=>k in _m?_m[k]:null,setItem:(k,v)=>{_m[k]=String(v)},removeItem:k=>{delete _m[k]}};
(()=>{let t=null;try{t=sessionStorage.getItem('tsTheme')}catch(e){}if(t?t==='dark':/theme=dark/.test(location.search))document.documentElement.dataset.theme='dark'})();
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="index.html"]');if(a&&document.documentElement.dataset.theme==='dark'){e.preventDefault();const h=a.getAttribute('href');const i=h.indexOf('#');location.href='index.html?theme=dark'+(i>=0?h.slice(i):'')}},true);
const app=$('#app');
const money=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const money0=n=>{n=Number(n);return Number.isInteger(n)?'$'+n.toLocaleString('en-US'):money(n)};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=(sku,i=0)=>{const p=P[sku];return p&&p.imgs[i]?p.imgs[i]:'assets/logo-navy.svg'};
if(G&&G.merch){const O=['G7-NAVY','G7-WHITE','G1b','G1a','G2N','G2-NAVY','G2-WHITE','G2-INK','G3-M','G3-W','G4','G10','G5','G6BLUE','G6WHITE','G6b'];G.merch=[...O.filter(x=>G.merch.includes(x)),...G.merch.filter(x=>!O.includes(x))]}
const KIT='store/img/kit/',LIFE='store/img/life/';
const TKIMG=(b,sz,m)=>`${KIT}TK-${b}-${sz}${m?'-m':''}.webp`;
const FXIMG=(k,m)=>`${KIT}FX-${k}${m?'-m':''}.webp`;
const LIFE_M=['life_96','life_36'].map(x=>LIFE+x+'.webp'),LIFE_Z=['life_103','life_104','life_101','life_99','life_111','life_107','life_132'].map(x=>LIFE+x+'.webp');
const ADD_APM=KIT+'addon-apmeter.webp',ADD_SHELLY=KIT+'addon-shelly.webp';
for(const sku of ['M1','M1-LITE']) P[sku].imgs.splice(1,0,LIFE+'lakefront.webp');
const defaultStack=(b,w)=>KIT+'TK-'+b+'-'+w+'-ap.webp';
for(const [k,w] of [['K0',450],['K1',900],['K2',1800]])KI[k]=[defaultStack('hishen',w),...(KI[k]||[]).slice(1)];
const inverterSKU={ez1:'P1',ultra:'P4',stream:'P3',h420:'P5-420',h500:'P5-500'};
const previewInv=o=>['stream','h420','h500'].includes(o.micro);
function inverterMenu(o){
 const choices=[['ez1','APsystems EZ1-LV (standard)'],['ultra','EcoFlow STREAM Ultra · 1.92 kWh battery']];
 const note=previewInv(o)?'Preview only. Kit compatibility, quantity and price are pending.':o.micro==='ultra'?'STREAM Ultra replaces the EZ1-LV and APmeter. The total reflects this change.':'The standard kit includes one APmeter.';
 return '<div class="opt"><label>Inverter</label>'+sel('micro',choices,o.micro)+'<div class="hint">'+note+'</div></div>';
}
function meterOption(o){
 const ultra=o.micro!=='ez1';
 return '<div class="opt"><label for="monitor">Whole-home monitoring</label>'+sel('meter', ultra?[['no','No meter'],['sh','Shelly Pro 3EM (+$149)']]:[['ap','APsystems APmeter 200A (default, $87 in total)'],['sh','Shelly Pro 3EM (+$62 vs. APmeter)']],o.meter).replace('<select','<select id="monitor"')+'<div class="hint">Panel monitoring is separate from inverter control. We recommend a licensed electrician for meter installation.</div></div>';
}
function normalizeKit(o){
 if(o.micro!=='ez1'){if(o.meter!=='sh')o.meter='no'}else if(o.meter!=='sh')o.meter='ap';
 if(o.size!=='1800'||o.micro!=='ez1'){delete o.count;delete o.par}
 else if(o.count!=='2')delete o.par;
}
function monitoring(o){return o.meter==='sh'?TS_KITP.shelly:o.micro!=='ez1'?0:TS_KITP.ap}
function stack(o){return KIT+(o.panel?'FX-'+o.panel:'TK-'+o.brand+'-'+o.size+(o.count==='2'?'-dual':''))+'-'+(o.micro==='ez1'?'':o.micro+'-')+o.meter+'.webp'}
['F4'].forEach(k=>P[k]&&(P[k].imgs=[...P[k].imgs,...LIFE_M]));['F12','F2','F3a'].forEach(k=>P[k]&&(P[k].imgs=[...P[k].imgs,...LIFE_Z]));
const portableScenes=[LIFE+'solar-anywhere-camping-v2.webp',LIFE+'solar-anywhere-duck-blind-v1.webp'];
const zPortable=sku=>P[sku]?.cat==='panels-fold'&&P[sku].name.startsWith('ZOUPW ');
function galleryFor(sku,photos){
 const scenes=zPortable(sku)?portableScenes:['F-REN220','F-REN400'].includes(sku)?[LIFE+'solar-anywhere-woodland-v4.webp']:[];
 return [...new Set([photos[0],...scenes,...photos.slice(1)])];
}
function sceneCaption(src){
 if(src.includes('solar-anywhere-'))return 'Outdoor example only. See the product details for included equipment.';
 if(src.includes('camping.webp'))return 'Camping example. The portable power station is not included in the Flex Kit.'
 if(src.includes('backyard.webp'))return 'Backyard example with two panels. Your selected kit determines the panel count.'
 if(src.includes('lakefront.webp'))return 'Lakefront example with four panels. See the selected kit for included equipment.'
 if(/-(ap|sh)\.webp/.test(src))return 'Illustrative layout. Each panel includes a 3 ft MC4 pair. Cable photos are not to scale.'
 return ''
}
function galHTML(g){g=[...new Set(g.filter(Boolean))];return `<div class="gal" data-n="${g.length}"><div class="main"><img id="gmain" src="${g[0]}" alt="" draggable="false">${g.length>1?`<button type="button" class="gnav prev" aria-label="Previous photo">&#8249;</button><button type="button" class="gnav next" aria-label="Next photo">&#8250;</button><span class="gcount">1 / ${g.length}</span>`:''}</div><p class="note" id="scene-note" aria-live="polite">${sceneCaption(g[0])}</p><div class="thumbs">${g.map((x,i)=>`<img src="${x}" data-i="${i}" class="${i?'':'on'}" alt="" loading="lazy">`).join('')}</div></div>`}
function inc(items){return `<h3>What's included</h3><ul class="incl">${items.map(([q,t,d])=>`<li><b>${q==="–"?"":q+" × "}${esc(t)}</b>${d?`<span>${esc(d)}</span>`:''}</li>`).join('')}</ul>`}
function hl(items){return `<h3>Key highlights</h3><ul class="hl">${items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`}
const D_EZ1=['APsystems EZ1-LV microinverter','900 VA output, 2 MPPT inputs, plugs into a standard 120V outlet. Wi-Fi/Bluetooth monitoring in the AP EasyPower app.'];
const D_APM=['APmeter 200A whole-home meter','200A split-phase CTs, Wi-Fi, works with the AP EasyPower app. 2-year warranty. Installs in the breaker panel.'];
const D_SHELLY=['Shelly Pro 3EM whole-home meter','Split-phase energy meter with clamp-on CTs, Wi-Fi/LAN. Installs in the breaker panel.'];
const D_ULTRA=['EcoFlow STREAM Ultra 1.92 kWh battery inverter','Integrated 1.92 kWh storage and grid-tied inverter; replaces the EZ1-LV.'];
const D_CAB='10 AWG solar extension cable pair with MC4-type connectors.';
function delivBox(sold){const e=shipEst([{price:999,qty:1,kit:true,opts:[sold]}],'Maryland','ship');const sp=/Special order/i.test(sold);return `<div class="deliv"><h3>Delivery &amp; returns</h3><div class="drow"><span class="dbadge">${sp?'Ships in about 7 business days':'Ships in 1–2 business days'}</span></div><div class="drow">Estimated arrival to Maryland: <b>${fmtD(e.from)} – ${fmtD(e.to)}</b></div><div class="drow note">Free shipping estimate on orders $500+. MD local delivery and Glen Burnie pickup available.</div><a class="btn ghost small" href="#/policies">Return policy</a></div>`}
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)};

/* ---------------- menu ---------------- */
const CATS=[
 {id:'kits-transcendent',l:'Transcendent Kits',grp:'Kits',d:'Rigid 450W panels + APsystems EZ1-LV, ready to plug in.'},
 {id:'kits-flex',l:'Flex Kits',grp:'Kits',d:'Foldable panels + EZ1-LV. Set up, fold up, move it.'},
 {id:'kits-anywhere',l:'Solar Anywhere Kits',grp:'Kits',d:'Power station + folding panel for camping, hunting, fishing and RVs.'},
 {id:'kits-mango',l:'Mango Power Kits',grp:'Kits',d:'Authorized Mango Power reseller systems.'},
 {id:'micro',l:'Microinverters',grp:'Parts',d:'Plug-in microinverters.'},
 {id:'battery-micro',l:'Battery Microinverters',grp:'Parts',d:'Balcony battery with a built-in inverter.'},
 {id:'batteries',l:'Batteries & Power Stations',grp:'Parts',d:'Portable power, home backup and solar coolers.'},
 {id:'panels-rigid',l:'Rigid Panels',grp:'Parts',d:'Glass bifacial panels, singles and packs.'},
 {id:'panels-fold',l:'Foldable Panels',grp:'Parts',d:'Folding panels with kickstands and bags.'},
 {id:'stands',l:'Ground Mounts & Stands',grp:'Parts',d:'Tilt stands and ground mounts.'},
 {id:'cables',l:'Cables & Accessories',grp:'Parts',d:'Extension cables and brackets.'},
 {id:'merch',l:'Merchandise',grp:'Merchandise',d:'Caps, mugs, jackets and more.'}];
const catById=id=>CATS.find(c=>c.id===id);
function buildNav(){
 const shop=`<div class="ts-dd" id="ddShop"><button type="button" class="ts-dd-top">Shop<span class="ts-caret">▾</span></button><div class="ts-dd-panel" role="menu"><a href="#/shop">All Products</a><div class="ts-dd-sep">Kits</div>${CATS.filter(c=>c.grp==='Kits').map(c=>`<a href="#/c/${c.id}">${c.l}</a>`).join('')}<div class="ts-dd-sep">Parts</div>${CATS.filter(c=>c.grp==='Parts').map(c=>`<a href="#/c/${c.id}">${c.l}</a>`).join('')}<a href="#/c/merch">Merchandise</a></div></div>`;
 const tools=`<div class="ts-dd"><button type="button" class="ts-dd-top">Solar Tools &amp; Guides<span class="ts-caret">▾</span></button><div class="ts-dd-panel" role="menu"><a href="index.html#/rules">State Rules &amp; Map</a><a href="index.html#/estimator?mode=savings">Solar Savings Estimator</a><a href="index.html#/learn">Plug-In Solar 101</a></div></div>`;
 $('#main-navigation').innerHTML=shop+tools+`<a href="index.html#/news">News</a><a href="index.html#/about">Our Story</a><a href="#/c/merch">Merchandise</a><a href="index.html#/contact">Contact</a><button class="mob-theme" id="mobTheme">Switch light / dark theme</button>`;
 document.querySelectorAll('.ts-dd-top').forEach(b=>b.onclick=e=>{const d=b.parentElement;const o=d.classList.contains('open');document.querySelectorAll('.ts-dd').forEach(x=>x.classList.remove('open'));if(!o)d.classList.add('open')});
 document.addEventListener('click',e=>{if(!e.target.closest('.ts-dd'))document.querySelectorAll('.ts-dd').forEach(x=>x.classList.remove('open'))});
 $('#main-navigation').addEventListener('click',e=>{if(e.target.closest('a')){document.querySelectorAll('.ts-dd').forEach(x=>x.classList.remove('open'));$('#main-navigation').classList.remove('open')}});
 const fit=()=>{$('#hdr').dataset.navLayout=innerWidth<1100?'collapsed':'inline'};fit();addEventListener('resize',fit);
 $('#mobBtn').onclick=()=>$('#main-navigation').classList.toggle('open');
 $('#mobTheme').onclick=()=>$('#themeBtn').click();$('#themeBtn').onclick=()=>{const d=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=d;try{sessionStorage.setItem('tsTheme',d)}catch(e){}};
 $('#searchBtn').onclick=()=>{const b=$('#searchBar');b.hidden=!b.hidden;if(!b.hidden)$('#searchIn').focus()};
 $('#searchIn').onkeydown=e=>{if(e.key==='Enter'){const q=e.target.value.trim();if(q)location.hash='#/search/'+encodeURIComponent(q)}};
}

/* ---------------- pricing: kits ---------------- */
const STAND={dokio:{l:'DOKIO adjustable stand set (2 stands)',p:79.97},call44:{l:'Callsun 44 in tilt mount',p:139.99},pf46:{l:'PFCTART 46 in tilt mount (2 sets)',p:84.99},call41:{l:'Callsun 41 in adjustable mount',p:49.99},none:{l:'No stand (I have my own)',p:0}};
const EXT={none:{l:'None',p:0,k:0},c20:{l:'Bateria Power 20 ft pair',p:37.99,k:37},c30:{l:'Bateria Power 30 ft pair',p:39.99,k:39},c40:{l:'Bateria Power 40 ft pair',p:69.99,k:69}};
const TK={
 sizes:{450:{n:1,mi:1,l:'450W · 1 panel',name:'Transcendent Kit 450W',img:'K0'},900:{n:2,mi:1,l:'900W · 2 panels',name:'Transcendent Kit 900W',img:'K1'},1800:{n:4,mi:2,l:'1800W · 4 panels',name:'Transcendent Solar 1800 Watt Kit',img:'K2'}},
 brands:{
  hishen:{l:'HISHEN NOVAR 450W',sku:'R1a',single:339,st:'In stock',p:TS_KITP.tk.hishen},
  callsun:{l:'Callsun 450W bifacial',sku:'R3',single:359.99,st:'Special order',p:TS_KITP.tk.callsun},
  seraphim:{l:'Seraphim Sable 450W',sku:'R2',single:249,st:'Special order',p:TS_KITP.tk.seraphim}}};
const STAND_DELTA={dokio:0,call44:60,pf46:5,call41:-30,none:-79};
function priceTK(o){
 const s={...TK.sizes[o.size],mi:o.size==='1800'&&(o.count==='2'||o.micro==='ultra')?2:1},b=TK.brands[o.brand];let price=b.p[o.size],parts=b.single*s.n+309*s.mi+79.97*s.n+29.99*s.n+(o.size==1800?49.75:0);
 const lines=[`${s.n} × ${b.l} (${b.st.toLowerCase()})`];
 price+=STAND_DELTA[o.stand]*s.n;parts+=(STAND[o.stand].p-79.97)*s.n;
 lines.push(o.stand==='none'?'No stand':o.stand==='dokio'?`${s.n} × DOKIO adjustable stand set (2 stands each, ${s.n*2} stands total)`:`${s.n} × ${STAND[o.stand].l}`);
 if(o.micro==='ultra'){const d=s.mi===2?829:1190;price+=d;parts+=1499-309*s.mi-(s.mi===2?49.75:0);lines.push('EcoFlow STREAM Ultra 1.92 kWh battery inverter (replaces EZ1-LV)')}
 else lines.push(`${s.mi} × APsystems EZ1-LV microinverter`+(s.mi===2?` + ${o.par==='4m'?'4 m':'2 m'} parallel cable`:''));
 if(o.micro!=='ultra'&&s.mi===2&&o.par==='4m'){price+=12;parts+=12.99}
 if(monitoring(o)){price+=monitoring(o);parts+=o.meter==='sh'?154.99:89;lines.push(o.meter==='sh'?'Shelly Pro 3EM whole-home meter':'APsystems APmeter 200A whole-home meter')}
 lines.push(`${s.n} × 3 ft MC4 solar cable pair`);
 if(o.ext!=='none'){price+=EXT[o.ext].k;parts+=EXT[o.ext].p;lines.push(EXT[o.ext].l+' extension')}
 return {price:+price.toFixed(2),parts:+parts.toFixed(2),lines,name:s.name,img:(KI[s.img]||[])[0],sold:b.st};
}
const FLEX={
 m400:{l:'MHPOWOS 400W bifacial',n:1,w:400,price:TS_KITP.flex.m400,parts:449+309+29.99,st:'In stock',sku:'F4'},
 z450:{l:'ZOUPW 450W PRO bifacial',n:1,w:450,price:TS_KITP.flex.z450,parts:599.99+309+29.99,st:'Ships in 3–7 days',sku:'F2'},
 z480:{l:'ZOUPW 480W bifacial',n:1,w:480,price:TS_KITP.flex.z480,parts:649.99+309+29.99,st:'Ships in 3–7 days',sku:'F3a'},
 m500:{l:'MHPOWOS 500W bifacial',n:1,w:500,price:TS_KITP.flex.m500,parts:639.99+309+29.99,st:'Special order',sku:'F4'},
 m400x2:{l:'2 × MHPOWOS 400W (800W)',n:2,w:800,price:TS_KITP.flex.m400x2,parts:898+309+59.98,st:'In stock',sku:'F4'},
 z450x2:{l:'2 × ZOUPW 450W PRO (900W)',n:2,w:900,price:TS_KITP.flex.z450x2,parts:1199.98+309+59.98,st:'Ships in 3–7 days',sku:'F2'},
 m500x2:{l:'2 × MHPOWOS 500W (1000W, inverter tops out at 900W)',n:2,w:1000,price:TS_KITP.flex.m500x2,parts:1279.98+309+59.98,st:'Special order',sku:'F4'}};
const FLEX_STAND={none:0,dokio:79,call44:139,pf46:84,call41:49};
function priceFlex(o){
 const f=FLEX[o.panel];let price=f.price,parts=f.parts;const lines=[f.l+` (${f.st.toLowerCase()})`];
 if(o.stand!=='none'){price+=FLEX_STAND[o.stand]*f.n;parts+=STAND[o.stand].p*f.n;lines.push(o.stand==='dokio'?`${f.n} × DOKIO adjustable stand set (2 stands each)`:`${f.n} × ${STAND[o.stand].l}`)}else lines.push('Built-in kickstands (no extra stand)');
 if(o.micro==='ultra'){price+=1190;parts+=1190;lines.push('EcoFlow STREAM Ultra 1.92 kWh battery inverter (replaces EZ1-LV)')}else lines.push('APsystems EZ1-LV microinverter');
 if(monitoring(o)){price+=monitoring(o);parts+=o.meter==='sh'?154.99:89;lines.push(o.meter==='sh'?'Shelly Pro 3EM whole-home meter':'APsystems APmeter 200A whole-home meter')}
 lines.push(`${f.n} × 3 ft MC4 solar cable pair`);
 if(o.ext!=='none'){price+=EXT[o.ext].k;parts+=EXT[o.ext].p;lines.push(EXT[o.ext].l+' extension')}
 return {price:+price.toFixed(2),parts:+parts.toFixed(2),lines,name:`Flex Kit ${f.w}W`,img:img(f.sku),sold:f.st};
}
const SA_BAT={'EF-D3P':{l:'EcoFlow DELTA 3 Plus',ok:['m400','z400','m500']},'B3A':{l:'Anker SOLIX C1000 Gen 2',ok:['m400','z400','m500']},'B-J-RC2000':{l:'Jackery HomePower 2000 Plus v2 Red Cross',ok:['m400','z400','m500','m400x2']},'B1A':{l:'Jackery Explorer 1000 v2',ok:['z230']},'B1B':{l:'Jackery Explorer 1500 v2',ok:['z230','z230x2']},'B1C':{l:'Jackery Explorer 2000 v2',ok:['z230','z230x2']}};
const SA_PAN={m400:{l:'MHPOWOS 400W folding',p:449,sku:'F4'},z400:{l:'ZOUPW 400W folding',p:529.99,sku:'F12'},m500:{l:'MHPOWOS 500W folding',p:639.99,sku:'F4'},z230:{l:'ZOUPW 230W folding',p:259.99,sku:'F1'},z230x2:{l:'2 × ZOUPW 230W folding',p:519.98,sku:'F1'},m400x2:{l:'2 × MHPOWOS 400W folding',p:898,sku:'F4'}};
// Single-panel choices only. Keep the original default for each station.
for(const [id,sku,label] of [
 ['r220','F-REN220','Renogy 220W suitcase'],['r400','F-REN400','Renogy 400W suitcase'],
 ['z180','F-Z180','ZOUPW 180W folding'],['z350','F9','ZOUPW 350W folding'],
 ['z450','F2','ZOUPW 450W PRO folding'],['z480','F3a','ZOUPW 480W folding']
])SA_PAN[id]={sku,l:label,p:P[sku].price};
SA_BAT['EF-D3P'].ok.push('r220','r400','z180','z230','z350','z450','z480');
SA_BAT.B3A.ok.push('r400','z350','z450','z480');
for(const key of ['B1B','B1C'])SA_BAT[key].ok.push('z180');
function stationCable(bat){
 return bat==='EF-D3P'||bat==='B3A'?'Solar to XT60i adapter cable':'Solar to DC8020 adapter cable';
}
function priceSA(o){
 const b=SA_BAT[o.bat],pn=SA_PAN[o.panel];const bp=P[o.bat].price;let parts=bp+pn.p;
 let price=Math.floor(parts*0.97/10)*10+9; if(price>=parts)price=Math.floor(parts)-10;
 const lines=[b.l,pn.l+' panel',stationCable(o.bat)];
 if(o.ext!=='none'){price+=EXT[o.ext].k;parts+=EXT[o.ext].p;lines.push(EXT[o.ext].l+' extension')}
 return {price,parts:+parts.toFixed(2),lines,name:`Solar Anywhere Kit · ${b.l.replace('EcoFlow ','').replace('Jackery ','').replace('Anker SOLIX ','')}`,img:img(o.bat),img2:img(pn.sku),sold:'In stock'};
}

/* ---------------- cart ---------------- */
const CK='ts-store-cart',CC='ts-store-coupon';
const cart={get(){try{return JSON.parse(MEM.getItem(CK))||[]}catch(e){return[]}},set(c){MEM.setItem(CK,JSON.stringify(c));upd()},
 add(item){const c=cart.get();const ex=c.find(x=>x.key===item.key);if(ex)ex.qty+=item.qty;else c.push(item);cart.set(c);toast('Added to cart · '+item.name)}};
function upd(){$('#cartCount').textContent=cart.get().reduce((a,b)=>a+b.qty,0)}
let CODES=[];
fetch('store/discount-codes.csv?'+Date.now()).then(r=>r.text()).then(t=>{const rows=t.trim().split(/\r?\n/);const h=rows.shift().split(',');CODES=rows.map(r=>{const v=r.split(',');const o={};h.forEach((k,i)=>o[k]=v[i]);return o})}).catch(()=>{});
function totals(c,code,ship){
 c=c||cart.get();let sub=0,elig=0,kits=0,taxable=0;
 c.forEach(l=>{const t=l.price*l.qty;sub+=t;if(l.coupon)elig+=t;if(l.kit)kits+=l.qty;if(l.taxable)taxable+=t});
 let disc=0,cinfo=null;
 if(code){cinfo=CODES.find(x=>x.code.toUpperCase()===code.toUpperCase()&&x.active==='yes');if(cinfo){const mn=+(cinfo.min_purchase||0);if(mn&&elig<mn){cinfo=Object.assign({},cinfo,{short:mn-elig})}else{disc=Math.min(elig*(+cinfo.amount)/100,+cinfo.max_discount);disc=Math.round(disc*100)/100}}}
 const fee=kits*25;const shipC=ship==='ship'?0:0;
 const tax=ship&&ship.md?Math.round((taxable-(elig?disc*taxable/elig:0))*0.06*100)/100:0;
 return {sub,elig,disc,cinfo,fee,tax,ship:shipC,total:Math.round((sub-disc+fee+tax)*100)/100,kits};
}


/* ---------------- shipping estimate ---------------- */
const NEAR=['Maryland','Delaware','Pennsylvania','Virginia','West Virginia','District of Columbia'];
function addBiz(d,n){d=new Date(d);while(n>0){d.setDate(d.getDate()+1);const w=d.getDay();if(w&&w<6)n--}return d}
const fmtD=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
function shipEst(c,state,mode){
 const sub=c.reduce((a,l)=>a+l.price*l.qty,0);const big=c.some(l=>l.kit||/^(R|F|A|B|EF|M|P4|K)/.test(l.sku||''));
 const soon=c.some(l=>/Special order|restock/i.test((l.opts||[]).join(' ')));
 let cost=0;if(mode==='local')cost=35;else if(mode==='pickup')cost=0;else if(sub>=500)cost=0;else cost=big?29.99:9.99;
 const transit=mode==='ship'?(NEAR.includes(state)?[2,4]:[4,7]):[1,2];
 const extra=soon?5:0;const start=addBiz(new Date(),1+1+extra);// stock check + pack
 return {cost,from:addBiz(start,transit[0]),to:addBiz(start,transit[1]),soon,label:mode==='pickup'?'Pickup · free':mode==='local'?'MD local delivery · $35':cost?money(cost)+' (estimate)':'Free (estimate)'};
}
function timeline(e){return `<div class="after-order"><b>After you order</b><ol><li>Card authorized (a hold, not a charge).</li><li>1–2 business days: we confirm stock, then charge.</li><li>2–3 days: packed and shipped${e.soon?' (special orders add ~5 days)':''}.</li><li>Est. arrival: ${fmtD(e.from)} – ${fmtD(e.to)}.</li></ol><p>Out of stock? We release the hold and email you. You’re not charged; back-order is optional.</p></div>`}

/* ---------------- views ---------------- */
function card(sku){const p=P[sku];if(!p)return'';const st=p.status==='preview'?'<span class="pill soon">Preview</span>':p.status==='soon'?'<span class="badge soon">Coming soon</span>':p.status==='quote'?'<span class="badge part">Quote</span>':'';
 return `<article class="st-card"><a class="shop-card-link" href="#/p/${sku}"><div class="im">${st}<img src="${img(sku)}" alt=""></div><div class="bd"><div class="nm">${esc(p.name)}</div><div class="sp">${esc(p.short)}</div><div class="pr">${p.price?`<span class="price">${money0(p.price)}</span>`:`<span class="note">${p.status==='quote'?'Request a pallet quote':p.status==='preview'?'Pricing pending':'Price at launch'}</span>`}</div></div></a>${TSUI.more(sku,true)}</article>`}
function kitCard(href,name,imgs,price,sub,parts,badge){
 return `<a class="st-card" href="${href}"><div class="im ${imgs.length>1?'duo':''}">${badge?`<span class="badge ok">${badge}</span>`:''}${imgs.map(i=>`<img src="${i}" alt="">`).join('')}</div><div class="bd"><div class="nm">${esc(name)}</div><div class="sp">${esc(sub)}</div><div class="pr"><span class="note">From</span> <span class="price">${money0(price)}</span>${parts>price?`<span class="was">${money(parts)}</span>`:''}</div></div></a>`}
function catHead(c,crumb){return `<div class="crumbs"><a href="index.html">Home</a> / <a href="#/shop">Shop</a>${crumb?' / '+crumb:''}</div>${c&&c.grp===c.l?'':`<p class="eyebrow">${c?c.grp:'Shop'}</p>`}<h1 class="st-h1">${c?c.l:'Shop solar'}</h1><p class="st-lead">${c?c.d:'Plug-in solar kits, panels, batteries and the parts to finish the job. Prices shown are our estimated launch prices.'}</p>`}
function kitsTranscendent(){return Object.entries(TK.sizes).map(([sz,s])=>{const lo=Math.min(...Object.values(TK.brands).map(b=>b.p[sz]));const r=priceTK({size:sz,brand:'hishen',stand:'dokio',micro:'ez1',meter:'ap',ext:'none',count:'2',par:'2m'});return kitCard(`#/kit/transcendent/${sz}`,s.name,[(KI[s.img]||[])[0]],r.price,`${s.l} · EZ1-LV · HISHEN · APmeter · DOKIO`,r.parts,'Ready to plug in')})}
function kitsFlex(){return [kitCard('#/kit/flex','Flex Kit (400W–1000W)',[KIT+'FX-m400-ap.webp'],TS_KITP.flex.m400+TS_KITP.ap,'Pick your foldable panel · EZ1-LV · APmeter · optional stand',876.99,'Build your kit')]}
function kitsAnywhere(){return Object.keys(SA_BAT).map(b=>{const first=SA_BAT[b].ok[0];const r=priceSA({bat:b,panel:first,ext:'none'});return kitCard(`#/kit/anywhere/${b}`,'Solar Anywhere · '+SA_BAT[b].l,[img(b),img(SA_PAN[first].sku)],r.price,'Power station + folding panel + adapter',r.parts,'Off-grid')})}
function catGrid(id){
 if(id==='kits-transcendent')return kitsTranscendent();
 if(id==='kits-flex')return kitsFlex();
 if(id==='kits-anywhere')return kitsAnywhere();
 return (G[id]||[]).map(card);
}

/* ---------------- listing with filters ---------------- */
const BRANDS=['APsystems','EcoFlow','Hoymiles','HISHEN','RICH SOLAR','Renogy','Callsun','Seraphim','ZOUPW','MHPOWOS','DOKIO','PFCTART','Mango Power','Anker','BLUETTI','Jackery','PECRON','Marstek','Bateria Power','Transcendent Solar'];
const brandOf=n=>{n=n.toLowerCase();if(/^transcendent kit|^transcendent solar/.test(n))return 'Transcendent Solar';if(/^flex kit/.test(n))return 'Transcendent Solar';if(/solar anywhere/.test(n))return 'Transcendent Solar';const b=BRANDS.find(b=>n.includes(b.toLowerCase()));return b||'Transcendent Solar'};
const PR=[['u100','Under $100',0,100],['100','$100 – $500',100,500],['500','$500 – $1,000',500,1000],['1000','$1,000 – $2,500',1000,2500],['2500','$2,500 and up',2500,1e9]];
let ITEMS=null;
function allItems(){if(ITEMS)return ITEMS;ITEMS=[];let ord=0;
 const kit=(cat,html,name,price,brands)=>ITEMS.push({cat,html,name,price,status:'ok',brand:'Transcendent Solar',kit:true,ord:ord++,text:(name+' '+(brands||'')).toLowerCase()});
 Object.entries(TK.sizes).forEach(([sz,s])=>{const r=priceTK({size:sz,brand:'hishen',stand:'dokio',micro:'ez1',meter:'ap',ext:'none',count:'2',par:'2m'});kit('kits-transcendent',kitCard(`#/kit/transcendent/${sz}`,s.name,[(KI[s.img]||[])[0]],r.price,`${s.l} · EZ1-LV · HISHEN · APmeter · DOKIO`,r.parts,'Ready to plug in'),s.name,r.price,'hishen apsystems ez1 dokio rigid panel kit')});
 kit('kits-transcendent','<a class="st-card" href="#/kit/custom"><div class="im"><span class="badge ok">Custom</span><img src="'+KIT+'TK-hishen-900-ez1-no.webp" alt="Rigid solar kit before meter selection"></div><div class="bd"><div class="nm">Build Your Own Rigid Kit</div><div class="sp">Choose panels, mounting, inverter, meter and cables.</div><div class="pr"><span class="price">Configure →</span></div></div></a>','Build Your Own Rigid Kit',null,'hishen callsun seraphim hoymiles ecoflow microinverter shelly');
 kit('kits-flex',kitsFlex()[0],'Flex Kit 400W–1000W',TS_KITP.flex.m400+TS_KITP.ap,'mhpowos zoupw foldable apsystems ez1 kit');
 Object.keys(SA_BAT).forEach(b=>{const first=SA_BAT[b].ok[0];const r=priceSA({bat:b,panel:first,ext:'none'});kit('kits-anywhere',kitCard(`#/kit/anywhere/${b}`,'Solar Anywhere · '+SA_BAT[b].l,[img(b),img(SA_PAN[first].sku)],r.price,'Power station + folding panel + adapter',r.parts,'Off-grid'),'Solar Anywhere '+SA_BAT[b].l,r.price,SA_BAT[b].l+' mhpowos zoupw folding off-grid kit')});
 CATS.forEach(c=>{if(/^kits-(transcendent|flex|anywhere)$/.test(c.id))return;(G[c.id]||[]).forEach(sku=>{const p=P[sku];if(!p)return;ITEMS.push({cat:c.id,sku,html:card(sku),name:p.name,price:p.price,status:p.status,brand:brandOf(p.name),ord:ord++,text:(p.name+' '+(typeof p.specs==='string'?p.specs:'')+' '+c.l).toLowerCase()})})});
 return ITEMS}
const FS={q:'',cats:new Set(),brands:new Set(),price:new Set(),avail:new Set(),sort:'featured'};
function filtered(){let it=allItems().filter(i=>(!FS.cats.size||FS.cats.has(i.cat))&&(!FS.brands.size||FS.brands.has(i.brand))&&(!FS.avail.size||FS.avail.has(i.status))&&(!FS.price.size||[...FS.price].some(k=>{const r=PR.find(x=>x[0]===k);return i.price!=null&&i.price>=r[2]&&i.price<r[3]})));
 if(FS.q){const w=FS.q.toLowerCase().split(/\s+/).filter(Boolean);it=it.filter(i=>w.every(x=>i.text.includes(x)))}
 const pv=i=>i.price==null?1e12:i.price;
 if(FS.sort==='plh')it.sort((a,b)=>pv(a)-pv(b));else if(FS.sort==='phl')it.sort((a,b)=>(b.price||0)-(a.price||0));else if(FS.sort==='az')it.sort((a,b)=>a.name.localeCompare(b.name));
 else it.sort((a,b)=>(a.status==='ok'?0:1)-(b.status==='ok'?0:1)||a.ord-b.ord);
 return it}
const anyF=()=>FS.q||FS.cats.size||FS.brands.size||FS.price.size||FS.avail.size||FS.sort!=='featured';
function cbx(group,v,l,n){return `<label class="fx"><input type="checkbox" data-g="${group}" value="${esc(v)}" ${FS[group].has(v)?'checked':''}><span>${esc(l)}</span>${n!=null?`<small>${n}</small>`:''}</label>`}
function sidebar(){const all=allItems();const cnt=(f)=>all.filter(f).length;
 const brands=BRANDS.filter(b=>cnt(i=>i.brand===b));
 return `<aside class="filters" id="filters"><div class="f-head"><b>Filters</b><button type="button" class="f-clear" id="fclear">Clear all</button><button type="button" class="f-close" id="fclose" aria-label="Close filters">×</button></div>
 <div class="fgrp"><input type="search" id="fq" class="fq" placeholder="Search products" value="${esc(FS.q)}" aria-label="Search products"></div>
 <details class="fgrp" open><summary>Kits</summary>${CATS.filter(c=>c.grp==='Kits').map(c=>cbx('cats',c.id,c.l,cnt(i=>i.cat===c.id))).join('')}</details>
 <details class="fgrp" open><summary>Parts &amp; more</summary>${CATS.filter(c=>c.grp!=='Kits').map(c=>cbx('cats',c.id,c.l,cnt(i=>i.cat===c.id))).join('')}</details>
 <details class="fgrp"><summary>Brand</summary>${brands.map(b=>cbx('brands',b,b,cnt(i=>i.brand===b))).join('')}</details>
 <details class="fgrp" open><summary>Price</summary>${PR.map(r=>cbx('price',r[0],r[1])).join('')}</details>
 <details class="fgrp" open><summary>Availability</summary>${cbx('avail','ok','In stock',cnt(i=>i.status==='ok'))}${cbx('avail','soon','Coming soon',cnt(i=>i.status==='soon'))}${cbx('avail','quote','Quote',cnt(i=>i.status==='quote'))}</details></aside>`}
function results(){const it=filtered();
 const chipsOn=[FS.q?['q',FS.q,'“'+FS.q+'”']:null,...[...FS.cats].map(v=>['cats',v,(catById(v)||{}).l]),...[...FS.brands].map(v=>['brands',v,v]),...[...FS.price].map(v=>['price',v,PR.find(r=>r[0]===v)[1]]),...[...FS.avail].map(v=>['avail',v,{ok:'In stock',soon:'Coming soon',quote:'Quote'}[v]])].filter(Boolean);
 let body;
 if(!anyF()){body=CATS.map(c=>{const g=it.filter(i=>i.cat===c.id);return g.length?`<section class="lsec"><div class="sec-h"><h2>${c.l}</h2><span class="note">${g.length} item${g.length>1?'s':''}</span><a href="#/c/${c.id}">See all</a></div><div class="st-grid">${g.slice(0,4).map(i=>i.html).join('')}</div></section>`:''}).join('')}
 else body=it.length?`<div class="st-grid">${it.map(i=>i.html).join('')}</div>`:`<div class="empty"><p>No products match these filters.</p><button type="button" class="btn ghost" id="fclear2">Clear filters</button></div>`;
 return `<div class="ltop"><button type="button" class="btn ghost small f-open" id="fopen">Filters${chipsOn.length?` (${chipsOn.length})`:''}</button><span class="note">${it.length} product${it.length===1?'':'s'}</span><label class="sortl">Sort <select id="fsort"><option value="featured">Featured</option><option value="plh">Price: low to high</option><option value="phl">Price: high to low</option><option value="az">Name: A–Z</option></select></label></div>${chipsOn.length?`<div class="fchips">${chipsOn.map(([g,v,l])=>`<button type="button" class="fchip" data-g="${g}" data-v="${esc(v)}">${esc(l)} ×</button>`).join('')}</div>`:''}${body}`}
function vListing(head){return `${head}<div class="listing">${sidebar()}<div class="lres" id="lres">${results()}</div></div>`}
function bindListing(){const rr=()=>{$('#lres').innerHTML=results();bindRes()};
 const bindRes=()=>{const so=$('#fsort');so.value=FS.sort;so.onchange=()=>{FS.sort=so.value;rr()};
  app.querySelectorAll('.fchip').forEach(b=>b.onclick=()=>{const g=b.dataset.g;if(g==='q'){FS.q='';$('#fq').value=''}else{FS[g].delete(b.dataset.v);const c=app.querySelector(`.filters input[data-g="${g}"][value="${CSS.escape(b.dataset.v)}"]`);if(c)c.checked=false}rr()});
  const o=$('#fopen');if(o)o.onclick=()=>$('#filters').classList.add('on');const c2=$('#fclear2');if(c2)c2.onclick=clr};
 const clr=()=>{FS.q='';['cats','brands','price','avail'].forEach(k=>FS[k].clear());FS.sort='featured';app.querySelectorAll('.filters input[type=checkbox]').forEach(c=>c.checked=false);$('#fq').value='';rr()};
 app.querySelectorAll('.filters input[type=checkbox]').forEach(c=>c.onchange=()=>{FS[c.dataset.g][c.checked?'add':'delete'](c.value);rr()});
 let t;$('#fq').oninput=e=>{clearTimeout(t);t=setTimeout(()=>{FS.q=e.target.value.trim();rr()},150)};
 $('#fclear').onclick=clr;$('#fclose').onclick=()=>$('#filters').classList.remove('on');bindRes()}
function vShop(){FS.cats.clear();return vListing(catHead(null))}
function vCat(id){const c=catById(id);if(!c)return vShop();
 let tabs='';if(c.grp==='Kits')tabs=`<div class="tabs">${CATS.filter(x=>x.grp==='Kits').map(x=>`<a class="${x.id===id?'on':''}" href="#/c/${x.id}">${x.l}</a>`).join('')}</div>`;
 if(id.startsWith('panels'))tabs=`<div class="tabs"><a class="${id==='panels-rigid'?'on':''}" href="#/c/panels-rigid">Rigid</a><a class="${id==='panels-fold'?'on':''}" href="#/c/panels-fold">Foldable</a></div>`;
 let extra='';
 if(id==='kits-transcendent')extra=`<p class="st-lead">Choose a standard HISHEN kit with an EZ1-LV and APmeter, or <a href="#/kit/custom"><strong>build your own rigid kit</strong></a>.</p>`;
 if(id==='kits-anywhere')extra=`<div class="warn">Panels are matched to each station's solar input limit, so only combinations that work are offered.</div>`;
 FS.cats=new Set([id]);FS.q='';return vListing(catHead(c,c.l)+tabs+extra)}
function chips(name,opts,cur,disabled){return `<div class="chips" data-opt="${name}">${opts.map(([v,l,s])=>`<button type="button" class="chip ${v==cur?'on':''}" data-v="${v}" ${disabled&&disabled.includes(v)?'disabled':''}>${l}${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`}
function sel(name,opts,cur){return `<select data-opt="${name}">${opts.map(([v,l])=>`<option value="${v}" ${v==cur?'selected':''}>${l}</option>`).join('')}</select>`}
function kitExplanation(o){
 const meter=o.meter==='sh'?' The Shelly Pro 3EM measures household energy use with current clamps.':o.meter==='ap'?' The APmeter uses 200 A current clamps to measure home energy use. It reports through AP EasyPower.':'';
 return (o.micro==='ultra'?'The STREAM Ultra combines solar conversion with 1.92 kWh of storage for later use.':'The panels produce DC power. A grid-connected microinverter converts it to AC. The panel wattage is not a guaranteed AC output or battery capacity.')+meter+(meter?' A qualified electrician is recommended for meter installation.':'')+(o.count==='2'?' One parallel cable connects the two EZ1-LVs.':'')
}
function customKit(arg){
 const o=customKit.selection ||= {size:'900',brand:'hishen',stand:'dokio',micro:'ez1',meter:'',ext:'none',count:'',par:'',qty:1};
 if(TK.sizes[arg]&&o.size!==arg){o.size=arg;o.count='';o.par=''}
 const s=TK.sizes[o.size], b=TK.brands[o.brand], ap=o.micro==='ez1', four=s.n===4, dual=ap&&four&&o.count==='2', review=previewInv(o), ultra=o.micro==='ultra';
 if(!four||!ap)o.count='';
 if(!dual)o.par='';
 const inv=P[inverterSKU[o.micro]], meter=o.meter==='sh'?TS_KITP.shelly:o.meter==='ap'?TS_KITP.ap:0;
 const standSku={dokio:'A1',call44:'ACALL',pf46:'A-PF46',call41:'A-CALL41'}[o.stand];
 const gal=[img(b.sku)+'#kit',LIFE+'backyard.webp',img(b.sku),img(inv.sku),standSku?img(standSku):'',meter?(o.meter==='sh'?ADD_SHELLY:ADD_APM):'',dual?'assets/catalog/ez-cable-0.webp':'',o.ext==='none'?'':img(o.ext.toUpperCase())].filter(Boolean);
 const rows=[['Base kit',b.p[o.size]],[o.stand==='none'?'Remove stands':TSUI.mounts[o.stand]+' adjustment',STAND_DELTA[o.stand]*s.n],['Inverter adjustment',ultra?(four?829:1190):review?inv.price-P.P1.price:0],['Parallel cable upgrade',dual&&o.par==='4m'?12:0],['Power meter',meter],['Extension cable',EXT[o.ext].k]];
 const total=rows.reduce((v,x)=>v+x[1],0);
 const incomplete=four&&!ultra&&!dual;
 const hold=incomplete?(ap?'Four panels require two EZ1-LVs for the priced configuration.':'This four-panel combination needs a compatibility review.'):dual&&!o.par?'Choose a parallel cable length.':!o.meter?'Select a monitoring option to finish your kit.':review?'Preview only. Inverter availability and compatibility are pending.':P[b.sku].status!=='ok'?'Special order. Confirm panel availability before checkout.':'';
 const parts=[s.n+' × '+b.l,o.stand==='none'?'No stand':s.n+' × '+STAND[o.stand].l,(dual?'2 × ':incomplete?'Quantity pending · ':'1 × ')+inv.name,...(dual&&o.par?[o.par+' APsystems parallel cable']:[]),s.n+' × 3 ft MC4 pair',o.meter==='ap'?'APsystems APmeter 200A':o.meter==='sh'?'Shelly Pro 3EM':o.meter==='no'?'No separate meter':'Meter not selected',...(o.ext==='none'?[]:[EXT[o.ext].l])];
 const field=(key,label,opts)=>'<div class="opt"><label for="build-'+key+'">'+label+'</label>'+sel(key,opts,o[key]).replace('<select','<select id="build-'+key+'"')+'</div>';
 const mountLine=standSku?'<div class="mount-choice"><img src="'+img(standSku)+'" alt=""><small>'+s.n+' × '+STAND[o.stand].l+(o.stand==='dokio'?' · '+s.n*2+' stands total':'')+'</small></div>':'<p class="note">Use your own mounting hardware. No stands included.</p>';
 const kitInfo=TSUI.kitGuide(o.size+'W custom kit',parts,[b.sku,inv.sku,standSku,o.ext.toUpperCase()],kitExplanation(o));
 const invoice=rows.filter((x,i)=>x[1]||!i).map(([label,v])=>'<div class="row"><span>'+label+'</span><span>'+(v<0?'−':'')+money(Math.abs(v))+'</span></div>').join('');
 const price=incomplete?'Select options':money(total);
 const detail=review?'Preview estimate':!o.meter?'Subtotal before meter':'Kit price';
 app.innerHTML=`<div class="st-wrap builder"><div class="crumbs"><a href="#/shop">Shop</a> / <a href="#/c/kits-transcendent">Transcendent Kits</a> / Build your own</div>
 <div class="pdp"><div>${galHTML(gal)}<div class="specs"><h3>Your equipment</h3><ul class="incl">${parts.map(l=>'<li>'+esc(l)+'</li>').join('')}</ul></div></div>
 <div class="buy"><div class="kit-price-panel"><span class="pill part">Custom · ${o.size}W</span><h1>Build Your Own Rigid Kit</h1><div class="bigprice" aria-live="polite">${price}</div><div class="note">${incomplete?'Configuration pending':detail} · $25 packing per kit</div></div>
 ${field('size','Panels',Object.entries(TK.sizes).map(([k,v])=>[k,v.l]))}
 ${field('brand','Panel brand',[['hishen','HISHEN NOVAR'],['callsun','Callsun'],['seraphim','Seraphim Sable']])}
 <div class="note">450W per panel · ${b.st}</div>
 ${field('stand','Mounting',Object.entries(TSUI.mounts))}${mountLine}
 ${field('micro','Inverter',[['ez1','APsystems EZ1-LV'],['ultra','STREAM Ultra'],['stream','STREAM · preview'],['h420','HiFlow 420W · soon'],['h500','HiFlow 500W · soon']])}
 <div class="note">${esc(inv.name)}${review?' · Preview only':''}</div>
 ${four&&ap?field('count','EZ1-LV quantity',[['','Select quantity'],['1','One · review only'],['2','Two · standard']]):''}
 ${dual?field('par','APsystems parallel cable',[['','Choose length'],['2m','2 m · included'],['4m','4 m · +$12']]):''}
 ${field('meter','Power meter',[['','Choose a meter'],ap?['ap','APmeter · +$87']:['no','No meter · $0'],['sh','Shelly 3EM · +$149']])}
 <p class="note">${o.meter==='sh'?'Shelly Pro 3EM · ':o.meter==='ap'?'APsystems APmeter 200A · ':''}Home monitoring is separate from inverter control.</p>
 ${field('ext','Extension cable',Object.entries(EXT).map(([k,v])=>[k,v.k?k.slice(1)+' ft pair · +$'+v.k:'None']))}
 ${kitInfo}
 ${incomplete?'':'<div class="summary" id="breakdown">'+invoice+'<div class="row"><b>'+detail+'</b><b>'+price+'</b></div></div>'}
 <div class="qty"><label for="q">Qty</label><input type="number" id="q" value="${o.qty}" min="1" step="1"></div>
 <p class="note" role="status">${hold}</p><button class="btn wide" id="addk" ${hold?'disabled':''}>Add kit to cart</button></div></div></div>`;
 thumbs();
 const caption=$('#scene-note');caption.textContent='Illustrative layout · Tap ↗ to enlarge';
 $('#gmain').parentElement.insertAdjacentHTML('beforeend','<button class="enlarge-kit" data-photo type="button" aria-label="Enlarge kit photo">↗</button>');
 TSUI.renderKit({...o},s.n,dual,standSku,inv,gal);
 TSUI.bar(o,incomplete,hold,total,detail);
 app.querySelectorAll('[data-opt]').forEach(el=>el.onchange=()=>{const k=el.dataset.opt;o[k]=el.value;if(k==='micro'){o.meter='';o.count='';o.par=''}if(k==='size'){o.count='';o.par=''}customKit();document.getElementById('build-'+k)?.focus({preventScroll:true})});
 $('#q').onchange=e=>{o.qty=Math.max(1,Math.floor(+e.target.value||1));e.target.value=o.qty};
 $('#addk').onclick=()=>{if(hold)return;const {qty,...key}=o;cart.add({key:'custom'+JSON.stringify(key),name:o.size+'W Custom Rigid Kit',opts:parts,price:total,qty,img:gal[0],kit:true,coupon:true,taxable:false,sku:'KIT'})};
}
function kitPage(type,arg){
 if(type==='custom')return customKit(arg);
 const st=kitPage.state=kitPage.state||{};
 let o,r,title,crumb,gal,opts,specs;
 if(type==='transcendent'){
  o=st.t=Object.assign({size:'900',brand:'hishen',stand:'dokio',micro:'ez1',meter:'ap',ext:'none'},st.t||{});if(arg)o.size=arg;o.brand='hishen';o.stand='dokio';if(o.size==='1800'&&o.micro==='ez1')o.count='2';normalizeKit(o);
  r=priceTK(o);const s=TK.sizes[o.size];title=s.name;crumb=`<a href="#/c/kits-transcendent">Transcendent Kits</a>`;
  const bs=TK.brands[o.brand].sku,ul=o.micro==='ultra',mt=!!monitoring(o),dual=o.count==='2';
  gal=[stack(o),LIFE+'backyard.webp',img(bs),img(bs,1),...(o.stand==='dokio'?[img('A1'),img('A1',1)]:[]),img(inverterSKU[o.micro]),mt?(o.meter==='sh'?ADD_SHELLY:ADD_APM):'',...(dual?['assets/catalog/ez-cable-0.webp']:[])];
  opts=`<p class="note">HISHEN NOVAR panels with DOKIO stands. <a href="#/kit/custom/${o.size}"><strong>Build your own rigid kit →</strong></a></p><div class="opt"><label>Kit size</label>${chips('size',Object.entries(TK.sizes).map(([k,v])=>[k,v.l,money0(TK.brands.hishen.p[k]+TS_KITP.ap)+' standard']),o.size)}</div>
  ${inverterMenu(o)}
  ${dual?`<div class="opt"><label>Two EZ1-LVs · choose a parallel cable</label>${sel('par',[['','Select cable length'],['2m','2 m (included)'],['4m','4 m (+$12)']],o.par||'')}</div>`:''}
  ${meterOption(o)}
  <div class="opt"><label>Extra extension cable</label>${sel('ext',Object.entries(EXT).map(([k,v])=>[k,v.l+(v.k?` (+${money0(v.k)})`:'')]),o.ext)}</div>`;
  const b=TK.brands[o.brand],it=[[s.n,b.l,`450W N-type bifacial glass panel. ${b.st}.`]];
  if(o.stand==='dokio')it.push([s.n,'DOKIO adjustable stand set',`2 aluminum stands per panel (${s.n*2} stands total), 30–60° tilt.`]);else if(o.stand!=='none')it.push([s.n,STAND[o.stand].l,P[{call44:'ACALL',pf46:'A-PF46',call41:'A-CALL41'}[o.stand]]?.specs||'']);
  if(previewInv(o))it.push(['–',P[inverterSKU[o.micro]].name,'Preview only. Quantity pending compatibility review.']);else if(ul)it.push([1,...D_ULTRA]);else{it.push([dual?2:1,...D_EZ1]);if(dual&&o.par)it.push([1,`APsystems parallel cable (${o.par==='4m'?'4 m':'2 m'})`,'Links the two EZ1-LV units to one outlet connection.'])}
  if(mt)it.push([1,...(o.meter==='sh'?D_SHELLY:D_APM)]);
  it.push([s.n,'3 ft MC4 solar cable pair','One pair per panel.']);if(o.ext!=='none')it.push([1,EXT[o.ext].l+' extension',D_CAB]);
  specs=inc(it)+hl(['One DOKIO mounting set per panel','One 3 ft MC4 cable pair per panel',ul?'Includes battery storage':'Monitor production in AP EasyPower']);
 }else if(type==='flex'){
  o=st.f=Object.assign({panel:'m400',stand:'none',micro:'ez1',meter:'no',ext:'none'},st.f||{});normalizeKit(o);
  r=priceFlex(o);title='Flex Kit';crumb=`<a href="#/c/kits-flex">Flex Kits</a>`;const f=FLEX[o.panel];
  const ul=o.micro==='ultra',mt=!!monitoring(o),lf=f.sku==='F4'?LIFE_M:LIFE_Z;
  gal=[stack(o),o.panel==='m400'?LIFE+'camping.webp':'',img(f.sku),img(f.sku,1),...lf,img(f.sku,2),img(inverterSKU[o.micro]),mt?(o.meter==='sh'?ADD_SHELLY:ADD_APM):''];
  gal=galleryFor(f.sku,gal);
  opts=`<div class="opt"><label>Foldable panel wattage</label>${sel('panel',Object.entries(FLEX).map(([k,v])=>[k,`${v.l} · ${money0(v.price+TS_KITP.ap)} with APmeter · ${v.st}`]),o.panel)}</div>
  <div class="opt"><label>Stand</label>${sel('stand',[['none','None (panels have kickstands)'],...['dokio','call44','pf46','call41'].map(k=>[k,`${STAND[k].l} (+${money0(FLEX_STAND[k]*f.n)})`])],o.stand)}</div>
  ${inverterMenu(o)}
  ${meterOption(o)}
  <div class="opt"><label>Extra extension cable</label>${sel('ext',Object.entries(EXT).map(([k,v])=>[k,v.l+(v.k?` (+${money0(v.k)})`:'')]),o.ext)}</div>`;
  const it=[[f.n,f.n>1?f.l.replace(/^2 × /,'').replace(/ \(.*\)$/,''):f.l,({m400:'Foldable N-type bifacial panel, 19.7 lb, unfolds to 90.1 × 38.3 in, built-in kickstands.',m400x2:'Foldable N-type bifacial panel, 19.7 lb, unfolds to 90.1 × 38.3 in, built-in kickstands.',m500:'Foldable 500W bifacial panel with built-in kickstands.',m500x2:'Foldable 500W bifacial panel with built-in kickstands.',z450:'PRO composite-faced bifacial folding panel, about 20.9 lb, built-in kickstands.',z450x2:'PRO composite-faced bifacial folding panel, about 20.9 lb, built-in kickstands.',z480:'Foldable N-type 16BB bifacial panel, IP68, 22.49 lb, built-in kickstands.'}[o.panel])+' '+f.st+'.']];
  if(o.stand!=='none')it.push([f.n,o.stand==='dokio'?'DOKIO adjustable stand set':STAND[o.stand].l,o.stand==='dokio'?'2 aluminum stands per panel, 30–60° tilt.':'']);
  if(previewInv(o))it.push(['–',P[inverterSKU[o.micro]].name,'Preview only. Quantity pending compatibility review.']);else it.push(ul?[1,...D_ULTRA]:[1,...D_EZ1]);if(mt)it.push([1,...(o.meter==='sh'?D_SHELLY:D_APM)]);
  it.push([f.n,'3 ft MC4 solar cable pair','One pair per panel.']);if(o.ext!=='none')it.push([1,EXT[o.ext].l+' extension',D_CAB]);
  specs=inc(it)+hl([`${f.w}W of folding panels, set up in minutes and packed away after`,'Built-in kickstands, no stand needed','Base kit plugs into a standard 120V outlet','Great for renters, patios, RVs and moving setups']);
 }else{
  o=st.a=Object.assign({bat:'EF-D3P',panel:'m400',ext:'none'},st.a||{});if(arg)o.bat=arg;if(!SA_BAT[o.bat].ok.includes(o.panel))o.panel=SA_BAT[o.bat].ok[0];
  r=priceSA(o);title='Solar Anywhere Kit';crumb=`<a href="#/c/kits-anywhere">Solar Anywhere Kits</a>`;
  const ps=SA_PAN[o.panel].sku,lf=ps==='F4'?LIFE_M:ps==='F12'?LIFE_Z:[];
  gal=[img(o.bat),img(ps),...lf,img(o.bat,1),img(ps,1),img(o.bat,2)];
  gal=galleryFor(ps,gal);
  opts=`<div class="opt"><label>Power station</label>${chips('bat',Object.entries(SA_BAT).map(([k,v])=>[k,v.l,money0(P[k].price)]),o.bat)}</div>
  <div class="opt"><label>Folding panel</label>${chips('panel',SA_BAT[o.bat].ok.map(k=>[k,SA_PAN[k].l,money(SA_PAN[k].p)]),o.panel)}<div class="hint">Panel options vary by station. Check the panel’s cold-weather voltage against the station limit before use.</div></div>
  <div class="opt"><label>Extra extension cable</label>${sel('ext',Object.entries(EXT).map(([k,v])=>[k,v.l+(v.k?` (+${money0(v.k)})`:'')]),o.ext)}</div>`;
  const pn=SA_PAN[o.panel],two=/^2 × /.test(pn.l);
  specs=inc([[1,SA_BAT[o.bat].l,'Portable power station.'],[two?2:1,pn.l.replace(/^2 × /,'')+' panel','Portable folding solar panel.'],[1,stationCable(o.bat),'Connects the panel to the station solar input.'],...(o.ext!=='none'?[[1,EXT[o.ext].l+' extension',D_CAB]]:[])])+hl(['Charging speed depends on sunlight and the station input limit','Take it camping, tailgating, to the beach or use it for home backup','No grid connection involved'])+`<p class="note">Off-grid kit: no grid connection or permit is involved.</p>`;
 }
 gal=gal.filter(Boolean);
 const hold=previewInv(o)?'Preview only. Compatibility and kit pricing pending.':type==='transcendent'&&o.size==='1800'&&o.micro==='ez1'?(o.count==='1'?'Single-inverter configuration and price pending review.':!o.count?'Choose the inverter quantity.':!['2m','4m'].includes(o.par)?'Choose one parallel cable to continue.':''):'';
 const save=hold?0:r.parts-r.price;
 app.innerHTML=`<div class="st-wrap"><div class="crumbs"><a href="index.html">Home</a> / <a href="#/shop">Shop</a> / ${crumb}</div><div class="pdp"><div>${galHTML(gal)}<div class="specs">${specs}</div></div>
 <div class="buy"><div class="kit-price-panel"><span class="pill">${previewInv(o)?(o.micro==="stream"?"Preview":"Coming soon"):esc(r.sold)}</span><span class="pill part">Kit</span><h1>${esc(r.name)}</h1><div class="bigprice">${previewInv(o)?"Price pending":hold?"Select options":money(r.price)}</div>${save>0.5?`<div class="note"><span class="was">${money(r.parts)}</span> <span class="save">Save ${money(save)} vs. buying the parts</span></div>`:''}</div>
 ${TSUI.kitGuide(r.name,r.lines,type==='anywhere'?[o.bat,SA_PAN[o.panel].l.includes('500W')?null:SA_PAN[o.panel].sku]:[type==='flex'?(o.panel.startsWith('m500')?null:FLEX[o.panel].sku):TK.brands[o.brand].sku,inverterSKU[o.micro],{dokio:'A1',call44:'ACALL',call41:'A-CALL41',pf46:'A-PF46'}[o.stand],o.ext?.toUpperCase()],type==='anywhere'?'The folding panel supplies DC energy to the portable station through a compatible adapter. The battery stores it for later use without a grid connection.':kitExplanation(o))}
 ${opts}<div class="qty"><label for="q">Qty</label><input id="q" type="number" min="1" value="1"></div>
 ${hold?`<p role="status" class="note">${hold}</p>`:""}<button class="btn wide" id="addk" ${hold?"disabled":""}>Add kit to cart</button>
 <div class="summary" ${previewInv(o)?"hidden":""}><div class="row"><span>Kit price</span><span>${hold?"Pending":money(r.price)}</span></div><div class="row"><span>Packing &amp; handling</span><span>$25.00 per kit</span></div><div class="row"><span>Shipping</span><span>Free estimate on orders $500+</span></div><div class="row"><span>Estimated arrival (MD)</span><span>${(x=>fmtD(x.from)+' – '+fmtD(x.to))(shipEst([{price:r.price,qty:1,kit:true,opts:[r.sold]}],'Maryland','ship'))}</span></div><div class="row"><span>Discount codes</span><span>5% new customer · 10% Special Thanks</span></div></div>
 <div ${previewInv(o)?"hidden":""}><p class="note">Estimated launch price. Card is authorized at checkout and captured after a quick stock check.</p>${delivBox(r.sold)}</div></div></div></div>`;
 app.querySelectorAll('[data-opt]').forEach(el=>{const k=el.dataset.opt;const set=v=>{const key=type==='transcendent'?'t':type==='flex'?'f':'a';st[key][k]=v;if(k==='micro')st[key].meter=v==='ez1'?'ap':'no';if(k==='size'){location.hash='#/kit/transcendent/'+v;return}if(k==='bat'){location.hash='#/kit/anywhere/'+v;return}kitPage(type)};
  if(el.tagName==='SELECT')el.onchange=()=>set(el.value);else el.querySelectorAll('.chip').forEach(c=>c.onclick=()=>!c.disabled&&set(c.dataset.v))});
 thumbs();
 $('#addk').onclick=()=>{if(hold)return;const q=Math.max(1,+$('#q').value||1);const key=type+JSON.stringify(o);cart.add({key,name:r.name,opts:r.lines,price:r.price,qty:q,img:gal[0],kit:true,coupon:true,taxable:false,sku:'KIT'})};
}
function thumbs(){const ts=[...app.querySelectorAll('.thumbs img')],m=$('#gmain');if(!m||!ts.length)return;let cur=0;const cnt=app.querySelector('.gcount');
 const go=i=>{cur=(i+ts.length)%ts.length;m.src=ts[cur].src;const note=app.querySelector('#scene-note');if(note)note.textContent=cur===0&&m.closest(".builder")?"Illustrative layout · Tap ↗ to enlarge":sceneCaption(m.src);ts.forEach((x,j)=>x.classList.toggle('on',j===cur));if(cnt)cnt.textContent=`${cur+1} / ${ts.length}`};
 ts.forEach((t,i)=>t.onclick=()=>go(i));const pv=app.querySelector('.gnav.prev'),nx=app.querySelector('.gnav.next');if(pv)pv.onclick=()=>go(cur-1);if(nx)nx.onclick=()=>go(cur+1);
 const box=m.parentElement;let x0=null,y0=null;box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 box.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(cur+(dx<0?1:-1));x0=null},{passive:true});
 box.tabIndex=0;box.onkeydown=e=>{if(e.key==='ArrowLeft')go(cur-1);if(e.key==='ArrowRight')go(cur+1)}}
function vProduct(sku){const p=P[sku];if(!p)return vShop();const c=catById(p.cat);
 const st=p.status==='preview'?'<span class="pill soon">Preview</span>':p.status==='soon'?'<span class="pill soon">Coming soon</span>':p.status==='quote'?'<span class="pill part">Quote</span>':'<span class="pill">In stock</span>';
 const can=p.price&&p.status==='ok';
 let rel=(G[p.cat]||[]).filter(s=>s!==sku).slice(0,4).map(card).join('');
 return `<div class="st-wrap"><div class="crumbs"><a href="index.html">Home</a> / <a href="#/shop">Shop</a> / <a href="#/c/${p.cat}">${c?c.l:''}</a></div><div class="pdp">${galHTML(galleryFor(sku,p.imgs))}
 <div class="buy">${st}<h1>${esc(p.name)}</h1>${p.price?`<div class="bigprice">${money(p.price)}</div>`:`<div class="note">${p.status==='quote'?'Tell us the quantity and we will quote pallet pricing.':p.status==='preview'?'Off-grid storage':'Price posted at launch.'}</div>`}
 ${TSUI.summary(p)}
 ${p.status==="preview"?`<p class="note">Preview only. Pricing and availability pending.</p>`:can?`<div class="qty"><label for="q">Qty</label><input id="q" type="number" min="1" value="1"></div><button class="btn wide" id="addp">Add to cart</button>`:`<button class="btn wide ghost" id="notify" style="margin-top:14px">${p.status==='quote'?'Request a quote':'Notify me when available'}</button>`}
 <div class="summary" ${p.status==="preview"?"hidden":""}><div class="row"><span>Discount codes</span><span>${p.coupon?'Eligible':'Not eligible (already at our lowest price)'}</span></div><div class="row"><span>Shipping</span><span>${p.price>=500?'Free estimate':'Est. '+money(/^(G)/.test(sku)?9.99:29.99)+', free on $500+'}</span></div><div class="row"><span>Estimated arrival (MD)</span><span>${(x=>fmtD(x.from)+' – '+fmtD(x.to))(shipEst([{price:p.price||0,qty:1,sku,opts:[]}],'Maryland','ship'))}</span></div><div class="row"><span>Options</span><span>Approved states · MD local delivery · Glen Burnie pickup</span></div></div></div></div>
 ${rel?`<div class="sec-h"><h2>More in ${c?c.l:''}</h2><a href="#/c/${p.cat}">See all</a></div><div class="st-grid">${rel}</div>`:''}</div>`}
function bindProduct(sku){thumbs();const b=$('#addp');if(b)b.onclick=()=>{const p=P[sku];cart.add({key:sku,sku,name:p.name,opts:[],price:p.price,qty:Math.max(1,+$('#q').value||1),img:img(sku),kit:false,coupon:!!p.coupon,taxable:!!p.taxable})};const n=$('#notify');if(n)n.onclick=()=>toast('Preview: this would save your email for a restock note')}
function summaryBox(t,code){return `<div class="summary"><div class="row"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.kits?`<div class="row"><span>Packing &amp; handling (${t.kits} kit${t.kits>1?'s':''})</span><span>${money(t.fee)}</span></div>`:''}${t.disc?`<div class="row"><span>Discount ${esc(code)}</span><span class="save">−${money(t.disc)}</span></div>`:''}<div class="row"><span>Shipping</span><span>${t.shipLabel||'Chosen at checkout'}</span></div><div class="row"><span>Sales tax</span><span>${t.tax?money(t.tax):'$0.00'}</span></div><div class="row tot"><span>Total</span><span>${money(t.total)}</span></div></div>`}
function vCart(){const c=cart.get();if(!c.length)return `<div class="st-wrap"><h1 class="st-h1">Your cart</h1><div class="empty">Your cart is empty.<br><br><a class="btn" href="#/shop">Shop solar</a></div></div>`;
 const code=MEM.getItem(CC)||'';const t=totals(c,code);const e=shipEst(c,'Maryland','ship');t.shipLabel=(e.cost?money(e.cost):'Free')+' estimate';t.total=Math.round((t.total+e.cost)*100)/100;
 return `<div class="st-wrap"><div class="crumbs"><a href="#/shop">Shop</a> / Cart</div><h1 class="st-h1">Your cart</h1><div class="cart"><div>${c.map((l,i)=>`<div class="line"><img src="${l.img}" alt=""><div><div class="t">${esc(l.name)}</div>${l.opts.length?`<div class="o">${l.opts.map(esc).join(' · ')}</div>`:''}<div class="o">${l.coupon?'Discount code eligible':'Not discount eligible'}</div><div class="ctl">Qty <input type="number" min="1" value="${l.qty}" data-i="${i}" class="lq"><button class="linkbtn" data-r="${i}">Remove</button></div></div><div class="a">${money(l.price*l.qty)}</div></div>`).join('')}</div>
 <div class="panel"><h2>Order summary</h2>${summaryBox(t,code)}<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px">${t.disc?`<details><summary style="cursor:pointer">Change discount code</summary>${couponBox(code,t)}</details>`:t.elig?couponBox(code,t):'<p class="note">No items in this cart qualify for discounts.</p>'}</div><a class="btn wide" href="#/checkout" style="margin-top:12px">Checkout</a>${timeline(e)}<p class="note small-note" style="margin-top:8px;font-size:12px">One discount code per order. Codes apply to kits, merchandise and select parts.</p></div></div></div>`}
function couponBox(code,t){return `<label class="note" for="cin">Discount code</label><div class="coupon"><input id="cin" value="${esc(code)}" placeholder="WELCOME5"><button class="btn ghost" id="capply">Apply</button></div><div class="vrule">New customers: 5% off your first order (max $50).</div><div class="msg ${code?(t.cinfo?'ok':'bad'):''}" id="cmsg">${code?(t.cinfo?(t.cinfo.short?`Add ${money(t.cinfo.short)} more to use this code (min purchase ${money0(t.cinfo.min_purchase)}).`:`${t.cinfo.amount}% off for ${esc(t.cinfo.who.toLowerCase())} (${[+t.cinfo.min_purchase?'min purchase '+money0(t.cinfo.min_purchase):'','max discount '+money0(t.cinfo.max_discount)].filter(Boolean).join(', ')})${t.disc?'':'. No eligible items in the cart yet.'}`):'That code is not active.'):''}</div>
 <div class="verify"><b>10% off for verified Veterans, active-duty and retired military, first responders (firefighters, police and EMS), nurses, teachers and seniors</b><span class="vrule">Min purchase $500 · max discount $100 · one code per order</span><button class="btn ghost" id="vbtn" style="margin-top:8px;padding:8px 12px;font-size:13px">Verify my status</button></div>`}
function bindCoupon(rerender){const a=$('#capply');if(!a)return;a.onclick=()=>{const v=$('#cin').value.trim().toUpperCase();if(v)MEM.setItem(CC,v);else MEM.removeItem(CC);rerender()};
 $('#vbtn').onclick=()=>{const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box"><h3>Verify your status</h3><p class="note">Choose your group to simulate verification. This demo does not collect documents.</p><div class="chips" style="margin:12px 0">${[['MIL','Active-duty military'],['MIL','Retired military'],['MIL','Veteran'],['FIR','Firefighter'],['FIR','Police'],['FIR','EMS'],['NUR','Nurse'],['TEA','Teacher'],['SEN','Senior']].map(([k,l])=>`<button class="chip" data-k="${k}">${l}</button>`).join('')}</div><button class="linkbtn" id="mx">Cancel</button></div>`;document.body.appendChild(m);
  m.querySelector('#mx').onclick=()=>m.remove();m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{b.innerHTML='Checking…';setTimeout(()=>{MEM.setItem(CC,b.dataset.k+'-TEST10');m.remove();toast('Verified · code '+b.dataset.k+'-TEST10 applied');rerender()},1100)})};}
function bindCart(){app.querySelectorAll('.lq').forEach(i=>i.onchange=()=>{const c=cart.get();c[+i.dataset.i].qty=Math.max(1,+i.value||1);cart.set(c);route()});app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const c=cart.get();c.splice(+b.dataset.r,1);cart.set(c);route()});bindCoupon(route)}
const ST=window.TS_STATES||{};const STATES=Object.values(ST).map(v=>v.name).sort();
const LAUNCH=new Date('2027-01-01');
function stateRule(name){const e=Object.values(ST).find(v=>v.name===name);if(!e)return{ok:false,msg:'No state data.'};
 const eff=Date.parse(e.effective);const lim=e.limit&&e.limit!=='—'?e.limit:'';
 if((e.status==='law'||e.status==='signed')&&!isNaN(eff)&&eff<=LAUNCH.getTime())return{ok:true,lim,msg:`${name} allows plug-in solar (${e.bill}, effective ${e.effective})${lim?' · limit '+lim:''}.`};
 if(e.status==='signed'&&!isNaN(eff))return{ok:false,msg:`${name}'s plug-in law takes effect ${e.effective}. We can ship grid-tied kits there on or after that date.`};
 const why={passed:'passed but not yet signed',active:'a bill is still moving',deferred:'the bill was carried to a later session',none:'no plug-in solar law yet'}[e.status]||e.status;
 return{ok:false,msg:`Plug-in solar isn't approved in ${name} yet (${why}).`};}
function vCheckout(){const c=cart.get();if(!c.length){location.hash='#/cart';return''}
 const s=vCheckout.s=vCheckout.s||{state:'Maryland',ship:'ship'};const rule=stateRule(s.state);const code=MEM.getItem(CC)||'';
 const hasGrid=c.some(l=>l.kit&&!/Solar Anywhere/.test(l.name)||['P1','P3','P4','P5-420','P5-500','M1','M1-LITE','M2'].includes(l.sku));
 const blocked=hasGrid&&!rule.ok&&s.ship==='ship';const big=c.some(l=>/1800\s*W/i.test(l.name)&&!(l.opts||[]).join(' ').includes('STREAM Ultra'));
 const t=totals(c,code,{md:s.state==='Maryland'});const e=shipEst(c,s.state,s.ship);t.shipLabel=e.label;t.total=Math.round((t.total+e.cost)*100)/100;vCheckout.e=e;
 return `<div class="st-wrap"><div class="crumbs"><a href="#/cart">Cart</a> / Checkout</div><h1 class="st-h1">Checkout</h1><div class="cart ck"><div class="panel"><h2>Contact</h2><div class="form"><div><label>First name</label><input value="Test"></div><div><label>Last name</label><input value="Customer"></div><div><label>Email</label><input type="email" value="test@example.com"></div><div><label>Phone</label><input type="tel" value="(410) 555-0123" autocomplete="tel"></div><label class="acct-opt full"><input type="checkbox" id="mkacct" checked><span><b>Create an account</b> · we email your login link, receipt and order updates</span></label></div>
 <h2 style="margin-top:18px">Delivery</h2><div class="ship-opts">${[['ship','Ship to my address',`${(x=>x.cost?money(x.cost):'Free')(shipEst(c,s.state,'ship'))} estimate · arrives about ${fmtD(shipEst(c,s.state,'ship').from)} – ${fmtD(shipEst(c,s.state,'ship').to)}`],['local','Maryland local delivery',`Within about 30 miles of Glen Burnie · $35 · about ${fmtD(shipEst(c,s.state,'local').from)}`],['pickup','Pickup in Glen Burnie',`Free · ready about ${fmtD(shipEst(c,s.state,'pickup').from)}, we email you`]].map(([k,l,d])=>`<label><input type="radio" name="sh" value="${k}" ${s.ship===k?'checked':''}><span><b>${l}</b><small>${d}</small></span></label>`).join('')}</div>
 <div class="form" style="margin-top:12px"><div class="full"><label>Street address</label><input value="100 Test Street"></div><div><label>City</label><input value="Glen Burnie"></div><div><label>State</label><select id="stsel">${STATES.map(x=>`<option ${x===s.state?'selected':''}>${x}</option>`).join('')}</select></div></div>
 ${hasGrid&&s.ship==='ship'?(blocked?`<div class="warn"><b>State check: not available.</b> ${rule.msg} Grid-tied kits and microinverters can't ship there. Off-grid Solar Anywhere kits, batteries and panels still can.</div>`:`<div class="warn" style="background:#e7f5ec;border-color:#b5dcc3;color:#185c35"><b>State check passed.</b> ${rule.msg}</div>`):''}${big&&rule.ok?`<div class="warn"><b>Heads up:</b> the Transcendent Solar 1800 Watt Kit uses two EZ1-LV inverters. Your state caps plug-in output at ${rule.lim||'a set limit'}, so we include setup steps to limit export to that cap.</div>`:''}
 <h2 style="margin-top:16px">Payment</h2><div class="wcpay"><label class="pm on"><input type="radio" name="pm" checked><span><b>Credit or debit card</b><span class="cards"><i>VISA</i><i>MC</i><i>AMEX</i><i>DISC</i></span></span></label><div class="wcpay-el"><div class="wcpay-row"><div class="wcpay-f wide"><small>Card number</small><span>4242 4242 4242 4242</span></div><div class="wcpay-f"><small>Expiration</small><span>12 / 29</span></div><div class="wcpay-f"><small>Security code</small><span>123</span></div></div><div class="wcpay-f zip"><small>ZIP code</small><span>21061</span></div><label class="wcpay-save"><input type="checkbox" checked> Save card to my account for faster checkout</label></div><label class="pm"><input type="radio" name="pm"><span><b>Apple Pay / Google Pay</b><small>Shown on supported devices</small></span></label><p class="note wcpay-note">🔒 Secured by WooPayments (Stripe). Test card only. Your card is authorized now and charged after we confirm stock.</p></div></div>
 <div class="panel"><h2>Order summary</h2>${c.map(l=>`<div class="row" style="display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:4px 0"><span>${l.qty} × ${esc(l.name)}</span><span>${money(l.price*l.qty)}</span></div>`).join('')}${couponBox(code,t)}${summaryBox(t,code)}<button class="btn wide gold" id="place" style="margin-top:12px" ${blocked?'disabled':''}>Place test order</button>${timeline(vCheckout.e)}</div></div></div>`}
function bindCheckout(){app.querySelectorAll('[name=sh]').forEach(r=>r.onchange=()=>{vCheckout.s.ship=r.value;route()});const ss=$('#stsel');if(ss)ss.onchange=()=>{vCheckout.s.state=ss.value;route()};bindCoupon(route);
 const p=$('#place');if(p)p.onclick=()=>{const c=cart.get();const code=MEM.getItem(CC)||'';const s=vCheckout.s;const t=totals(c,code,{md:s.state==='Maryland'});const e=shipEst(c,s.state,s.ship);t.shipCost=e.cost;t.total=Math.round((t.total+e.cost)*100)/100;t.eta=fmtD(e.from)+' – '+fmtD(e.to);
  const id='TEST-'+(1000+Math.floor(Math.random()*9000));const order={id,date:new Date().toLocaleString('en-US'),lines:c,code,t,ship:s};MEM.setItem('ts-last-order',JSON.stringify(order));
  app.innerHTML=`<div class="st-wrap"><h1 class="st-h1">Processing your order</h1><div class="panel" style="max-width:560px"><ul class="steps" id="stp"><li>Checking cart and prices</li><li>Applying discount ${esc(code||'(none)')}</li><li>Authorizing card hold for ${money(t.total)}</li><li>Sending stock check to Transcendent Solar</li><li>Order confirmed</li></ul></div></div>`;
  const li=[...document.querySelectorAll('#stp li')];let i=0;const step=()=>{if(i>0)li[i-1].className='done';if(i<li.length){li[i].className='now';i++;setTimeout(step,700)}else{cart.set([]);MEM.removeItem(CC);location.hash='#/order/'+id}};step()}}
function vOrder(){let o;try{o=JSON.parse(MEM.getItem('ts-last-order'))}catch(e){}if(!o)return `<div class="st-wrap"><div class="empty">No test order yet.</div></div>`;const t=o.t;
 return `<div class="st-wrap"><p class="eyebrow">Thank you</p><h1 class="st-h1">Test order ${o.id} placed</h1><p class="st-lead">Card hold of ${money(t.total)} placed (test). Next: we confirm stock within 1 business day, capture the payment and email tracking. Estimated arrival ${t.eta||''}. Nothing was charged.</p><div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" onclick="print()">Print invoice</button><a class="btn ghost" href="#/shop">Keep shopping</a></div>
 <div class="invoice"><div class="ih"><div style="display:flex;gap:10px;align-items:center"><img src="assets/logo-navy.svg" alt=""><div><b style="font-size:16px">Transcendent Solar LLC</b><br>Glen Burnie, Maryland · info@transcendent.solar</div></div><div style="text-align:right"><b style="font-size:18px">INVOICE (TEST)</b><br>${o.id}<br>${o.date}</div></div>
 <table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>${o.lines.map(l=>`<tr><td><b>${esc(l.name)}</b>${l.opts.length?`<br><span style="color:#586572">${l.opts.map(esc).join('; ')}</span>`:''}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(l.price*l.qty)}</td></tr>`).join('')}
 <tr class="sub first"><td colspan="3">Subtotal</td><td>${money(t.sub)}</td></tr>${t.fee?`<tr class="sub"><td colspan="3">Packing &amp; handling</td><td>${money(t.fee)}</td></tr>`:''}${t.disc?`<tr class="sub"><td colspan="3">Discount ${esc(o.code)}</td><td>−${money(t.disc)}</td></tr>`:''}<tr class="sub"><td colspan="3">Delivery · ${o.ship.ship==='ship'?'Ship to '+o.ship.state:o.ship.ship==='local'?'MD local delivery':'Pickup, Glen Burnie'}</td><td>${money(t.shipCost||0)}</td></tr><tr class="sub"><td colspan="3">Estimated arrival</td><td>${t.eta||''}</td></tr><tr class="sub"><td colspan="3">Sales tax${o.ship.state==='Maryland'?' (MD 6% on non-solar items)':''}</td><td>${money(t.tax)}</td></tr><tr class="itot"><td colspan="3"><b>Total authorized</b></td><td><b>${money(t.total)}</b></td></tr></table>
 <p style="color:#586572;margin-top:14px">Setup and safety guidance ships with every kit. Plug-in kits: follow your state rules and utility notice requirements.</p></div></div>`}
function vCodes(){return `<div class="st-wrap"><p class="eyebrow">Owner preview</p><h1 class="st-h1">Discount codes loaded</h1><p class="st-lead">These come from <b>store/discount-codes.csv</b>. Edit the spreadsheet and the store picks up the changes. Only one code per order, and every code has a dollar cap.</p><div class="tscroll"><table class="st-table"><tr><th>Code</th><th>Discount</th><th>Max</th><th>Min order</th><th>Who</th><th>Active</th><th>Notes</th></tr>${CODES.map(c=>`<tr><td><b>${esc(c.code)}</b></td><td>${c.amount}%</td><td>${money0(c.max_discount)}</td><td>${+c.min_purchase?money0(c.min_purchase):'—'}</td><td>${esc(c.who)}</td><td>${c.active}</td><td>${esc(c.notes)}</td></tr>`).join('')}</table></div></div>`}
function polNav(cur){return `<div class="pol-nav" role="navigation" aria-label="Store policies">${(window.TS_POLICIES||[]).map(d=>`<a href="#/${d.id}"${d.id===cur?' aria-current="page"':''}>${d.t}</a>`).join('')}</div>`}
function vPolicies(){return `<div class="st-wrap"><div class="crumbs"><a href="index.html">Home</a> / Store policies</div><h1 class="st-h1">Store policies</h1><p class="pol-status">${window.TS_POLICIES_STATUS||''}</p>${polNav('')}<div class="specs legal-doc"><h3>Safety &amp; setup</h3><p>Every kit ships with setup and safety guidance. Whole-home meters install inside the breaker panel; we recommend a licensed electrician for that step.</p><p class="note">Transcendent Solar LLC · Glen Burnie, Maryland · <a href="mailto:info@transcendent.solar">info@transcendent.solar</a></p></div></div>`}
function vLegal(k){const d=(window.TS_POLICIES||[]).find(x=>x.id===k);if(!d)return vPolicies();return `<div class="st-wrap"><div class="crumbs"><a href="index.html">Home</a> / <a href="#/policies">Store policies</a> / ${d.t}</div><h1 class="st-h1">${d.t}</h1><p class="pol-status">${window.TS_POLICIES_STATUS||''}</p>${polNav(k)}<div class="specs legal-doc" id="legal-${k}">${d.h}<p class="note">Transcendent Solar LLC · Glen Burnie, Maryland · <a href="mailto:info@transcendent.solar">info@transcendent.solar</a></p></div><p><button class="btn ghost" onclick="print()">Print this page</button></p></div>`}
function vSearch(q){FS.q=q;FS.cats.clear();return vListing(catHead(null))}
function vAccount(sec){let o;try{o=JSON.parse(MEM.getItem('ts-last-order'))}catch(e){}sec=sec||'dashboard';
 const M=[['dashboard','Dashboard'],['orders','Orders'],['addresses','Addresses'],['payment','Payment methods'],['details','Account details'],['discounts','Discounts &amp; verification']];
 const ord=o?`<table class="st-table"><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th></th></tr><tr><td>${esc(o.id)}</td><td>${esc(o.date.split(',')[0])}</td><td>Card hold · awaiting stock check</td><td>${money(o.t.total)}</td><td><a href="#/order/last">View</a></td></tr></table>`:'<p class="note">No orders yet. <a href="#/shop">Shop solar</a></p>';
 const body={dashboard:`<p>Hello <b>Test Customer</b>. From your account you can view <a href="#/account/orders">orders</a>, manage <a href="#/account/addresses">addresses</a> and <a href="#/account/payment">payment methods</a>, and edit <a href="#/account/details">account details</a>.</p>${o?`<p class="note">Latest order: ${esc(o.id)} · ${money(o.t.total)} · <a href="#/order/last">view invoice</a></p>`:''}`,
  orders:ord,addresses:`<div class="acc-2"><div><h3>Billing address</h3><p>Test Customer<br>100 Test Street<br>Glen Burnie, MD 21061<br>(410) 555-0123</p><a href="#/account/addresses">Edit</a></div><div><h3>Shipping address</h3><p>Same as billing</p><a href="#/account/addresses">Edit</a></div></div>`,
  payment:`<p>Visa ending 4242 · expires 12/29 <span class="note">(default)</span></p><p class="note">Cards are stored by WooPayments, never on our server.</p>`,
  details:`<div class="form"><div><label>First name</label><input value="Test"></div><div><label>Last name</label><input value="Customer"></div><div><label>Email</label><input value="test@example.com"></div><div><label>Phone</label><input value="(410) 555-0123"></div></div><button class="btn" style="margin-top:10px" onclick="this.textContent='Saved (preview)'">Save changes</button>`,
  discounts:`<p>New customer: <b>WELCOME5</b> · 5% off first order (max $50).</p><p>Veterans, active-duty and retired military, first responders (firefighters, police and EMS), nurses, teachers and seniors: 10% off (min purchase $500, max $100). Verify once at the cart.</p>`}[sec]||'';
 return `<div class="st-wrap"><h1 class="st-h1">My account</h1><div class="acc"><nav class="acc-nav">${M.map(([k,l])=>`<a class="${k===sec?'on':''}" href="#/account/${k}">${l}</a>`).join('')}<a href="#/account">Log out</a></nav><div class="panel acc-body"><h2>${M.find(m=>m[0]===sec)[1]}</h2>${body}</div></div><p class="note" style="margin-top:10px">Preview: the live store uses the standard WooCommerce account with sign-in and real order history.</p></div>`}

function route(){
 const h=decodeURIComponent(location.hash.replace(/^#\/?/,''));const [a,b,c]=h.split('/');
 let html='';window.scrollTo(0,0);
 if(a==='kit'){kitPage(b,c);upd();return}
 if(a==='c'){app.innerHTML=`<div class="st-wrap">${vCat(b)}</div>`;bindListing();document.title=((catById(b)||{}).l||'Shop')+' | Transcendent Solar';return}
 else if(a==='p'){app.innerHTML=vProduct(b);bindProduct(b);return}
 else if(a==='cart'){app.innerHTML=vCart();bindCart();return}
 else if(a==='checkout'){app.innerHTML=vCheckout();bindCheckout();return}
 else if(a==='order')html=vOrder();
 else if(a==='codes')html=vCodes();
 else if(a==='policies')html=vPolicies();
 else if((window.TS_POLICIES||[]).some(d=>d.id===a))html=vLegal(a);
 else if(a==='search'){app.innerHTML=`<div class="st-wrap">${vSearch(b||'')}</div>`;bindListing();return}
 else if(a==='account')html=vAccount(b);
 else{app.innerHTML=`<div class="st-wrap">${vShop()}</div>`;bindListing();document.title='Shop | Transcendent Solar';return}
 app.innerHTML=html;
 const c2=catById(b);document.title=(a==='c'&&c2?c2.l:a==='p'&&P[b]?P[b].name:'Shop')+' | Transcendent Solar';
}
buildNav();upd();addEventListener('hashchange',route);
const wait=()=>CODES.length||wait.n++>20?route():setTimeout(wait,100);wait.n=0;wait();
})();
