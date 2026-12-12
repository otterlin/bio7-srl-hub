/**
 * ============================================================
 * 國中自然自主學習島嶼｜十分鐘測驗卷 OMR 讀卡統計 Google Apps Script
 * 搭配線上讀卡系統：https://otterlin.github.io/bio7-srl-hub/omr-scanner/
 * 涵蓋全部 20 個單元（生物 18 單元＋理化 2 單元）
 * ============================================================
 * 【3 步驟快速部署】
 * 1. 開啟一份 Google 試算表 → 上方選單「擴充功能」→「Apps Script」。
 * 2. 將本檔案程式碼完整覆蓋貼上並儲存（Ctrl+S）。
 * 3. 點右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
 *    - 執行身分：我
 *    - 誰可以存取：所有人
 * 4. 複製產生的 /exec 網址，貼到 OMR 讀卡系統右上角「☁️ 綁定 Google Sheet」即可即時寫入與統計！
 */

const SHEET_RECORDS = 'OMR讀卡明細';
const SHEET_ITEMS   = '各題錯題與誘答統計';
const SHEET_STUDENT = '學生表現總表';

const RECORD_HEADERS = [
  '掃描時間', '單元碼', '單元名稱', '班級', '座號', '學生姓名',
  'Q1作答', 'Q2作答', 'Q3作答', 'Q4作答', 'Q5作答',
  'Q1正誤', 'Q2正誤', 'Q3正誤', 'Q4正誤', 'Q5正誤',
  '答對題數(5)', '選擇得分(60)', '排序填圖得分(40)', '總分(100)', '錯題題號'
];

const ITEM_HEADERS = [
  '單元碼', '單元名稱', '班級', '應試人數', '選擇平均(60)', '總分平均(100)',
  '題號', '標準答案', '答對人數', '錯題人數', '正答率(%)',
  '選A', '選B', '選C', '選D', '未答/複選', '迷思預警'
];

const STUDENT_HEADERS = [
  '班級', '座號', '學生姓名', '已測驗單元數', '選擇題總平均(60)',
  '總分平均(100)', '選擇滿分次數', '最高分', '最低分', '待加強單元（選擇<36分）'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📷 OMR 讀卡統計系統')
    .addItem('1. 初始化三張統計工作表', 'setupOmrSheets')
    .addItem('2. 重新彙總各題錯題與學生表現', 'rebuildSummarySheets')
    .addItem('3. 清空所有讀卡紀錄（保留標題）', 'clearAllOmrRecords')
    .addToUi();
}

function getOrCreateSheet(name, headers, bgHex) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground(bgHex)
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
    sh.setFrozenRows(1);
  }
  return sh;
}

function setupOmrSheets() {
  getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  getOrCreateSheet(SHEET_ITEMS,   ITEM_HEADERS,   '#065F46');
  getOrCreateSheet(SHEET_STUDENT, STUDENT_HEADERS,'#1E3A8A');
  rebuildSummarySheets();
}

function clearAllOmrRecords() {
  const sh = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  if (sh.getLastRow() > 1) {
    sh.deleteRows(2, sh.getLastRow() - 1);
  }
  rebuildSummarySheets();
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeRowObj(rec, timestamp) {
  const choices = Array.isArray(rec.choices) ? rec.choices : ['', '', '', '', ''];
  const keys    = Array.isArray(rec.answer_key) ? rec.answer_key : ['', '', '', '', ''];
  const checks  = [];
  const wrongs  = [];
  let correctCnt = 0;

  for (let i = 0; i < 5; i++) {
    const c = String(choices[i] || '-').toUpperCase();
    const k = String(keys[i] || '').toUpperCase();
    const ok = (k && c === k);
    if (ok) correctCnt++;
    else wrongs.push('Q' + (i + 1));
    checks.push(ok ? '✔' : ('✘(' + k + ')'));
  }

  const mcqScore = correctCnt * 12;
  const p2Raw = (rec.part2_score === '' || rec.part2_score === null || rec.part2_score === undefined)
    ? '' : Number(rec.part2_score);
  const totalScore = (p2Raw === '' || isNaN(p2Raw)) ? mcqScore : (mcqScore + p2Raw);
  const seatStr = String(rec.seat_no || '00').padStart(2, '0');

  return [
    timestamp,
    Number(rec.unit_id || 0),
    String(rec.unit_title || ''),
    String(rec.class_name || '未分班').trim() || '未分班',
    seatStr,
    String(rec.student_name || '').trim(),
    String(choices[0] || '-'),
    String(choices[1] || '-'),
    String(choices[2] || '-'),
    String(choices[3] || '-'),
    String(choices[4] || '-'),
    checks[0], checks[1], checks[2], checks[3], checks[4],
    correctCnt,
    mcqScore,
    p2Raw === '' ? '' : p2Raw,
    totalScore,
    wrongs.length ? wrongs.join(', ') : '全對'
  ];
}

function upsertRecord(sheet, rowArr) {
  const lastRow = sheet.getLastRow();
  const targetUnit = String(rowArr[1]);
  const targetClass = String(rowArr[3]);
  const targetSeat = String(rowArr[4]);

  if (lastRow > 1) {
    const vals = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (
        String(vals[i][1]) === targetUnit &&
        String(vals[i][3]) === targetClass &&
        String(vals[i][4]).padStart(2, '0') === targetSeat
      ) {
        sheet.getRange(i + 2, 1, 1, rowArr.length).setValues([rowArr]);
        return 'updated';
      }
    }
  }
  sheet.appendRow(rowArr);
  return 'inserted';
}

