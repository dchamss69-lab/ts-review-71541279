(function(){
 const S=document.currentScript&&document.currentScript.dataset.store==='1';
 const st=S?'':'store.html', ix=S?'index.html':'';
 const F=`<div class="tsf-top"><a class="tsf-brand" href="${ix||'./'}" aria-label="Transcendent Solar home"><img src="assets/logo-white.svg" alt="" width="34" height="34"><span><b>TRANSCENDENT<sup>™</sup></b><small>SOLAR</small></span></a>
<div class="tsf-cols" role="navigation" aria-label="Footer"><div><h3>Explore</h3><a href="${st}#/shop">Shop solar</a><a href="${st}#/c/kits-transcendent">Transcendent Kits</a><a href="${st}#/c/kits-mango">Authorized Mango Power reseller</a><a href="${ix}#/learn">Plug-In Solar 101</a><a href="${ix}#/about">About the company</a></div>
<div><h3>Here to help</h3><a href="${ix}#/contact">Questions &amp; support</a><a href="${st}#/policies">Shipping &amp; returns</a><a href="${st}#/policies">Safety &amp; setup</a></div>
<div><h3>Transcendent Solar LLC</h3><span>Glen Burnie, Maryland</span><a href="mailto:info@transcendent.solar">info@transcendent.solar</a><a href="tel:+14196355107">(419) 635-5107</a></div></div></div>
<div class="tsf-strip"><div class="tsf-seal"><img src="assets/vsbe-seal.png" alt="Maryland Veteran-Owned Small Business Enterprise Program seal" width="56" height="56"><div><strong>Maryland-certified</strong><span>Veteran-Owned Small Business</span><small>VSBE · VB26-102807</small></div></div>
<div class="tsf-brands"><h4>Featured brands</h4><p>APsystems · Mango Power · Renogy · ZOUPW · DOKIO · HISHEN</p><p>MHPOWOS · Callsun · SunGoldPower · RICH SOLAR</p><p>Shelly · Hoymiles · EcoFlow</p><p class="tsf-plan">Planned: E-POWO · BLUETTI · Jackery</p></div></div>
<div class="tsf-bottom"><span>© 2026 Transcendent Solar LLC · Empowering your life. Elevating your home.</span><span><a href="${st}#/policies">Privacy</a><a href="${st}#/policies">Terms</a></span></div>`;
 const K=`<div class="section-heading"><div><p class="eyebrow">THE TRANSCENDENT COLLECTION</p><h2>Start with a complete kit.</h2><p class="section-sub">Three ways in. Pick the setup that fits your space, then add stands, meters and batteries as you grow.</p></div><a href="store.html#/shop" class="text-link">Shop everything →</a></div>
<div class="tsk-grid">
<a class="tsk" href="store.html#/c/kits-transcendent"><div class="tsk-im"><img src="store/img/kit/TK-hishen-900.webp" alt="Transcendent Kit 900W: two rigid panels, stands, EZ1-LV microinverter and cables" loading="lazy"></div><div class="tsk-bd"><span class="tsk-tag">Ready to plug in</span><h3>Transcendent Kits</h3><p>450W, 900W or 1800W. Rigid panels, DOKIO stands, APsystems EZ1-LV and cables.</p><div class="tsk-ft"><span>From <b>$749</b></span><span class="tsk-go">Shop kits →</span></div></div></a>
<a class="tsk" href="store.html#/c/kits-mango"><div class="tsk-im"><img src="store/img/M1-1.webp" alt="Mango Power plug-in solar kit" loading="lazy"></div><div class="tsk-bd"><span class="tsk-tag">Authorized reseller</span><h3>Mango Power Kits</h3><p>Mango Power S 1200W with Zero-Export Gateway, plus the S Pro 5kW microinverter set.</p><div class="tsk-ft"><span>From <b>$2,499</b></span><span class="tsk-go">Shop Mango →</span></div></div></a>
<a class="tsk" href="store.html#/c/kits-flex"><div class="tsk-im"><img src="store/img/kit/FX-m400.webp" alt="Flex Kit: foldable panel with EZ1-LV microinverter and cables" loading="lazy"></div><div class="tsk-bd"><span class="tsk-tag">Build your kit</span><h3>Flex Kits</h3><p>400W to 1000W foldable panels for patios, RVs and renters. Set up, pack up, take it along.</p><div class="tsk-ft"><span>From <b>$769</b></span><span class="tsk-go">Shop Flex →</span></div></div></a></div>
<div class="tsk-more"><span>Also shop</span><a href="store.html#/c/kits-anywhere">Solar Anywhere kits</a><a href="store.html#/c/panels-rigid">Panels</a><a href="store.html#/c/batteries">Batteries &amp; power stations</a><a href="store.html#/c/micro">Microinverters</a><a href="store.html#/c/stands">Stands</a></div>`;
 function run(){
  if(!document.querySelector('footer.tsf')){const f=document.createElement('footer');f.className='tsf';f.innerHTML=F;document.body.appendChild(f)}
  const fe=document.querySelector('main section.featured');const mine=document.querySelector('section.tsk-sec');
  if(fe&&!mine){const s=document.createElement('section');s.className='container tsk-sec';s.innerHTML=K;fe.parentNode.insertBefore(s,fe)}
  else if(!fe&&mine)mine.remove();
  document.querySelectorAll('.swag a.text-link').forEach(a=>{if(/swag/i.test(a.firstChild&&a.firstChild.textContent||''))a.firstChild.textContent='See all merchandise '});
 }
 run();new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});
})();
;(function(){function sw(){document.querySelectorAll('.shop-paths img').forEach(function(i){if(/z480\.webp/.test(i.getAttribute('src')||'')){i.src=i.getAttribute('src').replace('z480.webp','panel-clean.webp')}})}if(document.readyState!=='loading')sw();else document.addEventListener('DOMContentLoaded',sw);new MutationObserver(sw).observe(document.documentElement,{childList:true,subtree:true})})();
