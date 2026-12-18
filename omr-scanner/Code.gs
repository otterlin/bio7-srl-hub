/**
 * ============================================================
 * 國中自然自主學習島嶼｜十分鐘測驗卷（紙本 OMR 讀卡 × 線上掃碼答題）
 * 統一 Google Apps Script 雲端成績儲存與學生個別診斷後台 v2.0
 * 搭配網站：
 *  1. OMR 讀卡與學生診斷後台：https://otterlin.github.io/bio7-srl-hub/omr-scanner/
 *  2. 學生線上掃碼答題系統：https://otterlin.github.io/bio7-srl-hub/omr-scanner/quiz.html
 * 涵蓋全部 59 個單元（國中自然生物 34 ＋ 理化 16 ＋ 地球科學 5 ＋ 創客課程 3D 列印／雷切／Onshape 3D與雷切繪圖）
 * ============================================================
 * 【3 步驟快速部署】
 * 1. 開啟一份 Google 試算表 →「擴充功能」→「Apps Script」。
 * 2. 將本程式碼完整覆蓋貼上並儲存（Ctrl+S）。
 * 3. 點右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
 *    - 執行身分：我
 *    - 誰可以存取：所有人
 * 4. 複製產生的 /exec 網址貼入讀卡後台或總入口網，即可自動接收「紙本讀卡」與「學生掃碼線上答題」並產生 4 張分析診斷工作表！
 */

const SHEET_RECORDS = '測驗作答明細';
const SHEET_ITEMS   = '各題錯題與誘答統計';
const SHEET_STUDENT = '學生診斷與個人表現';
const SHEET_MATRIX  = '班級單元達標總覽';

const RECORD_HEADERS = [
  '作答時間', '來源模式', '單元碼', '單元名稱', '班級', '座號', '學生姓名',
  'Q1作答', 'Q2作答', 'Q3作答', 'Q4作答', 'Q5作答',
  'Q1正誤', 'Q2正誤', 'Q3正誤', 'Q4正誤', 'Q5正誤',
  '答對題數(5)', '選擇得分(60)', '第二大題作答', '排序填圖得分(40)', '總分(100)',
  '錯題題號', '待補強迷思知識點', '耗時(秒)'
];

const ITEM_HEADERS = [
  '單元碼', '單元名稱', '班級', '應試人數', '選擇平均(60)', '第二大題平均(40)', '總分平均(100)',
  '題號', '標準答案', '答對人數', '錯題人數', '正答率(%)',
  '選A', '選B', '選C', '選D', '未答/複選', '迷思診斷預警'
];

const STUDENT_HEADERS = [
  '班級', '座號', '學生姓名', '已測驗單元數', '選擇平均(60)',
  '總分平均(100)', '滿分次數', '最高分', '最低分', '診斷等級',
  '待加強單元', '高頻錯題迷思知識點', '個人化補救建議'
];

const MATRIX_HEADERS = [
  '單元碼', '單元名稱', '班級', '應試人數', '紙本OMR', '線上掃碼',
  '選擇平均(60)', '總分平均(100)', '及格率(≥60分%)', '最高錯題題號', '全班頭號迷思知識點'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📷 十分鐘測驗診斷系統')
    .addItem('1. 初始化四張診斷統計工作表', 'setupOmrSheets')
    .addItem('2. 重新計算全班錯題與學生診斷', 'rebuildSummarySheets')
    .addItem('3. 清空所有測驗明細（保留標題）', 'clearAllOmrRecords')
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
  getOrCreateSheet(SHEET_MATRIX,  MATRIX_HEADERS, '#7C2D12');
  rebuildSummarySheets();
}

