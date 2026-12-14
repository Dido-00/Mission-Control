MISSION CONTROL / STARSHIP FLIGHT 15
BUILD 04 — TESTING（第三階段）

安裝：適用於已裝 Build 03 的專案。
1. 備份現有專案，把本 ZIP 內 css、js 資料夾合併到原網站資料夾。
   只覆蓋 js/game-state.js、js/engineering-ui.js（新增測試引擎與階段交接）。
   新增 js/testing-events.js、js/testing-engine.js、js/testing-ui.js、css/testing.css。
   不覆蓋 index.html、assets、config.js、app.js、planning.js、engineering-engine.js、engineering-events.js 或先前 CSS。
2. 在原 index.html 的 <head> 搜尋以下兩行：
   <script defer src="js/game-state.js"></script>
   <script defer src="js/engineering-ui.js"></script>
   替換成以下六行：
   <link rel="stylesheet" href="css/testing.css">
   <script defer src="js/testing-events.js"></script>
   <script defer src="js/testing-engine.js"></script>
   <script defer src="js/game-state.js"></script>
   <script defer src="js/engineering-ui.js"></script>
   <script defer src="js/testing-ui.js"></script>
   保留其前的 engineering-events.js、engineering-engine.js，及其後的 planning.js、app.js。
3. Ctrl+S、Ctrl+F5。完成四項工程後直接進入第三階段。

操作：每組5個原定測試日，第2/4天事件，第5天結算；例行日按 NEXT DAY。
- 24 個候選事件、72 個選項，每局6次事件。優先已知未解決部件，再低R潛在風險，再一般隨機事件。
- 同組優先按P降序、R2升序；無優先時從合法事件組合均勻抽取，至少1個部件事件。
- 部件已排除不重新生成該模式，C11隔熱瓦兩模式全局互斥。未入選的風險保留。
- P₀、P、最終預估P分開，已計算異常風險直接繼承。一般部件P由Rfinal計算。測試預算乘數只在GO鎖定一次。
- 初選不花費、不推進時間；確認才執行。人力加時、R直接修正、費用、事件延期與跨日員工狀態依規格。
- 每組結算一次；第1組追加檢查需指定工程1或2。
- 最終表格可上下捲動查看全部14個部件；NO-GO一次緊急檢修，花費5、延期2天、指定P×0.5。
- GO FOR LAUNCH 鎖定 finalRisks 並進入發射交接（尚未抽飛行結果）。AI離線、不扣諮詢額度。

實作選擇：規格未定案的細節如下，非新增正式遊戲規則：
1. 低R潛在風險：均勻選合法的部件，再均勻選合法模式；若無合法新部件，略過並記錄 LATENT_SKIPPED，不重複生成。
2. 第5天完整複檢（C）視為大量人力；追加檢查（B）暫不視為大量人力，待試玩確認。
3. 緊急檢修暫固定延期2天，不加人力延期（原規格尚未定案）。本版無完全失效必要部件，故不加入強制修復流程。
4. 非事件日按鈕推進，日期沿用前版，重新整理重置。預先選定的組內事件ID不在介面揭露；未來AI接入須過濾內部排程。

測試：Node.js 1100局完整工程＋測試流程，24個事件、72個選項均執行到；檢查工期、金額、風險乘數、重複操作、員工加時、事件互斥及跨階段保留。
選擇複製 tests 後可在專案根目錄執行 node tests/testing.test.cjs。
Chromium 使用同一HTML及CSS/JS內嵌載入，測試1440×900、1280×720、1920×1080完整流程至發射交接及重新開局。
環境不允許直接開啟 file://，未驗證使用者本機及GitHub Pages，遊戲平衡仍需人工試玩。

來源：2026/12/14《事件庫與飛行故障判定》pp.8–14、18；《美術與介面設計規格》p.4；未修訂事項沿用12/13《第三階段遊戲機制》。
