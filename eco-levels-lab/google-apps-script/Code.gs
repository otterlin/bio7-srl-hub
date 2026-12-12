/**
 * ============================================================
 * 自然科自主學習公開授課通用雲端後端 — Google Apps Script (Code.gs)
 * 適用所有由 science-srl-lesson-kit 產生之公開授課入口網與互動實驗室
 * ============================================================
 * 【3 步驟快速部署】
 * 1. 開啟 https://sheets.new 建立空白試算表 →「擴充功能」→「Apps Script」。
 * 2. 全選貼上本程式碼並儲存（Ctrl+S）。
 * 3. 右上角「部署」→「新增部署作業」→「網頁應用程式」：
 *    - 執行身分：我
 *    - 誰可以存取：所有人
 * 4. 複製產生的 /exec 網址貼入公開授課入口網「⚙️ 教師管理後台」即可直連全部 4 張工作表！
 */

const EXP_SHEET_NAME = '實驗數據紀錄';
const ORDER_SHEET_NAME = '路徑排序測驗';
const LABEL_SHEET_NAME = '圖解填圖測驗';
const FEEDBACK_SHEET_NAME = '議課建議紀錄';

const EXP_HEADERS = [
  '上傳時間', '班級座號', '學生姓名', '組別/模式',
  '第1次', '第2次', '第3次', '第4次', '第5次',
  '五次平均', '標準差SD', '第5-第1變化', '補充註記'
];

const ORDER_HEADERS = [
  '送出時間', '班級座號', '學生姓名', '總分(100)', '首次答對題數(4)', '正確率(%)',
  'Q1', 'Q2', 'Q3', 'Q4', '耗時(秒)', '錯誤診斷紀錄'
];

const LABEL_HEADERS = [
  '送出時間', '班級座號', '學生姓名', '總分(100)', '答對格數(8)', '錯題數',
  '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '耗時(秒)', '錯題摘要'
];

const FEEDBACK_HEADERS = [
  '送出時間', '觀課教師姓名', '服務學校/領域',
  '維度1(1-5)', '維度2(1-5)', '維度3(1-5)', '維度4(1-5)',
  '課堂亮點', '學生困難或迷思', '精進與共備建議'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📊 自然自主學習雲端')
    .addItem('1. 初始化全部 4 張工作表', 'initAllSheetsWithAlert')
    .addToUi();
}

function getOrCreateSheet(name, headers, bgHex) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground(bgHex).setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center');
    sh.setFrozenRows(1);
  }
  return sh;
}

function initAllSheets() {
  getOrCreateSheet(EXP_SHEET_NAME, EXP_HEADERS, '#0F172A');
  getOrCreateSheet(ORDER_SHEET_NAME, ORDER_HEADERS, '#831843');
  getOrCreateSheet(LABEL_SHEET_NAME, LABEL_HEADERS, '#065F46');
  getOrCreateSheet(FEEDBACK_SHEET_NAME, FEEDBACK_HEADERS, '#7C2D12');
}