function clearAllOmrRecords() {
  const sh = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  rebuildSummarySheets();
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeRowObj(rec, timestamp) {
  const choices = Array.isArray(rec.choices) ? rec.choices : ['-', '-', '-', '-', '-'];
  const keys    = Array.isArray(rec.answer_key) ? rec.answer_key : ['', '', '', '', ''];
  const tags    = Array.isArray(rec.concept_tags) ? rec.concept_tags : [];
  const checks  = [];
  const wrongs  = [];
  const weakTags = [];
  let correctCnt = 0;

  for (let i = 0; i < 5; i++) {
    const c = String(choices[i] || '-').toUpperCase();
    const k = String(keys[i] || '').toUpperCase();
    const ok = (k && c === k);
    if (ok) {
      correctCnt++;
    } else {
      wrongs.push('Q' + (i + 1));
      if (tags[i]) weakTags.push(tags[i]);
    }
    checks.push(ok ? '✔' : ('✘(' + k + ')'));
  }

  const mcqScore = correctCnt * 12;
  const p2Raw = (rec.part2_score === '' || rec.part2_score === null || rec.part2_score === undefined)
    ? '' : Number(rec.part2_score);
  const totalScore = (p2Raw === '' || isNaN(p2Raw)) ? mcqScore : (mcqScore + p2Raw);
  const seatStr = String(rec.seat_no || '00').replace(/\D/g, '').padStart(2, '0');
  const source = String(rec.source || '紙本OMR');
  const p2AnsStr = String(rec.part2_answer_text || '');
  const durSec = (rec.duration_sec === '' || rec.duration_sec === null || rec.duration_sec === undefined)
    ? '' : Number(rec.duration_sec);

  return [
    timestamp,
    source,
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
    p2AnsStr,
    p2Raw === '' ? '' : p2Raw,
    totalScore,
    wrongs.length ? wrongs.join(', ') : '全對',
    weakTags.length ? weakTags.join('、') : (rec.misconception_tags ? String(rec.misconception_tags) : '無待補強迷思'),
    durSec
  ];
}

function upsertRecord(sheet, rowArr) {
  const lastRow = sheet.getLastRow();
  const targetUnit = String(rowArr[2]);
  const targetClass = String(rowArr[4]);
  const targetSeat = String(rowArr[5]);

  if (lastRow > 1) {
    const vals = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (
        String(vals[i][2]) === targetUnit &&
        String(vals[i][4]) === targetClass &&
        String(vals[i][5]).padStart(2, '0') === targetSeat
      ) {
        sheet.getRange(i + 2, 1, 1, rowArr.length).setValues([rowArr]);
        return 'updated';
      }
    }
  }
  sheet.appendRow(rowArr);
  return 'inserted';
}

function classifyStudentLevel(avgMcq, avgTot, hasP2) {
  const ref = hasP2 ? avgTot : (avgMcq / 60 * 100);
  if (ref >= 85) return { level: '🌟 精熟達標', advice: '核心觀念穩固！可擔任組間互學小老師協助同儕釐清迷思。' };
  if (ref >= 70) return { level: '✅ 穩健良好', advice: '大多數概念正確，建議課後針對錯題詳解複習 3 分鐘即可滿分！' };
  if (ref >= 55) return { level: '⚠️ 概念待穩固', advice: '部分會考易錯陷阱仍易混淆，建議重新操作互動填圖與排序遊戲。' };
  return { level: '🚨 急需個別補救', advice: '基礎觀念尚待建立，建議搭配漫畫學習單圖解並由教師進行一對一導學！' };
}

