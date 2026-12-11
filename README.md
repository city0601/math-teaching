# 獺獺老師的數學教室

國小一上～國中九下數學互動教學網站（純靜態 HTML/CSS/JS，不需要後端、不需要安裝套件）。

## 內容
| 頁面 | 檔案 | 說明 |
|---|---|---|
| 教室入口 | `index.html` | 可點的教室插圖，每一區有介紹、每日小故事 |
| 圖解概念館 | `concepts.html` | 61 個單元、261 個核心概念（國中可拖曳圖上的點）；改數字、換題目、按「下一步」看算式長出來，可開語音 |
| 單元測驗 | `quiz.html` | 每單元 20 題選擇題（每次重新出題），交卷看分數與解析，錯題連到圖解 |
| 數學練習場 | `practice.html` | 20 種（國小 12、國中 8）60 秒快問快答，銅／銀／金／鑽石／大師等級 |
| 邏輯推理 | `logic.html` | 大小圈、誰高誰矮、誰說的是真話、幾 A 幾 B |
| 我的成績 | `me.html` | 看過的概念、最高分、星星（存在瀏覽器 localStorage） |

教學內容在 `js/content-g1.js`～`content-g6.js`，圖解小工具在 `js/widgets.js`。

## 本機打開
直接雙擊 `index.html` 即可；或在這個資料夾執行：

```powershell
python -m http.server 7790
```

再開 http://localhost:7790

## 放到 GitHub Pages
1. 在 GitHub 建一個新的 repository（例如 `math-teaching`）。
2. 在這個資料夾：
   ```powershell
   git init
   git add .
   git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/math-teaching.git
   git push -u origin main
   ```
3. GitHub repo → Settings → Pages → Source 選 `main` / `/ (root)`，幾分鐘後網址是 `https://<你的帳號>.github.io/math-teaching/`。
