/**
 * 初回セットアップ用。GASエディタから手動で一度だけ実行する。
 * 既にシートが存在する場合は何もしない（何度実行しても安全）。
 */

function setupSpreadsheet() {
  ensureSheetWithHeaders_(SHEET_NAMES.PROPERTY, PROPERTY_HEADERS);
  ensureSheetWithHeaders_(SHEET_NAMES.FAQ, FAQ_HEADERS);
  ensureSheetWithHeaders_(SHEET_NAMES.HISTORY, HISTORY_HEADERS);
}

function ensureSheetWithHeaders_(sheetName, headers) {
  var spreadsheet = getSpreadsheet_();
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }
  if (sheet.getRange(1, 1, 1, headers.length).getValues()[0].join('') === '') {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
}