function rebuildSummarySheets() {
  const shRec = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  const shItm = getOrCreateSheet(SHEET_ITEMS,   ITEM_HEADERS,   '#065F46');
  const shStu = getOrCreateSheet(SHEET_STUDENT, STUDENT_HEADERS,'#1E3A8A');

  const lastRow = shRec.getLastRow();
  if (shItm.getLastRow() > 1) shItm.deleteRows(2, shItm.getLastRow() - 1);
  if (shStu.getLastRow() > 1) shStu.deleteRows(2, shStu.getLastRow() - 1);
  if (lastRow <= 1) return;

  const rows = shRec.getRange(2, 1, lastRow - 1, RECORD_HEADERS.length).getValues();

  // 1. Group by (unit_id + class_name) for Item Analysis
  const grpMap = {};
  // 2. Group by (class_name + seat_no) for Student Longitudinal Summary
  const stuMap = {};

  rows.forEach(r => {
    const unitId = Number(r[1]);
    const unitTitle = String(r[2]);
    const cls = String(r[3]);
    const seat = String(r[4]).padStart(2, '0');
    const name = String(r[5] || '');
    const mcqScore = Number(r[17] || 0);
    const totalScore = Number(r[19] || 0);

    const gKey = unitId + '||' + cls;
    if (!grpMap[gKey]) {
      grpMap[gKey] = {
        unitId, unitTitle, cls, n: 0, sumMcq: 0, sumTotal: 0,
        q: Array.from({ length: 5 }, () => ({ key: '', ok: 0, err: 0, A: 0, B: 0, C: 0, D: 0, other: 0 }))
      };
    }
    const g = grpMap[gKey];
    g.n++;
    g.sumMcq += mcqScore;
    g.sumTotal += totalScore;
    for (let i = 0; i < 5; i++) {
      const ch = String(r[6 + i] || '-').toUpperCase();
      const chk = String(r[11 + i] || '');
      const qi = g.q[i];
      if (ch === 'A' || ch === 'B' || ch === 'C' || ch === 'D') qi[ch]++;
      else qi.other++;

      if (chk.indexOf('✔') === 0) {
        qi.ok++;
        if (!qi.key && ch.length === 1) qi.key = ch;
      } else {
        qi.err++;
        const m = chk.match(/\(([A-D])\)/);
        if (m && !qi.key) qi.key = m[1];
      }
    }

    const sKey = cls + '||' + seat;
    if (!stuMap[sKey]) {
      stuMap[sKey] = { cls, seat, name, count: 0, sumMcq: 0, sumTotal: 0, perfect: 0, maxT: -1, minT: 999, weak: [] };
    }
    const s = stuMap[sKey];
    if (name && !s.name) s.name = name;
    s.count++;
    s.sumMcq += mcqScore;
    s.sumTotal += totalScore;
    if (mcqScore >= 60) s.perfect++;
    if (totalScore > s.maxT) s.maxT = totalScore;
    if (totalScore < s.minT) s.minT = totalScore;
    if (mcqScore < 36) s.weak.push('#' + String(unitId).padStart(2, '0') + unitTitle.slice(0, 6) + '(' + mcqScore + ')');
  });

  // Write Item Analysis rows
  const itemRows = [];
  Object.keys(grpMap).sort().forEach(k => {
    const g = grpMap[k];
    const avgMcq = Math.round((g.sumMcq / g.n) * 10) / 10;
    const avgTot = Math.round((g.sumTotal / g.n) * 10) / 10;
    for (let i = 0; i < 5; i++) {
      const qi = g.q[i];
      const rate = Math.round((qi.ok / g.n) * 1000) / 10;
      const warn = rate < 60 ? '🚨 高錯題（建議導學檢討）' : (rate < 80 ? '⚠️ 留意誘答' : '✅ 穩定');
      itemRows.push([
        g.unitId, g.unitTitle, g.cls, g.n, avgMcq, avgTot,
        'Q' + (i + 1), qi.key || '-', qi.ok, qi.err, rate,
        qi.A, qi.B, qi.C, qi.D, qi.other, warn
      ]);
    }
  });
  if (itemRows.length) {
    shItm.getRange(2, 1, itemRows.length, ITEM_HEADERS.length).setValues(itemRows);
  }

  // Write Student Longitudinal rows
  const stuRows = [];
  Object.keys(stuMap).sort().forEach(k => {
    const s = stuMap[k];
    stuRows.push([
      s.cls, s.seat, s.name, s.count,
      Math.round((s.sumMcq / s.count) * 10) / 10,
      Math.round((s.sumTotal / s.count) * 10) / 10,
      s.perfect,
      s.maxT,
      s.minT,
      s.weak.length ? s.weak.join('、') : '表現優良'
    ]);
  });
  if (stuRows.length) {
    shStu.getRange(2, 1, stuRows.length, STUDENT_HEADERS.length).setValues(stuRows);
  }
}

