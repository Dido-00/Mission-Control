# Mission Control / Starship Flight 15 — v9.0

繁體中文、桌面優先的虛構航太任務管理與人機協作模擬，非 SpaceX 或 NASA 官方遊戲，也不預測真實任務。五階段：計畫（5 天）、工程（40 天）、測試（15 天）、發射與飛行、任務結算。發射日為 DAY 60 + 累積延期；實際飛行依原有節奏播放，正常約 151 秒，異常可能不同。6 次有效 AI 諮詢共用，結算檢討不扣此額度；AI 不影響遊戲能否完成。

## 部署與本機
- GitHub Pages：保留 index.html、assets/、css/、js/，以 main 分支網站根目錄發布。v9.0 的 index.html 帶版本查詢字串避免舊快取。
- Render：Python Web Service，啟動命令 `python server/ai_server.py`，`MC_PUBLIC=1`，`MC_ORIGIN` 使用 GitHub Pages 的完整 origin（不含路徑、尾斜線；主機名稱小寫），`MC_ACCESS_CODE` 至少 12 字元，`OPENAI_API_KEY` 只存在後端，`OPENAI_MODEL` 及 `MC_MAX_REQUESTS` 沿用目前設定。服務網址設定在 `js/ai-config.js`；不要將 API Key 放入 GitHub。Render 上的 `/health` 不消耗模型額度。
- Windows 本機：雙擊 START_AI.bat，輸入 API Key 或直接 Enter 進入離線模式；瀏覽器將開啟本機網站。localhost/127.0.0.1 使用本機後端。其他來源（含 GitHub Pages）使用既有 Render HTTPS 後端；首次詢問仍為原通行碼提示框。
- Render 免費服務可能休眠；首頁背景喚醒不扣模型額度。AI 失敗、通行碼取消或額度耗盡仍可玩。後端目前限制同時兩請求，忙碌時手動重試；伺服器重啟會重置全站 API 請求計數，這不是持久化計費限制。

## 參考資料
- SpaceX Starship: https://www.spacex.com/vehicles/starship/
- SpaceX Launches: https://www.spacex.com/launches
- Morethan3D SPACESHIP-S9: https://morethan3d.com/product/spacecraft-and-rockets/spaceships/spaceship-s9/
- YouTube 任務直播（使用者提供時間點）: https://www.youtube.com/watch?v=b9rQXkmgkdA&t=84210s
- NASA Events: https://www.nasa.gov/events/

首頁背景及其他素材來源／公開使用授權仍待逐一確認；參考資料不代表授權。YouTube 直播標題未獨立核實。原美術檔案全部保留。

## v8.1 首頁動態字體
- 僅更新首頁：Anybody 900（Google Fonts，連網載入；失敗時使用本機粗體），四行 SVG 個別字形伸縮與彈簧回彈。
- START 位置與星艦白煙轉場保留；按下 START 即停止字形動畫，回首頁時重新啟用。參考資料靠右對齊。
- 未修改遊戲規則、事件、AI 設定或後端。需先完整套用 v8.0，再覆蓋 v8.1 更新檔。

## v8.2 整合與 AI 穩定性
- 測試結算維持原規則：Group 1 可選工程 1 或 2；Group 2 固定工程 3；Group 3 固定工程 4。追加檢查只改善工程 R（上限 100%），不直接降低已登錄異常 P。最後的 NO-GO 緊急檢修才可指定部件，全局一次。結算新增實際 R、費用與延期預覽。
- 最後測試日、發射準備、緊急檢修和發射統一 DAY 60＋累積延期，無額外一天。
- AI 資料包含更多引擎計算值、結算選項與歷史摘要；去除重複的大型歷史資料；兩端接受引擎數字的一至三位小數四捨五入；檢討字數不再硬性限制。仍核對引用、方案、段落及數字（僅數值核對，非語意正確性保證）。
- 休眠喚醒未成功時不送模型請求，不自動重送付費請求；保留原通行碼、6 次有效諮詢與離線遊戲。Render `/health` 成功時顯示 `version: 8.2`。更新 server/ai_server.py 後需確認 Render 重新部署。環境變數不變。
- 不調整事件庫、故障機率、飛行節奏、董事會評分、首頁美術；不新增彩蛋。

## v9.0 正式繳交版
- 發射 HUD、任務紀錄及結算歷史共用模擬 T+ 任務時間（正常結束 T+01:48:10），非真實任務時刻。右下顯示原引擎時間進度百分比；提前終止時保留當下進度。異常決策仍顯示實際秒數。
- 點火示意跟隨像素動畫檔名；通訊失效顯示 NO DATA。引擎亮燈數量為美術示意，不代表實際引擎遙測或故障判定。
- 結尾轉場由獨立模組處理，保留現有 ending-transition CSS、JS、素材與 index.html 引用。
- 前端為 v9.0，AI 後端沿用 v8.2（/health 的版本仍為 8.2），不需變更環境變數。
- 不調整核心玩法、機率、事件、董事會評分、AI 額度、首頁美術；小彩蛋延後。
- 公開 GitHub 時不要上傳 API Key、.env 或私密設定。
