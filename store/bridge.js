(function(){
 const th=()=>document.documentElement.dataset.theme==='dark'?'?theme=dark':'';
 const map=h=>{if(!h)return null;let r=null;
  if(h.startsWith('/store/'))r='#/'+h.slice(7);
  else if(h==='/shop'||h.startsWith('/shop?')){const m=/category=([^&]+)/.exec(h);const c=m?decodeURIComponent(m[1]):'';
    const t={'Kits':'kits-transcendent','Plug-In Solar Kits':'kits-transcendent','Microinverters':'micro','Panels':'panels-rigid','Solar Panels':'panels-rigid','Storage':'batteries','Battery Storage':'batteries'}[c];r='#/'+(t?'c/'+t:'shop')}
  else if(h.startsWith('/swag'))r='#/c/merch';
  else if(h.startsWith('/brands/mango'))r='#/c/kits-mango';
  else if(h.startsWith('/product'))r='#/shop';
  else if(h==='/cart'||h==='/checkout')r='#/cart';
  return r?'store.html'+th()+r:null};
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a){const to=map(a.getAttribute('href'));if(to){e.preventDefault();e.stopImmediatePropagation();location.href=to;return}}
  const c=e.target.closest&&e.target.closest('.cart-toggle');if(c){e.preventDefault();e.stopImmediatePropagation();location.href='store.html'+th()+'#/cart'}},true);
 const go=()=>{const r=location.hash.replace(/^#/,'');const to=map(r.split('#')[0]);if(to)location.replace(to)};addEventListener('hashchange',go);go();
 if(/theme=dark/.test(location.search)){let n=0;const t=()=>{const b=document.querySelector('.nav-actions button[aria-label="Toggle theme"]');if(!b){if(n++<40)setTimeout(t,150);return}if(document.documentElement.dataset.theme!=='dark')b.click()};t()}
})();
