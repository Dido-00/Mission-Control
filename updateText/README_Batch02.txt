Mission Control — 第二批次 / 第一階段 Planning

1. 保留你自己現有的專案與 assets、index.html、main.css、app.js、config.js。
2. 將本更新包的 js/game-state.js、js/planning.js、css/planning.css 複製到現有專案的同名資料夾。
3. 在現有 index.html 搜尋 <script defer src="js/app.js"></script>，只將這一段替換為：
<link rel="stylesheet" href="css/planning.css">
<script defer src="js/game-state.js"></script>
<script defer src="js/planning.js"></script>
<script defer src="js/app.js"></script>

注意：planning.js 必須在 app.js 前面；不要刪掉原本的 config.js 或 main.css。
4. 儲存，開啟原本 index.html，Ctrl+F5。START → ENTER GAME。

規則：第一階段配置不可超過100，三項必選，選擇不扣款；確認才扣款並直接進 Day06。後續事件可負債。初始疲勞20%，核心員工20。工程預算 B=90/98，不等於實際可靠度；測試乘數只記錄不提前套用。

新增檔案：game-state.js 管理實際規則及狀態；planning.js 管理第一階段及第二階段交接畫面；planning.css 控制管理畫面。初選不進入正式 state；確認後可用瀏覽器 F12 Console 的 MC_GAME.getState() 讀取快照。重新 START 建立新局；重新整理不保留舊局。後續工程事件將在第三批次加入，目前不模擬。未修改首頁、素材、動畫。
