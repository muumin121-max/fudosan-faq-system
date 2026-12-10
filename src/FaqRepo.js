/**
 * FAQマスタシートへのアクセス。
 */

function listFaqsByProperty(propertyId) {
  var faqs = readSheetRows(SHEET_NAMES.FAQ);
  return faqs.filter(function (faq) {
    return faq['物件ID'] === propertyId;
  });
}

function searchFaqs(propertyId, keyword) {
  var faqs = listFaqsByProperty(propertyId);
  if (!keyword) {
    return faqs;
  }
  var normalized = String(keyword).toLowerCase();
  return faqs.filter(function (faq) {
    var haystack = String(faq['質問文'] || '') + String(faq['カテゴリ'] || '');
    return haystack.toLowerCase().indexOf(normalized) !== -1;
  });
}

function findFaqById(faqId) {
  var faqs = readSheetRows(SHEET_NAMES.FAQ);
  for (var i = 0; i < faqs.length; i++) {
    if (faqs[i]['FAQID'] === faqId) {
      return faqs[i];
    }
  }
  return null;
}

function createFaq(input, updatedBy) {
  if (!findPropertyById(input['物件ID'])) {
    throw new Error('指定された物件IDが物件マスタに存在しません: ' + input['物件ID']);
  }

  var faqId = generateSequentialId(SHEET_NAMES.FAQ, 'FAQID', 'F', 4);
  var record = {
    'FAQID': faqId,
    '物件ID': input['物件ID'],
    'カテゴリ': input['カテゴリ'] || '',
    '質問文': input['質問文'],
    '回答テンプレート': input['回答テンプレート'],
    '最終更新日': new Date(),
    '更新者': updatedBy
  };
  appendRow(SHEET_NAMES.FAQ, record, FAQ_HEADERS);
  return record;
}

function updateFaq(faqId, input, updatedBy) {
  var patch = {
    'カテゴリ': input['カテゴリ'] || '',
    '質問文': input['質問文'],
    '回答テンプレート': input['回答テンプレート'],
    '最終更新日': new Date(),
    '更新者': updatedBy
  };
  var updated = updateRowById(SHEET_NAMES.FAQ, 'FAQID', faqId, patch, FAQ_HEADERS);
  if (!updated) {
    throw new Error('FAQが見つかりません: ' + faqId);
  }
  return true;
}

function deleteFaq(faqId) {
  var deleted = deleteRowById(SHEET_NAMES.FAQ, 'FAQID', faqId);
  if (!deleted) {
    throw new Error('FAQが見つかりません: ' + faqId);
  }
  return true;
}
