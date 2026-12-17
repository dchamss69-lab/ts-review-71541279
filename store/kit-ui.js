(()=>{
const products=window.TS_PRODUCTS, esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const arrow='<span aria-hidden="true">↗</span>';
const more=(key,short=false)=>'<button type="button" class="spec-trigger'+(short?' quick':'')+'" data-guide="'+esc(key)+'" aria-haspopup="dialog" aria-label="Details for '+esc(products[key].name)+'">'+(short?'Quick specs':'Details & specifications')+arrow+'</button>';
function open(title,content,origin,photo=false){
 const d=document.createElement('dialog');d.className='shop-sheet'+(photo?' photo-sheet':'');d.setAttribute('aria-labelledby','shop-sheet-title');
 d.innerHTML='<div class="sheet-head"><strong id="shop-sheet-title">'+esc(title)+'</strong><button type="button" aria-label="Close details" autofocus>×</button></div><div class="sheet-body">'+content+'</div>';
 document.body.appendChild(d);
 d.querySelector('button').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d||e.target.closest('a'))d.close()};
 const close=()=>d.close();window.addEventListener('hashchange',close);
 d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove();if(origin?.isConnected)origin.focus({preventScroll:true})};d.showModal();
}
function facts(p){return '<ul class="spec-facts">'+p.facts.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'}
function summary(p){return '<div class="item-info"><p>'+esc(p.desc)+'</p><div class="quick-facts">'+p.facts.slice(0,3).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'+more(p.sku)+'</div>'}
document.addEventListener('click',e=>{
 const origin=e.target.closest('[data-guide],[data-kitguide],[data-photo]');
 if(!origin)return;
 e.preventDefault();
 if(origin.hasAttribute('data-photo')){
 const photo=document.querySelector('#gmain');
 open('Product photo','<img class="full-kit" src="'+esc(photo.src)+'" alt="Full size product view"><p>Tap the photo to zoom in or out.</p>',origin,true);
 const img=document.querySelector('.full-kit');img.onclick=()=>img.classList.toggle('enlarged');return
 }
 if(origin.dataset.kitguide){
 const {name,lines,keys,extra}=JSON.parse(origin.dataset.kitguide);
 open(name,'<h3>Selected equipment</h3><ul class="spec-facts">'+lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul><h3>How the kit works</h3><p>'+esc(extra)+'</p>'+[...new Set(keys)].filter(k=>products[k]).map(k=>'<details><summary>'+esc(products[k].name)+'</summary><p>'+esc(products[k].guide)+'</p>'+facts(products[k])+'</details>').join(''),origin);return
 }
 const p=products[origin.dataset.guide];
 const buying=origin.classList.contains('quick');
 const section=p.cat==='merch'?'Design & fit':p.sku==='BULK'?'How quotes work':'How it works';
 open('Product details','<div class="sheet-product"><img src="'+esc(p.imgs[0]||'assets/logo-navy.svg')+'" alt=""><h2>'+esc(p.name)+'</h2></div><p>'+esc(p.desc)+'</p><h3>'+section+'</h3><p>'+esc(p.guide)+'</p><h3>Specifications</h3>'+facts(p)+(buying?'<a class="btn wide" href="#/p/'+p.sku+'">View product →</a>':''),origin);
});
function kitGuide(name,lines,keys,extra){return '<button type="button" class="spec-trigger" aria-haspopup="dialog" data-kitguide="'+esc(JSON.stringify({name,lines,keys,extra}))+'">Kit details & specifications'+arrow+'</button>'}
const images=new Map();
function load(src){
 if(!images.has(src)){const im=new Image();im.src=src;images.set(src,im.decode().then(()=>im).catch(()=>{images.delete(src);return null}))}
 return images.get(src)
}
const cut=k=>'store/img/equipment/'+k+'.webp';
const mounts={dokio:'DOKIO set',call44:'Callsun 44″',pf46:'PFCTART 46″',call41:'Callsun 41″',none:'No stand'};
const inverters={ez1:'EZ1-LV',ultra:'STREAM Ultra',stream:'STREAM',h420:'HiFlow 420W',h500:'HiFlow 500W'};
async function renderKit(o,n,dual,standSku,inv,gal){
 const m=document.querySelector('#gmain'),thumb=document.querySelector('.thumbs img'),main=m.parentElement;
 const start=m.getAttribute('src'),panel=cut({hishen:'c3_panel',callsun:'p_callsun',seraphim:'p_seraphim'}[o.brand]);
 const stand=standSku?(o.stand==='dokio'?cut('c3_stand'):products[standSku].imgs[0]):null;
 const parts=[[o.micro==='ez1'?cut('c2_ez1'):inv.imgs[0],(dual?'2 × ':'')+inverters[o.micro]]];
 if(['ap','sh'].includes(o.meter))parts.push([cut(o.meter==='ap'?'c2_meter':'shelly'),o.meter==='ap'?'APmeter':'Shelly Pro 3EM']);
 parts.push([products.ACABLE.imgs[0],n+' × MC4 pair']);
 if(dual)parts.push([cut('c2_mc4'),o.par?o.par[0]+' m parallel':'Parallel cable']);
 const selectedMount=o.stand;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1440;const c=canvas.getContext('2d');
 const pics=await Promise.all([load(panel),stand?load(stand):null,...parts.map(p=>load(p[0]))]);
 if(!m.isConnected)return;
 if(!pics[0]||(stand&&!pics[1])||pics.slice(2).some(x=>!x))return;
 c.fillStyle='#fff';c.fillRect(0,0,1440,1440);
 function draw(im,x,y,w,h){
 const factor=Math.min(w/im.width,h/im.height);const a=im.width*factor,b=im.height*factor;c.drawImage(im,x+(w-a)/2,y+(h-b)/2,a,b)
 }
 function label(t,x,y,w,size=50,color='#112d49'){
 c.font='600 '+size+'px Archivo, Arial, sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(t,x,y,w)
 }
 c.fillStyle='#102542';c.beginPath();c.roundRect(494,30,452,98,49);c.fill();label(o.size+'W KIT',720,100,390,61,'white');
 const width=stand?860:1320,space=n===1?0:Math.min(238,(width-360)/(n-1)),center=stand?444:720;
 for(let i=n-1;i>=0;i--)draw(pics[0],center-186+(i-(n-1)/2)*space,159+i*6,372,604);
 if(stand)draw(pics[1],899,200,500,530);
 label(n+' × '+({hishen:'HISHEN',callsun:'Callsun',seraphim:'Seraphim'}[o.brand])+' 450W',center,842,width-32);
 if(stand)label(n+' × '+mounts[selectedMount],1140,842,490);
 c.fillStyle='#e2eaf1';c.fillRect(50,899,1340,4);
 const step=1380/parts.length;
 parts.forEach(([src,t],i)=>{
 const x=30+step*i;
 if(i===0&&dual){draw(pics[2],x+70,939,step-85,238);draw(pics[2],x+10,1020,step-85,238)}
 else draw(pics[i+2],x+24,935,step-48,317);
 label(t,x+step/2,1328,step-20,48);
 });
 const src=canvas.toDataURL('image/webp',.93);
 thumb.src=src;
 if(thumb.classList.contains('on')||m.getAttribute('src')===start)m.src=src;
 m.alt=o.size+'W kit, '+mounts[selectedMount]+', '+parts.map(p=>p[1]).join(', ');
 const little=document.createElement('canvas');little.width=little.height=300;little.getContext('2d').drawImage(canvas,0,0,300,300);gal[0]=little.toDataURL('image/webp',.82);
 main.dataset.rendered=selectedMount;
}
function bar(o,incomplete,hold,total,detail){
 const bar=document.createElement('div');bar.className='kit-bar';
 const target=incomplete&&o.micro==='ez1'?'count':o.count==='2'&&!o.par?'par':!o.meter?'meter':hold?(o.micro!=='ez1'&&o.micro!=='ultra'?'micro':'brand'):'';
 const action=target?({count:'Choose units',par:'Pick cable',meter:'Pick meter',micro:'Inverter',brand:'Panels'})[target]:'Add to cart';
 bar.innerHTML='<div class="bar-inner"><div class="bar-sum" aria-live="polite"><small></small><strong></strong></div><button type="button" class="bar-review">Summary</button><button type="button" class="btn bar-next">'+action+'</button></div>';
 document.querySelector('#app .st-wrap').appendChild(bar);
 const q=document.querySelector('#q');
 function refresh(){
 const qty=Math.max(1,Math.floor(+q.value||1));
 const price=(total*qty).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
 bar.querySelector('small').textContent=incomplete?'Configuration':(qty>1?qty+' kits · ':'')+(detail==='Subtotal before meter'?'Before meter':detail);
 bar.querySelector('strong').textContent=incomplete?'Pending':price;
 }
 q.addEventListener('input',refresh);q.addEventListener('change',refresh);refresh();
 bar.querySelector('.bar-review').onclick=()=>{
 const qty=Math.max(1,Math.floor(+q.value||1)), rows=document.querySelector('#breakdown');
 const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'});
 open('Your kit summary','<h3>'+o.size+'W rigid kit</h3>'+(rows?'<div class="summary">'+rows.innerHTML+'</div>':'')+(hold?'<p>'+esc(hold)+'</p>':'')+(!incomplete?'<p>'+qty+' × '+money(total)+' + '+money(qty*25)+' packing</p><strong>'+money(qty*(total+25))+' with packing</strong><p>Before shipping, tax and discounts.</p>':'')+document.querySelector('.builder .specs').innerHTML,bar.querySelector('.bar-review'));
 };
 bar.querySelector('.bar-next').onclick=()=>{if(!hold){document.querySelector('#addk').click();return}
 const input=document.getElementById('build-'+target);if(input){input.focus({preventScroll:true});input.scrollIntoView({block:'center'})}};
}
window.TSUI={more,summary,kitGuide,bar,renderKit,mounts};
})();
