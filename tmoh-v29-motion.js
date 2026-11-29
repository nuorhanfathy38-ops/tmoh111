/* Tmoh V29 — independent, non-destructive motion enhancement. */
(()=>{'use strict';
  const app=document.getElementById('app'),root=document.getElementById('content');
  if(!app||!root||app.dataset.tm29Ready)return;app.dataset.tm29Ready='1';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
  const cards='.v27-panel,.v27-track,.v27-tool,.v27-subject,.tm-study-subject,.tgp-game,.v27-hero,.v28-lesson-head';
  const animated='.v27-panel,.v27-track,.v27-tool,.v27-subject,.v28-brand-icon,.v27-hero-art,.v27-book-art,.v28-lesson-head,.v27-bacc-heading,.tm-study-icon';
  let observed=new Set(),current=null,frame=0,point=null,lastPage=null,queued=false;
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const e of entries)e.target.classList.toggle('tm29-visible',e.isIntersecting);
  },{threshold:0.08}):null;
  function sync(){
    queued=false;
    for(const el of observed)if(!app.contains(el)){io?.unobserve(el);observed.delete(el);}
    root.querySelectorAll(cards).forEach(el=>el.classList.add('tm29-card'));
    app.querySelectorAll(animated).forEach((el,i)=>{
      if(observed.has(el))return;observed.add(el);el.style.setProperty('--tm29-delay',`${-(i%9)*.43}s`);
      if(io)io.observe(el);else el.classList.add('tm29-visible');
    });
    if(current&&!current.isConnected)reset();
    const page=root.dataset.v27Page||location.hash;
    if(page!==lastPage){lastPage=page;root.classList.remove('tm29-enter');if(!reduce.matches){void root.offsetWidth;root.classList.add('tm29-enter');}}
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(sync);}}
  function reset(){if(frame)cancelAnimationFrame(frame);frame=0;point=null;if(!current)return;current.classList.remove('tm29-tilting');for(const p of ['--tm29-x','--tm29-y','--tm29-lift'])current.style.removeProperty(p);current=null;}
  function update(){frame=0;if(!current||!point||!current.isConnected||reduce.matches||!fine.matches){reset();return;}
    const r=current.getBoundingClientRect();if(!r.width||!r.height){reset();return;}
    const clamp=x=>Math.min(1,Math.max(-1,x));
    const x=clamp((point.x-r.left)/r.width*2-1),y=clamp((point.y-r.top)/r.height*2-1);
    const angle=current.matches('.v27-tool,.v27-subject')?7:4;
    current.style.setProperty('--tm29-x',`${(-y*angle).toFixed(2)}deg`);current.style.setProperty('--tm29-y',`${(x*angle).toFixed(2)}deg`);current.style.setProperty('--tm29-lift',current.matches('.v27-tool,.v27-subject')?'-2px':'-3px');current.classList.add('tm29-tilting');
  }
  app.addEventListener('pointermove',e=>{
    if(reduce.matches||!fine.matches||e.pointerType==='touch'||e.buttons||app.classList.contains('hide')){reset();return;}
    const target=e.target instanceof Element?e.target.closest('.tm29-card'):null;
    if(target!==current){reset();current=target;}
    if(!current)return;point={x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(update);
  },{passive:true});
  app.addEventListener('pointerleave',reset,{passive:true});
  app.addEventListener('pointerdown',reset,{passive:true});
  window.addEventListener('scroll',reset,{passive:true,capture:true});
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',()=>{app.classList.toggle('tm29-paused',document.hidden);if(document.hidden)reset();});
  reduce.addEventListener?.('change',reset);fine.addEventListener?.('change',reset);
  root.addEventListener('animationend',e=>{if(e.target===root&&e.animationName==='tm29-enter')root.classList.remove('tm29-enter');});
  const observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-v27-page']});
  observer.observe(app,{attributes:true,attributeFilter:['class']});
  schedule();
})();
