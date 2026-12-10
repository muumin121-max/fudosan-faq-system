/**
 * 履歴シートへのアクセス。追記専用（Append-Only）。
 * 既存行の更新・削除は行わない。
 */

function listHistory() {
  return readSheetRows(SHEET_NAMES.HISTORY);
}

function searchHistory(filter) {
  var history = listHistory();
  if (!filter) {
    return history;
  }

  return history.filter(function (entry) {
    return matchesHistoryFilter_(entry, filter);
  });
}

function matchesHistoryFilter_(entry, filter) {
  if (filter.propertyId && entry['物件ID'] !== filter.propertyId) {
    return false;
  }
  if (filter.staff && String(entry['担当者'] || '').indexOf(filter.staff) === -1) {
    return false;
  }
  if (filter.dateFrom && new Date(entry['日時']) < new Date(filter.dateFrom)) {
    return false;
  }
  if (filter.dateTo && new Date(entry['日時']) > new Date(filter.dateTo)) {
    return false;
  }
  return true;
}

function recordHistory(propertyId, faqId, staffEmail) {
  var record = {
    '履歴ID': Utilities.getUuid(),
    '日時': new Date(),
    '担当者': staffEmail,
    '物件ID': propertyId,
    'FAQID': faqId
  };
  appendRow(SHEET_NAMES.HISTORY, record, HISTORY_HEADERS);
  return record;
}
