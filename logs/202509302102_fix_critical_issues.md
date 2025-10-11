# Critical問題の修正

**日時**: 2025-09-30 21:02
**対象**: レビューで指摘されたCritical優先度の問題

---

## 修正完了項目

### 1. User ドメイン - ステータスチェック追加

#### 1.1 getUserProfile - 削除済みユーザーチェック
- **ファイル**: `src/core/application/user/getUserProfile.ts:33-38`
- **修正内容**: `status === "deleted"` のユーザーに対して NOT_FOUND エラーを返すよう修正

#### 1.2 resetPassword - アクティブユーザーチェック
- **ファイル**: `src/core/application/user/resetPassword.ts:84-92`
- **修正内容**: `status !== "active"` のユーザーがパスワードリセットできないよう PERMISSION_DENIED エラーを返すよう修正

#### 1.3 deleteAccount - 削除済みチェック
- **ファイル**: `src/core/application/user/deleteAccount.ts:43-51`
- **修正内容**: `status === "deleted"` のアカウントを再削除できないよう INVALID_STATE エラーを返すよう修正

---

### 2. Project ドメイン - トランザクション処理修正

#### 2.1 uploadFavicon
- **ファイル**: `src/core/application/project/uploadFavicon.ts:97-128`
- **修正内容**:
  - `context.withTransaction(tx)` を使用するよう修正
  - 古いfaviconの削除をトランザクション外で "fire and forget" 方式に変更
  - エラーハンドリングを try-catch パターンに統一

#### 2.2 uploadThumbnail
- **ファイル**: `src/core/application/project/uploadThumbnail.ts:104-150`
- **修正内容**:
  - `context.withTransaction(tx)` を使用するよう修正
  - 古いサムネイルの削除をトランザクション外で "fire and forget" 方式に変更
  - エラーハンドリングを try-catch パターンに統一

---

### 3. Component ドメイン - トランザクションコンテキストと初期バージョン

#### 3.1 updateComponentContent - トランザクションコンテキスト修正
- **ファイル**: `src/core/application/component/updateComponentContent.ts:82`
- **修正内容**: `{ ...context, db: tx }` から `context.withTransaction(tx)` に変更

#### 3.2 duplicateComponent - 初期バージョン保存追加
- **ファイル**: `src/core/application/component/duplicateComponent.ts:97-113`
- **修正内容**:
  - ComponentVersion の作成と保存処理を追加
  - versionNumber: 1, saveType: "manual" で初期バージョンを保存

---

### 4. Page ドメイン - 戻り値型とトランザクション処理

#### 4.1 getLatestVersionNumber - 戻り値型修正
- **ファイル**: `src/core/domain/page/ports/pageVersionRepository.ts:21-23`
- **修正内容**: 戻り値型を `number` から `VersionNumber | null` に変更

- **ファイル**: `src/core/adapters/drizzlePglite/pageVersionRepository.ts:196-221`
- **修正内容**:
  - バージョンが存在しない場合、`0` の代わりに `null` を返すよう修正
  - import に `VersionNumber` 型を追加

#### 4.2 getLatestVersionNumber 呼び出し側の修正
- **ファイル**:
  - `src/core/application/page/restorePageVersion.ts:114`
  - `src/core/application/page/savePageVersion.ts:70`
  - `src/core/application/page/updatePageContent.ts:104`
- **修正内容**: `(latestVersionResult.value ?? 0) + 1` で null を処理

#### 4.3 duplicatePage - エラーコード修正
- **ファイル**: `src/core/application/page/duplicatePage.ts:78-83`
- **修正内容**: パス競合時のエラーコードを PERMISSION_DENIED から CONFLICT に変更

#### 4.4 savePageVersion - 未使用定数削除
- **ファイル**: `src/core/application/page/savePageVersion.ts:25-26`
- **修正内容**: `MAX_AUTO_SAVE_THRESHOLD` と `MAX_AUTO_SAVE_VERSIONS` を削除

#### 4.5 uploadThumbnail - トランザクション処理修正
- **ファイル**: `src/core/application/page/uploadThumbnail.ts:109-153`
- **修正内容**:
  - `context.withTransaction(tx)` を使用するよう修正
  - 古いサムネイルの削除をトランザクション外で "fire and forget" 方式に変更
  - エラーハンドリングを try-catch パターンに統一

---

### 5. ImageUpload ドメイン - ICO/SVG サポート追加

#### 5.1 ALLOWED_FORMATS.favicon 修正
- **ファイル**: `src/core/domain/imageUpload/valueObject.ts:41-50`
- **修正内容**:
  - 不要な `image/jpeg` と `image/webp` を削除
  - `image/svg+xml` を追加
  - 最終形: `["image/png", "image/x-icon", "image/vnd.microsoft.icon", "image/svg+xml"]`

#### 5.2 IMAGE_SIGNATURES に ICO/SVG 追加
- **ファイル**: `src/core/adapters/cloudflareR2/imageUploadService.ts:26-49`
- **修正内容**:
  - `image/x-icon`: `[0x00, 0x00, 0x01, 0x00]`
  - `image/vnd.microsoft.icon`: `[0x00, 0x00, 0x01, 0x00]`
  - `image/svg+xml`: `[0x3c, 0x3f, 0x78, 0x6d]` (<?xml) と `[0x3c, 0x73, 0x76, 0x67]` (<svg)

#### 5.3 MIMETYPE_TO_EXTENSION に ICO/SVG 追加
- **ファイル**: `src/core/adapters/cloudflareR2/imageUploadService.ts:51-58`
- **修正内容**:
  - `image/x-icon`: "ico"
  - `image/vnd.microsoft.icon`: "ico"
  - `image/svg+xml`: "svg"

---

## 検証結果

### 型チェック
```bash
pnpm typecheck
```
**結果**: ✅ エラー 0件

### リンター
```bash
pnpm lint:fix
```
**結果**: ⚠️ 警告 35件（主に `noExplicitAny`, `noNonNullAssertion` 等のコード品質警告）

### フォーマット
```bash
pnpm format
```
**結果**: ✅ 完了

---

## 未対応項目（High以下の優先度）

以下の項目は仕様変更を伴う可能性があるため、個別に検討が必要:

### High 優先度
1. User: 認証エラーハンドリングの不整合
2. User: registerUser/authenticateUser の出力型不一致
3. Project: 画像フォーマット検証（ThumbnailUrl, FaviconUrl）
4. Component: uploadThumbnail の ImageUploadService 連携欠落
5. Component: reconstructComponent でのビジネスルール検証欠落
6. Page: schema の型アサーション問題

### Medium 優先度
1. User: suspended ステータス関連（suspendUser メソッド、ユースケース）
2. User: パスワードリセットトークン有効期限のマジックナンバー
3. Project: ProjectDeleted イベントハンドラー未実装
4. Component: publishComponent の thumbnail 必須チェック
5. Component: restoreComponentVersion のエラー型
6. ImageUpload: Component サムネイルサイズ制限の不整合

### Low 優先度
1. Adapter: Schema での TEXT 型使用（UUID 型の検討）

---

## まとめ

Critical優先度の問題（User, Project, Component, Page, ImageUpload の各ドメイン）を全て修正し、型チェックを通過しました。トランザクション処理、ステータスチェック、戻り値型の不整合が解消されています。