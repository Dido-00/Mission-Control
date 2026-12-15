/* Mission Control — batch 02. Rules live here, not in the UI. */
(() => {
  'use strict';
  const RULES = Object.freeze({funds:100, preparationDays:60, planningDays:5,
    employeeCount:20, fatigue:20, advisorLimit:6, startDate:'2026-09-14',
    budgets:Object.freeze({personnel:Object.freeze({10:78,20:85,30:92}), engineering:Object.freeze({30:90,40:98}), testing:Object.freeze({30:1,40:0.75})}),
    projects:Object.freeze(['基礎推進與飛行系統','Super Heavy 返回系統','衛星部署系統','Starship 返回系統'])});
  const clone = value => JSON.parse(JSON.stringify(value));
  const dateForDay = day => {const d=new Date(RULES.startDate+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+day-1);return d.toISOString().slice(0,10);};
  const newState = () => ({schemaVersion:1,stage:'planning',day:1,elapsedDays:0,delayDays:0,
    initialFunds:RULES.funds,funds:RULES.funds,totalSpent:0,totalIncome:0,
    budget:null,personnel:{count:RULES.employeeCount,baseEfficiency:null,baseFatigue:RULES.fatigue,efficiency:null,fatigue:RULES.fatigue,activeEffects:[],dailyRecords:[]},
    engineering:{baseReliability:null,currentIndex:0,projects:RULES.projects.map((name,i)=>({id:i+1,name,plannedDays:10,daysCompleted:0,completion:0,reliability:null,qualityAdjustment:0,dailyRecords:[],status:'not_started'}))},
    testing:{riskMultiplier:null,currentGroup:0,daysCompleted:0,emergencyRepairUsed:false},
    componentRisks:{},eventHistory:[],usedEventIds:[],history:[],
    advisor:{remaining:RULES.advisorLimit,history:[],notice:null},
    missions:{heavy:'not_started',satellites:'not_started',ship:'not_started',deployedCount:0}});
  let state=newState();
  const engineering=window.MC_CREATE_ENGINEERING(()=>state);
  const testing=window.MC_CREATE_TESTING?.(()=>state);
  const flight=window.MC_CREATE_FLIGHT?.(()=>state);
  const advisor=window.MC_CREATE_ADVISOR?.(()=>state,()=>window.MC_GAME,payload=>window.MC_AI_CLIENT.request(payload));
  function preview(plan={}) {
    const validKeys=Object.keys(RULES.budgets);
    const values=Object.fromEntries(validKeys.map(k=>[k,Object.hasOwn(RULES.budgets[k],plan[k])&&typeof plan[k]==='number'?plan[k]:null]));
    const allocated=validKeys.reduce((s,k)=>s+(values[k]??0),0), reserve=RULES.funds-allocated;
    const complete=validKeys.every(k=>values[k]!==null);
    return {values,allocated,reserve,complete,valid:complete&&reserve>=0,
      efficiency:RULES.budgets.personnel[values.personnel]??null,fatigue:RULES.fatigue,
      baseReliability:RULES.budgets.engineering[values.engineering]??null,
      riskMultiplier:RULES.budgets.testing[values.testing]??null};
  }
  function confirmPlan(plan) {
    if(state.stage!=='planning') return {ok:false,error:'計畫已確認，不可重複扣款。'};
    const p=preview(plan);
    if(!p.complete) return {ok:false,error:'請完成三項預算配置。'};
    if(!p.valid) return {ok:false,error:'第一階段配置總額不得超過 100。'};
    state.budget={...p.values,allocated:p.allocated,initialReserve:p.reserve};
    state.funds=p.reserve;state.totalSpent=p.allocated;
    state.personnel.baseEfficiency=p.efficiency;state.personnel.efficiency=p.efficiency;
    state.engineering.baseReliability=p.baseReliability;state.testing.riskMultiplier=p.riskMultiplier;
    state.history.push({type:'PLAN_CONFIRMED',stage:'planning',day:1,completedThroughDay:5,budget:clone(state.budget),funds:state.funds,efficiency:p.efficiency,fatigue:p.fatigue,baseReliability:p.baseReliability,riskMultiplier:p.riskMultiplier});
    state.elapsedDays=5;state.day=6;state.stage='engineering';state.engineering.projects[0].status='in_progress';
    engineering.begin();
    return {ok:true,state:clone(state)};
  }
  window.MC_GAME=Object.freeze({rules:RULES,preview,confirmPlan,engineering,testing,flight,advisor,dateForDay,getState:()=>clone(state),reset:()=>{state=newState();return clone(state);}});
})();