function buildStatsResponse(unitFilter, classFilter) {
  const shRec = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  const lastRow = shRec.getLastRow();
  if (lastRow <= 1) {
    return {
      ok: true,
      records: [],
      units_seen: [],
      classes_seen: [],
      summary: { count: 0, avg_mcq: 0, avg_total: 0, pass_rate: 0, perfect_count: 0 },
      item_stats: [],
      student_summary: []
    };
  }

  const allRows = shRec.getRange(2, 1, lastRow - 1, RECORD_HEADERS.length).getValues();
  const unitsSet = {};
  const classesSet = {};
  const records = [];

  allRows.forEach(r => {
    const uid = Number(r[1]);
    const utitle = String(r[2]);
    const cls = String(r[3]);
    unitsSet[uid] = utitle;
    classesSet[cls] = true;

    if (unitFilter && String(uid) !== String(unitFilter)) return;
    if (classFilter && classFilter !== 'ALL' && cls !== classFilter) return;

    records.push({
      timestamp: String(r[0]),
      unit_id: uid,
      unit_title: utitle,
      class_name: cls,
      seat_no: String(r[4]).padStart(2, '0'),
      student_name: String(r[5] || ''),
      choices: [String(r[6]), String(r[7]), String(r[8]), String(r[9]), String(r[10])],
      checks:  [String(r[11]), String(r[12]), String(r[13]), String(r[14]), String(r[15])],
      correct_count: Number(r[16] || 0),
      mcq_score: Number(r[17] || 0),
      part2_score: r[18] === '' ? null : Number(r[18]),
      total_score: Number(r[19] || 0),
      wrongs: String(r[20] || '')
    });
  });

  records.sort((a, b) => (a.class_name.localeCompare(b.class_name) || a.seat_no.localeCompare(b.seat_no)));

  const n = records.length;
  let sumMcq = 0, sumTot = 0, passCnt = 0, perfectCnt = 0;
  const itemStats = Array.from({ length: 5 }, (_, idx) => ({
    q: idx + 1, ok: 0, err: 0, A: 0, B: 0, C: 0, D: 0, other: 0, rate: 0
  }));

  records.forEach(rec => {
    sumMcq += rec.mcq_score;
    sumTot += rec.total_score;
    if (rec.mcq_score >= 36) passCnt++;
    if (rec.mcq_score >= 60) perfectCnt++;
    for (let i = 0; i < 5; i++) {
      const ch = rec.choices[i];
      if (ch === 'A' || ch === 'B' || ch === 'C' || ch === 'D') itemStats[i][ch]++;
      else itemStats[i].other++;
      if (rec.checks[i].indexOf('✔') === 0) itemStats[i].ok++;
      else itemStats[i].err++;
    }
  });
  itemStats.forEach(it => { it.rate = n ? Math.round((it.ok / n) * 1000) / 10 : 0; });

  // Also return longitudinal student summary from sheet
  const shStu = getOrCreateSheet(SHEET_STUDENT, STUDENT_HEADERS, '#1E3A8A');
  const stuSummary = [];
  if (shStu.getLastRow() > 1) {
    const sRows = shStu.getRange(2, 1, shStu.getLastRow() - 1, STUDENT_HEADERS.length).getValues();
    sRows.forEach(sr => {
      if (classFilter && classFilter !== 'ALL' && String(sr[0]) !== classFilter) return;
      stuSummary.push({
        class_name: String(sr[0]),
        seat_no: String(sr[1]).padStart(2, '0'),
        student_name: String(sr[2] || ''),
        unit_count: Number(sr[3] || 0),
        avg_mcq: Number(sr[4] || 0),
        avg_total: Number(sr[5] || 0),
        perfect: Number(sr[6] || 0),
        weak_units: String(sr[9] || '')
      });
    });
  }

  return {
    ok: true,
    records,
    units_seen: Object.keys(unitsSet).map(k => ({ id: Number(k), title: unitsSet[k] })).sort((a, b) => a.id - b.id),
    classes_seen: Object.keys(classesSet).sort(),
    summary: {
      count: n,
      avg_mcq: n ? Math.round((sumMcq / n) * 10) / 10 : 0,
      avg_total: n ? Math.round((sumTot / n) * 10) / 10 : 0,
      pass_rate: n ? Math.round((passCnt / n) * 1000) / 10 : 0,
      perfect_count: perfectCnt
    },
    item_stats: itemStats,
    student_summary: stuSummary
  };
}

