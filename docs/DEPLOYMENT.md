# デプロイ情報

## 前提

本システムはGoogle Apps Script（GAS）単体で動作する。ホスティング・DB・認証の追加費用は発生しない。

## 現在の接続情報（初回デプロイ済み）

- GASスクリプト: https://script.google.com/d/1_55HrTggbwZU734nEghfBOIrrH36gykGUScD2y07dANgZgPQR93rUUiZ/edit
- 紐づくスプレッドシート（物件マスタ／FAQマスタ／履歴）: https://docs.google.com/spreadsheets/d/1S_cO_Vu3ZWfYWNdRcp_CqSNAGcgAq-k5vVbZPvHfpdE/edit
- WebアプリURL（全員公開・ログイン不要）: https://script.google.com/macros/s/AKfycbwnYKPvMUlz_MFo-lkcLDICOKVGtzY_tQW-PxcWq-QlmsOjRpNBSGf4IJkM8_JYhkD-7A/exec
- デプロイ方式: `clasp create --type sheets`でスプレッドシートにコンテナバインドしたスクリプトとして作成（`SpreadsheetApp.getActiveSpreadsheet()`が機能する構成）

## 1. claspセットアップ（初回のみ・ユーザー自身の操作）

`clasp login`はGoogleアカウントのOAuth同意が必要なため、必ずユーザー自身のブラウザで実行する。

```bash
npm install
npx clasp login
```

ブラウザが開き、Googleアカウントでの許可を求められるので許可する。

## 2. GASプロジェクトの作成（スプレッドシートに紐づけて作成）

実装は `SpreadsheetApp.getActiveSpreadsheet()` を使うコンテナバインド型を前提にしているため、`--type sheets` で新規スプレッドシートと同時に作成する（スプレッドシートを別途作ってから紐づける必要はない）。

```bash
npx clasp create --type sheets --title "物件別FAQ検索・返信文作成システム" --rootDir src
```

実行すると新しいスプレッドシートとそれに紐づくGASプロジェクトが同時に作成され、カレントディレクトリに `.clasp.json` が生成される（Gitには含めない。`.clasp.json.example` を参考に手動で確認する）。

※`clasp create`はデフォルトの`appsscript.json`で上書きするため、作成直後に本リポジトリの`src/appsscript.json`（タイムゾーン・Webアプリ公開設定）の内容に戻してから次のpushを行う。

## 3. 初期シート作成

GASエディタ（`npx clasp open`）の関数選択で `setupSpreadsheet` を選び、実行する（物件マスタ／FAQマスタ／履歴の3シートにヘッダー行を作成する。実行は一度だけでよく、再実行しても安全）。初回実行時はGoogleの権限確認ダイアログが出るので、本人のアカウントで許可する。

## 4. コードの反映

```bash
npx clasp push
```

## 5. Webアプリとして公開（ユーザーの明示的な承認が必要）

アクセス設定（`executeAs: USER_DEPLOYING`＝自分 / `access: ANYONE_ANONYMOUS`＝全員・ログイン不要）は`src/appsscript.json`に定義済みのため、公開前に関係者の承認を得たうえで以下を実行すればよい。

※`executeAs`が`USER_ACCESSING`（アクセスしているユーザー）のままだと、匿名ユーザーには実行主体となるGoogleアカウントが存在しないため「全員（ログイン不要）」は選択できない（GASの仕様上の制約）。2026-12-11、クライアントの要望でGoogleアカウント不要の完全公開に変更するため、`executeAs`を`USER_DEPLOYING`（自分）に変更し、常に開発者アカウントの権限でスプレッドシートを読み書きする構成にした（コードがアクセスしている人のGoogleアカウント情報に依存していないことを確認済み）。

```bash
npx clasp deploy --description "変更内容の説明"
```

既存デプロイのURLを維持したまま更新したい場合は `npx clasp deployments` でデプロイID一覧を確認し、`npx clasp deploy --deploymentId <ID> --description "..."` で同じデプロイを更新する。

## 6. CI/CD（mainへのpush時に自動clasp push）

`.github/workflows/clasp-push.yml` が、`main`ブランチへのpush時に自動で`clasp push`を実行し、GASプロジェクトのHEADにコードを反映する。これは公開中のWebアプリ（バージョン固定のデプロイ）には影響しない。実際の公開内容を更新するには、引き続き手動で`npx clasp deploy`を実行する。

GitHub Secretsに以下を登録済み（リポジトリ: `muumin121-max/fudosan-faq-system`）：

- `CLASP_SCRIPT_ID`: GASスクリプトID
- `CLASP_CREDENTIALS`: `~/.clasprc.json`の内容（clasp loginのOAuthトークン）

`CLASP_CREDENTIALS`はGoogleアカウントへのアクセス権を持つ認証情報のため、不要になった場合や漏洩の懸念がある場合は、`npx clasp logout`→再`clasp login`で再発行し、GitHub Secretsも更新すること。

## 7. 運用上の注意

- コードを変更したら `npx clasp push` → 既存デプロイの「デプロイを管理」→ 対象デプロイを「編集」→ 新しいバージョンを選んで更新する（URLを変えずに更新する場合）。
- 履歴シートは追記専用。肥大化した場合は月次/年次でアーカイブ用スプレッドシートに移す。
