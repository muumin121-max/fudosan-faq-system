/**
 * シート名・キャッシュ設定などの単一真実源。
 * シート名や列名を変更する場合はここだけを修正する。
 */

var SHEET_NAMES = {
  PROPERTY: '物件マスタ',
  FAQ: 'FAQマスタ',
  HISTORY: '履歴'
};

var PROPERTY_HEADERS = ['物件ID', '物件名', '住所', '管理担当者'];

var FAQ_HEADERS = ['FAQID', '物件ID', 'カテゴリ', '質問文', '回答テンプレート', '最終更新日', '更新者'];

var HISTORY_HEADERS = ['履歴ID', '日時', '担当者', '物件ID', 'FAQID'];

// キャッシュはCacheServiceの共有キャッシュ（スクリプト単位）を使う。
// 書き込み時にinvalidateSheetCacheで即時無効化するため、反映タイムラグはほぼゼロになる。
var CACHE_EXPIRATION_SECONDS = 1800;

var LOCK_WAIT_MS = 10000;