function rebuildSummarySheets() {
  const shRec = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  const shItm = getOrCreateSheet(SHEET_ITEMS,   ITEM_HEADERS,   '#065F46');
  const shStu = getOrCreateSheet(SHEET_STUDENT, STUDENT_HEADERS,'#1E3A8A');
  const shMat = getOrCreateSheet(SHEET_MATRIX,  MATRIX_HEADERS, '#7C2D12');

  [shItm, shStu, shMat].forEach(sh => {
    if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  });
  const lastRow = shRec.getLastRow();
  if (lastRow <= 1) return;

  const rows = shRec.getRange(2, 1, lastRow - 1, RECORD_HEADERS.length).getValues();
  const grpMap = {};
  const stuMap = {};

  rows.forEach(r => {
    const src = String(r[1] || '紙本OMR');
    const unitId = Number(r[2]);
    const unitTitle = String(r[3]);
    const cls = String(r[4]);
    const seat = String(r[5]).padStart(2, '0');
    const name = String(r[6] || '');
    const mcqScore = Number(r[18] || 0);
    const p2Val = r[20] === '' ? null : Number(r[20]);
    const totalScore = Number(r[21] || 0);
    const weakTagStr = String(r[23] || '');

    const gKey = String(unitId).padStart(2, '0') + '||' + cls;
    if (!grpMap[gKey]) {
      grpMap[gKey] = {
        unitId, unitTitle, cls, n: 0, nOmr: 0, nOnline: 0,
        sumMcq: 0, sumP2: 0, cntP2: 0, sumTotal: 0, passCnt: 0,
        tagFreq: {},
        q: Array.from({ length: 5 }, () => ({ key: '', ok: 0, err: 0, A: 0, B: 0, C: 0, D: 0, other: 0 }))
      };
    }
    const g = grpMap[gKey];
    g.n++;
    if (src.indexOf('線上') >= 0) g.nOnline++; else g.nOmr++;
    g.sumMcq += mcqScore;
    if (p2Val !== null && !isNaN(p2Val)) { g.sumP2 += p2Val; g.cntP2++; }
    g.sumTotal += totalScore;
    if ((p2Val !== null ? totalScore >= 60 : mcqScore >= 36)) g.passCnt++;

    if (weakTagStr && weakTagStr !== '無待補強迷思') {
      weakTagStr.split('、').forEach(t => {
        const k = t.trim();
        if (k) g.tagFreq[k] = (g.tagFreq[k] || 0) + 1;
      });
    }

    for (let i = 0; i < 5; i++) {
      const ch = String(r[7 + i] || '-').toUpperCase();
      const chk = String(r[12 + i] || '');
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
      stuMap[sKey] = {
        cls, seat, name, count: 0, sumMcq: 0, sumTotal: 0, hasP2: false,
        perfect: 0, maxT: -1, minT: 999, weakUnits: [], tagFreq: {}
      };
    }
    const s = stuMap[sKey];
    if (name && !s.name) s.name = name;
    s.count++;
    s.sumMcq += mcqScore;
    s.sumTotal += totalScore;
    if (p2Val !== null) s.hasP2 = true;
    if (mcqScore >= 60) s.perfect++;
    if (totalScore > s.maxT) s.maxT = totalScore;
    if (totalScore < s.minT) s.minT = totalScore;
    if (mcqScore < 36 || (p2Val !== null && totalScore < 60)) {
      s.weakUnits.push('#' + String(unitId).padStart(2, '0') + unitTitle.slice(0, 6) + '(' + totalScore + '分)');
    }
    if (weakTagStr && weakTagStr !== '無待補強迷思') {
      weakTagStr.split('、').forEach(t => {
        const k = t.trim();
        if (k) s.tagFreq[k] = (s.tagFreq[k] || 0) + 1;
      });
    }
  });

  // Write Item Analysis + Class Matrix
  const itemRows = [];
  const matRows = [];
  Object.keys(grpMap).sort().forEach(k => {
    const g = grpMap[k];
    const avgMcq = Math.round((g.sumMcq / g.n) * 10) / 10;
    const avgP2  = g.cntP2 ? Math.round((g.sumP2 / g.cntP2) * 10) / 10 : '-';
    const avgTot = Math.round((g.sumTotal / g.n) * 10) / 10;
    const passRate = Math.round((g.passCnt / g.n) * 1000) / 10;

    let worstQ = '無', maxErr = -1;
    for (let i = 0; i < 5; i++) {
      const qi = g.q[i];
      if (qi.err > maxErr) { maxErr = qi.err; worstQ = 'Q' + (i + 1) + ' (錯' + qi.err + '人)'; }
      const rate = Math.round((qi.ok / g.n) * 1000) / 10;
      const warn = rate < 60 ? '🚨 高錯題（建議導學檢討）' : (rate < 80 ? '⚠️ 留意誘答' : '✅ 穩定');
      itemRows.push([
        g.unitId, g.unitTitle, g.cls, g.n, avgMcq, avgP2, avgTot,
        'Q' + (i + 1), qi.key || '-', qi.ok, qi.err, rate,
        qi.A, qi.B, qi.C, qi.D, qi.other, warn
      ]);
    }
    const topTags = Object.keys(g.tagFreq).sort((a, b) => g.tagFreq[b] - g.tagFreq[a]).slice(0, 2);
    matRows.push([
      g.unitId, g.unitTitle, g.cls, g.n, g.nOmr, g.nOnline,
      avgMcq, avgTot, passRate, maxErr > 0 ? worstQ : '全班全對',
      topTags.length ? topTags.join('、') : '表現優良'
    ]);
  });

  if (itemRows.length) shItm.getRange(2, 1, itemRows.length, ITEM_HEADERS.length).setValues(itemRows);
  if (matRows.length)  shMat.getRange(2, 1, matRows.length, MATRIX_HEADERS.length).setValues(matRows);

  // Write Student Diagnostic Profile
  const stuRows = [];
  Object.keys(stuMap).sort().forEach(k => {
    const s = stuMap[k];
    const avgMcq = Math.round((s.sumMcq / s.count) * 10) / 10;
    const avgTot = Math.round((s.sumTotal / s.count) * 10) / 10;
    const diag = classifyStudentLevel(avgMcq, avgTot, s.hasP2);
    const topWeakTags = Object.keys(s.tagFreq).sort((a, b) => s.tagFreq[b] - s.tagFreq[a]).slice(0, 5);
    stuRows.push([
      s.cls, s.seat, s.name, s.count, avgMcq, avgTot, s.perfect, s.maxT, s.minT,
      diag.level,
      s.weakUnits.length ? s.weakUnits.join('、') : '全數達標',
      topWeakTags.length ? topWeakTags.join('、') : '無明顯迷思',
      diag.advice
    ]);
  });
  if (stuRows.length) shStu.getRange(2, 1, stuRows.length, STUDENT_HEADERS.length).setValues(stuRows);
}