function initAllSheetsWithAlert() {
  initAllSheets();
  SpreadsheetApp.getUi().alert('✅ 已完成初始化 4 張工作表（實驗數據紀錄、路徑排序測驗、圖解填圖測驗、議課建議紀錄）！');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const tz = Session.getScriptTimeZone() || 'Asia/Taipei';
    const timestamp = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. 教師管理後台遠端指令
    if (data.type === 'admin_action') {
      const action = String(data.action || '');
      if (action === 'init_sheets') {
        initAllSheets();
        return jsonResponse({ ok: true, sheetName: ss.getName(), sheetUrl: ss.getUrl(), message: '✅ 已於 Google 試算表建立/檢查全部 4 張工作表！' });
      }
      if (action === 'clear_sheet') {
        if (String(data.confirm || '') !== 'CLEAR') return jsonResponse({ ok: false, error: '缺少確認碼 CLEAR' });
        const map = {
          experiment: [EXP_SHEET_NAME, EXP_HEADERS, '#0F172A'],
          reaction: [EXP_SHEET_NAME, EXP_HEADERS, '#0F172A'],
          pathway: [ORDER_SHEET_NAME, ORDER_HEADERS, '#831843'],
          labeling: [LABEL_SHEET_NAME, LABEL_HEADERS, '#065F46'],
          nervous: [LABEL_SHEET_NAME, LABEL_HEADERS, '#065F46'],
          feedback: [FEEDBACK_SHEET_NAME, FEEDBACK_HEADERS, '#7C2D12']
        };
        const cfg = map[String(data.target || '')];
        if (!cfg) return jsonResponse({ ok: false, error: '未知目標：' + data.target });
        const sh = getOrCreateSheet(cfg[0], cfg[1], cfg[2]);
        if (sh.getLastRow() >= 2) sh.deleteRows(2, sh.getLastRow() - 1);
        return jsonResponse({ ok: true, cleared: cfg[0], message: `🧹 已清空「${cfg[0]}」所有測試資料！` });
      }
      return jsonResponse({ ok: false, error: '未知指令：' + action });
    }

    // 2. 線上議課建議表
    if (data.type === 'feedback') {
      const teacherName = String(data.teacherName || '').trim();
      if (!teacherName) return jsonResponse({ ok: false, error: '請填寫觀課教師姓名' });
      const sh = getOrCreateSheet(FEEDBACK_SHEET_NAME, FEEDBACK_HEADERS, '#7C2D12');
      const d1 = Number(data.d1 || 5), d2 = Number(data.d2 || 5), d3 = Number(data.d3 || 5), d4 = Number(data.d4 || 5);
      sh.appendRow([timestamp, teacherName, String(data.school || ''), d1, d2, d3, d4, String(data.highlight || ''), String(data.difficulty || ''), String(data.suggestion || '')]);
      return jsonResponse({ ok: true, message: '議課建議已寫入 Google 試算表！' });
    }

    // 3. 路徑/流程排序測驗 (4關)
    if (data.type === 'pathway') {
      const name = String(data.name || '').trim();
      if (!name) return jsonResponse({ ok: false, error: '請填寫學生姓名' });
      const res = Array.isArray(data.results) ? data.results.map(Boolean) : [false, false, false, false];
      while (res.length < 4) res.push(false);
      const cc = res.slice(0, 4).filter(Boolean).length;
      const acc = Math.round((cc / 4) * 100);
      const sh = getOrCreateSheet(ORDER_SHEET_NAME, ORDER_HEADERS, '#831843');
      sh.appendRow([
        timestamp, String(data.seat || ''), name, acc, cc, acc,
        res[0] ? '✅正確' : '❌錯誤', res[1] ? '✅正確' : '❌錯誤',
        res[2] ? '✅正確' : '❌錯誤', res[3] ? '✅正確' : '❌錯誤',
        Number(data.durationSec || 0), String(data.misconception || '無錯誤')
      ]);
      return jsonResponse({ ok: true, message: '排序測驗結果已寫入 Google 試算表！' });
    }

    // 4. 圖解填圖測驗 (8格，統計錯題人數)
    if (data.type === 'labeling' || data.type === 'nervous_map') {
      const name = String(data.name || '').trim();
      if (!name) return jsonResponse({ ok: false, error: '請填寫學生姓名' });
      const res = Array.isArray(data.results) ? data.results.map(Boolean) : new Array(8).fill(false);
      while (res.length < 8) res.push(false);
      const r8 = res.slice(0, 8);
      const cc = r8.filter(Boolean).length;
      const wc = 8 - cc;
      const sc = Number(((cc / 8) * 100).toFixed(1));
      const sh = getOrCreateSheet(LABEL_SHEET_NAME, LABEL_HEADERS, '#065F46');
      sh.appendRow([
        timestamp, String(data.seat || ''), name, sc, cc, wc,
        ...r8.map(ok => ok ? '✅正確' : '❌錯誤'),
        Number(data.durationSec || 0), String(data.wrongSummary || (wc === 0 ? '✨ 8格全對' : ''))
      ]);
      return jsonResponse({ ok: true, message: '填圖測驗結果已寫入 Google 試算表！' });
    }

    // 5. 實驗五次數據登錄
    const name = String(data.name || '').trim();
    if (!name) return jsonResponse({ ok: false, error: '請填寫學生姓名' });
    const vals = Array.isArray(data.times) ? data.times.map(Number) : [];
    if (vals.length !== 5 || vals.some(isNaN)) return jsonResponse({ ok: false, error: '需要完整的 5 次量測數值' });
    const avg = Number((vals.reduce((a, b) => a + b, 0) / 5).toFixed(2));
    const sd = Number(Math.sqrt(vals.reduce((acc, v) => acc + Math.pow(v - avg, 2), 0) / 5).toFixed(2));
    const diff51 = Number((vals[4] - vals[0]).toFixed(2));
    const sh = getOrCreateSheet(EXP_SHEET_NAME, EXP_HEADERS, '#0F172A');
    sh.appendRow([timestamp, String(data.seat || ''), name, String(data.modeLabel || data.mode || '實驗組'), vals[0], vals[1], vals[2], vals[3], vals[4], avg, sd, diff51, String(data.extra || '-')]);
    return jsonResponse({ ok: true, message: '實驗五次數據已寫入 Google 試算表！' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function readAllSheetsData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = Session.getScriptTimeZone() || 'Asia/Taipei';
  const updatedAt = Utilities.formatDate(new Date(), tz, 'HH:mm:ss');

  // 1. Experiment
  const eSh = getOrCreateSheet(EXP_SHEET_NAME, EXP_HEADERS, '#0F172A');
  const eList = [];
  if (eSh.getLastRow() >= 2) {
    eSh.getRange(2, 1, eSh.getLastRow() - 1, EXP_HEADERS.length).getValues().forEach(r => {
      const name = String(r[2] || '').trim();
      if (!name) return;
      const times = [4,5,6,7,8].map(i => Number(r[i]));
      const avg = Number(r[9]);
      if (times.some(isNaN) || isNaN(avg)) return;
      eList.push({ timestamp: String(r[0]), seat: String(r[1] || ''), name, modeLabel: String(r[3] || '實驗組'), times, avg, sd: Number(r[10]) || 0, diff51: Number(r[11]) || 0, extra: String(r[12] || '-') });
    });
  }

  // 2. Ordering Quiz
  const pSh = getOrCreateSheet(ORDER_SHEET_NAME, ORDER_HEADERS, '#831843');
  const pList = [];
  const pQOk = [0,0,0,0];
  let pAccSum = 0;
  if (pSh.getLastRow() >= 2) {
    pSh.getRange(2, 1, pSh.getLastRow() - 1, ORDER_HEADERS.length).getValues().forEach(r => {
      const name = String(r[2] || '').trim();
      if (!name) return;
      const res = [6,7,8,9].map(c => String(r[c]).indexOf('✅') >= 0 || String(r[c]).indexOf('正確') >= 0);
      res.forEach((ok, i) => { if (ok) pQOk[i]++; });
      const cc = res.filter(Boolean).length;
      const acc = Math.round((cc / 4) * 100);
      pAccSum += acc;
      pList.push({ timestamp: String(r[0]), seat: String(r[1] || ''), name, correctCount: cc, accuracy: acc, results: res, durationSec: Number(r[10]) || 0, misconception: String(r[11] || '') });
    });
  }

  // 3. Labeling Quiz
  const lSh = getOrCreateSheet(LABEL_SHEET_NAME, LABEL_HEADERS, '#065F46');
  const lList = [];
  const lWrong = [0,0,0,0,0,0,0,0];
  let lScoreSum = 0;
  if (lSh.getLastRow() >= 2) {
    lSh.getRange(2, 1, lSh.getLastRow() - 1, LABEL_HEADERS.length).getValues().forEach(r => {
      const name = String(r[2] || '').trim();
      if (!name) return;
      const res = [];
      for (let k = 0; k < 8; k++) {
        const ok = String(r[6 + k]).indexOf('✅') >= 0 || String(r[6 + k]).indexOf('正確') >= 0;
        res.push(ok);
        if (!ok) lWrong[k]++;
      }
      const cc = res.filter(Boolean).length;
      const sc = Number(((cc / 8) * 100).toFixed(1));
      lScoreSum += sc;
      lList.push({ timestamp: String(r[0]), seat: String(r[1] || ''), name, score: sc, correctCount: cc, wrongCount: 8 - cc, results: res, durationSec: Number(r[14]) || 0, wrongSummary: String(r[15] || '') });
    });
  }

  // 4. Feedback
  const fSh = getOrCreateSheet(FEEDBACK_SHEET_NAME, FEEDBACK_HEADERS, '#7C2D12');
  const fList = [];
  const fSums = [0,0,0,0];
  if (fSh.getLastRow() >= 2) {
    fSh.getRange(2, 1, fSh.getLastRow() - 1, FEEDBACK_HEADERS.length).getValues().forEach(r => {
      const teacherName = String(r[1] || '').trim();
      if (!teacherName) return;
      const sc = [3,4,5,6].map(c => Number(r[c]) || 5);
      for (let k = 0; k < 4; k++) fSums[k] += sc[k];
      fList.push({ timestamp: String(r[0]), teacherName, school: String(r[2] || ''), scores: sc, highlight: String(r[7] || ''), difficulty: String(r[8] || ''), suggestion: String(r[9] || '') });
    });
  }

  return {
    ok: true,
    sheetName: ss.getName(),
    sheetUrl: ss.getUrl(),
    updatedAt,
    counts: { experiment: eList.length, pathway: pList.length, labeling: lList.length, feedback: fList.length },
    experiment: { records: eList.slice().reverse() },
    pathway: {
      avgAccuracy: pList.length ? Number((pAccSum / pList.length).toFixed(1)) : 0,
      qRates: pList.length ? pQOk.map(c => Number(((c / pList.length) * 100).toFixed(1))) : [0,0,0,0],
      records: pList.slice().reverse()
    },
    labeling: {
      avgScore: lList.length ? Number((lScoreSum / lList.length).toFixed(1)) : 0,
      wrongCounts: lWrong,
      records: lList.slice().reverse()
    },
    feedback: {
      dimMeans: fList.length ? fSums.map(s => Number((s / fList.length).toFixed(2))) : [0,0,0,0],
      feedbacks: fList.slice().reverse()
    }
  };
}

function doGet(e) {
  try {
    const reqType = (e && e.parameter && e.parameter.type) ? String(e.parameter.type) : 'admin_summary';
    const all = readAllSheetsData();
    if (reqType === 'feedback') return jsonResponse({ ok: true, updatedAt: all.updatedAt, count: all.counts.feedback, dimMeans: all.feedback.dimMeans, feedbacks: all.feedback.feedbacks });
    if (reqType === 'pathway') return jsonResponse({ ok: true, updatedAt: all.updatedAt, count: all.counts.pathway, avgAccuracy: all.pathway.avgAccuracy, qRates: all.pathway.qRates, records: all.pathway.records });
    if (reqType === 'labeling' || reqType === 'nervous_map') return jsonResponse({ ok: true, updatedAt: all.updatedAt, count: all.counts.labeling, avgScore: all.labeling.avgScore, wrongCounts: all.labeling.wrongCounts, records: all.labeling.records });
    return jsonResponse(all);
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
