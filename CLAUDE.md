# 物件別FAQ検索・返信文作成システム

> 設計の共通原則（基本原則・資産価値の原則・自律解決の原則）は `~/.claude/CLAUDE.md` に従う。

## プロジェクト設定

技術スタック:
```yaml
frontend: Google Apps Script HtmlService
backend: Google Apps Script（doGet/doPost）
database: Googleスプレッドシート（物件マスタ／FAQマスタ／履歴シート）
auth: Googleアカウントを持つ全員に公開（認証なし運用、個人用Gmailアカウント構成のためドメイン制限は使用不可）
devtool: clasp（ローカルでのコード管理・Git連携）
```

本システムはGAS単体で完結するため、フロントエンド/バックエンド分離・ポート管理・Prisma/DB接続文字列等は該当しない。

## 命名規則

- 関数: camelCase / 定数: UPPER_SNAKE_CASE
- シート名: 日本語可（物件マスタ／FAQマスタ／履歴）。列の内部参照キーはIDで行う（表記ゆれ対策）

## データ設計（単一真実源）

- データ構造の単一真実源は `docs/requirements.md` §4
- 物件マスタ・FAQマスタはID参照で結合する（物件名・FAQ本文を複製しない）
- 履歴シートは追記専用（Append-Only）。既存行の更新・削除は行わない

## コード品質

- 関数: 100行以下 / ファイル: 700行以下 / 複雑度: 10以下 / 行長: 120文字
- Lint設定: `.eslintrc.json`（プロジェクトルート）

## 開発ルール（GAS特有）

### スプレッドシート読み書き
- セル単位の`getValue()/setValue()`をループ内で呼ばない。`getDataRange().getValues()`で一括取得し、メモリ上のJavaScript配列で検索・フィルタする
- 書き込みも`setValues()`で一括反映する
- 検索結果は`CacheService`（有効期限最大6時間）でキャッシュし、スプレッドシートへの読み込み回数を減らす

### 同時更新の競合制御
- 複数人が同時に編集する可能性がある書き込み処理は、必ず`LockService`（`tryLock`/`waitLock`）でロックを取得し、書き込み後に`SpreadsheetApp.flush()`を呼んでからロックを解放する

### クリップボードコピー
- `navigator.clipboard.writeText`はHtmlServiceのサンドボックスiframe内で不安定な場合がある
- ユーザーのクリック操作ハンドラ内で直接呼び出し、失敗時は非表示`<textarea>`を選択して`document.execCommand('copy')`にフォールバックする

### デプロイ・公開設定
- Webアプリの公開設定は「アクセスできるユーザー: Google アカウントを持つ全員」に固定する（個人のGmailアカウントで運用しているためGoogle Workspaceドメインが存在せず、「組織内のユーザーのみ」は選択できない。組織外のスタッフも含めて全員がアクセスできるよう2026-12-11にこの設定へ変更した）
- デプロイはユーザーの明示的な承認を得てから実行する

### ドキュメント管理
許可されたドキュメントのみ作成可能:
- docs/SCOPE_PROGRESS.md（実装計画・進捗）
- docs/requirements.md（要件定義）
- docs/DEPLOYMENT.md（デプロイ情報）
上記以外のドキュメント作成はユーザー許諾が必要。実装済みの記載は積極的に削除する。

## 最新技術情報

- Google Sheetsのセル上限は2026年9月に2,000万セルへ拡大済み。40棟×FAQ数千件規模では容量面の問題は発生しない
- 他社事例から、「担当者任せ」の更新運用は情報の陳腐化・属人化を招きやすいと分かっている。FAQ行の「最終更新日・更新者」列を活用し、定期的な見直しルールを運用に組み込む

## CI/CD設定

### ブランチ戦略
- `main`: 安定版
- `develop`: 開発統合ブランチ
- 機能追加は `feature/*` ブランチで行い、`develop` へPRする

### GitHub Actions（`.github/workflows/ci.yml`）
- 現時点では ESLint による静的チェックのみ（本プロジェクトはGAS/claspベースでTypeScriptビルドは無いため）
- claspを使ったデプロイのCI化はPhase 12（CI/CD構築）で別途対応する

### リポジトリ
- URL: https://github.com/muumin121-max/fudosan-faq-system
- 公開設定: Public
