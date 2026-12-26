/* Batch 07: read-only AI context, quota, stale-response protection. No game outcomes here. */
(()=>{'use strict';
const clone=x=>JSON.parse(JSON.stringify(x)),letter=i=>Number.isInteger(i)?'ABC'[i]||null:null;
const clamp=x=>Math.max(0,Math.min(100,x));
const fmt=x=>typeof x==='number'?Number(x.toFixed(4)).toString():String(x??'未結算');
const pct=x=>x==null?'未結算':fmt(x)+'%';
const status={unresolved:'未排除',resolved:'已排除',unprocessed:'未處理',mitigated:'已緩解',treated:'已處理',normal:'常規',normal_repaired:'常規已檢修'};
const stageNames={engineering:'工程',testing:'測試',debrief:'結算'};
// Keep the review request compatible with the original hosted gateway too.
const reviewQuestion='請用繁體中文分四段檢討任務結果、關鍵決策、人機協作和下次改善，合計約三百字。用本局實際事件名稱和選擇說明取捨，不必列出日期或編號。必要數值請直接沿用 facts 原文，不要自行推算。改選不代表採納 AI 建議。資料鍵只放在 evidence，選擇最相關的依據，最多八項。';
const baseRules=[
 '初始資金100；第一階段總配置不得超過100，後續可負債。每項成功20分，負債每單位扣2分、延期每天扣3分，財務和工期各20分且不低於0。',
 '介面以 % 顯示直接加減（百分點），例如效率85% +10% =95%；效率、疲勞為百分點修正，基礎值加上有效修正後限制0–100。D0=當日，D1=當日及隔日，D2=當日及後兩日。',
 '工程R=B−0.3×十天平均疲勞+E；平均效率低於80需補工，低於60補2天，否則補1天，R各+10或+5。準時但R低於80可延期改善至80；兩類延期互斥。',
 '已知異常P=P₀+0.5×max(0,80−R2)，只計一次；常規部件P=1+0.1×(100−Rfinal)。測試預算30/40最終乘一次1/0.75。已登錄異常P使用第二階段R2，不因測試單純提高R而重新計算；常規部件使用最終R。維修乘數不等於保證成功。',
 '測試大量人力方案：效率<80或疲勞≥60加1天，兩者同時也只加1天。緊急檢修全局一次，費用5、延期2天、指定部件風險減半。',
 '任務互相獨立結算；每個部件以最終P進行一次故障抽籤，故障後再依黃紅比例決定嚴重程度；部件故障為隨機，不能把高風險說成必然失敗。AI只提供分析，無權確認、修改或預知。',
 'E 是當前工程的一次性可靠度修正（介面 % 是直接加減），不是每日扣除，也不直接改變效率、疲勞或資金。當其他條件相同，E 的變化等量影響未限幅的 R；最後仍須結算平均疲勞、補工或改善。當前效率不等於十天平均效率。疲勞修正為0就是不直接改變疲勞，不代表降低疲勞。',
 '每場工程與測試共6次有效諮詢；3項任務、4項工程、14個部件；第二階段18個事件、第三階段6個事件；計畫5天、工程40天、測試15天。'];
// Compare numeric magnitudes, not prose semantics. NFKC handles full-width digits.
function numericValues(text){return (String(text).normalize('NFKC').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').match(/\d+(?:\.\d+)?/g)||[]).map(Number);}
function knownNumbers(ctx){
 // Actual completed records only; never treat the question or prior AI prose as evidence.
 const raw=[...Object.values(ctx.facts).flatMap(f=>[f.label,f.text]),...(ctx.rules||[]),JSON.stringify(ctx.dailyRecords||[]),JSON.stringify(ctx.history||[])].join(' ');
 const values=new Set(numericValues(raw));
 // Permit normal rounding of known fractional values, 0–3 decimal places.
 for(const n of [...values])for(let d=0;d<=3;d++){const k=10**d;values.add(Math.floor(n*k+0.5)/k);}
 return values;
}
// Older gateways verify numbers against fact text and rules only. Use recorded
// days rather than a date range so delays never become fictitious workdays.
function addWorkDays(records,add){
 const engineering=[],testing=[];
 for(const row of records)(row.stage==='testing'?testing:engineering).push(row.day);
 const days=[];
 if(engineering.length)days.push('工程 Day '+engineering.join('、'));
 if(testing.length)days.push('測試 Day '+testing.join('、'));
 if(days.length)add('WORK_DAYS','實際完成的工作日',days.join('；'));
}
function context(s,game,mode){
 const facts={};const add=(id,label,text)=>{facts[id]={label,text:String(text)};};
 baseRules.forEach((rule,i)=>add('RULE_'+(i+1),'遊戲規則',rule));
 add('STATE','任務現況',`${stageNames[s.stage]} Day ${s.day}；資金 ${fmt(s.funds)}；已支出 ${fmt(s.totalSpent)}；收入 ${fmt(s.totalIncome)}；累積延期 ${s.delayDays} 天；已用 ${s.elapsedDays} 天；效率 ${pct(s.personnel.efficiency)}；疲勞 ${pct(s.personnel.fatigue)}`);
 add('SCHEDULE','工期計算',`原定 ${game.rules.preparationDays} 天；累積延期 ${s.delayDays} 天；目前預計發射日 DAY ${game.rules.preparationDays+s.delayDays}（${game.dateForDay(game.rules.preparationDays+s.delayDays)}）；剩餘原定準備日 ${Math.max(0,game.rules.preparationDays-(s.elapsedDays-s.delayDays))} 天。`);
 add('BUDGET','預算配置',s.budget?`員工 ${s.budget.personnel}／工程 ${s.budget.engineering}／測試 ${s.budget.testing}；初始預備金 ${s.budget.initialReserve}；B ${pct(s.engineering.baseReliability)}；測試乘數 ×${s.testing.riskMultiplier}`:'未配置');
 s.engineering.projects.forEach(p=>add('PROJECT_'+p.id,p.name,`工程 ${p.id}；完成 ${p.daysCompleted}/10 天；R ${pct(p.reliability)}；工程修正 E ${fmt(p.qualityAdjustment)}%；${p.reliabilityStage2!=null?'第二階段R '+pct(p.reliabilityStage2):''}`));
 const risks=s.stage==='testing'?game.testing.risks():mode==='review'?Object.values(s.testing.finalRisks||{}):Object.values(s.componentRisks||{});
 for(const r of risks)add('RISK_'+r.componentId,r.componentName,`${status[r.status]||r.status}；P₀ ${pct(r.p0)}；${r.rawP!=null?`乘數前 P ${pct(r.rawP)}；${mode==='review'?'最終':'預估最終'} P ${pct(r.p)}`:`目前異常 P ${pct(r.p)}`}`);
 const flightRules=window.MC_FLIGHT_RULES;
 if(flightRules){for(const c of flightRules.catalog){const names=Object.entries(flightRules.related).filter(([k,ids])=>ids.includes(c.id)).map(([k])=>({heavy:'Super Heavy 回收',satellites:'衛星部署',ship:'Starship 回收'})[k]);add('SYSTEM_'+c.id,c.name+' 判定規則',`故障後黃／紅條件比例 ${c.yellow}/${c.red}%；紅色失效點 ${c.points}；估計公式相關任務 ${names.join('、')||'無直接任務影響'}。`);}add('FUEL_RULE','燃料供應系統 C02','燃料供應系統關聯 Starship 返回；紅色故障會使該返回目標無法成功，黃色警告會計入返回相關黃色警告；紅色故障另累加失效點。P₀ 是初始異常風險，不是返回失敗率。');add('FLIGHT_RULE','飛行規則','任一飛行器紅色失效點累計達3會鎖定自動保護；同一任務相關部件至少2黃可使任務失敗；通訊失效不直接造成任務失敗；預估成功率只是簡化估計，不能保證結果。');}
 for(const f of s.personnel.activeEffects||[])add('EFFECT_'+Object.keys(facts).length,'員工有效修正',`${f.eventId}；Day ${f.startDay}–${f.endDay}；效率 ${fmt(f.efficiency)}%、疲勞 ${fmt(f.fatigue)}%`);
 let pending=null,allowed=[];
 if(mode==='consult'){
  pending=(s.stage==='engineering'?game.engineering:game.testing).current();
  if(pending?.kind==='event'){
   const e=pending.event;allowed=['A','B','C'];add('EVENT','當前事件',`${e.id} ${e.title}；${e.description||''}；${e.component?'關聯部件 '+e.component+' '+(window.MC_ENGINEERING_RULES.componentNames[e.component]||'')+'；':''}初選 ${letter(pending.initialChoice)||'未選'}；目前選擇 ${letter(pending.selectedChoice)||'未選'}`);
   const net=o=>o.cost-(o.income||0);add('OPTION_COMPARISON','方案成本比較',[[0,1],[0,2],[1,2]].map(([i,j])=>`方案 ${letter(j)} 相對 ${letter(i)} 的淨支出差 ${fmt(net(e.options[j])-net(e.options[i]))}（正值代表更貴）`).join('；'));
   e.options.forEach((o,i)=>{const a=letter(i),r=s.componentRisks[e.component];const staff=o.heavy&&(s.personnel.efficiency<80||s.personnel.fatigue>=60)?1:0;const parts=[o.label,`費用 ${o.cost}`,`執行後資金 ${fmt(s.funds-o.cost+(o.income||0))}`];if(o.income)parts.push(`收入 ${o.income}`);if(o.quality!==undefined){parts.push(`${s.stage==='engineering'?'工程修正 E':'工程 '+o.projectId+' R'} ${fmt(o.quality)}%`);if(s.stage==='engineering'){const proj=s.engineering.projects[s.engineering.currentIndex];parts.push(`當前工程累計 E ${fmt(proj.qualityAdjustment)} → ${fmt(proj.qualityAdjustment+o.quality)}%；最終 R 尚未結算`);}else{const proj=s.engineering.projects.find(p=>p.id===o.projectId);if(proj?.reliability!=null)parts.push(`工程 R ${pct(proj.reliability)} → ${pct(clamp(proj.reliability+o.quality))}`);}}if(o.p0!==undefined)parts.push(`P₀ ${pct(o.p0)}（非最終P）`);if(o.resolve)parts.push('排除異常，回歸常規風險');if(o.multiplier!=null&&r?.p!=null)parts.push(`目前 P ${pct(r.p)} → ${pct(clamp(r.p*o.multiplier))}；降低 ${fmt(r.p-clamp(r.p*o.multiplier))}%；乘數 ×${o.multiplier}（尚未套用測試預算）`);if(s.stage==='testing')parts.push(`延期 ${(o.delay||0)+staff} 天（人力加時 ${staff}）`);for(const f of o.effects||[])parts.push(`效率 ${f.efficiency}%、疲勞 ${f.fatigue}%，Day ${s.day+(f.offset||0)}–${s.day+(f.offset||0)+f.duration}`);if(!o.effects?.length)parts.push('此選項不直接改變員工效率與疲勞');add('OPTION_'+a,'方案 '+a,parts.join('；'));});
  }else if(pending?.kind==='settlement'){const c=pending.settlement;add('CURRENT','工程結算',`平均效率 ${pct(c.avgEfficiency)}；平均疲勞 ${pct(c.avgFatigue)}；R ${pct(c.reliability)}；${c.mandatory?'必須補工 '+c.mandatory+' 天，R '+pct(c.afterMandatory):c.optional?'可延期 '+c.optional+' 天改善至80%或接受現況':'直接完成'}`);}
  else if(pending?.kind==='review'){const targets=pending.groupId===1?[1,2]:[pending.groupId+1];add('CURRENT','測試結算','可改善工程 '+targets.join('／')+'，每組限一次。');pending.reviewOptions.forEach((o,i)=>add('REVIEW_'+letter(i),`結算方案 ${letter(i)}`,`${o.label}；費用 ${o.cost}；延期 ${o.delay+(o.heavy&&(s.personnel.efficiency<80||s.personnel.fatigue>=60)?1:0)} 天；R +${o.quality}%`));}
  else if(pending?.kind==='readiness')add('CURRENT','發射準備',s.testing.emergencyRepairUsed?'緊急檢修已使用；可批准發射。':'可批准發射或指定一個部件緊急檢修；費用5、延期2天、風險減半。');
  else add('CURRENT','例行作業','今日沒有事件；推進一天，不額外扣款。');
 }
 // Only actual history entries, not project eventSchedule, group eventIds or flight RNG schedule.
 const history=(s.history||[]).filter(h=>['PLAN_CONFIRMED','ENGINEERING_EVENT','ENGINEERING_SETTLED','TESTING_EVENT','TESTING_REVIEW','EMERGENCY_REPAIR','LATENT_RISK','LATENT_SKIPPED','TEST_RISK_DISCOVERED','STAGE_ENTERED','LAUNCH_APPROVED'].includes(h.type));
 if(mode==='review')addWorkDays(s.personnel.dailyRecords,add);
 for(let i=0;i<history.length;i++){const h=history[i];const bits=[`Day ${h.day}`,h.title||h.type,h.eventId||'',h.finalChoice?`初選 ${h.initialChoice||'無'}→最終 ${h.finalChoice} ${h.choiceLabel||''}`:'',h.cost!=null?`費用 ${h.cost}`:'',h.income?`收入 ${h.income}`:'',h.delayDays!=null?`延期 ${h.delayDays} 天`:'',h.finalReliability!=null?`R ${pct(h.finalReliability)}`:'',h.before?.funds!=null?`資金 ${h.before.funds}→${h.after.funds}`:'',h.before?.efficiency!=null?`效率 ${pct(h.before.efficiency)}→${pct(h.after.efficiency)}`:'',h.before?.fatigue!=null?`疲勞 ${pct(h.before.fatigue)}→${pct(h.after.fatigue)}`:'',h.riskAfter?.p!=null?`P ${pct(h.riskBefore?.p)}→${pct(h.riskAfter.p)}`:'',h.risk?.componentName?`${h.risk.componentName} ${status[h.risk.status]||h.risk.status} P₀ ${pct(h.risk.p0)}`:'',h.componentId||''];add('H_'+i,'歷史紀錄',bits.filter(Boolean).join('；'));}
 if(mode==='review'){const events=s.eventHistory||[];add('REVIEW_COUNTS','已發生事件統計',`工程事件 ${events.filter(e=>e.stage==='engineering').length}；測試事件 ${events.filter(e=>e.stage==='testing').length}；部件工程事件 ${events.filter(e=>e.stage==='engineering'&&e.risk).length}；事件支出 ${fmt(events.reduce((a,e)=>a+(e.cost||0),0))}；日誌已完成紀錄 ${s.personnel.dailyRecords.length} 筆。`);const d=window.MC_DEBRIEF_RULES.summarize(s);add('RESULT','任務與董事會',`${d.rating} ${d.successful}/3；董事會 ${d.grade} ${d.total}/100；任務 ${d.mission}/60、財務 ${d.finance}/20、工期 ${d.schedule}/20；故障部件 ${d.faults}；未解決 ${d.unresolved}`);for(const k of ['heavy','satellites','ship'])add('MISSION_'+k,k,`${s.missions[k]}；${s.flight.results[k]?.reason||'未執行'}${k==='satellites'?'；'+s.missions.deployedCount+'/26':''}`);for(const [i,h] of s.flight.log.entries())add('FLIGHT_'+i,'飛行紀錄',`${fmt(h.time)}s；${h.text}`);add('COLLAB','人機協作',`諮詢 ${d.collaboration.consultations}；採納 ${d.collaboration.adopted}；未採納 ${d.collaboration.rejected}；改選 ${d.collaboration.changed}；採納率 ${d.collaboration.rate==null?'N/A':pct(d.collaboration.rate)}`);}
 return {facts,allowedRecommendations:allowed,rules:baseRules,stage:s.stage,day:s.day,advisorHistory:(s.advisor.history||[]).map(h=>({day:h.day,eventId:h.eventId,question:h.question,recommendation:h.recommendation,answer:h.answer,initialChoice:h.initialChoice})),dailyRecords:clone(s.personnel.dailyRecords),history:clone(history)};
}
function validate(reply,ctx,mode){
 if(!reply||typeof reply!=='object')throw Error('AI 回覆格式不正確');
 const {recommendation,sections,evidence}=reply;
 const values=knownNumbers(ctx);
 const fact=id=>({id,...ctx.facts[id]});
 if(mode==='review'){
  if(!Array.isArray(sections)||!sections.length||sections.length>8)throw Error('AI 檢討段落格式不正確');
  // Keep positions for the four standard headings, including gaps from the server.
  const clean=sections.map(t=>typeof t==='string'&&t.length<=1200&&numericValues(t).every(n=>values.has(n))?t.trim():'');
  if(!clean.some(Boolean))throw Error('AI 未提供可核對的檢討內容，請再試一次。');
  const keys=Array.isArray(evidence)?evidence.filter(k=>typeof k==='string'&&Object.hasOwn(ctx.facts,k)):[];
  return {recommendation:null,sections:clean,evidence:[...new Set(keys)].slice(0,16).map(fact)};
 }
 if(recommendation!==null&&!ctx.allowedRecommendations.includes(recommendation))throw Error('AI 建議不是當前可用方案');
 if(!Array.isArray(sections)||sections.length<1||sections.length>2||sections.some(t=>typeof t!=='string'||!t.trim()||t.length>1200))throw Error('AI 回覆段落格式不正確');
 const unsupported=[...new Set(numericValues(sections.join(' ')).filter(n=>!values.has(n)))];
 if(unsupported.length)throw Error('AI 回覆含無法在本局資料或規則核對的數字：'+unsupported.slice(0,5).join('、')+'；未採用此回覆');
 if(!Array.isArray(evidence)||!evidence.length||evidence.length>16||new Set(evidence).size!==evidence.length||evidence.some(k=>!Object.hasOwn(ctx.facts,k)))throw Error('AI 引用的資料不在本局紀錄');
 if(recommendation&&!evidence.includes('OPTION_'+recommendation))throw Error('建議缺少方案依據');
 return {recommendation,sections:sections.map(t=>t.trim()),evidence:evidence.map(fact)};
}
window.MC_CREATE_ADVISOR=(get,game,transport)=>{let active=null;const pending=()=>{const s=get();return s.stage==='engineering'?game().engineering.current():s.stage==='testing'?game().testing.current():null;};
 async function run(mode,question){const s=get(),a=s.advisor,p=pending();if(active?.state===s)return {ok:false,error:'已有 AI 請求處理中。'};if(mode==='consult'&&(!['engineering','testing'].includes(s.stage)||a.remaining<=0||!p))return {ok:false,error:'目前不能諮詢 AI。'};if(mode==='review'&&(s.stage!=='debrief'||!s.flight?.finished))return {ok:false,error:'尚未完成任務。'};if(mode==='review'&&a.review)return {ok:true,entry:clone(a.review)};question=String(question||'').trim();if(mode==='consult'&&(!question||question.length>600))return {ok:false,error:'請輸入 1–600 字問題。'};const ctx=context(s,game(),mode),token={state:s};active=token;a.notice=null;
 try{const result=validate(await transport({mode,question,context:ctx}),ctx,mode);const now=get(),q=pending();if(now!==s||now.stage!==ctx.stage||now.day!==ctx.day||(mode==='consult'&&(q?.kind!==p.kind||q?.eventId!==p.eventId))){if(now===s)a.notice='畫面已推進，本次 AI 回覆已作廢，不扣諮詢額度。';return {ok:false,stale:true,error:'畫面已推進，本次回覆不計額度。'};}const entry={valid:true,day:s.day,stage:s.stage,eventId:p?.eventId||null,initialChoice:letter(p?.selectedChoice),question,recommendation:result.recommendation,answer:result.sections,evidence:result.evidence};if(mode==='consult'){a.history.push(entry);a.remaining--;}else a.review=entry;return {ok:true,entry:clone(entry)};}catch(e){const error=e.message||'AI 無有效回覆。';if(get()===s)a.notice=error;return {ok:false,error};}finally{if(active===token)active=null;}}
 return Object.freeze({consult:q=>run('consult',q),review:()=>run('review',reviewQuestion),busy:()=>active?.state===get()});};
window.MC_AI_RULES=Object.freeze({context,validate});
})();
