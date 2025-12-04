# 大學生作業 Deadline 管理系統（前端版）

這個專案是一個簡單的「大學生作業 Deadline 管理系統」，主要功能：

- 新增 / 編輯 / 刪除作業
- 依課程名稱分類與篩選
- 依截止日期 / 優先程度 / 建立時間排序
- 顯示截止日剩餘天數與顏色提醒（逾期 / 3 天內 / 一週內）
- 使用 localStorage 儲存資料（不需後端即可運作）

> 課堂作業如果需要「使用 vibe coding 建立 Flask + SQLite 版本」，可以參考 prompt.txt，
> 使用相同需求讓 vibe coding 幫你產生後端程式碼，再把前端整合進去。

---

## 如何在本機端執行

1. 下載或解壓縮本專案。
2. 直接用瀏覽器開啟 `index.html` 即可使用（不需要安裝任何套件）。

---

## 如何部署到 GitHub Pages（建議當作「程式部署網址」）

1. 在 GitHub 建立一個新的 repository，例如：

   - 名稱：`deadline-manager`（可自訂）

2. 將本專案的檔案全部上傳到該 repository。

3. 在 GitHub 頁面中，進入：

   - `Settings` → `Pages`
   - Source 選擇：`Deploy from a branch`
   - Branch：選 `main` / `master`，Folder 選 `/ (root)`，然後按 **Save**

4. 等待數十秒後，GitHub Pages 會產生一個網址，格式通常為：

   - `https://<your-username>.github.io/<repo-name>/`

   例如：`https://dixonhii.github.io/deadline-manager/`

5. 這個網址就可以拿來當作作業要求的「程式部署網址」。

---

## 檔案說明

- `index.html`：主頁面，引用 `style.css` 與 `app.js`
- `style.css`：版面與顏色設定
- `app.js`：主要邏輯（新增 / 編輯 / 刪除 / 排序 / 篩選 / localStorage）
- `prompt.txt`：給 vibe coding 使用的完整 Prompt
- `report.txt`：作業報告內容範例（程式部署網址說明、遇到的問題與解法、vibe coding 心得）

你可以依照自己的實際狀況修改 `report.txt` 後再交作業。
