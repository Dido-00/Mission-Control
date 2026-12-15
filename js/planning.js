/* Batch 02 — replaces ONLY the old control preview. Home/tutorial/animation remain intact. */
(() => {
  'use strict';
  const game=window.MC_GAME, root=document.getElementById('control');
  if(!game||!root) throw new Error('Batch 02 requires game-state.js and #control.');
  const labels={personnel:['員工管理','PERSONNEL'],engineering:['工程開發','ENGINEERING'],testing:['測試驗證','TESTING']};
  const effect=(key,value)=>key==='personnel'?`初始效率 ${game.rules.budgets.personnel[value]}%`:key==='engineering'?`可靠度基準 B = ${game.rules.budgets.engineering[value]}%`:`最終故障風險 ×${game.rules.budgets.testing[value].toFixed(2)}`;
  let draft={personnel:null,engineering:null,testing:null};
  const $=id=>document.getElementById(id);
  const fmt=v=>v===null?'—':String(v);
  const percent=v=>v===null?'—':`${v}%`;
  const row=(key,index)=>`<fieldset class="mc-budget-row"><legend class="mc-sr">${labels[key][0]}</legend><div class="mc-budget-label"><span>0${index} / ${labels[key][1]}</span><h3>${labels[key][0]}</h3></div><div class="mc-options">${Object.keys(game.rules.budgets[key]).map(v=>`<label class="mc-option"><input type="radio" name="mc-${key}" value="${v}"><span class="mc-option-box"><strong>${v}</strong><small>${effect(key,Number(v))}</small></span></label>`).join('')}</div></fieldset>`;
  const header=(stage,day,date)=>`<header class="mc-header"><div class="mc-brand">MISSION CONTROL <span>/ STARSHIP FLIGHT 15</span></div><div class="mc-header-right"><span>${stage}</span><span>${day}<small>${date}</small></span></div></header>`;
  const metrics=(p)=>`<div class="mc-funds"><div><small>INITIAL FUNDS / 初始資金</small><strong>100</strong></div><div><small>ALLOCATED / 已配置</small><strong id="mc-allocated">${p.allocated}</strong></div><div><small>RESERVE / 預備資金</small><strong id="mc-reserve">${p.reserve}</strong></div></div><div class="mc-fundbar" aria-hidden="true"><i id="mc-fundbar-fill"></i></div><div class="mc-staff"><div class="mc-stat"><span>核心員工 <b>20 人</b></span></div><div class="mc-stat"><span>初始效率 <b id="mc-efficiency">${percent(p.efficiency)}</b></span><div class="mc-meter"><i id="mc-efficiency-bar"></i></div></div><div class="mc-stat"><span>初始疲勞 <b>20%</b></span><div class="mc-meter"><i style="width:20%"></i></div></div></div>`;
  function renderPlanning(){
    root.classList.remove('mc-flight-stage','mc-debrief-stage');
    root.classList.add('mc-stage');
    root.innerHTML=header('01 / PLANNING','DAY 01–05','2026/09/14 – 09/18')+`<div class="mc-main"><div class="mc-title"><h1 id="control-title" tabindex="-1">PLANNING <span>計畫</span></h1><p>配置三項常規預算，剩餘資金留作後續事件與維修使用。初始投入越多不代表任務一定成功，請保留適當預備資金。</p></div><div class="mc-overview"><section class="mc-finance"><h2>RESOURCE ALLOCATION <span>資源配置</span></h2>${metrics(game.preview(draft))}</section><section class="mc-summary"><h2>MISSION PLAN <span>配置摘要與時程</span></h2><div class="mc-summary-data"><span>工程可靠度基準 B</span><b id="mc-base">—</b><span>最終故障風險乘數</span><b id="mc-multiplier">—</b></div><p class="mc-hint">基準 B 不等於工程最終可靠度；測試乘數於所有維修完成後套用一次。</p><div class="mc-timeline"><span><b>05</b>計畫</span><span><b>40</b>工程</span><span><b>15</b>測試</span></div><p class="mc-hint">原定 60 天；後續事件可造成延期及負債。</p></section></div><form id="mc-plan-form" class="mc-plan-form"><h2>BUDGET OPTIONS <span>預算選項</span></h2>${Object.keys(labels).map((key,i)=>row(key,i+1)).join('')}<div class="mc-plan-footer"><button type="button" id="mc-back" class="mc-btn mc-secondary">← HOW TO PLAY</button><p id="mc-validation" role="status" aria-live="polite"></p><button type="submit" id="mc-confirm" class="mc-btn mc-primary" disabled>CONFIRM PLAN <span>→</span></button></div></form></div>`;
    root.querySelectorAll('input[type=radio]').forEach(input=>{const key=input.name.slice(3);input.checked=draft[key]===Number(input.value);input.addEventListener('change',()=>{draft[key]=Number(input.value);updatePreview();});});
    $('mc-plan-form').addEventListener('submit',e=>{e.preventDefault();const result=game.confirmPlan(draft);if(!result.ok){$('mc-validation').textContent=result.error;return;}renderEngineering();$('control-title').focus();});
    $('mc-back').addEventListener('click',()=>document.querySelector('#tutorial [data-route="home"]') ? routeByUI('tutorial') : null);
    updatePreview();
  }
  // Existing router has no public function. Use a hidden, pre-registered route button.
  function routeByUI(name){document.querySelector(`#mc-route-${name}`)?.click();}
  function updatePreview(){const p=game.preview(draft);$('mc-allocated').textContent=p.allocated;$('mc-reserve').textContent=p.reserve;$('mc-reserve').classList.toggle('mc-error',p.reserve<0);$('mc-fundbar-fill').style.width=`${Math.min(100,p.allocated)}%`;$('mc-fundbar-fill').classList.toggle('mc-over',p.reserve<0);$('mc-efficiency').textContent=percent(p.efficiency);$('mc-efficiency-bar').style.width=`${p.efficiency??0}%`;$('mc-base').textContent=percent(p.baseReliability);$('mc-multiplier').textContent=p.riskMultiplier===null?'—':`×${p.riskMultiplier.toFixed(2)}`;$('mc-confirm').disabled=!p.valid;$('mc-validation').textContent=p.reserve<0?`超出預算 ${-p.reserve} 單位，請調整配置。`:!p.complete?'請選擇三項預算。':'配置有效。確認後直接推進 5 天。';$('mc-validation').classList.toggle('mc-error',p.reserve<0);}
  function renderEngineering(){window.MC_ENGINEERING_UI.render({onHome:()=>{game.reset();draft={personnel:null,engineering:null,testing:null};renderPlanning();routeByUI('home');}});}
  // These route bridges remain outside #control so app.js can bind them once.
  const bridges=document.createElement('div');bridges.hidden=true;bridges.innerHTML='<button id="mc-route-tutorial" data-route="tutorial" type="button"></button><button id="mc-route-home" data-route="home" type="button"></button>';document.body.append(bridges);
  // Starting again after returning home creates a fresh run; back to tutorial alone preserves draft.
  $('start').addEventListener('click',()=>{game.reset();draft={personnel:null,engineering:null,testing:null};renderPlanning();});
  const enter=document.querySelector('#tutorial [data-route="control"]');if(enter)enter.innerHTML='ENTER GAME <span>→</span>';
  renderPlanning();
})();
