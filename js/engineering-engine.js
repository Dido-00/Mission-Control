/* Batch 03: all mutations take place inside the game engine, never in UI. */
(() => {
'use strict';
const EVENTS=window.MC_ENGINEERING_EVENTS;
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=n=>Math.max(0,Math.min(100,n));
const pattern=[{days:[1,3,5,7,9],types:['S','S','E','E','X']},{days:[1,3,5,7,9],types:['S','E','E','E','X']},{days:[2,5,8],types:['S','E','X']},{days:[1,3,5,7,9],types:['S','S','E','E','X']}];
const compNames={C01:'Super Heavy 引擎',C02:'燃料供應系統',C03:'熱分離系統',C04:'Super Heavy 柵格翼',C06:'衛星艙門',C07:'衛星釋放機構',C09:'Starship 引擎',C10:'通訊設備',C11:'隔熱瓦',C12:'Starship 襟翼',C13:'返回導航系統',C14:'姿態控制系統',C15:'飛行控制電腦',C16:'電力供應系統'};
function weight(e,s){const {efficiency:eff,fatigue:fat}=s.personnel;if(e.category==='E')return e.component&&fat>=40?1.5:1;if(e.category==='X')return 1;switch(e.id){case 'S01':return fat>=40?2:1;case 'S02':return eff<80?2:1;case 'S04':return s.budget.personnel===10?2:1;case 'S06':return fat>=40?.5:1;case 'S10':return eff<80?1.5:1;case 'S12':return fat>=50?3:1;default:return 1;}}
function settlement(project,personnel,base){const rows=project.dailyRecords;const all=rows.length===9?[...rows,{efficiency:personnel.efficiency,fatigue:personnel.fatigue}]:rows;if(all.length!==10)throw Error('Settlement requires 10 daily records');const avgEfficiency=all.reduce((a,x)=>a+x.efficiency,0)/10;const avgFatigue=all.reduce((a,x)=>a+x.fatigue,0)/10;const reliability=clamp(base-.3*avgFatigue+project.qualityAdjustment);const mandatory=avgEfficiency<60?2:avgEfficiency<80?1:0;const optional=!mandatory&&reliability<80?(reliability<60?2:1):0;return {avgEfficiency,avgFatigue,reliability,mandatory,optional,afterMandatory:clamp(reliability+mandatory*5)};}
window.MC_CREATE_ENGINEERING=(getState,rng=()=>Math.random())=>{
 const get=()=>getState(), project=s=>s.engineering.projects[s.engineering.currentIndex];
 function refresh(s){const p=s.personnel;p.activeEffects=p.activeEffects.filter(e=>e.endDay>=s.day);const active=p.activeEffects.filter(e=>e.startDay<=s.day);p.efficiency=clamp(p.baseEfficiency+active.reduce((a,e)=>a+e.efficiency,0));p.fatigue=clamp(p.baseFatigue+active.reduce((a,e)=>a+e.fatigue,0));}
 function shuffle(xs){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function candidates(s,type){return EVENTS.filter(e=>e.category===type&&!s.usedEventIds.includes(e.id)&&(type!=='E'||e.project===project(s).id)&&!(e.id==='E17'&&s.usedEventIds.includes('E21'))&&!(e.id==='E21'&&s.usedEventIds.includes('E17')));}
 function draw(s,type){const es=candidates(s,type),total=es.reduce((a,e)=>a+weight(e,s),0);if(!total)throw Error('Empty event pool: '+type);let n=rng()*total;for(const e of es){n-=weight(e,s);if(n<0)return e;}return es.at(-1);}
 function setup(s){const p=project(s),spec=pattern[p.id-1];const types=shuffle(spec.types);p.eventSchedule=Object.fromEntries(spec.days.map((d,i)=>[d,types[i]]));p.status='in_progress';}
 function openDay(s){refresh(s);const p=project(s),rel=p.daysCompleted+1;const type=p.eventSchedule[rel];let pending={kind:rel===10?'settlement':type?'event':'routine',day:s.day,projectId:p.id,relativeDay:rel};if(type){const e=draw(s,type);s.usedEventIds.push(e.id);pending={...pending,eventId:e.id,initialChoice:null,selectedChoice:null};}s.engineering.pending=pending;}
 function begin(){const s=get();if(s.stage!=='engineering')return {ok:false,error:'不在工程階段'};if(!s.engineering.pending){setup(s);openDay(s);}return {ok:true};}
 function recordDay(s){const p=project(s),row={day:s.day,projectId:p.id,relativeDay:p.daysCompleted+1,efficiency:s.personnel.efficiency,fatigue:s.personnel.fatigue};p.dailyRecords.push(row);s.personnel.dailyRecords.push({...row});p.daysCompleted++;p.completion=p.daysCompleted*10;s.elapsedDays++;}
 function current(){const s=get();if(s.stage!=='engineering'||!s.engineering.pending)return null;const pending=s.engineering.pending;return clone({...pending,event:pending.eventId?EVENTS.find(e=>e.id===pending.eventId):null,settlement:pending.kind==='settlement'?settlement(project(s),s.personnel,s.engineering.baseReliability):null});}
 function matches(s,kind,day){return s.stage==='engineering'&&s.engineering.pending?.kind===kind&&s.engineering.pending.day===day;}
 function select(index,day){const s=get();if(!matches(s,'event',day)||![0,1,2].includes(index))return {ok:false};const p=s.engineering.pending;if(p.initialChoice===null)p.initialChoice=index;p.selectedChoice=index;return {ok:true};}
 const snapshot=(s,p)=>({funds:s.funds,efficiency:s.personnel.efficiency,fatigue:s.personnel.fatigue,qualityAdjustment:p.qualityAdjustment,delayDays:s.delayDays});
 function confirmEvent(index,day){const s=get();if(!matches(s,'event',day)||![0,1,2].includes(index)||s.engineering.pending.selectedChoice!==index)return {ok:false,error:'請先選擇當前事件的方案。'};const p=project(s),pending=s.engineering.pending,e=EVENTS.find(v=>v.id===pending.eventId),o=e.options[index],before=snapshot(s,p);
 s.funds+= (o.income||0)-o.cost;s.totalSpent+=o.cost;s.totalIncome+=o.income||0;p.qualityAdjustment+=o.quality||0;
 const effects=(o.effects||[]).map(f=>({eventId:e.id,efficiency:f.efficiency,fatigue:f.fatigue,startDay:s.day+f.offset,endDay:s.day+f.offset+f.duration}));s.personnel.activeEffects.push(...effects);
 if(e.component){const risk={componentId:e.component,componentName:compNames[e.component],projectId:p.id,eventId:e.id,modeId:e.id,testId:e.test,p0:o.resolve?null:o.p0,p:null,status:o.resolve?'resolved':'unresolved',source:'engineering',day:s.day,choice:'ABC'[index]};s.componentRisks[e.component]=risk;}
 refresh(s);const entry={type:'ENGINEERING_EVENT',stage:'engineering',day:s.day,projectId:p.id,eventId:e.id,category:e.category,title:e.title,initialChoice:'ABC'[pending.initialChoice],finalChoice:'ABC'[index],choiceLabel:o.label,cost:o.cost,income:o.income||0,quality:o.quality||0,effects:clone(effects),risk:e.component?clone(s.componentRisks[e.component]):null,before,after:snapshot(s,p)};
 s.eventHistory.push(entry);s.history.push(clone(entry));recordDay(s);s.day++;openDay(s);return {ok:true};}
 function advance(day){const s=get();if(!matches(s,'routine',day))return {ok:false,error:'目前不是例行工程日。'};recordDay(s);s.day++;openDay(s);return {ok:true};}
 function settle(choice,day){const s=get();if(!matches(s,'settlement',day))return {ok:false,error:'目前不是工程結算日。'};const p=project(s),calc=settlement(p,s.personnel,s.engineering.baseReliability);if(calc.mandatory?choice!=='mandatory':calc.optional?!['accept','improve'].includes(choice):choice!=='accept')return {ok:false,error:'不適用的結算方案。'};
 const delay=calc.mandatory||(choice==='improve'?calc.optional:0);const finalR=calc.mandatory?calc.afterMandatory:choice==='improve'?80:calc.reliability;
 recordDay(s);p.reliability=finalR;p.reliabilityStage2=finalR;p.avgEfficiency=calc.avgEfficiency;p.avgFatigue=calc.avgFatigue;p.delayDays=delay;p.status='completed';p.completion=100;
 // Known abnormal risks inherit the final engineering R2. Resolved modes remain historical, not anomalous.
 for(const risk of Object.values(s.componentRisks)){if(risk.projectId===p.id){risk.r2=finalR;if(risk.status==='unresolved')risk.p=clamp(risk.p0+.5*Math.max(0,80-finalR));}}
 s.history.push({type:'ENGINEERING_SETTLED',stage:'engineering',day:s.day,projectId:p.id,choice,delayDays:delay,avgEfficiency:calc.avgEfficiency,avgFatigue:calc.avgFatigue,qualityAdjustment:p.qualityAdjustment,baseReliability:s.engineering.baseReliability,initialReliability:calc.reliability,finalReliability:finalR});s.delayDays+=delay;s.elapsedDays+=delay;s.day+=1+delay;refresh(s);s.engineering.pending=null;s.engineering.currentIndex++;
 if(s.engineering.currentIndex===s.engineering.projects.length){s.stage='testing';s.history.push({type:'STAGE_ENTERED',stage:'testing',day:s.day});}else{setup(s);openDay(s);}return {ok:true};}
 return Object.freeze({begin,current,select,confirmEvent,advance,settle});
};
window.MC_ENGINEERING_RULES=Object.freeze({weight,settlement,componentNames:Object.freeze(compNames)});
})();
