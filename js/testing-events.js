/* 2026-12-14 事件庫與飛行故障判定 pp.8–10,14. Percentages are 0–100. */
(()=>{'use strict';
const o=(label,cost=0,extra={})=>({label,cost,...extra});
const fix=(label,cost,multiplier,delay=0,heavy=false)=>o(label,cost,{multiplier,delay,heavy});
const r=(label,cost,projectId,quality,delay=0,heavy=false)=>o(label,cost,{projectId,quality,delay,heavy});
const staff=(label,cost,efficiency,fatigue,duration)=>o(label,cost,{effects:[{efficiency,fatigue,duration,offset:0}]});
const c=(id,group,component,projectId,title,p0,options)=>({id,group,component,projectId,title,p0,tags:['TESTING','COMPONENT'],options:[fix('接受風險',0,1),...options]});
const n=(id,group,title,options,tags=[])=>({id,group,title,tags:['TESTING',...tags],options});
const events=[
c('T01',1,'C01',2,'助推器引擎數據異常',22,[fix('局部檢修',3,.40),fix('完整檢修',6,.15,1,true)]),
c('T02',1,'C02',1,'燃料供應設備異常',20,[fix('更換異常設備',2,.45),fix('完整檢查',5,.15,1,true)]),
c('T03',1,'C03',1,'級間分離裝置異常',20,[fix('局部修正',3,.40),fix('完整複檢',6,.10,2,true)]),
c('T04',1,'C04',2,'柵格翼反應遲緩',20,[fix('調整設備',2,.45),fix('更換異常部件',4,.15,1,true)]),
n('T05',1,'地面回收設備異常',[r('接受品質',0,2,-2),r('局部維修',2,2,0),r('完整檢查',3,2,2,1,true)]),
n('T06',1,'靜態測試設備故障',[o('等待恢復',0,{delay:1}),o('租設備',1),r('使用完整設備',2,1,2,1,true)]),
c('T19',1,'C15',1,'飛控電腦測試異常',20,[fix('局部修正',3,.40),fix('完整驗證',6,.12,2,true)]),
n('T20',1,'助推器整合測試良好',[r('接受成果',0,2,1),r('追加分析',1,2,3),staff('員工休息',0,0,-20,2)]),
c('T07',2,'C06',3,'衛星艙門卡滯',25,[fix('局部維修',2,.40),fix('完整維修',4,.12,1,true)]),
c('T08',2,'C07',3,'衛星部署機構異常',22,[fix('調整機構',2,.45),fix('更換異常設備',5,.12,1,true)]),
c('T09',2,'C16',1,'星艦電力供應異常',18,[fix('更換部分模組',2,.40),fix('完整檢查',5,.15,1,true)]),
c('T10',2,'C09',1,'Starship 引擎測試異常',22,[fix('局部檢修',3,.40),fix('完整檢修',6,.12,2,true)]),
c('T11',2,'C10',1,'通訊訊號不穩定',25,[fix('改善設備',1,.50),fix('更換設備',3,.10,1)]),
n('T12',2,'替換零件延遲送達',[o('等待原零件',0,{delay:2}),o('快速運輸',2),r('使用合格備品',0,3,-3)],['EXTERNAL']),
n('T21',2,'測試團隊工作負荷過高',[staff('維持安排',0,-12,20,2),staff('安排輪休',0,-5,-20,2),staff('增派人員',2,15,-15,2)],['PERSONNEL']),
n('T22',2,'衛星部署模擬成果良好',[r('接受成果',0,3,2),r('追加改善',1,3,4),staff('減少負荷',0,0,-15,2)]),
c('T13',3,'C11',4,'隔熱瓦固定異常',25,[fix('局部更換',4,.40),fix('完整檢查',8,.12,2,true)]),
c('T14',3,'C11',4,'隔熱瓦細微裂紋',20,[fix('更換裂紋材料',3,.45),fix('完整材料檢查',6,.12,2,true)]),
c('T15',3,'C12',4,'星艦襟翼控制異常',22,[fix('局部調整',2,.40),fix('完整維修',5,.15,1,true)]),
c('T16',3,'C13',4,'導航感測器數據不一致',20,[fix('重新校驗',2,.45),fix('完整校驗',4,.12,1,true)]),
n('T17',3,'測試人員操作程序出錯',[r('接受有限資料',0,4,-4),o('重新測試',0,{delay:1,heavy:true}),r('增派專業人員',2,4,0)],['PERSONNEL']),
n('T18',3,'惡劣天候影響發射彩排',[o('等待改善',0,{delay:1}),o('替代測試設施',2),r('縮減彩排',0,4,-3)],['EXTERNAL']),
c('T23',3,'C14',1,'姿態控制系統異常',18,[fix('局部校驗',2,.40),fix('完整檢查',4,.15,1,true)]),
n('T24',3,'整體飛行模擬成果良好',[r('接受成果',0,4,2),r('進一步改善',2,4,5),staff('員工休息',0,0,-20,2)])];
// Shared component catalogue, preserving the official game IDs (C05 and C08 retired).
const names=window.MC_ENGINEERING_RULES.componentNames;
const components=[...new Set(events.filter(e=>e.component).map(e=>e.component))].sort().map(id=>{const es=events.filter(e=>e.component===id);return {id,name:names[id],projectId:es[0].projectId,group:es[0].group,testIds:es.map(e=>e.id)};});
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
window.MC_TESTING_EVENTS=freeze(events);window.MC_COMPONENTS=freeze(components);
})();
