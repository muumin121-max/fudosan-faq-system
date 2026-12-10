/**
 * 物件マスタシートへのアクセス。
 */

function listProperties() {
  return readSheetRows(SHEET_NAMES.PROPERTY);
}

function findPropertyById(propertyId) {
  var properties = listProperties();
  for (var i = 0; i < properties.length; i++) {
    if (properties[i]['物件ID'] === propertyId) {
      return properties[i];
    }
  }
  return null;
}

function createProperty(input) {
  var propertyId = generateSequentialId(SHEET_NAMES.PROPERTY, '物件ID', 'P', 3);
  var record = {
    '物件ID': propertyId,
    '物件名': input['物件名'],
    '住所': input['住所'] || '',
    '管理担当者': input['管理担当者'] || ''
  };
  appendRow(SHEET_NAMES.PROPERTY, record, PROPERTY_HEADERS);
  return record;
}

function updateProperty(propertyId, input) {
  var patch = {
    '物件名': input['物件名'],
    '住所': input['住所'] || '',
    '管理担当者': input['管理担当者'] || ''
  };
  var updated = updateRowById(SHEET_NAMES.PROPERTY, '物件ID', propertyId, patch, PROPERTY_HEADERS);
  if (!updated) {
    throw new Error('物件が見つかりません: ' + propertyId);
  }
  return true;
}

function deleteProperty(propertyId) {
  var deleted = deleteRowById(SHEET_NAMES.PROPERTY, '物件ID', propertyId);
  if (!deleted) {
    throw new Error('物件が見つかりません: ' + propertyId);
  }
  return true;
}
