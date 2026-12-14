MISSION CONTROL / STARSHIP FLIGHT 15
BUILD 03 — ENGINEERING（第二階段）

安裝：適用於已裝 Build 02 及 visual-polish.css 的專案。
1. 備份目前專案。把本 ZIP 的 css、js 資料夾合併到原網站資料夾。
   覆蓋 js/game-state.js、js/planning.js（僅工程交接及引擎接入變更）。
   新增 js/engineering-events.js、js/engineering-engine.js、js/engineering-ui.js、css/engineering.css。
   不覆蓋 index.html、config.js、app.js、main.css、planning.css、visual-polish.css 或 assets。
2. 在既有 index.html 的 <head>，搜尋：
   <script defer src="js/game-state.js"></script>
   將這一行替換成以下五行（原 planning.js、app.js 保持在這些 script 後面）：
   <link rel="stylesheet" href="css/engineering.css">
   <script defer src="js/engineering-events.js"></script>
   <script defer src="js/engineering-engine.js"></script>
   <script defer src="js/game-state.js"></script>
   <script defer src="js/engineering-ui.js"></script>
   不要重複載入 game-state.js；保留原 config.js 和其他 CSS。
3. 儲存，開啟 index.html，Ctrl+F5。首頁與原動畫素材不變。
   START → ENTER GAME → 配置預算 → CONFIRM PLAN，進入 Day 06。

遊玩：
- 工程依序四項，各原定十天。每項第十天顯示平均效率、疲勞與 R 結算。
- 事件日 A/B/C 可反覆選擇，CONFIRM CHOICE 後才執行並記錄當日。
- 非事件日 NEXT DAY；每次確認前日期不前進。補工直接跳日，不新增事件。
- 可查看部件異常、員工效果有效日及全部歷史。初選及最終選擇均記錄。
- AI 尚未串接，保持 OFFLINE、6 次額度；不會製造假回覆。
- 四項工程完成後進入測試交接畫面。測試事件、低 R 潛在風險等留 Build 04，
  發射及結算留後續批次。本批沒有套用最終測試風險乘數。

資料來源：2026-12-14《事件庫與飛行故障判定》pp.1–7、11–13，及《美術與介面設計規格》p.4；較舊第一二階段文件未被修訂的規則沿用。
工程原定事件日、固定類別名額、條件加權抽取、D0/D1/D2、S05 B、E17/E21 互斥、
可靠度、補工、可選改善及異常保留全部依新規格。
未指定操作方式：採每次確認推進一個原定工程日，例行日也以按鈕推進；目前只保存在記憶體，重新整理會清空。

檔案職責：
 engineering-events.js  — 41 個事件及 123 個選項資料（文字、效果、費用、風險）
 engineering-engine.js  — 抽取、有效期限、每日紀錄、工程結算與風險保存
 engineering-ui.js      — 工程與交接畫面、操作、歷史對話框
 engineering.css        — 工程畫面專用樣式，保留前階段與首頁外觀
 game-state.js          — 原共用狀態新增工程引擎
 planning.js            — 原計畫流程的工程交接呼叫
 tests/engineering.test.cjs — Node.js 遊戲引擎測試，可選擇複製 tests 資料夾後執行：
   node tests/engineering.test.cjs

驗證：1100 局引擎測試通過、實際覆蓋 41 個事件及 123 個選項。
內嵌 Chromium 測試 1440×900、1280×720、1920×1080，完整遊玩至測試交接及重新開局。
環境限制：本次無法直接存取 file:// 或 localhost，瀏覽器測試採相同檔案內嵌執行；
未直接驗證使用者本機修改版與 GitHub Pages 部署。遊戲數值平衡仍待人工試玩。
