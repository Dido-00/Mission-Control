Mission Control — Build 05.1 flight pacing patch
適用於已安裝 Build 05 的專案。只覆蓋 js/flight-engine.js、js/flight-ui.js、css/flight.css，不需修改 index.html、game-state.js 或圖片。tests/flight.test.cjs 為新版自動測試，可選擇覆蓋。

1. 基本播放 151 秒（不含異常決策額外慢速）；任務時計仍為原本 0–90 模擬秒，CP、故障有效窗、機率、抽取次數、任務成功條件不變。
2. launch1–4 每張 1.5 秒，launch5 3.5 秒；Heavy 成功 5 張共 7.5 秒；Ship 成功 10 張共 15 秒；再入 4 張共 15 秒；一般提早終止共 3 秒，CP-06 終止共 15 秒。通訊中斷或提早終止可能打斷原圖片。
3. 黃色警告且尚可執行的任務出現醒目的中央異常通知，正常速度的一半（接近檢查點時自動更慢）並給足 15 秒；GO 不維修，NO-GO 取消該任務，逾時預設 GO。若出現新的致命故障，視窗自動關閉，仍依原保護規則。
4. 切到背景分頁、畫面暫停更新時不消耗反應時間。此為自動保護操作時間，不提供玩家手動暫停或加速。
5. clude3/clude4 圖檔順序未改，使用者自行交換檔名。建議先將 clude3.png 更名為 temp.png，clude4.png 改 clude3.png，temp.png 改 clude4.png。
6. 使用原始 14 部件機率及判定條件，失敗原因補充部件名稱。

測試：Node 300 局完整流程、決策及特殊故障案例，10,000 局固定各部件 3% 的同種子比較（全 GO 或逾時預設 GO）新舊結果相同；Chromium 內嵌測試用測試時鐘驗證近 CP-06 警告、15 秒反應窗、NO-GO、launch5 停留及全程結束。尚未驗證使用者本機實際完整頁面或 GitHub Pages 部署。
