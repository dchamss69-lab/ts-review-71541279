(()=>{
  const seen=new WeakSet();
  const observeNotice=()=>{
    const bar=document.querySelector('.preview-bar');
    if(!bar||seen.has(bar))return;
    seen.add(bar);
    new ResizeObserver(()=>{
      document.documentElement.style.setProperty('--review-notice-height',Math.ceil(bar.getBoundingClientRect().height)+'px');
    }).observe(bar);
  };
  new MutationObserver(observeNotice).observe(document.documentElement,{childList:true,subtree:true});
  observeNotice();
  const frame=()=>document.getElementById('ts-map-frame');
  window.tsSyncMapTheme=()=>{
    frame()?.contentWindow?.postMessage({type:'ts-map-theme',theme:document.documentElement.dataset.theme||'light',viewportHeight:window.innerHeight},'*');
    document.querySelector('.ts-planner-frame')?.contentWindow?.postMessage({type:'ts-planner-theme',theme:document.documentElement.dataset.theme||'light'},'*');
  };
  window.addEventListener('message',event=>{
    const planner=document.querySelector('.ts-planner-frame');
    if(planner&&event.source===planner.contentWindow&&event.data?.type==='ts-planner-ready'){window.tsSyncMapTheme();return;}
    const f=frame();
    if(!f||event.source!==f.contentWindow)return;
    if(event.data?.type==='ts-map-height'){
      const height=Number(event.data.height);
      if(Number.isFinite(height)&&height>=200&&height<=20000)f.style.height=Math.ceil(height)+'px';
    }
    if(event.data?.type==='ts-map-ready')window.tsSyncMapTheme();
  });
  new MutationObserver(window.tsSyncMapTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize',window.tsSyncMapTheme);
})();