function buildStatsResponse(unitFilter, classFilter) {
  const shRec = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');
  const lastRow = shRec.getLastRow();
  if (lastRow <= 1) {
    return {
      ok: true, records: [], units_seen: [], classes_seen: [],
      summary: { count: 0, avg_mcq: 0, avg_total: 0, pass_rate: 0, perfect_count: 0 },
      item_stats: [], student_summary: []
    };
  }

  const allRows = shRec.getRange(2, 1, lastRow - 1, RECORD_HEADERS.length).getValues();
  const unitsSet = {}, classesSet = {}, records = [];

  allRows.forEach(r => {
    const uid = Number(r[2]);
    const utitle = String(r[3]);
    const cls = String(r[4]);
    unitsSet[uid] = utitle;
    classesSet[cls] = true;

    if (unitFilter && unitFilter !== 'ALL' && String(uid) !== String(unitFilter)) return;
    if (classFilter && classFilter !== 'ALL' && cls !== classFilter) return;

    records.push({
      timestamp: String(r[0]),
      source: String(r[1] || '紙本OMR'),
      unit_id: uid,
      unit_title: utitle,
      class_name: cls,
      seat_no: String(r[5]).padStart(2, '0'),
      student_name: String(r[6] || ''),
      choices: [String(r[7]), String(r[8]), String(r[9]), String(r[10]), String(r[11])],
      checks:  [String(r[12]), String(r[13]), String(r[14]), String(r[15]), String(r[16])],
      correct_count: Number(r[17] || 0),
      mcq_score: Number(r[18] || 0),
      part2_answer_text: String(r[19] || ''),
      part2_score: r[20] === '' ? null : Number(r[20]),
      total_score: Number(r[21] || 0),
      wrongs: String(r[22] || ''),
      misconception_tags: String(r[23] || ''),
      duration_sec: r[24] === '' ? null : Number(r[24])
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
    if (rec.part2_score !== null ? rec.total_score >= 60 : rec.mcq_score >= 36) passCnt++;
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
        level: String(sr[9] || ''),
        weak_units: String(sr[10] || ''),
        weak_tags: String(sr[11] || ''),
        advice: String(sr[12] || '')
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
      return jsonOut({ ok: true, service: 'OMR-Online-Quiz-Diagnostics', version: '2.0' });
    }
    return jsonOut(buildStatsResponse(p.unit_id || 'ALL', p.class_name || 'ALL'));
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
      return jsonOut({ ok: true, message: '四張測驗診斷工作表已初始化完成！' });
    }
    if (action === 'clear_omr') {
      clearAllOmrRecords();
      return jsonOut({ ok: true, message: '已清空所有測驗明細。' });
    }

    const shRec = getOrCreateSheet(SHEET_RECORDS, RECORD_HEADERS, '#0F172A');

    if (action === 'delete_omr') {
      const lastRow = shRec.getLastRow();
      if (lastRow > 1) {
        const vals = shRec.getRange(2, 1, lastRow - 1, 6).getValues();
        for (let i = vals.length - 1; i >= 0; i--) {
          if (
            String(vals[i][2]) === String(data.unit_id) &&
            String(vals[i][4]) === String(data.class_name) &&
            String(vals[i][5]).padStart(2, '0') === String(data.seat_no).padStart(2, '0')
          ) {
            shRec.deleteRow(i + 2);
          }
        }
        rebuildSummarySheets();
      }
      return jsonOut(buildStatsResponse(data.unit_id || 'ALL', data.class_name || 'ALL'));
    }

    if (action === 'batch_submit_omr' && Array.isArray(data.records)) {
      let inserted = 0, updated = 0;
      data.records.forEach(rec => {
        const rowArr = normalizeRowObj(rec, ts);
        const st = upsertRecord(shRec, rowArr);
        if (st === 'inserted') inserted++; else updated++;
      });
      rebuildSummarySheets();
      const resp = buildStatsResponse(data.unit_id || 'ALL', data.class_name || 'ALL');
      resp.inserted = inserted;
      resp.updated = updated;
      return jsonOut(resp);
    }

    // Single submission: supports BOTH 'submit_omr' (paper) & 'submit_online_quiz' (mobile QR)
    const rowArr = normalizeRowObj(data, ts);
    const status = upsertRecord(shRec, rowArr);
    rebuildSummarySheets();
    const resp = buildStatsResponse(data.unit_id || 'ALL', data.class_name || 'ALL');
    resp.status = status;
    return jsonOut(resp);
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
