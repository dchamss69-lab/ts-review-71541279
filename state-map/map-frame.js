(()=>{
  const root=document.getElementById('ts-state-map');
  const notify=()=>{const b=document.body,cs=getComputedStyle(b);const h=Math.max(root.getBoundingClientRect().height,b.offsetHeight)+parseFloat(cs.marginTop||0)+parseFloat(cs.marginBottom||0);parent.postMessage({type:'ts-map-height',height:Math.ceil(h)+2},'*')};
  new ResizeObserver(notify).observe(root);new ResizeObserver(notify).observe(document.body);
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.data?.type!=='ts-map-theme')return;
    document.documentElement.dataset.theme=event.data.theme==='dark'?'dark':'light';
    notify();
  });
  window.addEventListener('load',notify);
  parent.postMessage({type:'ts-map-ready'},'*');
})();
