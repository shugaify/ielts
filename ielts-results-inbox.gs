/**
 * IELTS Mock Test - results inbox for Google Sheets
 *
 * Setup (about 3 minutes):
 * 1. Create a new Google Sheet, e.g. "IELTS results".
 * 2. Extensions > Apps Script. Delete what is there and paste this whole file. Save.
 * 3. Deploy > New deployment > type: Web app.
 *      Execute as: Me
 *      Who has access: Anyone
 *    Deploy, approve the permissions, and copy the Web app URL (ends in /exec).
 * 4. In the IELTS Mock Test page, open Teacher > Test settings and paste the URL
 *    into "Results inbox link", then download the student test file.
 * Each finished test adds one row to the "Results" tab.
 * The last column holds the student's result code: paste it into the Teacher tab
 * to see their answers question by question, essays and speaking answers.
 */
const SHEET_NAME = 'Results';
const HEAD = ['Received', 'Name', 'Class', 'Mode', 'Minutes (L/R/W/S)',
  'Listening raw', 'Listening band', 'Reading raw', 'Reading band',
  'Writing band', 'Speaking band', 'Overall', 'Hints used',
  'Teacher link', 'Pasted chars (T1/T2)', 'Left test (times / seconds)',
  'Task 1 words', 'Task 2 words', 'Task 1 text', 'Task 2 text', 'Result code'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEAD);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
    }
    const w = d.w || {};
    const m = d.min || {};
    sh.appendRow([
      new Date(), safe(d.name), safe(d.cls), safe(d.mode),
      [m.L, m.R, m.W, m.S].join('/'),
      d.L ? d.L.raw + '/' + d.L.of : '', d.L ? d.L.band : '',
      d.R ? d.R.raw + '/' + d.R.of : '', d.R ? d.R.band : '',
      num(d.W), num(d.S), num(d.O), num(d.hints),
      d.set ? (d.set.signed ? 'yes' : 'NO') : '',
      d.integ ? (d.integ.w1 ? d.integ.w1.pasted : 0) + ' / ' + (d.integ.w2 ? d.integ.w2.pasted : 0) : '',
      d.integ ? d.integ.away + ' / ' + d.integ.awayS : '',
      count(w.w1), count(w.w2), safe(w.w1), safe(w.w2), safe(d.code)
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('IELTS results inbox is running.');
}

// Stop text that starts with = + - @ from being read as a formula; cap cell size.
function safe(v) {
  const s = String(v == null ? '' : v).slice(0, 49000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function num(v) { return v == null || v === '' ? '' : Number(v); }
function count(t) { return String(t || '').trim() ? String(t).trim().split(/\s+/).length : 0; }
