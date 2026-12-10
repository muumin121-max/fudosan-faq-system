/**
 * スプレッドシートへの読み書きを共通化する層。
 * セル単位のgetValue/setValueはループ内で呼ばない。
 * getDataRange().getValues()で一括取得し、JavaScript配列上で検索・編集する。
 */

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getSheetByName_(sheetName) {
  var sheet = getSpreadsheet_().getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('シートが見つかりません: ' + sheetName);
  }
  return sheet;
}

function cacheKeyFor_(sheetName) {
  return 'sheet_rows_' + sheetName;
}

function invalidateSheetCache(sheetName) {
  CacheService.getScriptCache().remove(cacheKeyFor_(sheetName));
}

/**
 * ヘッダー行を元にシート全体をオブジェクト配列として返す。
 * 検索結果はCacheServiceでキャッシュし、書き込み直後はinvalidateSheetCacheで破棄する。
 */
function readSheetRows(sheetName) {
  var cache = CacheService.getScriptCache();
  var cached = cache.get(cacheKeyFor_(sheetName));
  if (cached) {
    return JSON.parse(cached);
  }

  var rows = readSheetRowsUncached_(sheetName);
  cache.put(cacheKeyFor_(sheetName), JSON.stringify(rows), CACHE_EXPIRATION_SECONDS);
  return rows;
}

function readSheetRowsUncached_(sheetName) {
  var sheet = getSheetByName_(sheetName);
  var values = sheet.getDataRange().getValues();
  var headers = values.shift() || [];

  return values
    .filter(function (row) {
      return row.some(function (cell) {
        return cell !== '' && cell !== null;
      });
    })
    .map(function (row) {
      var record = {};
      headers.forEach(function (header, index) {
        record[header] = row[index];
      });
      return record;
    });
}

function appendRow(sheetName, rowObject, headerOrder) {
  var sheet = getSheetByName_(sheetName);
  var row = headerOrder.map(function (header) {
    var value = rowObject[header];
    return value === undefined || value === null ? '' : value;
  });
  sheet.appendRow(row);
  invalidateSheetCache(sheetName);
}

/**
 * idColumnの値で行を検索し、見つかった行（1始まりのシート上の行番号）を更新する。
 * ヘッダー行はキャッシュを経由せず直接読むことで、更新直後の競合を避ける。
 */
function updateRowById(sheetName, idColumn, idValue, patch, headerOrder) {
  var sheet = getSheetByName_(sheetName);
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var idColumnIndex = headers.indexOf(idColumn);
  if (idColumnIndex === -1) {
    throw new Error('列が見つかりません: ' + idColumn);
  }

  for (var rowIndex = 1; rowIndex < values.length; rowIndex++) {
    if (values[rowIndex][idColumnIndex] === idValue) {
      var sheetRowNumber = rowIndex + 1;
      var merged = buildMergedRecord_(headers, values[rowIndex], patch);
      var newRow = headerOrder.map(function (header) {
        return merged[header] === undefined ? '' : merged[header];
      });
      sheet.getRange(sheetRowNumber, 1, 1, newRow.length).setValues([newRow]);
      invalidateSheetCache(sheetName);
      return true;
    }
  }
  return false;
}

function buildMergedRecord_(headers, rowValues, patch) {
  var record = {};
  headers.forEach(function (header, index) {
    record[header] = rowValues[index];
  });
  Object.keys(patch).forEach(function (key) {
    record[key] = patch[key];
  });
  return record;
}

function deleteRowById(sheetName, idColumn, idValue) {
  var sheet = getSheetByName_(sheetName);
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var idColumnIndex = headers.indexOf(idColumn);
  if (idColumnIndex === -1) {
    throw new Error('列が見つかりません: ' + idColumn);
  }

  for (var rowIndex = 1; rowIndex < values.length; rowIndex++) {
    if (values[rowIndex][idColumnIndex] === idValue) {
      sheet.deleteRow(rowIndex + 1);
      invalidateSheetCache(sheetName);
      return true;
    }
  }
  return false;
}

/**
 * 同時更新の競合制御。LockServiceでロックを取得し、書き込み後にflushしてから解放する。
 */
function withLock(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(LOCK_WAIT_MS);
  try {
    var result = fn();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

/**
 * idColumnの既存値から次の連番IDを生成する（例: prefix='P' -> 'P003'）。
 */
function generateSequentialId(sheetName, idColumn, prefix, digits) {
  var rows = readSheetRowsUncached_(sheetName);
  var maxNumber = rows.reduce(function (max, row) {
    var id = String(row[idColumn] || '');
    if (id.indexOf(prefix) !== 0) {
      return max;
    }
    var number = parseInt(id.slice(prefix.length), 10);
    return isNaN(number) ? max : Math.max(max, number);
  }, 0);

  var nextNumber = String(maxNumber + 1);
  while (nextNumber.length < digits) {
    nextNumber = '0' + nextNumber;
  }
  return prefix + nextNumber;
}
