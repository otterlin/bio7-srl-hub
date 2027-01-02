/* ============================================================================
 * Bilingual ZH-Hant <-> English Engine (i18n_en.js)
 * Zero-dependency, 100% offline, lossless WeakMap toggle, cross-island sync
 * Author: Teacher Yung-Hsiang Lin, Daya Junior High School, Taichung City
 * License: CC BY-NC-SA 4.0
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SRL_I18N_BOOTED__) return;
  window.__SRL_I18N_BOOTED__ = true;

  var STORAGE_KEY = 'srl_site_lang';
  var origText = new WeakMap();
  var origAttrs = new WeakMap();
  var currentLang = 'zh';
  var isApplying = false;
  var observer = null;
  var pendingTimer = null;

  // --------------------------------------------------------------------------
  // 1. Exact UI, Navigation, Dual-Island Gateway & 59-Unit Titles Dictionary
  // --------------------------------------------------------------------------
  var EXACT_MAP = {
    // Top Cross-Island Navigation
    '🧬 國中生物總入口（11 章 34 單元大滿貫）': '🧬 Junior High Biology Hub (11 Ch · 34 Units)',
    '🧬 國中生物總入口 (34單元)': '🧬 Biology Hub (34 Units)',
    '🧬 生物入口': '🧬 Biology',
    '⚛️ 國中理化總入口（第3～6冊全滿貫 16 單元）': '⚛️ Physics & Chemistry Hub (Books 3–6 · 16 Units)',
    '⚛️ 理化總入口 (16單元)': '⚛️ Physics & Chem (16 Units)',
    '⚗️ 理化入口': '⚗️ Physics & Chem',
    '🌍 地球科學總入口（第5～6冊 5 單元）': '🌍 Earth Science Hub (Books 5–6 · 5 Units)',
    '🌍 地球科學總入口 (5單元)': '🌍 Earth Science (5 Units)',
    '🌍 地科入口': '🌍 Earth Science',
    '🛠️ 創客課程（4專題）': '🛠️ Maker & Tech (4 Projects)',
    '🛠️ 創客課程（4專題＋創意雷切工坊）': '🛠️ Maker & Tech (4 Projects + Laser Studio)',
    '🛠️ 創客入口': '🛠️ Maker & Tech',
    '🔬 互動原理模擬 (59單元)': '🔬 Interactive Simulators (59 Units)',
    '🧪 59單元模擬器': '🧪 59 Simulators',
    '🖥️ 互動簡報 (59單元)': '🖥️ Interactive Slides (59 Units)',
    '📊 59單元簡報': '📊 59 Slide Decks',
    '📷 59單元 OMR診斷': '📷 59-Unit OMR Diagnostics',
    '📝 十分鐘測驗': '📝 10-Min Quiz',
    '🧩 素養＆40題模擬': '🧩 Literacy & 40-Q Mocks',
    '📷 40題 OMR 讀卡': '📷 40-Q OMR Scanner',
    '📖 探究式對話彩漫': '📖 Inquiry Comics',
    '⚡ 素養搶答大作戰': '⚡ Live Quiz Battle',
    '⚡ 素養搶答大作戰 (191場)': '⚡ Live Quiz Battle (191 Arenas)',
    '📜 科學史探索館 (50書)': '📜 History of Science (50 Classics)',
    '🏝️ 皮倫特探險群島': '🏝️ Pierent 3D Archipelago',
    '🏝️ 國中自然科自主學習四學模式數位教學島嶼': '🏝️ Junior High STEM Self-Regulated Learning (4-Step SRL) Digital Islands',
    '📂 展開／收合島嶼導覽': '📂 Toggle Island Menu',

    // Dual-Island Gateway (Student Explorer Island vs. Teacher Lighthouse Island)
    '🏝️ 學生探索島（純淨自主學習端）': '🏝️ Student Explorer Island (Clean SRL Mode)',
    '🏰 教師燈塔島（公開授課與備課端）': '🏰 Teacher Lighthouse Island (Lesson Prep & Observation)',
    '⛵ 目前停泊於學生探索島': '⛵ Currently Docked at Student Explorer Island',
    '🔐 登島輸入 PIN（提示：0928）➔': '🔐 Enter Lighthouse PIN (Hint: 0928) ➔',
    '雙島分流': 'Dual Islands',
    '🔑 教師燈塔島驗證 PIN 碼提示：0928（教師節）': '🔑 Teacher Lighthouse PIN Hint: 0928 (Teachers\' Day)',
    '🔑 教師登島驗證 PIN 碼提示：0928（教師節）': '🔑 Teacher PIN Hint: 0928 (Teachers\' Day)',
    '← 返回學生探索島': '← Back to Student Explorer Island',
    '🔒 鎖定並登出教師島': '🔒 Lock & Sign Out',
    '🔓 立即解鎖教師燈塔島': '🔓 Unlock Teacher Lighthouse Island',
    '🏰 教師燈塔島通行驗證': '🏰 Teacher Lighthouse PIN Verification',
    '🔑 PIN 碼提示：0928（教師節）': '🔑 PIN Hint: 0928 (Teachers\' Day)',

    // Hero & QR
    '📱 生物一碼通': '📱 Biology One-Scan',
    '📱 理化一碼通': '📱 Phys/Chem One-Scan',
    '📱 地科一碼通': '📱 Earth Sci One-Scan',
    '📱 創客一碼通': '📱 Maker One-Scan',
    '點擊放大全螢幕投影': 'Click for Fullscreen Projection',
    '🔗 複製網址': '🔗 Copy Link',
    '📋 複製連結': '📋 Copy Link',
    '🚀 直接開啟': '🚀 Open Directly',
    '✕ 關閉': '✕ Close',
    '關閉': 'Close',
    '🟢 已上線': '🟢 Live',
    '🛠️ 擴充規劃': '🛠️ Planned',
    '📱 QR': '📱 QR',

    // Main Hub Titles & Hero Tags & Dual-Island Subtitles
    '🏝️ 國中生物自主學習總入口網（11 章 34 單元全學年大滿貫）': '🏝️ Junior High Biology SRL Hub (11 Chapters · 34 Units)',
    '🧬 國中生物自主學習總入口網（七上～七下・11 章 34 單元大滿貫）': '🧬 Junior High Biology SRL Hub (Grade 7 · 11 Chapters · 34 Units)',
    '⚛️ 國中理化自主學習總入口網（八上～九下・第3～6冊大滿貫）': '⚛️ Junior High Physics & Chemistry SRL Hub (Grades 8–9 · 16 Units)',
    '🌍 國中地球科學自主學習總入口網（九上～九下・地科全滿貫）': '🌍 Junior High Earth Science SRL Hub (Grade 9 · 5 Units)',
    '🌍 國中地球科學自主學習總入口網（九上～九下・5 單元全滿貫）': '🌍 Junior High Earth Science SRL Hub (Grade 9 · 5 Units)',
    '🛠️ 創客與科技課程自主學習總入口網（Maker & STEM Series）': '🛠️ Junior High Maker & Living Tech SRL Hub (Maker & STEM Series)',
    '🛠️ 國中創客與生活科技自主學習總入口網（4 大旗艦專題＋創意雷切工坊）': '🛠️ Junior High Maker & Living Tech SRL Hub (4 Flagship Projects + Laser Studio)',
    '🧩 全站素養題專區 ＆ 國中 33 大章節 40 題模擬試卷館': '🧩 Scientific Literacy Zone & 33-Chapter 40-Q Mock Exam Library',

    '🏆 108 課綱全冊零缺口｜自然第 1 冊（七上 Ch1～Ch6・15 單元）＋ 第 2 冊（七下 Ch1～Ch5・19 單元）• 自主學習四學模式': '🏆 Full Curriculum Coverage | Book 1 (G7 Sem 1 · 15 Units) + Book 2 (G7 Sem 2 · 19 Units) • 4-Step SRL',
    '🏆 自然第三～六冊（八上～九下理化全 4 冊）16 單元 100% 零缺口完封！• 自主學習四學模式總入口': '🏆 Science Books 3–6 (G8–G9 Physics & Chem) · All 16 Units 100% Live • 4-Step SRL Hub',
    '🏆 自然第五～六冊地球科學全篇（九上 Ch5～Ch7 ＋ 九下 Ch3～Ch4）5 單元 100% 零缺口完封！• 自主學習四學模式總入口': '🏆 Science Books 5–6 Earth Science (G9 Ch5–7 & Ch3–4) · All 5 Units Live • 4-Step SRL Hub',
    '🛠️ 國中創客 × 生活科技自主學習專題館｜數位製造 4 大旗艦（3D列印・雷射切割・Onshape 3D・Onshape 雷切）全面上線！': '🛠️ Junior High Maker & Living Tech SRL Hub | 4 Digital Fabrication Flagships Live!',

    '34 單元 5 步路徑・個人護照・錯題間隔複習・免登入零解答干擾': '34 Units · 5-Step SRL Path · Personal Passport · Spaced Review · Zero Answer Leaks',
    'PPTX・學習單＆測驗卷解答・OMR 讀卡・Google Sheet 綁定與雙 QR 派發': 'PPTX Slides · Answer Keys · OMR Scanner · Google Sheet Sync & Dual QR Dispatch',
    '第 3～6 冊 16 單元 5 步路徑・原理模擬・實驗室・素養題與 10 分測驗': 'Books 3–6 · 16 Units · 5-Step Path · Simulators · Labs · Literacy & 10-Min Quizzes',
    '16 單元 PPTX・教師解答 PDF・OMR 讀卡・Google Sheet 綁定與雙 QR 派發': '16-Unit PPTX · Teacher Key PDFs · OMR Scanner · Google Sheet Sync & Dual QR Dispatch',
    '地質・板塊・天文・天氣・氣候 5 單元 5 步自主路徑・原理模擬與素養測驗': 'Geology, Plates, Astronomy, Weather & Climate · 5 Units · Sims & Literacy Quizzes',
    '5 單元 PPTX・教師解答 PDF・OMR 讀卡・Google Sheet 綁定與雙 QR 派發': '5-Unit PPTX · Teacher Key PDFs · OMR Scanner · Google Sheet Sync & Dual QR Dispatch',
    '3D 列印・雷切・Onshape 4 大專題 ＋ 4 套參數化雷切線上實作工坊': '3D Printing, Laser Cutting, Onshape CAD (4 Projects) + 4 Parametric Laser Web Tools',
    '4 專題 PPTX・教師解答 PDF・OMR 讀卡・Google Sheet 綁定與雙 QR 派發': '4-Project PPTX · Teacher Key PDFs · OMR Scanner · Google Sheet Sync & Dual QR Dispatch',

    // Teacher Lighthouse Console Headings
    '🏰 教師燈塔島｜登島驗證閘門': '🏰 Teacher Lighthouse Island | PIN Verification Gate',
    '👨‍🏫 國中生物（34 單元）教師燈塔島｜公開授課・備課與派發控制台': '👨‍🏫 Biology (34 Units) Teacher Lighthouse | Lesson Prep & Dispatch Console',
    '👨‍🏫 國中理化（16 單元）教師燈塔島｜公開授課・備課與派發控制台': '👨‍🏫 Physics & Chem (16 Units) Teacher Lighthouse | Lesson Prep & Dispatch Console',
    '👨‍🏫 國中地球科學（5 單元）教師燈塔島｜公開授課・備課與派發控制台': '👨‍🏫 Earth Science (5 Units) Teacher Lighthouse | Lesson Prep & Dispatch Console',
    '👨‍🏫 國中創客課程（4 專題）教師燈塔島｜公開授課・備課與派發控制台': '👨‍🏫 Maker & Tech (4 Projects) Teacher Lighthouse | Lesson Prep & Dispatch Console',
    '☁️ 全站 Google Sheet（Apps Script）一鍵綁定中心': '☁️ Site-Wide Google Sheet (Apps Script) One-Click Sync Hub',
    '📱 派發純淨「學生探索島 QR Code」': '📱 Dispatch Clean "Student Explorer Island" QR Code',

    // Section Headings & Matrix Titles
    '📊 國中生物 11 章 34 單元（七上～七下全滿貫）｜四學自主學習與數位診斷總覽對照表': '📊 Junior High Biology (11 Chapters · 34 Units) | 4-Step SRL & Diagnostic Curriculum Matrix',
    '📊 自然第三～六冊（國中理化全 4 冊 16 單元大滿貫！）｜四學自主學習總覽對照表': '📊 Physics & Chemistry (Books 3–6 · 16 Units) | 4-Step SRL Curriculum Matrix',
    '📊 自然第五～六冊（國中地球科學全 5 單元大滿貫！）｜四學自主學習總覽對照表': '📊 Earth Science (Books 5–6 · 5 Units) | 4-Step SRL Curriculum Matrix',
    '📊 數位製造雙旗艦｜《3D 列印》×《雷射切割設計》核心知識對照總表': '📊 Digital Fabrication Flagships | 3D Printing × Laser Cutting Core Knowledge Matrix',
    '🌍 已上線旗艦地球科學單元': '🌍 Live Flagship Earth Science Units',
    '🛠️ 已上線創客旗艦專題': '🛠️ Live Flagship Maker Projects',
    '🗺️ 國中理化全冊擴充藍圖': '🗺️ Physics & Chemistry Expansion Roadmap',
    '🗺️ 創客課程後續主題擴充藍圖': '🗺️ Upcoming Maker Curriculum Roadmap',

    // Action Buttons & 5-Step SRL Path
    '🧪 互動實驗室': '🧪 Interactive Lab',
    '🔬 原理模擬': '🔬 Concept Sim',
    '🧩 素養題': '🧩 Literacy Quiz',
    '⚡ 搶答開房': '⚡ Quiz Battle',
    '⚡ 章節搶答 (4回)': '⚡ Chapter Battle (4 Rounds)',
    '🖥️ 互動簡報': '🖥️ Interactive Slides',
    '🧠 3關排序': '🧠 3-Stage Order',
    '🧠 4關排序': '🧠 4-Stage Order',
    '🩻 8格填圖': '🩻 8-Label Quiz',
    '📄 AI彩漫學習單': '📄 AI Comic Worksheet',
    '📄 學習單 PDF': '📄 Worksheet PDF',
    '📱 線上測驗': '📱 Online Quiz',
    '📝 紙本畫卡卷': '📝 Printable OMR Quiz',
    '🚀 線上素養作答': '🚀 Start Literacy Quiz',
    '🚀 線上 40 題模擬考': '🚀 Start 40-Q Mock Exam',
    '📄 試卷含畫卡 PDF': '📄 Quiz + OMR Sheet PDF',
    '📄 40題卷＋畫卡 PDF': '📄 40-Q + OMR PDF',
    '🔑 解答規準 PDF': '🔑 Key & Rubric PDF',
    '🔑 解答詳解 PDF': '🔑 Answer Key PDF',
    '🎞️ PPTX 簡報': '🎞️ PPTX Slides',
    '🌐 公開課入口': '🌐 Lesson Portal',
    '📷 OMR 讀卡': '📷 OMR Scanner',
    '🔬 MicroScope Studio': '🔬 MicroScope Studio',
    '① 簡報': '① Slides',
    '② 模擬': '② Sim',
    '③ 實驗室': '③ Lab',
    '④ 素養題': '④ Literacy',
    '⑤ 10分測驗': '⑤ 10-Min Quiz',

    // SRL Passport & Dashboard (Bio Hub)
    '📘 自主學習護照': '📘 SRL Learning Passport',
    '📌 本週建議任務卡': '📌 Weekly Mission Card',
    '🔁 錯題本與間隔複習': '🔁 Mistake Log & Spaced Review',
    '▶️ 繼續上次學習': '▶️ Continue Last Session',
    '🧹 清除本機紀錄': '🧹 Clear Local Progress',
    '建議自主學習路徑（5 步闖關）': 'Recommended 5-Step SRL Pathway',
    '尚未開始': 'Not Started',
    '進行中': 'In Progress',
    '已完成': 'Completed',

    // Filter Buttons & Chapter Filter Pills
    '🏝️ 全部 34 單元': '🏝️ All 34 Units',
    '全部 34 單元': 'All 34 Units',
    '📘 七上・第一冊 (15)': '📘 G7 Sem 1 · Book 1 (15)',
    '📗 七下・第二冊 (19)': '📗 G7 Sem 2 · Book 2 (19)',
    '📘 七上 (15)': '📘 G7 Sem 1 (15)',
    '📗 七下 (19)': '📗 G7 Sem 2 (19)',
    '📘 七上｜自然第 1 冊': '📘 G7 Sem 1 | Book 1',
    '📗 七下｜自然第 2 冊': '📗 G7 Sem 2 | Book 2',
    '🔍 Ch1 生命世界與科學方法 (1)': '🔍 Ch1 Life & Scientific Method (1)',
    '🔬 Ch2 生物體的組成 (3)': '🔬 Ch2 Cells & Organization (3)',
    '☀️ Ch3 生物體的營養 (3)': '☀️ Ch3 Nutrition & Enzymes (3)',
    '❤️ Ch4 生物體的運輸作用 (4)': '❤️ Ch4 Transport & Immunity (4)',
    '⚡ Ch5 生物體的協調作用 (3)': '⚡ Ch5 Coordination & Behavior (3)',
    '🌡️ Ch6 生物體的恆定 (1)': '🌡️ Ch6 Homeostasis (1)',
    '🌸 Ch1 生殖 (2)': '🌸 Ch1 Reproduction (2)',
    '🧬 Ch2 遺傳 (2)': '🧬 Ch2 Genetics & Biotech (2)',
    '🦖 Ch3 生物的演化與分類 (7)': '🦖 Ch3 Evolution & Taxonomy (7)',
    '🌍 Ch4 生物與環境 (6)': '🌍 Ch4 Ecology & Food Webs (6)',
    '🌿 Ch5 生物多樣性與保育 (2)': '🌿 Ch5 Biodiversity & Conservation (2)',
    '🧬 全部生物單元 (34)': '🧬 All Biology Units (34)',
    '📘 七上・第1冊完封 (15)': '📘 G7 Sem 1 · Book 1 (15)',
    '📗 七下・第2冊完封 (19)': '📗 G7 Sem 2 · Book 2 (19)',
    '⚛️ 全部理化單元 (16)': '⚛️ All Phys/Chem Units (16)',
    '全部 16 單元': 'All 16 Units',
    '📘 八上・第3冊完封 (6)': '📘 G8 Sem 1 · Book 3 (6)',
    '🧪 八下・第4冊完封 (5)': '🧪 G8 Sem 2 · Book 4 (5)',
    '⚡ 九上・第5冊完封 (3)': '⚡ G9 Sem 1 · Book 5 (3)',
    '🧲 九下・第6冊完封 (2)': '🧲 G9 Sem 2 · Book 6 (2)',
    '📘 八上第3冊 (6)': '📘 G8 Sem 1 Bk 3 (6)',
    '🧪 八下第4冊 (5)': '🧪 G8 Sem 2 Bk 4 (5)',
    '⚡ 九上第5冊 (3)': '⚡ G9 Sem 1 Bk 5 (3)',
    '🧲 九下第6冊 (2)': '🧲 G9 Sem 2 Bk 6 (2)',
    '📘 八上｜第 3 冊（Ch1～Ch6）': '📘 G8 Sem 1 | Book 3 (Ch1–Ch6)',
    '🧪 八下｜第 4 冊（Ch1～Ch6）': '🧪 G8 Sem 2 | Book 4 (Ch1–Ch6)',
    '⚡ 九年級｜第 5～6 冊（全冊零缺口）': '⚡ Grade 9 | Books 5–6 (100% Complete)',
    '⚖️ Ch1～2 測量與空氣 (2)': '⚖️ Ch1–2 Measurement & Air (2)',
    '🌊 Ch3 波動聲音 (1)': '🌊 Ch3 Waves & Sound (1)',
    '🔦 Ch4 光學 (1)': '🔦 Ch4 Optics (1)',
    '🔥 Ch5 溫度與熱 (1)': '🔥 Ch5 Heat & Temp (1)',
    '⚛️ Ch6 原子結構 (1)': '⚛️ Ch6 Atomic Structure (1)',
    '⚗️ Ch1～2 反應氧化還原 (1)': '⚗️ Ch1–2 Reactions & Redox (1)',
    '🍋 Ch3 電解質酸鹼鹽 (1)': '🍋 Ch3 Acids, Bases & Salts (1)',
    '⏱️ Ch4 速率與平衡 (1)': '⏱️ Ch4 Rates & Equilibrium (1)',
    '🧴 Ch5 有機化合物 (1)': '🧴 Ch5 Organic Chemistry (1)',
    '🏋️ Ch6 力與壓力 (1)': '🏋️ Ch6 Force & Pressure (1)',
    '🏎️ 九上 Ch1～2 直線與牛頓 (1)': '🏎️ G9S1 Ch1–2 Motion & Newton (1)',
    '🎢 九上 Ch3 功與能機械 (1)': '🎢 G9S1 Ch3 Work & Energy (1)',
    '⚡ 九上 Ch4 靜電與電路 (1)': '⚡ G9S1 Ch4 Electricity (1)',
    '🔋 九下 Ch1 電與生活 (1)': '🔋 G9S2 Ch1 Power & Electrochem (1)',
    '🧲 九下 Ch2 電與磁 (1)': '🧲 G9S2 Ch2 Electromagnetism (1)',
    '🌍 全部地科單元 (5)': '🌍 All Earth Sci Units (5)',
    '🌋 九上・第5冊地科完封 (3)': '🌋 G9 Sem 1 · Book 5 (3)',
    '🌦️ 九下・第6冊地科完封 (2)': '🌦️ G9 Sem 2 · Book 6 (2)',
    '🌍 九上～九下章節直達': '🌍 Grade 9 Chapter Quick-Jump',
    '🏞️ 九上 Ch5 水與陸地 (1)': '🏞️ G9S1 Ch5 Surface & Rocks (1)',
    '🌋 九上 Ch6 板塊與地震 (1)': '🌋 G9S1 Ch6 Plates & Quakes (1)',
    '🌌 九上 Ch7 探索宇宙 (1)': '🌌 G9S1 Ch7 Astronomy (1)',
    '🌦️ 九下 Ch3 多變天氣 (1)': '🌦️ G9S2 Ch3 Weather & Fronts (1)',
    '🌍 九下 Ch4 氣候變遷 (1)': '🌍 G9S2 Ch4 Climate Change (1)',
    '🛠️ 全部創客專題 (4 核心＋4 創意雷切實作＋2 藍圖)': '🛠️ All Maker Projects (4 Core + 4 Laser Tools + 2 Planned)',
    '🚀 核心旗艦單元 (4)': '🚀 Core Flagship Units (4)',
    '🏭 數位製造原理：3D列印 & 雷切 (2)': '🏭 Digital Fab: 3D Print & Laser (2)',
    '📐 Onshape 實戰繪圖：3D & 雷切 (2)': '📐 Onshape CAD: 3D & Laser (2)',
    '⚡ 創意雷切線上實作工坊 (4)': '⚡ Creative Laser Web Studio (4)',
    '🗺️ 規劃中創客主題 (2)': '🗺️ Planned Maker Topics (2)',
    '🛠️ 全部創客專題 (4)': '🛠️ All Maker Projects (4)',
    '全部 (59)': 'All (59)',
    '🧬 生物 (34)': '🧬 Biology (34)',
    '⚗️ 理化 (16)': '⚗️ Physics & Chem (16)',
    '🌍 地球科學 (5)': '🌍 Earth Science (5)',
    '🛠️ 創客課程 (4)': '🛠️ Maker & Tech (4)',
    '全部大章節 (33)': 'All Chapters (33)',
    '七上生物 (6)': 'G7 Sem 1 Bio (6)',
    '七下生物 (5)': 'G7 Sem 2 Bio (5)',
    '八上理化 (6)': 'G8 Sem 1 Phys/Chem (6)',
    '八下理化 (5)': 'G8 Sem 2 Phys/Chem (5)',
    '九上理化地科 (6)': 'G9 Sem 1 Phys/Earth (6)',
    '九下理化地科 (4)': 'G9 Sem 2 Phys/Earth (4)',
    '創客綜合 (1)': 'Maker Comprehensive (1)',

    // All 59 Unit Titles (Exact High-Craft STEM English)
    '🔍 生命現象、科學方法與顯微鏡操作': '🔍 Life Processes, Scientific Method & Microscopes',
    '🔬 細胞構造與細胞學說': '🔬 Cell Structure & Cell Theory',
    '💧 擴散作用與滲透作用（物質進出細胞）': '💧 Diffusion & Osmosis (Transport Across Membranes)',
    '🧱 生物體的組成層次（單細胞與多細胞生物）': '🧱 Levels of Organization (Unicellular & Multicellular)',
    '🧪 食物中的養分測定與酵素作用': '🧪 Nutrient Testing & Enzyme Activity',
    '☀️ 光合作用與葉片澱粉測定': '☀️ Photosynthesis & Leaf Starch Test',
    '🍔 人體的消化系統與酵素作用': '🍔 Human Digestive System & Enzymes',
    '🌿 植物的運輸作用與維管束': '🌿 Plant Transport & Vascular Bundles',
    '🪵 年輪如何形成（形成層・春材秋材）': '🪵 How Tree Rings Form (Cambium, Spring & Autumn Wood)',
    '❤️ 人體的循環系統與雙重循環': '❤️ Human Circulatory System & Double Circulation',
    '🛡️ 人體的三道防線與免疫反應': '🛡️ Three Lines of Defense & Immune Response',
    '⚡ 神經系統與反應時間測定': '⚡ Nervous System & Reaction Time Lab',
    '🧬 內分泌系統與血糖恆定調節': '🧬 Endocrine System & Blood Glucose Homeostasis',
    '🌻 動物行為與植物的感應（向性與膨壓運動）': '🌻 Animal Behavior & Plant Responses (Tropisms & Turgor)',
    '🌡️ 生物的恆定性（呼吸・體溫・排泄）': '🌡️ Homeostasis (Respiration, Thermoregulation & Excretion)',
    '🧬 細胞分裂與減數分裂': '🧬 Mitosis & Meiosis',
    '🌸 有性生殖與無性生殖': '🌸 Sexual & Asexual Reproduction',
    '🧬 孟德爾遺傳法則與人類遺傳': '🧬 Mendelian Genetics & Human Heredity',
    '🧪 突變、遺傳諮詢與生物科技': '🧪 Mutation, Genetic Counseling & Biotechnology',
    '🦖 演化與化石（天擇說・地層與年代）': '🦖 Evolution & Fossils (Natural Selection & Strata)',
    '🏷️ 生物的命名與分類階層': '🏷️ Biological Naming & Taxonomic Hierarchy',
    '🦠 原核生物界與原生生物界': '🦠 Monera (Prokaryotes) & Protista',
    '🍄 真菌界（酵母・黴菌・蕈類）': '🍄 Kingdom Fungi (Yeasts, Molds & Mushrooms)',
    '🌿 植物界（蘚苔・蕨・裸子・被子）': '🌿 Kingdom Plantae (Bryophytes, Ferns, Gymnosperms & Angiosperms)',
    '🦋 動物界－無脊椎動物（六大門）': '🦋 Kingdom Animalia — Invertebrates (6 Major Phyla)',
    '🦅 動物界－脊索動物門（五大脊椎）': '🦅 Kingdom Animalia — Chordates (5 Vertebrate Classes)',
    '🐾 族群的估算：抓放法與樣區採樣法': '🐾 Population Estimation: Mark-Recapture & Quadrat Sampling',
    '🌍 族群、群集、生態系與生物圈': '🌍 Population, Community, Ecosystem & Biosphere',
    '🤝 生物之間的交互關係（掠食・競爭・寄生・共生）': '🤝 Species Interactions (Predation, Competition, Parasitism & Symbiosis)',
    '🕸️ 食物鏈與食物網（交互作用與生物放大）': '🕸️ Food Chains, Food Webs & Biomagnification',
    '🔺 能量塔：能量流動與物質循環': '🔺 Energy Pyramid: Energy Flow & Matter Cycling',
    '🌊 生態系的類型（陸域與水域生態系）': '🌊 Types of Ecosystems (Terrestrial & Aquatic Biomes)',
    '🌿 生物多樣性、外來種危機與生態保育': '🌿 Biodiversity, Invasive Species & Conservation',
    '☠️ 生物放大作用（重金屬・農藥與食安）': '☠️ Biomagnification (Heavy Metals, Pesticides & Food Safety)',

    // 16 Physics & Chemistry Units
    '⚖️ 測量、密度與水溶液濃度': '⚖️ Measurement, Density & Aqueous Solution Concentration',
    '🫧 物質變化、混合物分離與空氣組成': '🫧 Changes of Matter, Mixture Separation & Air Composition',
    '🌊 波動與聲音（波速・三要素・回聲測距）': '🌊 Waves & Sound (Wave Speed, Pitch/Loudness/Timbre & Echoes)',
    '🔦 光學（反射・折射・透鏡成像與色散）': '🔦 Optics (Reflection, Refraction, Lenses & Dispersion)',
    '🔥 溫度與熱（溫標・比熱・相變與熱傳播）': '🔥 Temperature & Heat (Specific Heat, Phase Change & Heat Transfer)',
    '⚛️ 物質的基本結構（元素・週期表・原子與化學式）': '⚛️ Structure of Matter (Elements, Periodic Table, Atoms & Formulas)',
    '⚗️ 化學反應、莫耳計量與氧化還原': '⚗️ Chemical Reactions, Mole Stoichiometry & Redox',
    '🍋 電解質、酸鹼鹽與 pH 值中和滴定': '🍋 Electrolytes, Acids, Bases, Salts & pH Neutralization',
    '⏱️ 反應速率、碰撞學說與化學平衡': '⏱️ Reaction Rates, Collision Theory & Chemical Equilibrium',
    '🧴 有機化合物（烴・醇・酸・酯化・聚合物與皂化）': '🧴 Organic Compounds (Hydrocarbons, Alcohols, Acids, Esters, Polymers & Soap)',
    '🏋️ 力與平衡、摩擦力、大氣壓力與浮力': '🏋️ Force & Equilibrium, Friction, Atmospheric Pressure & Buoyancy',
    '🏎️ 直線運動、自由落體與牛頓三大定律': '🏎️ Linear Motion, Free Fall & Newton\'s Three Laws',
    '🎢 功、功率、力學能守恆與簡單機械': '🎢 Work, Power, Mechanical Energy Conservation & Simple Machines',
    '⚡ 靜電現象、歐姆定律與串並聯電路': '⚡ Electrostatics, Ohm\'s Law & Series/Parallel Circuits',
    '🔋 電功率、用電安全、鋅銅電池與電解電鍍': '🔋 Electric Power, Safety, Galvanic Cells & Electroplating',
    '🧲 磁場、電流磁效應、電動機與電磁感應': '🧲 Magnetic Fields, Electromagnetism, Motors & Induction',

    // 5 Earth Science Units
    '🏞️ 地表作用、岩石礦物與地質事件': '🏞️ Surface Processes, Rocks & Minerals, and Geologic History',
    '🌋 板塊運動、地震與臺灣地質構造': '🌋 Plate Tectonics, Earthquakes & Geology of Taiwan',
    '🌌 探索宇宙、太陽系與日月地相對運動': '🌌 Exploring the Universe, Solar System & Sun-Earth-Moon System',
    '🌦️ 大氣分層、氣壓風系、鋒面與天氣圖判讀': '🌦️ Atmosphere, Pressure & Wind Systems, Fronts & Weather Maps',
    '🌍 全球氣候變遷、聖嬰現象與永續發展': '🌍 Global Climate Change, El Niño & Sustainable Development',

    // 4 Maker Units
    '🛠️ 3D 列印全攻略（Onshape 建模・切片原理・FDM 與光固化）': '🛠️ Complete 3D Printing Guide (Onshape CAD, Slicing, FDM & Resin)',
    '🔥 雷射切割設計全攻略（2D 向量・Kerf 割縫補償・卡榫與防火安全）': '🔥 Laser Cutting Design Guide (2D Vectors, Kerf, Finger Joints & Safety)',
    '📐 Onshape 3D 繪圖與機構組裝實戰（馬克杯・凸輪模擬・608ZZ 陀螺）': '📐 Onshape 3D CAD & Assemblies (Mug, Cam Mate & 608ZZ Spinner)',
    '🦕 Onshape 雷切繪圖實戰（三角龍立體拼圖・點垂直斜面與 1:1 DXF）': '🦕 Onshape Laser CAD (3D Triceratops Puzzle & 1:1 DXF Export)',

    // Footer & Copyright
    '📜 完整版權與 CC 授權聲明': '📜 Full Copyright & CC License Notice',
    'CC BY-NC-SA 4.0（姓名標示－非商業性－相同方式分享）': 'CC BY-NC-SA 4.0 (Attribution-NonCommercial-ShareAlike)',

    // Literacy Tabs & Guide
    '🧩 59 單元素養題專區（生物・理化・地科・創客）': '🧩 59-Unit Literacy Sets (Bio · Phys/Chem · Earth · Maker)',
    '📝 國中 33 大章節 40 題會考模擬試卷館': '📝 33-Chapter 40-Question Mock Exam Library',
    '📖 108 素養命題原則 ＆ Google Sheet 收集設定': '📖 PISA Literacy Design & Google Sheet Sync Setup',
    '📷 開啟 7-Bit 素養＆40題 OMR 光學讀卡系統': '📷 Open 7-Bit Literacy & 40-Q OMR Scanner',
    '☁️ 綁定教師 Google Sheet 雲端收集': '☁️ Bind Teacher Google Sheet Cloud Sync',
    '⬇️ 下載 GAS 雲端後端 (Code.gs)': '⬇️ Download GAS Backend (Code.gs)',
    '💾 儲存並啟用連動': '💾 Save & Activate Sync',
    '🔍 連線測試': '🔍 Test Connection',
    '🗑️ 清除': '🗑️ Clear',

    // Section Headings
    '🚀 已上線旗艦生物單元': '🚀 Live Flagship Biology Units',
    '🚀 已上線旗艦理化單元': '🚀 Live Flagship Physics & Chemistry Units',
    '🚀 已上線旗艦地球科學單元': '🚀 Live Flagship Earth Science Units',
    '🚀 已上線旗艦創客專題': '🚀 Live Flagship Maker Projects',
    '⚡ 創意雷切線上實作工坊（Creative Laser Studio）': '⚡ Creative Laser Studio (Parametric Web Tools)',
    '⬇️ 下載技能包 v2.0 ZIP (74 KB)': '⬇️ Download Skill Kit v2.0 ZIP (74 KB)',
    '🧬 前往國中生物 34 單元大滿貫': '🧬 Go to Biology Hub (34 Units)',
    '⚛️ 前往國中理化 16 單元大滿貫': '⚛️ Go to Physics & Chemistry Hub (16 Units)',

    // Table Headers
    '冊別／單元': 'Book / Unit',
    '原創 AI 漫畫任務單': 'Original AI Comic Worksheet',
    '五次實作數據探究': '5-Trial Inquiry Data Lab',
    '4 關光路／推理排序': '4-Stage Causal Ordering',
    '3 關因果順序遊戲': '3-Stage Causal Ordering',
    '8 格向量填圖（錯題統計）': '8-Label SVG Quiz (Error Analytics)',
    '三大核心破解迷思': 'Top 3 Misconceptions Addressed',

    // Placeholders
    '搜尋單元名稱、章節、情境關鍵字…': 'Search unit, chapter, or scenario keywords…',
    '搜尋單元名稱、章節、關鍵字…': 'Search unit, chapter, or keywords…',
    '搜尋章節代碼 (如 B1-Ch3, P4-Ch6) 或主題…': 'Search chapter code (e.g. B1-Ch3, P4-Ch6) or topic…',
    '輸入 4 碼教師 PIN 碼（提示：0928）': 'Enter 4-digit Teacher PIN (Hint: 0928)',

    // History, Sim-Lab, Slides, OMR, Inquiry Comics, Island, Quiz Battle, Theater UI
    '📜 科學史探索館｜《科學家的第一手筆記》': '📜 History of Science Gallery | Scientists\' Firsthand Notes',
    '🎨 理論形成彩漫牆': '🎨 Theory Formation Comic Wall',
    '🔬 59 單元互動科學與創客原理模擬實驗室': '🔬 59-Unit Interactive Science & Maker Concept Simulator',
    '🖥️ 59 單元線上互動網頁簡報系統': '🖥️ 59-Unit Interactive Web Slide Deck System',
    '📷 59 單元 6 位元 OMR 智慧讀卡 × 線上掃碼十分鐘診斷系統': '📷 59-Unit 6-Bit OMR Scanner & 10-Min Online Quiz System',
    '⚡ 皮倫特星球素養搶答大作戰': '⚡ Pierent Planet Live Science Quiz Battle',
    '🏝️ 皮倫特生物探險群島': '🏝️ Pierent Biology Exploration Archipelago',
    '🎬 皮倫特星球互動探究試片室': '🎬 Pierent Planet Interactive Inquiry Theater',
    '📖 皮倫特星球探究式對話彩頁漫畫館': '📖 Pierent Planet Inquiry Dialogue Comics Gallery',
    '✂️ 摺紙立體書': '✂️ Papercraft Pop-Up',
    '☀️ 陽光海景': '☀️ Sunny Ocean',
    '🌙 星空夜航': '🌙 Starry Night',
    '📖 紙雕立體書模式': '📖 Papercraft Mode',
    '🌌 星空深色模式': '🌌 Dark Space Mode'
  };

  // --------------------------------------------------------------------------
  // 2. Compositional Regex Rules (Dynamic counts, grades, chapters, badges)
  // --------------------------------------------------------------------------
  var REGEX_RULES = [
    [/^(\d+)\s*單元已上線$/, '$1 Units Live'],
    [/^(\d+)\s*專題已上線$/, '$1 Projects Live'],
    [/^全部\s*\((\d+)\)$/, 'All ($1)'],
    [/^已完成\s*(\d+)\s*\/\s*(\d+)\s*步$/, 'Done $1/$2 Steps'],
    [/^單元\s*#(\d+)\s*線上素養作答$/, 'Unit #$1 Online Literacy Quiz'],
    [/^M(\d+)\s*線上\s*40\s*題會考模擬$/, 'M$1 Online 40-Q Mock Exam'],
    [/^測驗\s*50\s*分鐘｜EP\s*(\d+)\s*題・ID\s*(\d+)\s*題・ED\s*(\d+)\s*題｜末頁附\s*40\s*題\s*OMR\s*答案卡$/, '50 min | EP $1 · ID $2 · ED $3 | Includes 40-Q OMR Sheet'],
    [/^40\s*題（含\s*12\s*題素養）$/, '40 Qs (12 Literacy)'],
    [/^EP\+ID\+ED\+開放題$/, 'EP+ID+ED+Open CER']
  ];

  // --------------------------------------------------------------------------
  // 3. Longest-Match Academic STEM Phrase Replacements (for rich descriptions)
  // --------------------------------------------------------------------------
  var PHRASE_LIST = [
    ['作者：臺中市大雅國中林永祥老師｜信箱：', 'Author: Teacher Yung-Hsiang Lin, Daya JHS, Taichung | Email: '],
    ['© 2025–2027 臺中市大雅國中林永祥老師｜本站原創教材、互動工具與 AI 輔助繪製學習單採', '© 2025–2027 Teacher Yung-Hsiang Lin, Daya JHS | Original materials, interactive tools & AI-assisted worksheets licensed under '],
    ['國中自然自主學習四學模式公開授課島嶼｜59 單元素養題專區 × 國中 33 大章節 40 題會考模擬試卷館', 'Junior High STEM 4-Step SRL Islands | 59-Unit Literacy Zone × 33-Chapter 40-Q Mock Exams'],
    ['雙島嶼航道分流入口（請依身分選擇登島）', 'Dual-Island Gateway (Choose Your Role)'],
    ['教師燈塔島驗證 PIN 碼提示：0928（教師節）', 'Teacher Lighthouse PIN Hint: 0928 (Teachers\' Day)'],
    ['教師登島 PIN 碼提示：0928（教師節）', 'Teacher PIN Hint: 0928 (Teachers\' Day)'],
    ['學生探索島（純淨自主學習端）', 'Student Explorer Island (Clean SRL Mode)'],
    ['教師燈塔島（公開授課與備課端）', 'Teacher Lighthouse Island (Lesson Prep & Observation)'],
    ['自主學習四學模式數位教學島嶼', '4-Step Self-Regulated Learning Digital Islands'],
    ['自主學習四學模式總入口', '4-Step SRL Main Portal'],
    ['自主學習四學模式', '4-Step Self-Regulated Learning (SRL)'],
    ['公開授課與備課端', 'Lesson Observation & Prep'],
    ['純淨自主學習端', 'Clean Student SRL Mode'],
    ['掃碼直接進入互動實驗室、排序遊戲與 8 格填圖測驗', 'Scan to enter the interactive lab, ordering game & 8-label quiz'],
    ['掃描 QR Code 線上作答', 'Scan QR Code for Online Quiz'],
    ['綁定教師 Google Sheet 雲端成績與錯題收集（選用）', 'Bind Teacher Google Sheet for Cloud Score & Error Analytics (Optional)'],
    ['單元素養題組（177 題＋59 開放規準）', 'Unit Literacy Sets (177 Qs + 59 CER Rubrics)'],
    ['自然大章節 40 題會考模擬試卷', 'Major Chapter 40-Q Mock Exams'],
    ['全站素養與模擬試題總數', 'Total Literacy & Mock Questions'],
    ['可列印含畫卡試卷與解答 PDF', 'Printable Quiz + OMR & Key PDFs'],
    ['108 課綱 PISA 科學素養評量 × 國中全冊會考模擬雙軌系統', 'Taiwan 108 Curriculum × PISA Science Literacy & Mock Exam Dual-Track System'],
    ['全冊零缺口完封', '100% Full Curriculum Coverage'],
    ['100% 零缺口完封', '100% Complete Coverage'],
    ['零缺口完封', '100% Complete'],
    ['大滿貫完封', 'Complete Collection'],
    ['國中生物（七上～七下 34 單元）', 'Junior High Biology (G7 · 34 Units)'],
    ['國中理化（八上～九下 16 單元）', 'Junior High Physics & Chemistry (G8–9 · 16 Units)'],
    ['地球科學（九上～九下 5 單元）', 'Junior High Earth Science (G9 · 5 Units)'],
    ['創客與生活科技（4 大旗艦＋創意雷切工坊）', 'Maker & Living Tech (4 Flagship Projects + Laser Studio)'],
    ['國中自然第三～六冊', 'Junior High Science Books 3–6'],
    ['自然第三～六冊', 'Science Books 3–6'],
    ['國中理化第三～六冊', 'Physics & Chemistry Books 3–6'],
    ['八上～九下理化全 4 冊', 'G8–G9 Physics & Chemistry (4 Books)'],
    ['七上｜第 1 冊', 'G7 Sem 1 · Book 1'],
    ['七下｜第 2 冊', 'G7 Sem 2 · Book 2'],
    ['八上｜第 3 冊', 'G8 Sem 1 · Book 3'],
    ['八下｜第 4 冊', 'G8 Sem 2 · Book 4'],
    ['九年級｜第 5～6 冊', 'Grade 9 · Books 5–6'],
    ['九上｜第 5 冊', 'G9 Sem 1 · Book 5'],
    ['九下｜第 6 冊', 'G9 Sem 2 · Book 6'],
    ['八上（第3冊）', 'G8 Sem 1 (Bk 3)'],
    ['八下（第4冊）', 'G8 Sem 2 (Bk 4)'],
    ['九上（第5冊）', 'G9 Sem 1 (Bk 5)'],
    ['九下（第6冊）', 'G9 Sem 2 (Bk 6)'],
    ['七上', 'G7 Sem 1'],
    ['七下', 'G7 Sem 2'],
    ['八上', 'G8 Sem 1'],
    ['八下', 'G8 Sem 2'],
    ['九上', 'G9 Sem 1'],
    ['九下', 'G9 Sem 2'],
    ['創客專題 01', 'Maker Project 01'],
    ['創客專題 02', 'Maker Project 02'],
    ['創客專題 03', 'Maker Project 03'],
    ['創客專題 04', 'Maker Project 04'],
    ['創客課程', 'Maker & Tech'],
    ['地球科學', 'Earth Science'],
    ['國中生物', 'Junior High Biology'],
    ['國中理化', 'Junior High Physics & Chem'],
    ['雙面人物彩漫單', 'double-sided AI comic worksheet'],
    ['AI 彩漫學習單', 'AI Comic Worksheet'],
    ['互動科學原理模擬', 'interactive science simulators'],
    ['線上互動網頁簡報', 'interactive web slide decks'],
    ['互動實驗室', 'Interactive Lab'],
    ['原理模擬', 'Concept Sim'],
    ['互動簡報', 'Interactive Slides'],
    ['素養題', 'Literacy Quiz'],
    ['10 分測驗', '10-Min Quiz'],
    ['10分測驗', '10-Min Quiz'],
    ['教師解答 PDF', 'Teacher Key PDFs'],
    ['Google Sheet 綁定', 'Google Sheet Binding'],
    ['雙 QR 派發', 'Dual QR Dispatch'],
    ['5 步路徑', '5-Step Pathway'],
    ['3 關排序', '3-Stage Ordering'],
    ['4 關排序', '4-Stage Ordering'],
    ['8 格填圖', '8-Label Diagram'],
    ['6 位元 OMR × 掃碼診斷', '6-Bit OMR & QR Diagnostics'],
    ['OMR 讀卡', 'OMR Scanner'],
    ['108 課綱', '108 Curriculum'],
    ['個人', 'Personal'],
    ['社會', 'Social'],
    ['全球', 'Global'],
    ['單元', ' Units'],
    ['章節', ' Chapter'],
    ['（教師節）', ' (Teachers\' Day)'],
    ['授權｜', ' | ']
  ];

  // Sort longest first for clean greedy matching
  PHRASE_LIST.sort(function (a, b) { return b[0].length - a[0].length; });

  function translateString(raw) {
    if (!raw) return raw;
    var trimmed = raw.trim();
    if (!trimmed) return raw;
    // Skip strings with no CJK characters at all
    if (!/[\u4e00-\u9fff]/.test(trimmed)) return raw;

    var lead = raw.slice(0, raw.indexOf(trimmed));
    var trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);

    if (EXACT_MAP[trimmed]) {
      return lead + EXACT_MAP[trimmed] + trail;
    }

    for (var i = 0; i < REGEX_RULES.length; i++) {
      if (REGEX_RULES[i][0].test(trimmed)) {
        return lead + trimmed.replace(REGEX_RULES[i][0], REGEX_RULES[i][1]) + trail;
      }
    }

    var out = trimmed;
    for (var j = 0; j < PHRASE_LIST.length; j++) {
      var src = PHRASE_LIST[j][0];
      if (out.indexOf(src) !== -1) {
        out = out.split(src).join(PHRASE_LIST[j][1]);
      }
    }
    return lead + out + trail;
  }

  function shouldSkipNode(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE' || tag === 'TEXTAREA') {
      return true;
    }
    if (el.id === 'srl-lang-toggle' || el.hasAttribute('data-no-i18n')) {
      return true;
    }
    return false;
  }

  function walkAndApply(root, lang) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.parentElement) return NodeFilter.FILTER_REJECT;
        var p = node.parentElement;
        while (p) {
          if (shouldSkipNode(p)) return NodeFilter.FILTER_REJECT;
          p = p.parentElement;
        }
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    var node;
    while ((node = walker.nextNode())) {
      if (lang === 'en') {
        if (!origText.has(node)) {
          origText.set(node, node.nodeValue);
        }
        var base = origText.get(node);
        var translated = translateString(base);
        if (node.nodeValue !== translated) {
          node.nodeValue = translated;
        }
      } else {
        if (origText.has(node)) {
          var orig = origText.get(node);
          if (node.nodeValue !== orig) {
            node.nodeValue = orig;
          }
        }
      }
    }

    // Translate key attributes (placeholder, title, aria-label, alt)
    var attrs = ['placeholder', 'title', 'aria-label', 'alt'];
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label],[alt]') : [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (shouldSkipNode(el)) continue;
      if (lang === 'en') {
        var saved = origAttrs.get(el) || {};
        for (var k = 0; k < attrs.length; k++) {
          var a = attrs[k];
          if (!el.hasAttribute(a)) continue;
          if (!(a in saved)) saved[a] = el.getAttribute(a);
          var tr = translateString(saved[a]);
          if (el.getAttribute(a) !== tr) el.setAttribute(a, tr);
        }
        origAttrs.set(el, saved);
      } else {
        var prev = origAttrs.get(el);
        if (prev) {
          for (var key in prev) {
            if (Object.prototype.hasOwnProperty.call(prev, key) && el.getAttribute(key) !== prev[key]) {
              el.setAttribute(key, prev[key]);
            }
          }
        }
      }
    }
  }

  var origDocTitle = null;

  function updateToggleButton() {
    var btn = document.getElementById('srl-lang-toggle');
    if (!btn) return;
    if (currentLang === 'en') {
      btn.innerHTML = '<span style="font-size:1rem;">🌐</span> <span>繁體中文</span>';
      btn.setAttribute('title', '切換回繁體中文 (Switch to Traditional Chinese)');
      btn.classList.add('is-en');
    } else {
      btn.innerHTML = '<span style="font-size:1rem;">🌐</span> <span>English</span>';
      btn.setAttribute('title', 'Switch to English (切換英文版)');
      btn.classList.remove('is-en');
    }
  }

  function applyLang(lang, persist) {
    currentLang = (lang === 'en') ? 'en' : 'zh';
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (e) {}
    }

    isApplying = true;
    try {
      document.documentElement.setAttribute('lang', currentLang === 'en' ? 'en' : 'zh-Hant');
      if (origDocTitle === null) origDocTitle = document.title;
      document.title = currentLang === 'en' ? translateString(origDocTitle) : origDocTitle;
      if (document.body) {
        walkAndApply(document.body, currentLang);
      }
      updateToggleButton();
    } finally {
      isApplying = false;
    }
  }

  function injectStylesAndButton() {
    if (!document.getElementById('srl-i18n-style')) {
      var st = document.createElement('style');
      st.id = 'srl-i18n-style';
      st.textContent =
        '#srl-lang-toggle{' +
          'position:fixed;top:12px;right:14px;z-index:10040;' +
          'display:inline-flex;align-items:center;gap:6px;' +
          'padding:7px 13px;border-radius:999px;cursor:pointer;' +
          'font-family:"Segoe UI","Noto Sans TC",system-ui,sans-serif;' +
          'font-size:0.82rem;font-weight:800;letter-spacing:0.2px;' +
          'color:#f8fafc;background:rgba(15,23,42,0.88);' +
          'border:1.5px solid rgba(56,189,248,0.68);' +
          'box-shadow:0 6px 22px rgba(2,6,23,0.48);' +
          'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
          'transition:transform .16s ease,box-shadow .16s ease,background .16s ease;' +
        '}' +
        '#srl-lang-toggle:hover{transform:translateY(-1px);box-shadow:0 10px 26px rgba(56,189,248,0.34);background:rgba(14,116,144,0.92);}' +
        '#srl-lang-toggle.is-en{border-color:rgba(250,204,21,0.78);background:rgba(30,58,138,0.92);color:#fef9c3;}' +
        'html[lang="en"] .island-link,html[lang="en"] .filter-btn,html[lang="en"] .btn{letter-spacing:0;}' +
        '@media (max-width:640px){#srl-lang-toggle{top:8px;right:8px;padding:5px 10px;font-size:0.76rem;}}';
      document.head.appendChild(st);
    }

    if (!document.getElementById('srl-lang-toggle') && document.body) {
      var btn = document.createElement('button');
      btn.id = 'srl-lang-toggle';
      btn.type = 'button';
      btn.setAttribute('data-no-i18n', '1');
      btn.addEventListener('click', function () {
        applyLang(currentLang === 'en' ? 'zh' : 'en', true);
      });
      document.body.appendChild(btn);
      updateToggleButton();
    }
  }

  function startObserver() {
    if (observer || !document.body || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(function () {
      if (isApplying || currentLang !== 'en') return;
      if (pendingTimer) clearTimeout(pendingTimer);
      pendingTimer = setTimeout(function () {
        pendingTimer = null;
        if (currentLang === 'en' && !isApplying) {
          applyLang('en', false);
        }
      }, 25);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    injectStylesAndButton();
    var initial = 'zh';
    try {
      var sp = new URLSearchParams(window.location.search);
      var qLang = (sp.get('lang') || '').toLowerCase();
      if (qLang === 'en' || qLang === 'zh') {
        initial = qLang;
        localStorage.setItem(STORAGE_KEY, initial);
      } else {
        var saved = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
        if (saved === 'en') initial = 'en';
      }
    } catch (e) {}

    applyLang(initial, false);
    startObserver();
  }

  window.SRL_I18N = {
    setLang: function (l) { applyLang(l, true); },
    getLang: function () { return currentLang; },
    translate: translateString
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