function doGet(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    const action = p.action || 'stats';
    if (action === 'ping') {
      return jsonOut({ ok: true, service: 'OMR-Quiz-Stats', version: '1.0' });
    }
    return jsonOut(buildStatsResponse(p.unit_id || '', p.class_name || 'ALL'));
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const tz = Session.getScriptTimeZone() || 'Asia/Taipei';
    const ts = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
    const action = data.action || 'submit_omr';

    if (action === 'admin_init') {
      setupOmrSheets();
      return jsonOut({ ok: true, message: '三張 OMR 統計工作表已初始化完成！' });
    }

    if (action === 'clear_omr') {
      clearAllOmrRecords();
      return jsonOut({ ok: true, message: '已清空所有 OMR 讀卡紀錄。' });
    }

    const shRec = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');

    if (action === 'delete_omr') {
      const lastRow = shRec.getLastRow();
      if (lastRow > 1) {
        const vals = shRec.getRange(2, 1, lastRow - 1, 5).getValues();
        for (let i = vals.length - 1; i >= 0; i--) {
          if (
            String(vals[i][1]) === String(data.unit_id) &&
            String(vals[i][3]) === String(data.class_name) &&
            String(vals[i][4]).padStart(2, '0') === String(data.seat_no).padStart(2, '0')
          ) {
            shRec.deleteRow(i + 2);
          }
        }
        rebuildSummarySheets();
      }
      return jsonOut(buildStatsResponse(data.unit_id || '', data.class_name || 'ALL'));
    }

    if (action === 'batch_submit_omr' && Array.isArray(data.records)) {
      let inserted = 0, updated = 0;
      data.records.forEach(rec => {
        const rowArr = normalizeRowObj(rec, ts);
        const st = upsertRecord(shRec, rowArr);
        if (st === 'inserted') inserted++; else updated++;
      });
      rebuildSummarySheets();
      const resp = buildStatsResponse(data.unit_id || '', data.class_name || 'ALL');
      resp.inserted = inserted;
      resp.updated = updated;
      return jsonOut(resp);
    }

    // Default: submit_omr (single card)
    const rowArr = normalizeRowObj(data, ts);
    const status = upsertRecord(shRec, rowArr);
    rebuildSummarySheets();
    const resp = buildStatsResponse(data.unit_id || '', data.class_name || 'ALL');
    resp.status = status;
    return jsonOut(resp);
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
