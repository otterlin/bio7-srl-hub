# 🏝️ 國中自然自主學習四學模式數位教學島嶼（旗艦總庫 `bio7-srl-hub`）

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%20HTTP%20200-10b981?style=for-the-badge)](https://otterlin.github.io/bio7-srl-hub/)
[![Units](https://img.shields.io/badge/核心教學單元-59%20單元全滿貫-2563eb?style=for-the-badge)](https://otterlin.github.io/bio7-srl-hub/)
[![History](https://img.shields.io/badge/科學史探索館-50%20經典%20150%20題-f59e0b?style=for-the-badge)](https://otterlin.github.io/bio7-srl-hub/history/)

> **作者**：臺中市大雅國中 林永祥老師（`9502@tyjh.tc.edu.tw`）  
> **課程對齊**：臺灣 108 課綱國中自然第一～六冊（生物・理化・地球科學）＋ 創客數位製造課程（3D 列印・雷射切割・Onshape）

---

## 📘 系統架構與文件導覽
- **🏛️ 全站系統架構說明書（GitHub Markdown 版）**：[`ARCHITECTURE.md`](./ARCHITECTURE.md)
- **🌐 全站系統架構說明書（線上視覺化網頁版）**：https://otterlin.github.io/bio7-srl-hub/architecture.html
- **📋 專案交接總表與變更日誌**：[`HANDOFF.md`](./HANDOFF.md)
- **🎨 科學史 50 頁理論形成彩漫腳本與排程總表**：[`科學史理論形成彩漫_50書課本對齊腳本與排程總表.md`](./科學史理論形成彩漫_50書課本對齊腳本與排程總表.md)

---

## 🌐 四大領域總入口與六大共享教學引擎

| 系統名稱 | 規模與核心功能 | 線上直達連結 |
| :--- | :--- | :--- |
| **🧬 國中生物總入口** | 七上＋七下共 **34 單元**（零缺口完封・學生／教師公開課雙模式） | https://otterlin.github.io/bio7-srl-hub/ |
| **⚛️ 國中理化總入口** | 自然第三～六冊共 **16 單元**（八上～九下零缺口完封） | https://otterlin.github.io/phychem-srl-hub/ |
| **🌍 地球科學總入口** | 九上 Ch5～Ch7 ＋ 九下 Ch3～Ch4 共 **5 單元** | https://otterlin.github.io/earth-srl-hub/ |
| **🛠️ 創客課程總入口** | 3D 列印・雷射切割・Onshape 3D 繪圖・Onshape 雷切繪圖共 **4 專題** | https://otterlin.github.io/maker-srl-hub/ |
| **🔬 互動原理模擬實驗室** | 全站 **59 / 59 單元** HTML5 Canvas 即時動畫原理模擬 | https://otterlin.github.io/phychem-srl-hub/sim-lab/ |
| **🖥️ 線上互動網頁簡報** | 全站 **59 / 59 單元** 互動簡報（定標・計時・翻牌・內嵌模擬・畫筆） | https://otterlin.github.io/phychem-srl-hub/slides/ |
| **📷 十分鐘測驗＆6-Bit OMR** | **59 單元** 118 份 `1p` PDF ＋ 鏡頭讀卡 ＋ 手機掃碼測驗 ＋ 雲端後台 | https://otterlin.github.io/bio7-srl-hub/omr-scanner/ |
| **🧩 素養題＆40題模擬試卷館** | **59 單元素養題（177 題）** ＋ **33 大章節 40 題模擬考（1,320 題）** ＋ 7-Bit OMR | https://otterlin.github.io/phychem-srl-hub/literacy/ |
| **📜 科學史探索館（50 經典）** | 物理 15・化學 7・生物 18・地科 10（**150 問答・150 判斷題・50 頁理論形成彩漫牆** ＋ 四表 GAS 後台） | https://otterlin.github.io/bio7-srl-hub/history/ |
| **📖 皮倫特星球探究式對話彩漫** | 自然 1 上前兩章 8 單元 × 8 頁深度探究（64 頁／256 格） | https://otterlin.github.io/bio7-inquiry-comics/ |

---

## ⚙️ 核心架構特色
- **Zero-Fetch 零外部依賴架構**：全站題庫與模擬資料採純靜態 `.js` 打包，相容手機 LINE WebView、GitHub Pages 與離線本機開啟。
- **教師專屬免伺服器雲端收集**：提供標準化四工作表 `Code.gs`，支援 `?api=...` QR Code 免設定一鍵綁定教師個人 Google 試算表。
- **嚴格零溢頁紙本品管**：全站簽到單 `1p`、雙面 AI 日系彩漫任務學習單 `2p`（59/59 完封）、十分鐘測驗卷與解答 `1p`。
- **可重用自動化技能包**：[`science-srl-lesson-kit.zip`](https://otterlin.github.io/reaction-lesson-hub/downloads/science-srl-lesson-kit.zip)（v2.0）。
