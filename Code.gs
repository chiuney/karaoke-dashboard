const SPREADSHEET_ID = '1YgMvNwQ-ZILfddlBKxFc_VazyfnX-j9fpVxa5vqVIqQ';
const SHEET_NAME = 'レポート用データ';


function doGet(e) {
  const records = readRecords_();
  const body = JSON.stringify({updatedAt: new Date().toISOString(), records});
  const callback = e && e.parameter && e.parameter.callback;
  if (callback) return ContentService.createTextOutput(`${callback}(${body})`).setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}


function readRecords_() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error(`Sheet not found: ${SHEET_NAME}`);
  const values = sheet.getDataRange().getDisplayValues();
  const headers = values.shift();
  const index = Object.fromEntries(headers.map((h, i) => [h, i]));
  const visibilityIndex = index['表示フラグ'];
  return values.filter(row => row[index['曲名']] && row[index['得点']] && (visibilityIndex === undefined || String(row[visibilityIndex]).trim() !== '0')).map(row => ({
    id: row[index['歌唱ID']],
    date: row[index['歌唱日']] || row[index['歌唱月']],
    artist: row[index['アーティスト']],
    song: row[index['曲名']],
    score: Number(row[index['得点']]),
    attempt: Number(row[index['歌唱回']] || 1),
    importDate: row[index['取込日']] || ''
  }));
}
