/* Homepage elastic lettering: independent glyphs, conserved row widths.
   No dependencies, no perpetual animation, no changes to game state. */
(() => {
  'use strict';
  const home = document.getElementById('home');
  const svg = document.getElementById('home-type');
  if (!home || !svg) return;
  const hero = svg.parentElement;
  const ns = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(any-pointer: fine)');
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rows = ['MISSION','CONTROL','STARSHIP','FLIGHT 15'].map(line => [...line].map(char => {
    const glyph = {char, width:1, x:1, vx:0, h:1, vh:0, lean:0, vl:0, offset:0, vo:0};
    if (char !== ' ') {
      glyph.node = document.createElementNS(ns,'text');
      glyph.node.textContent = char;
      svg.append(glyph.node);
    }
    return glyph;
  }));
  let active = false, frame = 0, last = 0, pointer = null, measured = false, needsMeasure = true;
  const metrics = document.createElement('canvas').getContext('2d');
  // Canvas ink metrics exclude ascender/descender padding (SVG getBBox can include it).
  function measure() {
    if (home.hidden || !active) return false;
    hero.classList.add('type-ready');
    try {
      for (const row of rows) for (const g of row) {
        if (!g.node) {g.width=28; continue;}
        let b = g.node.getBBox();
        if (metrics) {
          metrics.font = `900 100px ${getComputedStyle(g.node).fontFamily}`;
          metrics.textBaseline = 'alphabetic';
          const m = metrics.measureText(g.char);
          const iw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
          const ih=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
          if(iw>0 && ih>0) b={x:-m.actualBoundingBoxLeft,y:-m.actualBoundingBoxAscent,width:iw,height:ih};
        }
        if (!(b.width>0 && b.height>0)) throw new Error('Unmeasurable glyph');
        g.box = {x:b.x,y:b.y,width:b.width,height:b.height};
        g.width = b.width;
      }
      measured = true; needsMeasure = false; draw(); return true;
    } catch (_) {
      hero.classList.remove('type-ready'); measured=false; return false;
    }
  }
  const pad = 3, gap = 5, rowHeight = 250;
  function draw() {
    if (!measured) return;
    rows.forEach((row,ri) => {
      const available = 1000 - pad*2 - gap*(row.length-1);
      const total = row.reduce((sum,g) => sum+g.width*g.x,0);
      let left = pad;
      row.forEach(g => {
        const cell = available*g.width*g.x/total;
        if (g.node) {
          const b = g.box;
          const height = 225*g.h;
          const centerY = ri*rowHeight + rowHeight/2 + g.offset;
          // Shear within allocated width; no collisions or layout changes outside the title.
          const shear = clamp(g.lean,-1,1)*Math.min(cell*.16,20);
          const inkWidth = Math.max(1,cell-Math.abs(shear));
          const sx = inkWidth/b.width, sy = height/b.height, skew = shear/b.height;
          const tx = left+(Math.abs(shear)-shear)/2 - sx*b.x-skew*b.y;
          const ty = centerY-height/2-sy*b.y;
          g.node.setAttribute('transform',`matrix(${sx} 0 ${skew} ${sy} ${tx} ${ty})`);
        }
        left += cell+gap;
      });
    });
  }
  function spring(g,k,v,target,dt) {
    g[v] += ((target-g[k])*145-g[v]*19)*dt;
    g[k] += g[v]*dt;
    if (Math.abs(target-g[k])<.001 && Math.abs(g[v])<.009) {g[k]=target;g[v]=0;}
    return g[k]!==target || g[v]!==0;
  }
  function tick(ts) {
    frame=0;
    if (!active || home.hidden || document.hidden || reduced.matches || !measured) {last=0;return;}
    const dt=last?clamp((ts-last)/1000,.005,.025):1/60; last=ts;
    let moving=false;
    rows.forEach((row,ri) => {
      const available=1000-pad*2-gap*(row.length-1);
      const total=row.reduce((sum,g)=>sum+g.width,0);
      let left=pad;
      row.forEach(g=>{
        const w=available*g.width/total, cx=left+w/2, cy=ri*rowHeight+rowHeight/2; left+=w+gap;
        const dx=pointer?(pointer.x-cx)/245:9;
        const dy=pointer?(pointer.y-cy)/205:9;
        const dist=dx*dx+dy*dy;
        const near=pointer?Math.exp(-dist*2.1):0, ring=pointer?Math.exp(-dist*.8)-near:0;
        const signed=clamp(dx,-1,1);
        const targetWidth=g.node?clamp(1+.82*near-.38*ring,.6,1.65):1;
        const targetHeight=g.node?clamp(1-.20*near-.10*ring,.75,1):1;
        const targetLean=g.node?clamp(signed*(near+ring*.5)*1.6,-1,1):0;
        const targetOffset=g.node?clamp(dy*near*45,-18,18):0;
        moving=spring(g,'x','vx',targetWidth,dt)||moving;
        moving=spring(g,'h','vh',targetHeight,dt)||moving;
        moving=spring(g,'lean','vl',targetLean,dt)||moving;
        moving=spring(g,'offset','vo',targetOffset,dt)||moving;
        g.x=clamp(g.x,.55,1.7);g.h=clamp(g.h,.72,1.06);g.offset=clamp(g.offset,-18,18);
      });
    });
    draw();
    if(moving) frame=requestAnimationFrame(tick); else last=0;
  }
  function schedule() {if(active && measured && !home.hidden && !document.hidden && !reduced.matches && !frame) frame=requestAnimationFrame(tick);}
  function reset() {
    for (const row of rows) for (const g of row) Object.assign(g,{x:1,vx:0,h:1,vh:0,lean:0,vl:0,offset:0,vo:0});
    draw();
  }
  function pause() {
    active=false; pointer=null; if(frame) cancelAnimationFrame(frame); frame=0; last=0;
    // Freeze exactly the last pose while the original rocket/smoke covers the page.
  }
  function resume() {
    if (active) return;
    active=true; pointer=null; reset();
    if (needsMeasure || !measured) measure();
  }
  hero.addEventListener('pointermove',e=>{
    if(!active || reduced.matches || !fine.matches || e.pointerType==='touch' || !measured) return;
    const r=hero.getBoundingClientRect(); if(!r.width||!r.height) return;
    pointer={x:clamp((e.clientX-r.left)/r.width*1000,0,1000),y:clamp((e.clientY-r.top)/r.height*1000,0,1000)};
    schedule();
  });
  hero.addEventListener('pointerleave',()=>{pointer=null;schedule();});
  reduced.addEventListener?.('change',()=>{if(!active)return;pointer=null;if(frame)cancelAnimationFrame(frame);frame=0;last=0;reset();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;pointer=null;}else if(active){schedule();}});
  // Late webfont arrival: refit once it is available, without moving the frozen transition.
  function refitFont() {
    needsMeasure=true;
    if(active && !home.hidden) measure();
  }
  function requestFont() {
    document.fonts?.load('900 100px Anybody','MISSION CONTROL STARSHIP FLIGHT 15').then(refitFont).catch(()=>{});
  }
  const fontLink=document.getElementById('home-font');
  fontLink?.addEventListener('load',requestFont);
  document.fonts?.addEventListener('loadingdone',refitFont);
  requestFont();
  window.MC_HOME_TITLE = Object.freeze({pause,resume});
})();
