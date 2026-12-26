/**
 * 📜 科學史探索館｜《科學家的第一手筆記》× 現代課本概念演進專區（50 本經典・150 題）
 * Google Apps Script 統一教師後台（v2.0｜四工作表自動建立與即時統計）
 *
 * 【部署步驟】
 * 1. 開啟任一新的 Google 試算表 → 頂部選單「擴充功能」→「Apps Script」。
 * 2. 全選並貼上本程式碼 → 存檔（Ctrl+S）。
 * 3. 右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
 *    - 執行身分：「我（Me）」
 *    - 誰可以存取：「所有人（Anyone）」
 * 4. 複製產生的 https://script.google.com/macros/s/...../exec 網址，
 *    貼回「科學史探索館 → ☁️ 教師試算表後台設定」即可啟用全班成績收集與自動帶參數 QR Code！
 *
 * 作者：臺中市大雅國中林永祥老師（9502@tyjh.tc.edu.tw）
 */

const SHEET_LOGS    = '科學史作答明細';
const SHEET_BOOKS   = '50書概念理解統計';
const SHEET_STUDENTS = '學生探索進度總表';
const SHEET_SUBJECTS = '四大學科達標總覽';

const SUBJ_NAMES = {
  physics:   '⚙️ 物理（15本）',
  chemistry: '🧪 化學（7本）',
  bio:       '🌱 生物（18本）',
  earth:     '🌏 地科（10本）',
  all:       '📚 跨領域綜合'
};

function getOrInitSheet_(ss, name, headers, headerBg) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    const rng = sh.getRange(1, 1, 1, headers.length);
    rng.setBackground(headerBg || '#1e3a8a')
       .setFontColor('#ffffff')
       .setFontWeight('bold')
       .setHorizontalAlignment('center');
    sh.setFrozenRows(1);
  }
  return sh;
}

function ensureAllSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const shLogs = getOrInitSheet_(ss, SHEET_LOGS, [
    '時間戳記', '班級', '座號', '姓名', '作答模式', '學科領域',
    '書目編號', '書名與科學家', '答對題數', '總題數', '得分(%)',
    '逐題正誤明細', '累計已通關書數', '累計答對總題數'
  ], '#0f172a');

  const shBooks = getOrInitSheet_(ss, SHEET_BOOKS, [
    '書目編號', '學科領域', '書名與科學家', '作答人次', '平均得分(%)',
    'Q1 歷史探究答對率(%)', 'Q2 古今辨析答對率(%)', 'Q3 課本遷移答對率(%)', '教學迷思警示'
  ], '#1e3a8a');

  const shStudents = getOrInitSheet_(ss, SHEET_STUDENTS, [
    '班級', '座號', '姓名', '累計通關書數(/50)', '累計答對題數(/150)',
    '作答次數', '跨時代挑戰最高分', '科學史家稱號', '最後更新時間'
  ], '#065f46');

  const shSubjs = getOrInitSheet_(ss, SHEET_SUBJECTS, [
    '學科領域', '收錄經典數', '累計作答人次', '累計答對題數', '累計總作答題數', '平均正確率(%)'
  ], '#78350f');

  return { ss, shLogs, shBooks, shStudents, shSubjs };
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'ping';
    const sheets = ensureAllSheets_();

    if (action === 'ping') {
      return jsonOut_({
        ok: true,
        service: '科學史探索館 50本經典 Google Sheet 後台 v2.0',
        totalLogs: Math.max(0, sheets.shLogs.getLastRow() - 1),
        totalStudents: Math.max(0, sheets.shStudents.getLastRow() - 1),
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'summary') {
      const logRows = Math.max(0, sheets.shLogs.getLastRow() - 1);
      const stuRows = Math.max(0, sheets.shStudents.getLastRow() - 1);
      const bookData = sheets.shBooks.getLastRow() > 1
        ? sheets.shBooks.getRange(2, 1, sheets.shBooks.getLastRow() - 1, 9).getValues()
        : [];
      const subjData = sheets.shSubjs.getLastRow() > 1
        ? sheets.shSubjs.getRange(2, 1, sheets.shSubjs.getLastRow() - 1, 6).getValues()
        : [];

      // Find top 5 hardest books (lowest average score)
      const alerts = bookData
        .filter(r => Number(r[3]) > 0)
        .sort((a, b) => Number(a[4]) - Number(b[4]))
        .slice(0, 5)
        .map(r => ({ num: r[0], subject: r[1], title: r[2], count: r[3], avg: r[4], flag: r[8] }));

      return jsonOut_({
        ok: true,
        totalLogs: logRows,
        totalStudents: stuRows,
        subjects: subjData.map(r => ({ label: r[0], books: r[1], attempts: r[2], avgPct: r[5] })),
        hardestBooks: alerts
      });
    }

    return jsonOut_({ ok: true, message: 'Science History Hub GAS Backend Ready' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const { shLogs, shBooks, shStudents, shSubjs } = ensureAllSheets_();

    const nowStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
    const cls = String(data.className || '未填班級').trim();
    const seat = String(data.seat || '').trim();
    const name = String(data.name || '匿名探索者').trim();
    const mode = data.mode === 'challenge' ? '🏆 跨時代10題挑戰' : '📖 單書古今探究';
    const subjKey = String(data.subject || 'all');
    const subjLabel = SUBJ_NAMES[subjKey] || subjKey;
    const bookNum = data.bookNum ? ('#' + String(data.bookNum).padStart(2, '0')) : 'MIX';
    const bookTitle = String(data.bookTitle || '跨時代隨機 10 題');
    const correct = Number(data.correct || 0);
    const total = Math.max(1, Number(data.total || 3));
    const scorePct = Math.round((correct / total) * 1000) / 10;
    const detailArr = Array.isArray(data.details) ? data.details : [];
    const detailStr = detailArr.map((d, i) => 'Q' + (i + 1) + ':' + (d ? '✔' : '✘')).join(' ');
    const cumBooks = Number(data.completedBooks || 0);
    const cumCorrect = Number(data.totalCorrect || 0);

    // 1. Append raw log
    shLogs.appendRow([
      nowStr, cls, seat, name, mode, subjLabel,
      bookNum, bookTitle, correct, total, scorePct,
      detailStr, cumBooks, cumCorrect
    ]);

    // 2. Re-aggregate Books, Students & Subjects sheets from logs (clean, zero drift!)
    rebuildAggregates_(shLogs, shBooks, shStudents, shSubjs);

    return jsonOut_({ ok: true, savedAt: nowStr, scorePct: scorePct });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

function getRankTitle_(totalCorrect) {
  if (totalCorrect >= 135) return '🏆 穿越五百年全領域科學史大宗師';
  if (totalCorrect >= 90)  return '👑 四大領域典籍破譯大師';
  if (totalCorrect >= 45)  return '📜 經典手稿實證達人';
  if (totalCorrect >= 15)  return '🔍 古今概念演進偵探';
  return '🌱 科學史見習觀察家';
}

function rebuildAggregates_(shLogs, shBooks, shStudents, shSubjs) {
  const lastRow = shLogs.getLastRow();
  if (lastRow < 2) return;
  const rows = shLogs.getRange(2, 1, lastRow - 1, 14).getValues();

  const bookMap = {};
  const stuMap = {};
  const subjMap = {
    '⚙️ 物理（15本）': { books: 15, attempts: 0, ok: 0, tot: 0 },
    '🧪 化學（7本）':  { books: 7,  attempts: 0, ok: 0, tot: 0 },
    '🌱 生物（18本）': { books: 18, attempts: 0, ok: 0, tot: 0 },
    '🌏 地科（10本）': { books: 10, attempts: 0, ok: 0, tot: 0 },
    '📚 跨領域綜合':   { books: 50, attempts: 0, ok: 0, tot: 0 }
  };

  rows.forEach(r => {
    const ts = String(r[0] || '');
    const cls = String(r[1] || '');
    const seat = String(r[2] || '');
    const name = String(r[3] || '');
    const mode = String(r[4] || '');
    const subj = String(r[5] || '');
    const bNum = String(r[6] || '');
    const bTitle = String(r[7] || '');
    const ok = Number(r[8] || 0);
    const tot = Math.max(1, Number(r[9] || 1));
    const pct = Number(r[10] || 0);
    const detailStr = String(r[11] || '');
    const cumBooks = Number(r[12] || 0);
    const cumCorrect = Number(r[13] || 0);

    // Subject stats
    if (!subjMap[subj]) subjMap[subj] = { books: 0, attempts: 0, ok: 0, tot: 0 };
    subjMap[subj].attempts += 1;
    subjMap[subj].ok += ok;
    subjMap[subj].tot += tot;

    // Book stats (only single-book records)
    if (mode.indexOf('單書') >= 0 && bNum !== 'MIX') {
      if (!bookMap[bNum]) {
        bookMap[bNum] = { num: bNum, subj: subj, title: bTitle, count: 0, sumPct: 0, qOk: [0, 0, 0] };
      }
      const bm = bookMap[bNum];
      bm.count += 1;
      bm.sumPct += pct;
      if (detailStr.indexOf('Q1:✔') >= 0) bm.qOk[0] += 1;
      if (detailStr.indexOf('Q2:✔') >= 0) bm.qOk[1] += 1;
      if (detailStr.indexOf('Q3:✔') >= 0) bm.qOk[2] += 1;
    }

    // Student stats
    const sKey = cls + '|' + seat + '|' + name;
    if (!stuMap[sKey]) {
      stuMap[sKey] = {
        cls: cls, seat: seat, name: name,
        maxBooks: 0, maxCorrect: 0, attempts: 0, bestChallenge: '-', lastTs: ts
      };
    }
    const sm = stuMap[sKey];
    sm.attempts += 1;
    if (cumBooks > sm.maxBooks) sm.maxBooks = cumBooks;
    if (cumCorrect > sm.maxCorrect) sm.maxCorrect = cumCorrect;
    if (mode.indexOf('挑戰') >= 0) {
      if (sm.bestChallenge === '-' || pct > Number(sm.bestChallenge)) sm.bestChallenge = pct;
    }
    sm.lastTs = ts;
  });

  // Write Book Summary
  if (shBooks.getLastRow() > 1) shBooks.getRange(2, 1, shBooks.getLastRow() - 1, 9).clearContent();
  const bookRows = Object.keys(bookMap).sort().map(k => {
    const b = bookMap[k];
    const avg = Math.round((b.sumPct / b.count) * 10) / 10;
    const q1 = Math.round((b.qOk[0] / b.count) * 1000) / 10;
    const q2 = Math.round((b.qOk[1] / b.count) * 1000) / 10;
    const q3 = Math.round((b.qOk[2] / b.count) * 1000) / 10;
    let flag = '✅ 概念穩固';
    if (avg < 60) flag = '🔴 高度迷思（建議課堂共學討論）';
    else if (avg < 75) flag = '🟡 中度易錯（建議強化古今對照）';
    return [b.num, b.subj, b.title, b.count, avg, q1, q2, q3, flag];
  });
  if (bookRows.length) shBooks.getRange(2, 1, bookRows.length, 9).setValues(bookRows);

  // Write Student Summary
  if (shStudents.getLastRow() > 1) shStudents.getRange(2, 1, shStudents.getLastRow() - 1, 9).clearContent();
  const stuRows = Object.values(stuMap).sort((a, b) => {
    if (a.cls !== b.cls) return a.cls.localeCompare(b.cls);
    return Number(a.seat || 999) - Number(b.seat || 999);
  }).map(s => [
    s.cls, s.seat, s.name, s.maxBooks, s.maxCorrect,
    s.attempts, s.bestChallenge, getRankTitle_(s.maxCorrect), s.lastTs
  ]);
  if (stuRows.length) shStudents.getRange(2, 1, stuRows.length, 9).setValues(stuRows);

  // Write Subject Summary
  if (shSubjs.getLastRow() > 1) shSubjs.getRange(2, 1, shSubjs.getLastRow() - 1, 6).clearContent();
  const subjRows = Object.keys(subjMap).map(k => {
    const s = subjMap[k];
    const avgPct = s.tot > 0 ? Math.round((s.ok / s.tot) * 1000) / 10 : 0;
    return [k, s.books, s.attempts, s.ok, s.tot, avgPct];
  });
  if (subjRows.length) shSubjs.getRange(2, 1, subjRows.length, 6).setValues(subjRows);
}
