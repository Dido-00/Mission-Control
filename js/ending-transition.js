/* Ending filmstrip: only intercept the existing debrief HOME action.
   Keep real report and real home DOM; all middle frames use prepared artwork.
   No game state, API or existing routing changes. */
(() => {
  'use strict';
  const CFG = Object.freeze({shrinkMs:900, slideMs:2800, holdMs:160, expandMs:950,
    frameWidthRatio:1/12, minWidth:106, maxWidth:200, frameAspect:4/3, gapRatio:1/50});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = ['主畫面','任務簡報','計畫','工程','測試','發射與飛行'];
  const assetPaths = labels.map((_,i)=>`assets/ending${i+1}.png`);
  const preload = assetPaths.map(src=>{const img=new Image(); img.src=src; return img;});
  let active = null, bypass = false;
  const pos = scale => `translate(-50%, -50%) scale(${scale})`;
  function animate(ctx, el, keyframes, duration, easing) {
    if(ctx.done) return Promise.resolve(false);
    const a=el.animate(keyframes,{duration,easing,fill:'forwards'});
    ctx.animations.add(a);
    return a.finished.then(()=>!ctx.done,()=>false);
  }
  function lift(view, card, W, H, scale) {
    const rect=view.getBoundingClientRect(),wasViewInert=view.inert;
    const anchor=document.createComment('mc-ending-original-view');
    view.before(anchor);
    const surface=document.createElement('div'); surface.className='mc-ending-surface';
    Object.assign(surface.style,{width:`${W}px`,height:`${H}px`,transform:pos(scale)});
    const inner=document.createElement('div'); inner.className='mc-ending-inner';
    Object.assign(inner.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`});
    card.append(surface); surface.append(inner); inner.append(view);view.inert=true;
    let restored=false;
    return {surface,restore(){if(restored)return; restored=true; anchor.replaceWith(view);view.inert=wasViewInert; surface.remove();}};
  }
  function navigate(ctx) {
    if(ctx.navigated)return;
    ctx.report?.restore();ctx.report=null;
    ctx.navigated=true;
    // Preserve the original game reset and router, rather than duplicating them.
    ctx.app.inert=ctx.wasInert;
    bypass=true;
    try {ctx.button.click();} finally {bypass=false;}
    if(!ctx.done)ctx.app.inert=true;
  }
  function finish(ctx) {
    if(ctx.done)return;
    ctx.done=true;
    for(const a of ctx.animations)a.cancel();
    ctx.home?.restore();ctx.report?.restore();
    try {navigate(ctx);} finally {
      ctx.overlay.remove();ctx.app.inert=ctx.wasInert;
      document.body.style.overflow=ctx.overflow;
      active=null;
      if(!document.getElementById('home')?.hidden) {
        window.scrollTo(0,0);document.getElementById('home-title')?.focus({preventScroll:true});
      }
    }
  }
  async function run(ctx) {
    const ease='cubic-bezier(.65,0,.35,1)';
    try {
      if(!await animate(ctx,ctx.report.surface,[{transform:pos(1)},{transform:pos(ctx.scale)}],CFG.shrinkMs,ease))return;
      ctx.report.surface.style.transform=pos(ctx.scale);
      ctx.cards[6].classList.remove('mc-ending-zoom');
      const slideStart=`translate3d(${-6*ctx.step-ctx.cw/2}px,-50%,0)`,slideEnd=`translate3d(${-ctx.cw/2}px,-50%,0)`;
      if(!await animate(ctx,ctx.track,[{transform:slideStart},{transform:slideEnd}],CFG.slideMs,ease))return;
      if(!await animate(ctx,ctx.track,[{opacity:1},{opacity:1}],CFG.holdMs,'linear'))return;
      // The real home is rendered by the existing HOME handler under the black overlay.
      navigate(ctx);
      const home=document.getElementById('home');
      if(!home || home.hidden)return finish(ctx);
      ctx.home=lift(home,ctx.cards[0],ctx.W,ctx.H,ctx.scale);
      ctx.cards[0].classList.add('mc-ending-zoom');
      // Crossfade the supplied home screenshot to the actual home at thumbnail size.
      ctx.home.surface.style.opacity='0';
      const incoming=animate(ctx,ctx.home.surface,[{opacity:0},{opacity:1}],180,'linear');
      if(!await incoming)return;
      ctx.home.surface.style.opacity='1';
      if(!await animate(ctx,ctx.home.surface,[{transform:pos(ctx.scale)},{transform:pos(1)}],CFG.expandMs,ease))return;
      finish(ctx);
    }catch(e){console.warn('Mission Control ending transition:',e);finish(ctx);}
  }
  function start(button, report) {
    const app=document.getElementById('app');
    if(!app || !app.contains(report) || !Element.prototype.animate || reduce.matches)return false;
    const W=document.documentElement.clientWidth,H=innerHeight;
    const cw=Math.min(CFG.maxWidth,Math.max(CFG.minWidth,W*CFG.frameWidthRatio)),ch=cw/CFG.frameAspect;
    const gap=Math.max(14,W*CFG.gapRatio),step=cw+gap,scale=Math.min((cw-8)/W,(ch-8)/H);
    const overlay=document.createElement('div');overlay.className='mc-ending-overlay';overlay.tabIndex=-1;
    overlay.setAttribute('role','status');overlay.setAttribute('aria-label','任務回顧動畫，按 Escape 略過');
    overlay.style.setProperty('--mc-ending-border',W>=1500?'3px':'3px');
    const track=document.createElement('div');track.className='mc-ending-track';
    Object.assign(track.style,{gap:`${gap}px`,transform:`translate3d(${-6*step-cw/2}px,-50%,0)`});
    const cards=Array.from({length:7},(_,i)=>{
      const card=document.createElement('div');card.className='mc-ending-frame';
      Object.assign(card.style,{width:`${cw}px`,height:`${ch}px`});
      if(i<6){const img=new Image();img.alt=labels[i];img.src=assetPaths[i];img.draggable=false;
        img.onerror=()=>{img.remove();const fallback=document.createElement('span');fallback.className='mc-ending-missing';fallback.textContent=labels[i];card.append(fallback);};card.append(img);}
      track.append(card);return card;
    });
    overlay.append(track);document.body.append(overlay);
    const ctx={button,app,overlay,track,cards,W,H,cw,step,scale,animations:new Set(),done:false,navigated:false,
      wasInert:app.inert,overflow:document.body.style.overflow,report:null,home:null};
    active=ctx;
    try {
      cards[6].classList.add('mc-ending-zoom');
      ctx.report=lift(report,cards[6],W,H,1);
      app.inert=true;document.body.style.overflow='hidden';overlay.focus({preventScroll:true});
      void run(ctx);return true;
    }catch(e){console.warn('Mission Control ending start:',e);finish(ctx);return true;}
  }
  document.addEventListener('click',e=>{
    if(bypass)return;
    const button=e.target instanceof Element?e.target.closest('#db-home'):null;
    if(!button)return;
    const report=button.closest('#control');
    if(!report || report.hidden || !report.classList.contains('mc-debrief-stage'))return;
    if(active){e.preventDefault();e.stopImmediatePropagation();return;}
    // Respect reduced motion and fall back to original routing on older browsers.
    if(reduce.matches || !Element.prototype.animate || !document.getElementById('app')?.contains(report))return;
    e.preventDefault();e.stopImmediatePropagation();
    start(button,report);
  },true);
  document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();finish(active);}},true);
  window.addEventListener('resize',()=>{if(active)finish(active);});
  reduce.addEventListener?.('change',e=>{if(e.matches&&active)finish(active);});
})();
