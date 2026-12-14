MISSION CONTROL / STARSHIP FLIGHT 15
BUILD 05 — LAUNCH & FLIGHT（第四階段）

安裝（需已安裝 Build 04）：
1. 備份現有專案。把 ZIP 中 css、js、assets 資料夾合併進原專案。
   覆蓋 js/game-state.js、js/testing-ui.js；新增 js/flight-engine.js、js/flight-ui.js、css/flight.css、assets/mc-world-map.svg。
   其餘檔案及所有既有圖片均保留。本更新包不含 index.html。
2. 在 index.html 的 <head> 找到以下三行：
   <script defer src="js/game-state.js"></script>
   <script defer src="js/engineering-ui.js"></script>
   <script defer src="js/testing-ui.js"></script>
   替換成：
   <link rel="stylesheet" href="css/flight.css">
   <script defer src="js/flight-engine.js"></script>
   <script defer src="js/game-state.js"></script>
   <script defer src="js/engineering-ui.js"></script>
   <script defer src="js/testing-ui.js"></script>
   <script defer src="js/flight-ui.js"></script>
   保留原本其他 link/script，尤其 testing-engine.js 必須在 flight-engine.js 之前。
3. Ctrl+S，Ctrl+F5。前三階段照原操作，最後 GO FOR LAUNCH 即開始5秒倒數及飛行。

正式玩法：正常90秒；無暫停、加速或AI。倒數0–5、升空5–10、分離10–14、助推器返回14–22、地圖22–70（46秒部署）、再入70–80、回收80–90。CP 0/14/20/34/46/70/88秒。按最新規格逐部件抽一次故障，再按條件機率及有效時間窗安排；不在畫面重繪時抽籤；未揭露排程不進公開遊戲狀態。先處理當刻故障再判定CP；分離後兩飛行器各自累計紅點，>=3不可撤銷保護，下個適用CP終止。黃色不加紅點；相關雙黃失敗。通訊異常顯示 noSignal.png 並保留估計地圖，結果重建需標記。部署為二元判定；數字0–26僅動畫。異常時可用有效 GO/NO-GO 視窗10秒，不暫停；每任務一次（Heavy無視窗），無效GO不提供。結果已完成不撤銷。

介面：黑底，原像素素材，不加 SpaceX Logo。上層影像、下層2D地圖、兩側共用欄、底部遙測。世界地圖由本機 Natural Earth low resolution 地理資料轉成 SVG，路線為虛構示意，不代表實際軌道；速度/高度/方位及引擎點火僅裝飾。T±以實際模擬秒數（T+0=升空）顯示。部件故障發生時點在有效窗中均勻抽取。正常結果畫面保留原2秒時窗，Heavy成功5張各0.4秒，Ship成功10張各0.2秒；待試玩調整，未更動CP時點。提早終止後播放約2秒墜毀圖。

結束後只顯示三項任務結果及HOME，正式第五階段董事會評分、個人AI檢討尚未加入。遊戲資料保留供下個批次使用。

程式：flight-engine.js 管判定與機率；flight-ui.js 管影像、地圖、遙測及視窗；flight.css 管外觀。game-state.js 只加入 flight 引擎介面；testing-ui.js 只加入正式發射交接。舊圖片請保持原始檔名，特別是 noSignal.png、clude1–4.png、starshipT1–10.png。

驗證：選擇性複製 tests/flight.test.cjs 後可在專案根目錄執行 node tests/flight.test.cjs。已執行300局全流程與確定性故障案例。Chromium 內嵌 CSS/JS/素材測試三種桌面解析度，透過測試時鐘跳過等待，固定無故障展示分支。環境封鎖 file:// 與本機HTTP，尚未驗證使用者本機及 GitHub Pages 部署。正式遊戲沒有快轉功能。

規格：12/14《事件庫與飛行故障判定》pp.14–17、18；《美術與介面設計規格》pp.5–6；12/13第四五階段規格未被修訂的部分。
