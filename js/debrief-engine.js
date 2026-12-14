/* Stage 05 — deterministic score, independent from AI and random flight. */
(()=>{'use strict';
const comments={S:'董事會一致通過：明天可以考慮讓你管理整個太空計畫。',A:'任務值得肯定，財務部今天終於可以正常下班。',B:'勉強可以交代。下一次請先想清楚，再按發射鍵。',C:'董事會對這份成績非常失望。火箭不一定回得來，但你的檢討報告一定要交。'};
const labels=['MISSION FAILED','LIMITED SUCCESS','PARTIAL SUCCESS','MISSION SUCCESS'];
function score(s){const successful=['heavy','satellites','ship'].filter(k=>s.missions[k]==='success').length;const mission=20*successful,finance=Math.max(0,20-2*Math.max(0,-s.funds)),schedule=Math.max(0,20-3*s.delayDays),total=Math.floor(mission+finance+schedule),grade=total>=95?'S':total>=85?'A':total>=61?'B':'C';return {successful,mission,finance,schedule,total,grade,comment:comments[grade],rating:labels[successful]};}
function collaboration(s){const events=s.eventHistory||[],h=s.advisor.history||[],latest=new Map();for(const a of h){if(a.valid===false||!a.eventId||!['A','B','C'].includes(a.recommendation))continue;latest.set(a.eventId,a.recommendation);}let adopted=0,rejected=0;for(const e of events){if(latest.has(e.eventId)&&['A','B','C'].includes(e.finalChoice)){if(latest.get(e.eventId)===e.finalChoice)adopted++;else rejected++;}}return {consultations:6-s.advisor.remaining,adopted,rejected,changed:events.filter(e=>e.initialChoice&&e.finalChoice&&e.initialChoice!==e.finalChoice).length,rate:adopted+rejected?100*adopted/(adopted+rejected):null};}
function summarize(s){return {...score(s),collaboration:collaboration(s),faults:Object.values(s.flight?.components||{}).filter(c=>c.fault).length,unresolved:Object.values(s.componentRisks||{}).filter(r=>['unresolved','unprocessed','mitigated'].includes(r.status)).length};}
window.MC_DEBRIEF_RULES=Object.freeze({score,collaboration,summarize});
})();
