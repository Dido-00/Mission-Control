Mission Control / Build 06 — 第五階段任務結算
適用：已完成 Build 05.1（151 秒飛行、15 秒異常決策）。

安裝：將 css/、js/、tests/ 合併到現有網站；只新增檔案，不覆蓋前四階段或圖片。
在 index.html 找到：
<script defer src="js/flight-ui.js"></script>
於其後新增：
<link rel="stylesheet" href="css/debrief.css">
<script defer src="js/debrief-engine.js"></script>
<script defer src="js/debrief-ui.js"></script>
原本 planning.js、app.js 及其他載入順序保留。儲存，Ctrl+F5，完成飛行即可進入報告。

規則：依 12/13 第四五階段與 AI 遊戲機制、12/14 事件庫與美術規格。
任務 20 分/項；財務 max(0,20-2*max(0,-funds))；工期 max(0,20-3*delayDays)；總分向下取整。
S 95–100、A 85–94、B 61–84、C 0–60。固定評語沿用原文。
任務總評價獨立於管理分數；失敗、取消與未執行不計任務分。AI 採納率不計分。

實作細節：未解決／仍緩解中統計 unresolved、unprocessed、mitigated，排除 treated、resolved、normal_repaired。
AI 未串接：有效諮詢 0 次時顯示 AI NOT CONSULTED，採納率 N/A；下階段實作一次免費 AI 檢討。
結果圖片沿用既有檔案；衛星失敗/未完成沒有專用圖，顯示飛行代表圖及明確文字，不顯示部署成功圖。
新增 MISSION HISTORY 按鈕，可選擇閱讀現有任務紀錄（不改狀態、不扣額度）。HOME 沿用原本重置流程。

測試：合併後執行 node tests/debrief.test.cjs（2,392 評分組合、300 局完整引擎流程、採納率與重置）；另已執行 Build 05.1 原測試。
瀏覽器：內嵌 Chromium 1440×900、1280×720、1920×1080；測試用引擎跳至飛行完成，並驗證三張圖片、報告、歷史視窗、返回首頁與重置。file:// 受測試環境政策阻擋，未驗證使用者本機或 GitHub Pages。
