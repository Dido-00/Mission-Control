(()=>{'use strict';
const config=window.MC_AI_CONFIG;let accessCode='',wake=null,lastHealthy=0;
function endpoint(){return new URL(config.endpoint,location.href);}
function warmup(){
 if(location.protocol==='file:')return Promise.resolve(false);
 if(Date.now()-lastHealthy<60000)return Promise.resolve(true);
 if(wake)return wake;
 const url=new URL('/health',endpoint());const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),config.wakeTimeoutMs||80000);
 wake=(async()=>{try{const res=await fetch(url,{signal:controller.signal,cache:'no-store'});const data=await res.json();if(res.ok&&data.ok===true){lastHealthy=Date.now();return true;}return false;}catch{return false;}finally{clearTimeout(timer);wake=null;}})();return wake;
}
async function request(payload){
 if(location.protocol==='file:')throw Error('請用 START_AI.bat 開啟網站，不能直接以檔案模式使用 AI。');
 const url=endpoint();if(url.origin!==location.origin&&url.protocol!=='https:')throw Error('遠端 AI 後端必須使用 HTTPS。');
 if(url.origin!==location.origin&&!accessCode){accessCode=window.prompt('請輸入老師／小組提供的 AI 後端通行碼（不是 API 金鑰）')||'';if(!accessCode)throw Error('未提供通行碼，仍可繼續遊戲。');}
 // Keep the cold-start wait separate from the provider's 75s timeout. The server may retry an invalid generated reply once, within its call cap.
 if(url.origin!==location.origin)await warmup();
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),config.timeoutMs);
 try{
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...(accessCode?{'X-MC-Access':accessCode}:{})},body:JSON.stringify(payload),signal:controller.signal,cache:'no-store'});
  let result;try{result=await res.json();}catch{if(res.status===502||res.status===503||res.status===504)throw Error('AI 後端暫未就緒或服務異常，請稍後重試。');throw Error('AI 後端回應格式不正確，請檢查部署版本。');}
  if(!res.ok){if(res.status===401)accessCode='';throw Error(result.error||`AI 服務錯誤（HTTP ${res.status}），請稍後重試。`);}
  if(!result||!result.reply)throw Error('AI 後端未提供有效回覆。');return result.reply;
 }catch(e){if(e.name==='AbortError')throw Error('AI 回覆逾時，可稍後重試。');if(e instanceof TypeError)throw Error('無法連線 AI 後端（網路、休眠或 CORS），可稍後重試。');throw e;}finally{clearTimeout(timer);}
}
window.MC_AI_CLIENT=Object.freeze({request,warmup});})();
