MISSION CONTROL / BUILD 07 — AI 決策顧問與任務檢討
=====================================================
本包接續 Build 06，保留前四階段運算、Build 05.1 飛行節奏及原美術。

1. 將本包的 css、js、server 合併到原專案；START_AI.bat 放在 index.html 同一層。
   js/game-state.js、engineering-ui.js、testing-ui.js、debrief-ui.js 覆蓋。
   不要覆蓋你自己的首頁、圖片、flight-engine.js 或 flight-ui.js。
   tests 可選擇複製（僅開發驗證）。若已有 .gitignore，將本包規則合併，不直接覆蓋。
2. index.html 搜尋：
   <script defer src="js/game-state.js"></script>
   替換為：
   <link rel="stylesheet" href="css/ai.css">
   <script defer src="js/ai-config.js"></script>
   <script defer src="js/ai-engine.js"></script>
   <script defer src="js/ai-client.js"></script>
   <script defer src="js/ai-ui.js"></script>
   <script defer src="js/game-state.js"></script>
   原有所有其他標籤保留，尤其 flight-engine.js 及 debrief-engine.js。
3. Windows 安裝 Python 3.10 以上（如已有就不用安裝）。雙擊 START_AI.bat。
   依終端機提示貼上你自己的 OpenAI API key，再按 Enter。輸入不會顯示、不存檔。
   若沒有自動開啟瀏覽器，手動開 http://127.0.0.1:8765/ 。黑色終端機視窗須保持開啟。
   直接雙擊 index.html 可以離線遊玩，但 AI 不會運作。
   預設 API 模型 gpt-5.4-mini，可於 PowerShell 設 $env:OPENAI_MODEL='其他支援 Structured Outputs 的模型' 再執行 .\START_AI.bat。
   注意 ChatGPT 訂閱不等於 API 點數。API 請求可能收費；結算免費指不占遊戲額度。
4. 工程／測試階段使用 ASK AI，確認有效回答才扣額度；可繼續原遊戲不等待。
   若已前進至下一天或返回首頁，舊回覆不再採用、不扣遊戲額度（API 本身可能仍已計費）。
   結算點 GENERATE REVIEW，成功後本局重用該份結果，不占六次諮詢額度。
   真實 API 無效、逾時或沒額度，不阻擋遊戲。

遠端部署（選用；本次未部署或實測）
- GitHub Pages 只放前端 index.html、assets、css、js；不要放金鑰，尤其不可寫入 ai-config.js。
- 需要獨立支援 HTTPS 的 Python 後端，將 server/ai_server.py 部署到該服務。
  後端啟動命令 python server/ai_server.py，無需額外 pip 套件。
  環境變數：MC_PUBLIC=1；OPENAI_API_KEY=你的金鑰；MC_ORIGIN=https://你的帳號.github.io（僅 origin，不含 repo 路徑）；MC_ACCESS_CODE=至少12字元的私人隨機通行碼；PORT=平台提供的埠（預設8765）。
  OPENAI_MODEL 預設 gpt-5.4-mini；MC_MAX_REQUESTS 預設100（每個後端程序重啟會重置，含失敗的上游請求）。
  將前端 js/ai-config.js endpoint 改成 https://你的後端網址/api/ai，通行碼由使用者當場輸入，不放進 GitHub。
  MC_PUBLIC=1 不提供靜態檔案，只提供 /health 與 /api/ai，限制 Origin、通行碼、請求大小、同時呼叫及程序呼叫總量。
  注意 CORS 與前端每局6次並非真正的帳戶級防濫用；此設計是小組／老師封閉測試，公開多人使用應加入真正身分驗證、持久化額度及使用監控。

技術說明
- AI 只讀已發生的事件、員工紀錄、工程狀態、部件風險、當前選項及歷史對話；不傳未來事件排程或飛行抽籤。
- AI 回覆為結構化 JSON。選項須合法，依據 ID 須存在。數值顯示直接從遊戲引擎資料讀取；模型敘述禁止阿拉伯數字。
- 這不是完整語意正確性驗證，模型仍有可能誤解因果或使用不正確的中文數量描述；請以遊戲引擎實際數值為準。
- API 請求 store=false；玩家的問題及遊戲紀錄仍會傳送給 OpenAI，不要輸入敏感個資。
- 目前只使用測試替身驗證 API 格式、UI 與錯誤情境，未使用你的金鑰呼叫真正 API；本機瀏覽器與遠端部署未驗證。
- 測試：合併後可跑 node tests/ai.test.cjs、python tests/test_ai_server.py。瀏覽器驗證使用內嵌頁面與模擬傳輸。
- 教學頁舊文字若仍是「約 90 秒」，可自行改成「約 2 分半（異常決策時延長）」，不影響任何運算。
