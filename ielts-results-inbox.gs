/**
 * IELTS Mock Test - results inbox for Google Sheets
 * Prepared and programmed by Dr. Othman Mohammed Al-Shuqaifi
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
 *
 * Each test has one row in the "Results" tab. The row is added when the student finishes
 * the first section and updated after each later section ("Progress" column).
 * Speaking recordings are saved in Google Drive, in the folder "IELTS speaking recordings",
 * one folder per student, linked from the "Recordings" column.
 * The "Result code" column can be pasted into the Teacher tab to see every answer
 * and to mark Writing and Speaking with Claude.
 */
const SHEET_NAME = 'Results';
const FOLDER_NAME = 'IELTS speaking recordings';
const HEAD = ['Received', 'Name', 'Class', 'Mode', 'Minutes (L/R/W/S)',
  'Listening raw', 'Listening band', 'Reading raw', 'Reading band',
  'Writing band', 'Speaking band', 'Overall', 'Hints used',
  'Teacher link', 'Pasted chars (T1/T2)', 'Left test (times / seconds)',
  'Task 1 words', 'Task 2 words', 'Task 1 text', 'Task 2 text', 'Result code',
  'Speaking answers (transcript)', 'Recordings', 'Attempt ID', 'Progress', 'Last update'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0 || sh.getLastColumn() < HEAD.length) {
      sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    const w = d.w || {};
    const m = d.min || {};
    const aid = String(d.aid || '');
    let row = 0;
    if (aid && sh.getLastRow() > 1) {
      const col = HEAD.indexOf('Attempt ID') + 1;
      const hit = sh.getRange(2, col, sh.getLastRow() - 1, 1).createTextFinder(aid).matchEntireCell(true).findNext();
      if (hit) row = hit.getRow();
    }
    let recLink = saveRecordings(d);
    if (!recLink && row) recLink = sh.getRange(row, HEAD.indexOf('Recordings') + 1).getValue();
    const values = [
      row ? sh.getRange(row, 1).getValue() : new Date(), safe(d.name), safe(d.cls), safe(d.mode),
      [m.L, m.R, m.W, m.S].join('/'),
      d.L ? d.L.raw + '/' + d.L.of : '', d.L ? d.L.band : '',
      d.R ? d.R.raw + '/' + d.R.of : '', d.R ? d.R.band : '',
      num(d.W), num(d.S), num(d.O), num(d.hints),
      d.set ? (d.set.signed ? 'yes' : 'NO') : '',
      d.integ ? (d.integ.w1 ? d.integ.w1.pasted : 0) + ' / ' + (d.integ.w2 ? d.integ.w2.pasted : 0) : '',
      d.integ ? d.integ.away + ' / ' + d.integ.awayS : '',
      count(w.w1), count(w.w2), safe(w.w1), safe(w.w2), safe(d.code),
      safe(speakingText(d.sp)), recLink, safe(aid), safe(d.progress || 'Finished'), new Date()
    ];
    if (row) sh.getRange(row, 1, 1, values.length).setValues([values]);
    else sh.appendRow(values);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// Saves each recording as an audio file; returns a link to the student's folder ('' if none).
function saveRecordings(d) {
  const audio = d.audio || {};
  const keys = Object.keys(audio);
  if (!keys.length) return '';
  const root = folderNamed(DriveApp.getRootFolder(), FOLDER_NAME);
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm');
  const folder = root.createFolder(String(d.name || 'No name').slice(0, 60) + ' - ' + String(d.cls || '').slice(0, 20) + ' - ' + stamp);
  const order = ['p1-0', 'p1-1', 'p1-2', 'p1-3', 'sp-p2', 'p3-0', 'p3-1', 'p3-2'];
  keys.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const lines = [];
  keys.forEach((k, i) => {
    const a = audio[k];
    if (!a || !a.b64) return;
    const mime = String(a.mime || 'audio/webm').split(';')[0];
    const ext = mime.indexOf('mp4') >= 0 ? 'm4a' : mime.indexOf('ogg') >= 0 ? 'ogg' : 'webm';
    const label = k === 'sp-p2' ? 'Part 2' : (k.indexOf('p1') === 0 ? 'Part 1 Q' : 'Part 3 Q') + (Number(k.split('-')[1]) + 1);
    const name = (i + 1) + ' - ' + label + '.' + ext;
    folder.createFile(Utilities.newBlob(Utilities.base64Decode(a.b64), mime, name));
    lines.push(name + ' (' + (a.sec || '?') + ' s): ' + (a.q || ''));
  });
  folder.createFile('Questions.txt', lines.join('\n'), MimeType.PLAIN_TEXT);
  return folder.getUrl();
}

function folderNamed(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function speakingText(sp) {
  if (!sp) return '';
  const out = [];
  (sp.p1 || []).forEach((a, i) => { if (a) out.push('P1 Q' + (i + 1) + ': ' + a); });
  if (sp.p2) out.push('P2: ' + sp.p2);
  (sp.p3 || []).forEach((a, i) => { if (a) out.push('P3 Q' + (i + 1) + ': ' + a); });
  return out.join('\n');
}

// With ?key=PASSWORD&cb=NAME, returns the Results sheet to the password-protected teacher page.
// The password is the script property TEACHER_KEY (Project Settings > Script properties).
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.key === undefined) return ContentService.createTextOutput('IELTS results inbox is running.');
  const cb = /^[A-Za-z_$][\w$]{0,40}$/.test(p.cb || '') ? p.cb : '';
  const want = PropertiesService.getScriptProperties().getProperty('TEACHER_KEY');
  let out;
  if (!want) out = { error: 'no_key' };
  else if (String(p.key) !== want) { Utilities.sleep(1500); out = { error: 'bad_key' }; }
  else {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    out = { values: sh && sh.getLastRow() > 0 ? sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues() : [] };
  }
  const body = JSON.stringify(out);
  return ContentService.createTextOutput(cb ? cb + '(' + body + ')' : body)
    .setMimeType(cb ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}

// Run once from the editor to approve Drive access before students submit.
function checkSetup() {
  folderNamed(DriveApp.getRootFolder(), FOLDER_NAME);
  SpreadsheetApp.getActiveSpreadsheet().getName();
  Logger.log('Ready: recordings will be saved in Drive > ' + FOLDER_NAME);
}

// Stop text that starts with = + - @ from being read as a formula; cap cell size.
function safe(v) {
  const s = String(v == null ? '' : v).slice(0, 49000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function num(v) { return v == null || v === '' ? '' : Number(v); }
function count(t) { return String(t || '').trim() ? String(t).trim().split(/\s+/).length : 0; }
