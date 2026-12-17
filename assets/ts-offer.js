/* Transcendent Solar discount prompts (TEST).
   1) New customer offer once per homepage load after the first product collection.
   2) Special Thanks once at the bottom of the homepage.
   One discount per order. Config: window.TS_OFFER = {account, cart, mode:'wp'|'demo'} */
(function () {
  if (window.__tsOffer) return; window.__tsOffer = 1;
  var C = window.TS_OFFER || {}, W = window.TSW || {};
  var ACCOUNT = C.account || W.account || '', CART = C.cart || W.cart || 'store.html#/cart';
  var DEMO = C.mode ? C.mode === 'demo' : !ACCOUNT;
  var seen = Object.create(null), SS = {getItem:k=>seen[k],setItem:(k,v)=>seen[k]=v,removeItem:k=>delete seen[k]};
  var LS = SS;
  try { LS = window.localStorage; } catch (_) {}
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) {} }
  if (/[?&]offer=reset/.test(location.search)) { ['tsoW', 'tsoT', 'tsoDone'].forEach(function (k) { try { LS.removeItem(k); SS.removeItem(k); } catch (e) {} }); }
  var css = '\
.tso-bg{position:fixed;inset:0;z-index:100000;background:rgba(6,18,36,.55);backdrop-filter:blur(3px);display:grid;place-items:center;padding:18px;opacity:0;transition:opacity .25s}\
.tso-bg.on{opacity:1}\
.tso{position:relative;width:min(430px,100%);border-radius:18px;overflow:hidden;color:#fff;background:radial-gradient(120% 90% at 85% 0%,#1f4f86 0%,#0e2a4d 45%,#0a1d36 100%);box-shadow:0 30px 70px rgba(4,14,30,.45);font-family:inherit;transform:translateY(14px) scale(.98);transition:transform .3s}\
.tso-bg.on .tso{transform:none}\
.tso::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.035) 0 2px,transparent 2px 26px);pointer-events:none}\
.tso-in{position:relative;padding:26px 26px 20px}\
.tso-x{position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font-size:18px;line-height:1;cursor:pointer;padding:0}\
.tso-x:hover{background:rgba(255,255,255,.16)}\
.tso-ey{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#f2c15b;font-weight:700;margin:0 0 10px}\
.tso-big{display:flex;align-items:flex-end;gap:10px;margin:0 0 6px}\
.tso-big b{font-size:64px;line-height:.85;font-weight:800;letter-spacing:-.04em;color:#fff}\
.tso-big span{font-size:15px;line-height:1.2;font-weight:600;color:#cfe0f5;padding-bottom:4px}\
.tso h3{font-size:22px;line-height:1.2;margin:10px 0 6px;color:#fff;font-weight:700;letter-spacing:-.01em}\
.tso p{font-size:14px;line-height:1.5;color:#cfdcee;margin:0}\
.tso-row{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}\
.tso-go{flex:1 1 180px;display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:10px;background:#f2c15b;color:#0b1f3a!important;font-weight:700;font-size:15px;text-decoration:none!important;border:0;cursor:pointer}\
.tso-go:hover{background:#ffd37a}\
.tso-no{flex:0 0 auto;min-height:46px;padding:0 16px;border-radius:10px;background:transparent;color:#cfdcee;border:1px solid rgba(255,255,255,.28);font-size:14px;cursor:pointer}\
.tso-no:hover{border-color:#fff;color:#fff}\
.tso-em{flex:1 1 200px;min-height:46px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;padding:0 14px;font-size:15px}\
.tso-em::placeholder{color:#9fb4cf}\
.tso-code{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding:12px 14px;border:1.5px dashed #f2c15b;border-radius:10px;background:rgba(242,193,91,.08)}\
.tso-code b{font-size:22px;letter-spacing:.12em;color:#f2c15b}\
.tso-code button{border:0;background:#f2c15b;color:#0b1f3a;border-radius:8px;padding:8px 12px;font-weight:700;cursor:pointer}\
.tso-fine{font-size:11.5px!important;color:#93a8c4!important;margin-top:14px!important;border-top:1px solid rgba(255,255,255,.12);padding-top:12px}\
.tso-fine a{color:#f2c15b}\
.tst{position:fixed;left:50%;bottom:16px;z-index:99999;width:min(620px,calc(100% - 24px));transform:translate(-50%,140%);transition:transform .35s;border-radius:14px;color:#fff;background:linear-gradient(100deg,#0a1d36,#14406f);box-shadow:0 18px 44px rgba(4,14,30,.35);display:flex;align-items:center;gap:14px;padding:14px 46px 14px 16px;font-family:inherit}\
.tst.on{transform:translate(-50%,0)}\
.tst-b{flex:0 0 auto;width:52px;height:52px;border-radius:12px;background:#f2c15b;color:#0b1f3a;display:grid;place-items:center;font-weight:800;font-size:19px;letter-spacing:-.03em}\
.tst-t{flex:1;min-width:0}\
.tst-t strong{display:block;font-size:15px;line-height:1.25;color:#fff}\
.tst-t span{display:block;font-size:12.5px;line-height:1.4;color:#c4d4ea;margin-top:2px}\
.tst-go{flex:0 0 auto;min-height:40px;padding:0 14px;border-radius:9px;background:#f2c15b;color:#0b1f3a!important;font-weight:700;font-size:13.5px;display:inline-flex;align-items:center;text-decoration:none!important;white-space:nowrap}\
.tst-x{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:16px;line-height:1;cursor:pointer;padding:0}\
.tso .tso-row{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:stretch!important;gap:10px!important;margin:18px 0 0!important;padding:0!important;background:none!important;border:0!important}\
.tso .tso-em,.tso .tso-go,.tso .tso-no{height:46px!important;min-height:46px!important;max-height:46px!important;box-sizing:border-box!important;margin:0!important}\
.tso .tso-em{flex:1 1 100%!important;width:100%!important;padding:0 14px!important}.tso .tso-f .tso-go{flex:1 1 100%!important}\
.tso .tso-ey{color:#f2c15b!important;font-size:11px!important;letter-spacing:.12em!important;margin:0 40px 12px 0!important}\
.tso .tso-big{margin:0 0 4px!important}.tso h3{margin:12px 0 6px!important}.tso p{margin:0}.tso .tso-fine{margin-top:14px!important}\
@media(max-width:560px){.tso-big b{font-size:54px}.tso-in{padding:22px 20px 18px}.tst{flex-wrap:wrap;padding:12px 40px 12px 12px;gap:10px}.tst-b{width:44px;height:44px;font-size:16px}.tst-t{flex:1 1 calc(100% - 60px)}.tst-go{flex:1 1 100%;justify-content:center}}\
@media(prefers-reduced-motion:reduce){.tso-bg,.tso,.tst{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var FINE = 'Up to $50 off. One discount per order. Veterans, active-duty and retired military, first responders (firefighters, police and EMS), nurses, teachers and seniors: see the 10% Special Thanks offer instead. Test store, no real payments.';
  function welcome() {
    if (get(SS, 'tsoW') || get(LS, 'tsoDone') || document.querySelector('.tso-bg') || /#\/(cart|checkout)/.test(location.hash) || /\/(cart|checkout|my-account)\b/.test(location.pathname)) return;
    set(SS, 'tsoW', '1');
    var bg = document.createElement('div'); bg.className = 'tso-bg';
    var cta = DEMO
      ? '<form class="tso-row tso-f"><input class="tso-em" type="email" required placeholder="Email address" aria-label="Email address"><button class="tso-go" type="submit">Get my 5% code</button></form>'
      : '<div class="tso-row"><a class="tso-go" href="' + ACCOUNT + '">Create my account</a><button type="button" class="tso-no">Maybe later</button></div>';
    bg.innerHTML = '<div class="tso" role="alertdialog" aria-modal="true" aria-labelledby="tso-h"><div class="tso-in"><button type="button" class="tso-x" aria-label="Close">×</button>'
      + '<p class="tso-ey">Welcome to Transcendent Solar</p><div class="tso-big"><b>5%</b><span>off your<br>first order</span></div>'
      + '<h3 id="tso-h">Create a free account and save.</h3><p>New customers get 5% off their first plug-in solar order. Your code is ready the moment you sign up.</p>'
      + cta + (DEMO ? '<div class="tso-row" style="margin-top:8px"><button type="button" class="tso-no" style="flex:1">Maybe later</button></div>' : '')
      + '<p class="tso-fine">' + FINE + '</p></div></div>';
    document.body.appendChild(bg); requestAnimationFrame(function () { bg.classList.add('on'); });
    function close() { bg.classList.remove('on'); setTimeout(function () { bg.remove(); }, 250); }
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('.tso-x')) close(true); if (e.target.closest('.tso-no')) close(true); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(true); document.removeEventListener('keydown', k); } });
    var f = bg.querySelector('.tso-f');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault(); set(LS, 'tsoDone', '1');
      f.outerHTML = '<div class="tso-code"><div><small style="display:block;font-size:11px;color:#cfdcee;letter-spacing:.1em">YOUR CODE</small><b>WELCOME5</b></div><button type="button" class="tso-cp">Copy</button></div><p style="margin-top:10px">Enter it in your cart. In the live store this comes with your new account.</p>';
      var cp = bg.querySelector('.tso-cp'); cp.onclick = function () { try { navigator.clipboard.writeText('WELCOME5'); } catch (x) {} cp.textContent = 'Copied'; };
      var n = bg.querySelector('.tso-no'); if (n) n.textContent = 'Continue shopping';
    });
    var a = bg.querySelector('a.tso-go'); if (a) a.addEventListener('click', function () { set(LS, 'tsoDone', '1'); });
  }
  function thanks() {
    if (get(SS, 'tsoT') || document.querySelector('.tst') || document.querySelector('.tso-bg') || /#\/(cart|checkout)/.test(location.hash) || /\/(cart|checkout)\b/.test(location.pathname)) return;
    set(SS, 'tsoT', '1');
    var t = document.createElement('div'); t.className = 'tst'; t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'Special Thanks discount');
    t.innerHTML = '<div class="tst-b">10%</div><div class="tst-t"><strong>Special Thanks: 10% off</strong><span>Veterans, active-duty and retired military, first responders (firefighters, police and EMS), nurses, teachers and seniors. $500 minimum · $100 maximum discount · one code per order. Verify in cart.</span></div><a class="tst-go" href="' + CART + '">Unlock in cart</a><button type="button" class="tst-x" aria-label="Dismiss">×</button>';
    document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add('on'); });
    t.querySelector('.tst-x').onclick = function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 350); };
  }
  var prevY=scrollY, armed=false;
  function home(){return (!location.hash || location.hash==='#/' || location.hash==='#') && document.querySelector('main .tsk-sec')}
  function resetView(){
    armed=false;prevY=scrollY;
    document.querySelectorAll('.tst,.tso-bg').forEach(el=>el.remove());
  }
  addEventListener('pagehide',resetView);
  addEventListener('pageshow',resetView);
  addEventListener('hashchange',resetView);
  function arm(){armed=true}
  ['wheel','touchmove','pointerdown'].forEach(k=>addEventListener(k,arm,{passive:true}));
  addEventListener('keydown',e=>{if(['ArrowDown','PageDown','End',' '].includes(e.key))arm()});
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - innerHeight, y = scrollY;
    var down=y>prevY;prevY=y;
    var products=home();
    if(!armed || !down || !products || max<=0 || y<1)return;
    if(max-y<=80){
      if(!document.querySelector('.tso-bg'))thanks();
      return;
    }
    var edge=products.getBoundingClientRect().bottom;
    if(edge<=innerHeight-24 && edge>=0 && !get(SS,'tsoT'))welcome();
  }
  addEventListener('scroll', onScroll, { passive: true });
})();
