(function(){
 const S=document.currentScript&&document.currentScript.dataset.store==='1';
 const st=S?'':'store.html', ix=S?'index.html':'';
 const F=`<div class="tsf-top"><a class="tsf-brand" href="${ix||'./'}" aria-label="Transcendent Solar home"><img src="assets/logo-white.svg" alt="" width="34" height="34"><span><b>TRANSCENDENT<sup>™</sup></b><small>SOLAR</small></span></a>
<div class="tsf-cols" role="navigation" aria-label="Footer"><div><h3>Explore</h3><a href="${st}#/shop">Shop solar</a><a href="${st}#/c/kits-transcendent">Transcendent Kits</a><a href="${st}#/c/kits-mango">Authorized Mango Power reseller</a><a href="${ix}#/learn">Plug-In Solar 101</a><a href="${ix}#/about">About the company</a></div>
<div><h3>Here to help</h3><a href="${ix}#/contact">Questions &amp; support</a><a href="${st}#/shipping">Shipping</a><a href="${st}#/returns">Returns &amp; refunds</a><a href="${st}#/warranty">Warranty</a><a href="${st}#/policies">Safety &amp; setup</a></div>
<div><h3>Transcendent Solar LLC</h3><span>Glen Burnie, Maryland</span><a href="mailto:info@transcendent.solar">info@transcendent.solar</a><a href="tel:+14196355107">(419) 635-5107</a></div></div></div>
<div class="tsf-strip"><div class="tsf-left"><div class="tsf-seal"><img src="assets/vsbe-seal.png" alt="Maryland Veteran-Owned Small Business Enterprise Program seal" width="56" height="56"><div><strong>Maryland-certified</strong><span>Veteran-Owned Small Business</span><small>VSBE · VB26-102807</small></div></div><div class="tsf-legal"><a href="${st||'store.html'}#/privacy">Privacy</a><a href="${st||'store.html'}#/terms">Terms of Sale</a><a href="${st||'store.html'}#/returns">Returns</a><a href="${st||'store.html'}#/shipping">Shipping</a><a href="${st||'store.html'}#/warranty">Warranty</a><a href="${st||'store.html'}#/cookies">Cookies</a><a href="${st||'store.html'}#/discount-terms">Discount terms</a><a href="${st||'store.html'}#/accessibility">Accessibility</a></div></div><div class="tsf-div" aria-hidden="true"></div>
<div class="tsf-brands"><h4>Featured brands</h4><p>APsystems · Mango Power · Renogy · ZOUPW · DOKIO · HISHEN</p><p>MHPOWOS · Callsun · SunGoldPower · RICH SOLAR</p><p>Shelly · Hoymiles · EcoFlow</p><p class="tsf-plan">Planned: E-POWO · BLUETTI · Jackery</p></div></div>
<div class="tsf-bottom"><span>© 2026 Transcendent Solar LLC · Empowering your life. Elevating your home.</span></div>`;
 const K=`<div class="section-heading"><div><p class="eyebrow">THE TRANSCENDENT COLLECTION</p><h2>Start with a complete kit.</h2><p class="section-sub">Three ways in. Pick the setup that fits your space, then choose stands, monitoring and batteries as you grow.</p></div><a href="store.html#/shop" class="text-link">Shop everything →</a></div>
<div class="tsk-grid">
<a class="tsk" href="store.html#/c/kits-transcendent"><div class="tsk-im"><img src="store/img/kit/TK-hishen-900-ap.webp" alt="Transcendent Kit 900W: two rigid panels, stands, EZ1-LV microinverter and cables" loading="lazy"></div><div class="tsk-bd"><span class="tsk-tag">Ready to plug in</span><h3>Transcendent Kits</h3><p>450W, 900W or 1800W. Rigid panels, DOKIO stands, APsystems EZ1-LV and cables.</p><div class="tsk-ft"><span>From <b data-kp="tk">…</b></span><span class="tsk-go">Shop kits →</span></div></div></a>
<a class="tsk" href="store.html#/c/kits-mango"><div class="tsk-im"><img src="store/img/M1-1.webp" alt="Mango Power plug-in solar kit" loading="lazy"></div><div class="tsk-bd"><span class="tsk-tag">Authorized reseller</span><h3>Mango Power Kits</h3><p>Mango Power S 1200W with Zero-Export Gateway, plus the S Pro 5kW microinverter set.</p><div class="tsk-ft"><span>From <b data-kp="mango">$2,688</b></span><span class="tsk-go">Shop Mango →</span></div></div></a>
<a class="tsk" href="store.html#/c/kits-flex"><div class="tsk-im"><img src="store/img/kit/FX-m400-ap.webp" alt="Flex Kit: foldable panel with EZ1-LV microinverter and cables" loading="lazy"></div><div class="tsk-bd"><span class="tsk-tag">Build your kit</span><h3>Flex Kits</h3><p>400W to 1000W foldable panels for patios, RVs and renters. Set up, pack up, take it along.</p><div class="tsk-ft"><span>From <b data-kp="flex">…</b></span><span class="tsk-go">Shop Flex →</span></div></div></a></div>
<div class="tsk-more"><span>Also shop</span><a href="store.html#/kit/custom">Build Your Own Rigid Kit</a><a href="store.html#/c/kits-anywhere">Solar Anywhere kits</a><a href="store.html#/c/panels-rigid">Panels</a><a href="store.html#/c/batteries">Batteries &amp; power stations</a><a href="store.html#/c/micro">Microinverters</a><a href="store.html#/c/stands">Stands</a></div>`;
 const MER=[['G7-NAVY','Transcendent koozie','$6.99'],['G1b','Campfire coffee mug','$19.99'],['G2N','Blue snapback hat','$34.99'],['G3-M','Men’s Sport-Tek zip jacket','$79.99']].map(([k,n,p])=>`<a class="tsm" href="store.html#/c/merch"><div class="tsm-im"><img src="store/img/${k}-1.webp" alt="${n}" loading="lazy"></div><div class="tsm-bd"><h3>${n}</h3><span>${p}</span></div></a>`).join('');
 function logos(){const d=document.documentElement.dataset.theme==='dark';document.querySelectorAll('img[src*="logo-navy.svg"],img[src*="logo-white.svg"]').forEach(i=>{if(i.closest('.invoice,footer.tsf,.brand.white'))return;const s=i.getAttribute('src');const w=d?s.replace('logo-navy.svg','logo-white.svg'):s.replace('logo-white.svg','logo-navy.svg');if(w!==s)i.setAttribute('src',w)})}
 function run(){
  if(!document.querySelector('footer.tsf')){const f=document.createElement('footer');f.className='tsf';f.innerHTML=F;document.body.appendChild(f)}
  const fe=document.querySelector('main section.featured');const sp=document.querySelector('main section.shop-paths');let mine=document.querySelector('section.tsk-sec');
  if(fe&&sp&&!mine){mine=document.createElement('section');mine.className='container tsk-sec';mine.innerHTML=K;sp.parentNode.insertBefore(mine,sp)}
  else if(fe&&sp&&mine&&mine.nextElementSibling!==sp)sp.parentNode.insertBefore(mine,sp);
  else if(!fe&&mine)mine.remove();
  const sg=document.querySelector('main .swag .swag-grid');if(sg&&!document.querySelector('.tsm-grid')){const g=document.createElement('div');g.className='tsm-grid';g.innerHTML=MER;sg.after(g)}
  document.querySelectorAll('.swag .section-heading a.text-link').forEach(a=>{if(a.getAttribute('href')!==st+'#/c/merch'&&ix===''){a.setAttribute('href','store.html#/c/merch');a.onclick=e=>{e.stopPropagation()}}});
  document.querySelectorAll('.chat-launch span').forEach(x=>{if(x.textContent!=='Ask Nova AI')x.textContent='Ask Nova AI'});
  logos();
  document.querySelectorAll('.swag a.text-link').forEach(a=>{if(/swag/i.test(a.firstChild&&a.firstChild.textContent||''))a.firstChild.textContent='See all merchandise '});
 }
 run();new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme']});
})();
;(function(){function sw(){document.querySelectorAll('.shop-paths img').forEach(function(i){if(/z480\.webp/.test(i.getAttribute('src')||'')){i.src=i.getAttribute('src').replace('z480.webp','panel-clean.webp')}})}if(document.readyState!=='loading')sw();else document.addEventListener('DOMContentLoaded',sw);new MutationObserver(sw).observe(document.documentElement,{childList:true,subtree:true})})();
;(function(){const S=!!document.querySelector('script[data-store="1"]');const b=S?'#/account/':'store.html#/account/';
 const M=[['dashboard','My account'],['orders','Orders'],['addresses','Addresses'],['payment','Payment methods'],['details','Account details'],['discounts','Discounts &amp; verification']];
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[aria-label="Your account"]');let m=document.querySelector('.acct-menu');
  if(!a){if(m&&(!e.target.closest('.acct-menu')||e.target.closest('.acct-menu a')))m.classList.remove('on');return}
  e.preventDefault();e.stopPropagation();
  if(!m){m=document.createElement('div');m.className='acct-menu';m.setAttribute('role','menu');m.innerHTML=M.map(([k,l])=>`<a role="menuitem" href="${b+k}">${l}</a>`).join('')+'<hr><a role="menuitem" href="'+b+'dashboard">Sign in / Create account</a>';}
  const host=a.parentElement;if(getComputedStyle(host).position==='static')host.style.position='relative';if(m.parentElement!==host)host.appendChild(m);
  m.classList.toggle('on');m.querySelectorAll('a').forEach(x=>x.onclick=()=>m.classList.remove('on'))},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=document.querySelector('.acct-menu');if(m)m.classList.remove('on')}});addEventListener('hashchange',()=>{const m=document.querySelector('.acct-menu');if(m)m.classList.remove('on')})})();
;(function(){/* Homepage kit "From" prices: read live from the store's price files */
 const base=document.querySelector('script[data-store="1"]')?'':'';
 const need=[];if(!window.TS_KITP)need.push('store/kit-prices.js?v=20261217');if(!window.TS_PRODUCTS)need.push('store/data.js?v=9');
 const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
 function fill(){if(!window.TS_KITP||!window.TS_PRODUCTS)return;const K=TS_KITP;
  const v={tk:K.tk.hishen[450]+K.ap,flex:Math.min(...Object.values(K.flex))+K.ap,
   mango:K.mangoFrom(TS_PRODUCTS)};
  document.querySelectorAll('[data-kp]').forEach(b=>{const x=v[b.dataset.kp];if(isFinite(x)&&b.textContent!==fmt(x))b.textContent=fmt(x)})}
 let left=need.length;need.forEach(u=>{const s=document.createElement('script');s.src=base+u;s.onload=()=>{if(--left===0)fill()};document.head.appendChild(s)});
 if(!need.length)fill();
 new MutationObserver(()=>fill()).observe(document.documentElement,{childList:true,subtree:true});
})();
