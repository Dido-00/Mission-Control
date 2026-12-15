(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const views = ['home','tutorial','guide','control'];
  const titles = {home:'home-title',tutorial:'tutorial-title',guide:'guide-title',control:'control-title'};
  const overlay = $('transition'), canvas = $('smoke'), ctx = canvas.getContext('2d'), rocket = $('flying-rocket'), white = $('whiteout');
  let current = 'home', busy = false, frame = 0, particles = [], startTime = 0, last = 0, carry = 0, w = 0, h = 0, dpr = 1, originalOverflow = '';
  // UI navigation and home-screen artwork; gameplay lives in MC_GAME.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const config = window.MC_ASSETS || {};
  const applied = { home:false, rocket:false };
  function updateCredits() {
    const credits = [];
    if (applied.home) credits.push('背景：' + (config.homeCredit || '來源待確認'));
    if (applied.rocket) credits.push('飛行星艦：' + (config.rocketCredit || '來源待補'));
    else if (config.rocketCredit) credits.push('星艦素材來源：' + config.rocketCredit + '（待置入圖片）');
    $('asset-credit').textContent = credits.join('；');
  }
  updateCredits();
  function loadAsset(path, onSuccess) {
    if (!path) return;
    const img = new Image(); img.onload = () => onSuccess(img); img.onerror = () => console.warn('Optional artwork failed to load:',path); img.src = path;
  }
  loadAsset(config.home, img => { $('home-bg').style.backgroundImage = `url("${img.src.replace(/"/g,'%22')}")`; applied.home=true; updateCredits(); });
  loadAsset(config.rocket, img => { $('rocket-img').src=img.src; rocket.style.aspectRatio=`${img.naturalWidth}/${img.naturalHeight}`; applied.rocket=true; rocket.classList.add('asset-ready'); updateCredits(); });
  function showView(name, focus = true) {
    if (!views.includes(name)) return;
    current = name;
    views.forEach(id => { $(id).hidden = id !== name; });
    if(name==='home') window.MC_HOME_TITLE?.resume();
    else window.MC_HOME_TITLE?.pause();
    window.scrollTo(0,0);
    if(focus) $(titles[name]).focus({preventScroll:true});
  }
  document.querySelectorAll('[data-route]').forEach(btn => btn.addEventListener('click', () => { if(!busy) showView(btn.dataset.route); }));
  // In-game help is a dialog, not a route: no game rerender or day advancement.
  const help=$('mc-help-dialog');let helpOpener=null;
  document.addEventListener('click',e=>{const button=e.target.closest('[data-mc-help]');if(!button||help.open)return;helpOpener=button;const copy=$('mc-guide-content').cloneNode(true);copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));$('mc-help-content').replaceChildren(copy);help.showModal();help.scrollTop=0;$('mc-help-close').focus();});
  $('mc-help-close').addEventListener('click',()=>help.close());
  help.addEventListener('close',()=>{if(helpOpener?.isConnected)helpOpener.focus({preventScroll:true});helpOpener=null;});
  function resize() {
    w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    if(ctx) ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  // Prerender textured, softly edged smoke sprites; animation uses only drawImage.
  function makeCloud(seed) {
    const c = document.createElement('canvas'); c.width=c.height=192; const g=c.getContext('2d');
    let state=seed; const rnd=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
    for(let i=0;i<21;i++){
      const a=rnd()*Math.PI*2, r=rnd()*43, x=96+Math.cos(a)*r,y=96+Math.sin(a)*r, s=33+rnd()*33;
      const grad=g.createRadialGradient(x-5,y-7,3,x,y,s); const tone=226+Math.floor(rnd()*29);
      grad.addColorStop(0,`rgba(${tone},${tone},${Math.min(tone+3,255)},.68)`);grad.addColorStop(.56,`rgba(${tone},${tone},${tone},.39)`);grad.addColorStop(1,`rgba(${tone},${tone},${tone},0)`);
      g.fillStyle=grad;g.fillRect(x-s,y-s,s*2,s*2);
    } return c;
  }
  const clouds = Array.from({length:6},(_,i)=>makeCloud(54321+i*3419));
  const rand = (a,b) => a+Math.random()*(b-a);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  function rocketPose(t) {
    const p=clamp(t/2.35,0,1), u=p*p*(3-2*p);
    // Nose follows a rising diagonal. Both the original background and references remain static.
    return {x:-.09*w+(1.25*w)*u,y:1.16*h-(1.37*h)*u,angle: Math.atan2(1.25*w,1.37*h),height:rocket.offsetHeight || h*.34};
  }
  function spawn(x,y,angle,scale,burst=false) {
    if(particles.length>420) return;
    const spread=burst?scale*.12:scale*.075;
    particles.push({x:x+rand(-spread,spread),y:y+rand(-spread,spread),vx:-Math.sin(angle)*rand(50,150)+rand(-95,95),vy:Math.cos(angle)*rand(40,95)+rand(-55,55),age:0,life:rand(1.75,3.5),size:rand(.04,.09)*scale,growth:rand(.16,.32)*scale,spin:rand(-.7,.7),rot:rand(0,6.28),sprite:clouds[Math.floor(Math.random()*clouds.length)]});
  }
  function paint(ts) {
    if(!busy) return;
    if(!startTime) {startTime=ts;last=ts;}
    const t=(ts-startTime)/1000, dt=Math.min(.05,(ts-last)/1000);last=ts;
    const pose=rocketPose(t), deg=pose.angle*180/Math.PI;
    rocket.style.transform=`translate3d(${pose.x}px,${pose.y}px,0) translate(-50%,-50%) rotate(${deg}deg)`;
    const scale=Math.min(w,h), tailX=pose.x-Math.sin(pose.angle)*pose.height*.49, tailY=pose.y+Math.cos(pose.angle)*pose.height*.49;
    if(t<2.65 && t>.12) {
      carry+=dt* (t<.8?100:145);
      while(carry>=1){spawn(tailX,tailY,pose.angle,scale);carry--;}
      // Dense, rolling cloud from the lower left; additional expansion fills the screen.
      if(t<1.5 && Math.random()<.85) spawn(w*.08,h*.92,pose.angle,scale,true);
    }
    ctx.clearRect(0,0,w,h);
    for(const p of particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.68,dt);p.vy*=Math.pow(.74,dt);p.rot+=p.spin*dt;const s=p.size+p.growth*p.age;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=clamp(p.age/.13,0,1)*clamp((p.life-p.age)/.7,0,1)*.88;ctx.drawImage(p.sprite,-s,-s,2*s,2*s);ctx.restore();}
    particles=particles.filter(p=>p.age<p.life);
    // Final white curtain is only applied to the transition overlay, never to the home elements.
    white.style.opacity=String(smooth((t-1.68)/1.36));
    if(t>=3.15){finish();return;}
    frame=requestAnimationFrame(paint);
  }
  function finish() {
    if(!busy) return;
    cancelAnimationFrame(frame);busy=false;particles=[];carry=0;
    white.style.opacity='1';showView('tutorial',false);
    overlay.hidden=true;overlay.setAttribute('aria-hidden','true');$('app').inert=false;document.body.style.overflow=originalOverflow;$('start').disabled=false;
    $('tutorial-title').focus({preventScroll:true});
  }
  function launch() {
    if(busy || current!=='home') return;
    window.MC_HOME_TITLE?.pause();
    if(reduceMotion.matches || !ctx){showView('tutorial');return;}
    busy=true;particles=[];carry=0;startTime=0;last=0;white.style.opacity='0';
    originalOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    $('start').disabled=true;$('app').inert=true;overlay.hidden=false;overlay.setAttribute('aria-hidden','false');
    resize();const p=rocketPose(0);rocket.style.transform=`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) rotate(${p.angle}rad)`;
    $('skip').focus({preventScroll:true});frame=requestAnimationFrame(paint);
  }
  $('start').addEventListener('click',launch);$('skip').addEventListener('click',finish);
  document.addEventListener('keydown',e=>{if(busy&&e.key==='Escape'){e.preventDefault();finish();}});
  window.addEventListener('resize',()=>{if(busy)resize();});
  reduceMotion.addEventListener?.('change',e=>{if(e.matches&&busy)finish();});
  showView('home',false);
  // Non-blocking wake-up; never requires an access code or spends an API request.
  window.MC_AI_CLIENT?.warmup();
})();
