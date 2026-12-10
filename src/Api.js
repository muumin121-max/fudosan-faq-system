/**
 * クライアント（google.script.run）から呼び出す関数群。
 * 書き込みはすべてwithLockで同時更新を制御する。
 */

function apiListProperties() {
  return listProperties();
}

function apiSearchFaqs(propertyId, keyword) {
  if (!propertyId) {
    throw new Error('物件を選択してください');
  }
  return searchFaqs(propertyId, trimInput_(keyword));
}

function apiRecordHistory(propertyId, faqId, staffName) {
  requireValue_(propertyId, '物件ID');
  requireValue_(faqId, 'FAQID');
  requireValue_(staffName, '担当者名');
  return withLock(function () {
    return recordHistory(propertyId, faqId, trimInput_(staffName));
  });
}

function apiListHistory(filter) {
  return searchHistory(filter || {});
}

function apiCreateProperty(input) {
  requireValue_(input && input['物件名'], '物件名');
  return withLock(function () {
    return createProperty(sanitizePropertyInput_(input));
  });
}

function apiUpdateProperty(propertyId, input) {
  requireValue_(propertyId, '物件ID');
  requireValue_(input && input['物件名'], '物件名');
  return withLock(function () {
    return updateProperty(propertyId, sanitizePropertyInput_(input));
  });
}

function apiDeleteProperty(propertyId) {
  requireValue_(propertyId, '物件ID');
  return withLock(function () {
    return deleteProperty(propertyId);
  });
}

function apiCreateFaq(input, updatedByName) {
  requireValue_(input && input['物件ID'], '物件ID');
  requireValue_(input && input['質問文'], '質問文');
  requireValue_(input && input['回答テンプレート'], '回答テンプレート');
  requireValue_(updatedByName, '更新者名');
  return withLock(function () {
    return createFaq(sanitizeFaqInput_(input), trimInput_(updatedByName));
  });
}

function apiUpdateFaq(faqId, input, updatedByName) {
  requireValue_(faqId, 'FAQID');
  requireValue_(input && input['質問文'], '質問文');
  requireValue_(input && input['回答テンプレート'], '回答テンプレート');
  requireValue_(updatedByName, '更新者名');
  return withLock(function () {
    return updateFaq(faqId, sanitizeFaqInput_(input), trimInput_(updatedByName));
  });
}

function apiDeleteFaq(faqId) {
  requireValue_(faqId, 'FAQID');
  return withLock(function () {
    return deleteFaq(faqId);
  });
}

function requireValue_(value, label) {
  if (value === undefined || value === null || String(value).trim() === '') {
    throw new Error(label + 'は必須です');
  }
}

function trimInput_(value) {
  return value === undefined || value === null ? '' : String(value).trim();
}

function sanitizePropertyInput_(input) {
  return {
    '物件名': trimInput_(input['物件名']),
    '住所': trimInput_(input['住所']),
    '管理担当者': trimInput_(input['管理担当者'])
  };
}

function sanitizeFaqInput_(input) {
  return {
    '物件ID': trimInput_(input['物件ID']),
    'カテゴリ': trimInput_(input['カテゴリ']),
    '質問文': trimInput_(input['質問文']),
    '回答テンプレート': trimInput_(input['回答テンプレート'])
  };
}
