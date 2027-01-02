# 🏝️ 國中自然自主學習四學模式數位教學島嶼 — 系統架構說明書（ARCHITECTURE.md）

> **文件版本**：v2.1（四大支柱 59 單元 × 科學史 50 本經典 × 素養 40 題會考模擬 × AI 探究彩漫全體系）  
> **最後更新**：2026-12-28  
> **作者與維護**：臺中市大雅國中 林永祥老師（`9502@tyjh.tc.edu.tw`）  
> **線上網頁版架構說明書**：https://otterlin.github.io/bio7-srl-hub/architecture.html  
> **主要線上入口**：[🧬 生物總入口](https://otterlin.github.io/bio7-srl-hub/) ｜ [⚛️ 理化總入口](https://otterlin.github.io/phychem-srl-hub/) ｜ [🌍 地科總入口](https://otterlin.github.io/earth-srl-hub/) ｜ [🛠️ 創客總入口](https://otterlin.github.io/maker-srl-hub/)

---

## 1. 系統願景與核心規模總覽

本系統為一套針對 **臺灣 108 課綱（國中自然第一～六冊 ＋ 創客數位製造課程）** 所建置的**免伺服器（Serverless）、零外部依賴（Zero-Fetch）、雙軌評量（紙本 OMR ＋ 手機掃碼）** 自主學習數位教學生態系，完整支援公開授課的 **「說課 → 觀課 → 議課」** 與課堂 **「學生自學 → 組內共學 → 組間互學 → 教師導學」四學模式**。

| 系統支柱 / 共享引擎 | 核心規模 | 託管儲存庫與線上入口 |
| :--- | :--- | :--- |
| **🧬 國中生物總入口** | 七上 Ch1～Ch6（15 單元）＋ 七下 Ch1～Ch5（19 單元）＝ **34 單元** | `otterlin/bio7-srl-hub`<br>https://otterlin.github.io/bio7-srl-hub/ |
| **⚛️ 國中理化總入口** | 自然第三～六冊（八上 6 ＋ 八下 5 ＋ 九上 3 ＋ 九下 2）＝ **16 單元** | `otterlin/phychem-srl-hub`<br>https://otterlin.github.io/phychem-srl-hub/ |
| **🌍 地球科學總入口** | 九上 Ch5～Ch7（3 單元）＋ 九下 Ch3～Ch4（2 單元）＝ **5 單元** | `otterlin/earth-srl-hub`<br>https://otterlin.github.io/earth-srl-hub/ |
| **🛠️ 創客與生活科技總入口** | 3D 列印、雷射切割設計、Onshape 3D 繪圖、Onshape 雷切繪圖 ＝ **4 專題** | `otterlin/maker-srl-hub`<br>https://otterlin.github.io/maker-srl-hub/ |
| **🔬 互動原理模擬實驗室** | 全站 **59 / 59 單元** HTML5 Canvas 即時動畫物理／生物／地科／創客模擬引擎 | `phychem-srl-hub/sim-lab/`<br>https://otterlin.github.io/phychem-srl-hub/sim-lab/ |
| **🖥️ 線上互動網頁簡報** | 全站 **59 / 59 單元** 10～12 頁簡報（定標、四學計時、迷思翻牌、內嵌模擬、畫筆） | `phychem-srl-hub/slides/`<br>https://otterlin.github.io/phychem-srl-hub/slides/ |
| **📷 十分鐘測驗＆6-Bit OMR** | **59 單元** 118 份嚴格 `1p` A4 PDF ＋ 鏡頭光學讀卡 ＋ 手機掃碼測驗 | `bio7-srl-hub/omr-scanner/`<br>https://otterlin.github.io/bio7-srl-hub/omr-scanner/ |
| **🧩 素養題＆40題模擬試卷館** | **59 單元素養題（177 題＋59 開放規準）** ＋ **33 大章節 40 題模擬考（1,320 題）** ＋ 184 份 PDF ＋ 7-Bit OMR | `phychem-srl-hub/literacy/`<br>https://otterlin.github.io/phychem-srl-hub/literacy/ |
| **📜 科學史探索館（50 本經典）** | 物理 15 ＋ 化學 7 ＋ 生物 18 ＋ 地科 10 ＝ **50 書・150 問答・150 判斷題** ＋ 50 頁理論形成 4 格彩漫排程 ＋ 雲端後台 | `bio7-srl-hub/history/`<br>https://otterlin.github.io/bio7-srl-hub/history/ |
| **📖 皮倫特星球探究式對話彩漫** | 自然 1 上第 1～2 章 8 單元 × **8 頁角色性格深度探究（64 頁／256 格）** | `otterlin/bio7-inquiry-comics`<br>https://otterlin.github.io/bio7-inquiry-comics/ |
| **🧰 可重用自動化技能包** | `science-srl-lesson-kit` v2.0（15 檔，含腳本、雙模板、PDF 零溢頁驗證與原子部署） | https://otterlin.github.io/reaction-lesson-hub/downloads/science-srl-lesson-kit.zip |

---

## 2. 整體微前端與跨島拓撲架構

全站採用 **靜態微前端多儲存庫架構（Static Micro-Frontend Multi-Repo on GitHub Pages）**，由 4 座領域總入口作為路由樞紐，透過統一頂部導覽列 `#island-return-nav`（全站 122+ 頁面全面植入）雙向串聯所有單元實驗室、公開課入口網與 6 大共享教學引擎。

```mermaid
flowchart TD
    USER["👩‍🏫 教師 / 👨‍🎓 學生（手機・平板・筆電・教室投影）"]

    subgraph HUBS["🏝️ 四大領域總入口（GitHub Pages 靜態託管）"]
        BIO["🧬 bio7-srl-hub<br/>生物 34 單元（#01–#36）"]
        PHY["⚛️ phychem-srl-hub<br/>理化 16 單元（#37–#50）"]
        EARTH["🌍 earth-srl-hub<br/>地科 5 單元（#51–#55）"]
        MAKER["🛠️ maker-srl-hub<br/>創客 4 專題（#56–#59）"]
    end

    subgraph ENGINES["⚙️ 六大跨領域共享教學與評量引擎"]
        SIM["🔬 sim-lab/<br/>59 套 Canvas 原理模擬"]
        SLIDE["🖥️ slides/<br/>59 單元互動網頁簡報"]
        OMR6["📷 omr-scanner/<br/>6-Bit 十分鐘 OMR 讀卡＋掃碼"]
        LIT["🧩 literacy/<br/>59 素養題＋33 章 40 題模擬＋7-Bit OMR"]
        HIST["📜 history/<br/>50 本科學史經典＋50 頁理論形成彩漫"]
        COMIC["📖 bio7-inquiry-comics<br/>皮倫特星球 8 頁探究彩漫 (64p)"]
    end

    subgraph UNITS["📦 59 單元標準旗艦套件（每單元雙入口＋紙本 PDF）"]
        ULAB["🧪 <slug>-lab/<br/>五次實驗數據＋3 關排序＋8 格 SVG 填圖"]
        UPORTAL["📋 <slug>-lesson-hub/<br/>說觀議課文件下載＋線上議課牆＋教師 QR"]
        UDOCS["📄 零溢頁 Word/PDF<br/>1p 簽到・2p AI 彩漫學習單・1p 測驗卷"]
    end

    subgraph CLOUD["☁️ 免伺服器雲端資料層（Google Workspace）"]
        GAS["Google Apps Script Web App<br/>（統一四工作表 Code.gs）"]
        GSHEET["Google Sheets 教師個人試算表<br/>作答明細・錯題誘答・學生診斷・班級總覽"]
    end

    USER --> HUBS
    BIO <--> PHY
    PHY <--> EARTH
    EARTH <--> MAKER
    HUBS --> ENGINES
    HUBS --> UNITS
    ULAB -. "?api= 自動綁定 POST" .-> GAS
    OMR6 -. "6-Bit 讀卡 / 線上作答 POST" .-> GAS
    LIT -. "7-Bit 讀卡 / 40題模擬 POST" .-> GAS
    HIST -. "50 書古今判斷 / 10題挑戰 POST" .-> GAS
    GAS --> GSHEET
```

---

## 3. 核心技術設計原則

### 3.1 零外部請求（Zero-Fetch）與跨環境容錯設計
在臺灣國中小實務教學環境中，學生常透過 **LINE 內建瀏覽器、行動 WebView、學校防毒代理或離線本機 `file://`** 開啟網頁。傳統 `fetch('./data/xxx.json')` 在這些環境極易觸發 CORS 阻擋或相對路徑 `Failed to parse URL` 錯誤。

因此本系統全面採用 **Zero-Fetch 靜態資料包架構**：
- 所有大型題庫、模擬器引擎、簡報資料、科學史 50 書與彩漫腳本均編譯為標準 `<script src="./*_data.js"></script>` 並掛載至 `window.*` 全域命名空間（例如 `window.SCIENCE_HISTORY_PHYSICS`、`window.LITERACY_CATALOG`、`window.INQUIRY_8P_UNITS`）。
- 靜態資產載入輔以 `getAssetBase()` 自動偵測 `http/https/file:` 協議並提供 GitHub Pages 絕對 HTTPS 保底網址。
- 零前端建置工具鏈依賴（無需 npm / Webpack / React 打包），單頁 HTML＋模組 JS 即開即用、啟動毫秒級完成。

### 3.2 永久主鍵鎖定與 6-Bit / 7-Bit OMR 光學讀卡系統
全站 59 單元以 **`omrId`（`#01`～`#59`）與 `slug`** 作為永久不變主鍵，強綁定紙本 PDF 檔名、條碼位元與線上深連結：

| 讀卡系統 | 編碼位元與容量 | 光學定位與幾何演算法 | 適用題型與相容性 |
| :--- | :--- | :--- | :--- |
| **十分鐘測驗讀卡**<br>(`omr-scanner/`) | **6-Bit 單元碼**（`32, 16, 8, 4, 2, 1`，上限 `#63`；目前用 `#01`～`#59`，保留 `#60`～`#63`） | 四角黑方塊定位 ＋ 透視變換矩陣（Homography）＋ 灰階塗黑閾值比對 | 5 題選擇題＋座號十位/個位；新增 `bit 32` 位於舊卡純白空白座標 `(1135, 235)`，**舊 `#01`～`#30` 紙本卡 100% 向下相容** |
| **素養＆40題模擬讀卡**<br>(`literacy/omr.html`) | **7-Bit 雙模式碼**（`bit 0` 模式位：`0`＝單元素養 / `1`＝40 題模擬；`bit 1..6` 試卷編號 `1～63`） | 依外框長寬比自動區分「3 題素養卡（橫條）」與「40 題模擬卡（全頁）」＋ Homography 校正 | 59 單元素養卡（3 題 PISA）＋ 33 大章節 40 題會考模擬卡（含 EP/ID/ED 三向度即時診斷） |

### 3.3 單一標準單元套件結構（59 單元一致規格）
每個教學單元於本機資料夾與線上站點皆維持標準 5 層結構：
1. **`01_教案說課`**：45 分鐘自主學習四學模式教案、說課稿、公開觀課流程報告（Word + PDF）。
2. **`02_觀課議課簽到`**：**嚴格 `1p` A4 零溢頁觀課簽到單**、課後議課提綱。
3. **`03_簡報`**：原創圖解 `.pptx` ＋ 線上互動網頁簡報（`slides/?unit=<slug>`）。
4. **`04_漫畫學習單與測驗卷`**：
   - **嚴格 `2p` 雙面 A4 AI 日系彩漫任務學習單**（學生版＋教師參考答案版，全站 59/59 完封）。
   - **嚴格 `1p` A4 十分鐘測驗卷與解答**（內建 6-Bit OMR 畫卡區與手機掃碼 QR Code）。
   - **嚴格 `2p` 單元素養題卷與解答規準**（PISA EP/ID/ED 三向度＋5/2/0 分 CER 開放評分規準）。
5. **`05_互動網頁與後端`**：
   - `<slug>-lab/`：五次實作數據探究登錄 ＋ 嚴格 3 關因果排序遊戲 ＋ 深色 8 格科學 SVG 填圖測驗（含錯題統計與 CSV 匯出）。
   - `<slug>-lesson-hub/`：公開授課入口網、線上議課建議表、回饋牆與 ⚙️ 教師免設定 QR 派發中心。

---

## 4. 無伺服器雲端資料流架構（Google Apps Script × Google Sheets）

系統不集中存放任何師生個資於第三方資料庫，而是讓每位授課教師擁有**完全自主掌控的 Google 試算表**。

```mermaid
sequenceDiagram
    actor T as 👩‍🏫 教師
    participant GS as 📊 教師 Google Sheet + Code.gs
    participant HUB as 🏝️ 總入口 / 專區網頁
    actor S as 👨‍🎓 學生手機 / 平板

    T->>GS: 1. 貼上 Code.gs 並部署為 Web App（權限：所有人 Anyone）
    GS-->>T: 取得專屬 /exec 網址
    T->>HUB: 2. 貼上網址 → 一鍵產生「帶 ?api= 參數的免設定 QR Code」
    S->>HUB: 3. 掃描 QR Code（自動解析 ?api= 並持久化至 localStorage）
    S->>HUB: 4. 完成實驗室 / 10分鐘測驗 / 40題模擬 / 科學史判斷題
    HUB->>GS: 5. POST text/plain JSON（mode: no-cors，免預檢零阻塞）
    GS->>GS: 6. LockService 防併發衝突 → 自動建立並重算 4 張分析工作表
    T->>HUB: 7. 隨時點選「即時摘要」或直接開啟 Google Sheet 檢視全班迷思
    HUB->>GS: GET ?action=summary
    GS-->>HUB: 回傳 JSON（總人次、各科正確率、全班最易迷思 Top 5）
```

### 四大標準化 GAS 後端清單
| 後端檔案 | 適用子系統 | 自動生成之 4 張分析工作表 |
| :--- | :--- | :--- |
| `omr-scanner/Code.gs` | 59 單元十分鐘測驗＋6-Bit OMR | `測驗作答明細`、`各題錯題與誘答統計`、`學生診斷與個人表現`、`班級單元達標總覽` |
| `literacy/Code.gs` | 59 素養題＋33 章 40 題模擬＋7-Bit OMR | `素養與模擬考作答明細`、`各題錯題與誘答診斷`、`PISA素養三向度能力分析`、`班級章節達標總覽` |
| `history/Code.gs` | 科學史探索館 50 本經典＋跨時代 10 題挑戰 | `科學史作答明細`、`50書概念理解統計`、`學生探索進度總表`、`四大學科達標總覽` |
| 各單元 `Code.gs` | 公開課單元實驗室＋議課建議表 | `實驗探究數據`、`排序與填圖測驗`、`線上議課回饋`、`班級學習總覽` |

---

## 5. 科學史探索館與 AI 彩漫雙產線架構

### 5.1 科學史探索館（`bio7-srl-hub/history/`）模組分層
```text
bio7-srl-hub/history/
├── index.html                  # 主互動應用（5 領域頁籤、時間軸、彩漫牆、10題挑戰、GAS 後台 Modal）
├── phy_history_data.js         # ⚙️ 物理 15 本經典（#01–#15，45 問答＋45 判斷題）
├── chem_history_data.js        # 🧪 化學 7 本經典（#16–#22，21 問答＋21 判斷題）
├── bio_history_data.js         # 🌱 生物 18 本經典（#23–#40，54 問答＋54 判斷題）
├── earth_history_data.js       # 🌏 地科 10 本經典（#41–#50，30 問答＋30 判斷題）
├── history_comics_scripts.js   # 🎨 全 50 書「理論形成 4 格彩漫」分鏡腳本與 Wave H1–H5 狀態表
├── Code.gs                     # ☁️ 科學史專用四工作表 Google Apps Script 後端
└── comics/                     # 🖼️ 50 頁 864×1152 全彩 PNG（自動排程分批入庫，imgReady 自動切換）
```

### 5.2 AI 彩漫自動排程接力管線
受限於繪圖模型之 5 小時與每週總配額機制，系統建置「**單次出圖省配額（Single-Shot Quota Rule）＋ 逐頁視覺檢核 ＋ 原子部署 ＋ 排程自串接**」自動化管線：
1. **皮倫特星球 8 頁深度探究彩漫（`otterlin/bio7-inquiry-comics`）**：
   - 全 8 單元 × 8 頁＝**64 頁（256 格）**，目前已上線 **`61 / 64`（95.3%）**，已排程 `2026-12-30 11:27` 完封最後 3 頁並編譯 64 頁全彩合輯 PDF。
2. **科學史理論形成 4 格彩漫（`bio7-srl-hub/history/comics/`）**：
   - 全 **50 本經典＝50 頁（200 格）**，全 50 頁分鏡劇本已上線（`?view=comics`），已排程 `2026-12-30 11:55` 起依 **Wave H1（生物核心 10）→ H2（生物 8＋化學 2）→ H3（化學 5＋物理 5）→ H4（物理 10）→ H5（地科 10）** 每 5 小時自動接力完封。

---

## 6. 品管驗證與免 Git 原子部署管線（CI/CD）

為避免單機 `git.exe` 環境依賴與反覆推送觸發多次 GitHub Actions 建置，全站部署一律採用 **Python ＋ GitHub CLI（`gh auth token`）＋ GitHub Git Data API 原子提交管線**：

```mermaid
flowchart LR
    A["1. 本機產出<br/>HTML / JS / PDF / PNG"] --> B["2. 自動品管驗證<br/>node --check 零語法錯<br/>Word COM 零溢頁<br/>read_file 視覺檢核"]
    B --> C["3. Git Data API 原子提交<br/>git/blobs → git/trees<br/>→ git/commits → PATCH refs"]
    C --> D["4. GitHub Pages 建置<br/>輪詢 actions/runs<br/>等待 conclusion=success"]
    D --> E["5. 線上即時驗收<br/>GET ?v=timestamp<br/>全端點確認 HTTP 200"]
    E --> F["6. 強制同步文件<br/>更新 HANDOFF.md<br/>紀錄 Commit SHA 與統計"]
```

### 關鍵品管與維護鐵律（詳見 [`AGENTS.md`](./AGENTS.md) 與 [`HANDOFF.md`](./HANDOFF.md)）
1. **主鍵永久鎖定**：`#01`～`#59` 之 OMR 卡碼與 `slug` 永不更動；新擴充單元一律由 `#60` 遞增（上限 `#63`）。
2. **禁止濫建儲存庫**：新單元一律依學科託管於既有的 4 座總入口儲存庫子路徑（`<slug>-lab/`、`<slug>-lesson-hub/`），根目錄皆附 `.nojekyll`。
3. **修改必驗**：凡修改 HTML `<script>` 或 `.js` / `.gs` 必通過 `node --check`；凡產出 Word 必經 Word COM 轉 PDF 驗證零溢頁（簽到單 `1p`、雙面學習單 `2p`、十分鐘測驗卷 `1p`）。
4. **全站一致性**：所有網頁皆具統一頂部跨島返回頁籤 `#island-return-nav` 與統一頁尾署名（`作者：臺中市大雅國中林永祥老師｜信箱：9502@tyjh.tc.edu.tw`）。
5. **交接文件強同步**：凡任何實質變動，結束前必同步更新 [`HANDOFF.md`](./HANDOFF.md) 之統計數據、檔案地圖、待辦進度與 Changelog。

---

## 7. 本機工作區關鍵目錄地圖

```text
d:\教學島嶼\自主學習教案\
├── AGENTS.md                                       # 工作區常駐開發規範（強制同步 HANDOFF）
├── ARCHITECTURE.md                                 # 📘 本系統架構說明書（全站技術藍圖）
├── HANDOFF.md                                      # 📋 專案即時交接總表、59 單元對照與變更日誌
├── 科學史理論形成彩漫_50書課本對齊腳本與排程總表.md # 🎨 50 本科學史理論形成彩漫排程總表
├── 七上生物15單元_108自然課綱學習內容對照表.xlsx # 📊 七上生物 15 單元 × 108 課綱對照 Excel
├── bio7-srl-hub\                                   # 🧬 生物總入口 + omr-scanner/ + history/ + architecture.html
├── phychem-srl-hub\                                # ⚛️ 理化總入口 + sim-lab/ + slides/ + literacy/
├── earth-srl-hub\                                  # 🌍 地球科學總入口 + 5 單元子目錄
├── maker-srl-hub\                                  # 🛠️ 創客總入口 + 4 專題子目錄
├── literacy\                                       # 🧩 素養題與 33 章 40 題模擬試卷源檔與 184 份 PDF
├── .agents\skills\science-srl-lesson-kit\          # 🧰 可重用公開課教案自動化技能包 v2.0
└── <59 個標準單元教學資料夾>\                       # 📦 各單元完整公開課文件、彩漫學習單、測驗與網頁
```
