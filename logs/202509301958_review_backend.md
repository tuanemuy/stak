# バックエンドコードレビュー

**日時**: 2025-09-30 19:58
**対象**: src/core/ 配下のバックエンド実装全体

---

## 1. User ドメイン

### 1.1 認証エラーハンドリングの不整合

**ファイル**: `src/core/application/user/authenticateUser.ts:47-54`

**問題**: ユーザーステータスが active でない場合、仕様ではアカウント停止/削除を区別したエラーを返すべきだが、実装では汎用エラーメッセージを返している。

**対応**: 仕様を更新してセキュリティのため汎用エラーを使用することを明記するか、仕様通りに AccountSuspendedError / AccountDeletedError を実装する。

### 1.2 getUserProfile でのステータスチェック欠落

**ファイル**: `src/core/application/user/getUserProfile.ts:1-34`

**問題**: 削除済みユーザーのプロフィール取得を防ぐステータスチェックがない。

**対応**: ユーザー取得後、ステータスが active または少なくとも deleted でないことを確認する。

### 1.3 resetPassword でのアクティブユーザーチェック欠落

**ファイル**: `src/core/application/user/resetPassword.ts:77-82`

**問題**: 削除済み/停止中ユーザーがパスワードリセット可能になっている。

**対応**: ユーザー取得後、`user.status !== "active"` をチェックして PERMISSION_DENIED エラーを返す。

### 1.4 deleteAccount での削除済みチェック欠落

**ファイル**: `src/core/application/user/deleteAccount.ts:36-41`

**問題**: 既に削除済みのアカウントを再削除可能になっている。

**対応**: `user.status === "deleted"` をチェックして INVALID_STATE エラーを返す。

### 1.5 認証失敗時のエラーコード不適切

**ファイル**: `src/core/application/user/authenticateUser.ts:38-44, 71-77`

**問題**: 認証失敗に NOT_FOUND を使用しているが、セマンティック的に不正確。

**対応**: INVALID_CREDENTIALS コードを追加するか、PERMISSION_DENIED を使用する。

### 1.6 User エンティティでの suspend メソッド欠落

**ファイル**: `src/core/domain/user/entity.ts:28-37`

**問題**: 仕様で suspended ステータスが定義されているが、suspendUser メソッドが存在しない。

**対応**: suspendUser メソッドを実装し UserSuspendedEvent を発行するか、suspended ステータスを仕様から削除する。

### 1.7 suspendUser ユースケース未実装

**問題**: suspended ステータスが定義されているが、対応するユースケースが存在しない。

**対応**: suspendUser ユースケースを実装するか、suspended ステータスが不要であれば仕様から削除する。

### 1.8 registerUser の出力型不一致

**ファイル**: `src/core/application/user/registerUser.ts:24-28`

**問題**: 仕様では User エンティティ全体を返すとあるが、実装では userId (string) のみ返している。

**対応**: User エンティティ全体を返すか、仕様を userId のみ返すよう更新する。

### 1.9 authenticateUser の出力型不一致

**ファイル**: `src/core/application/user/authenticateUser.ts:20-24`

**問題**: registerUser と同様、User エンティティではなく userId のみ返している。

**対応**: User エンティティ全体を返すか、仕様を更新する。

### 1.10 パスワードリセットトークン有効期限のマジックナンバー

**ファイル**: `src/core/application/user/requestPasswordReset.ts:56`

**問題**: 有効期限 60 分がハードコードされている。

**対応**: `PASSWORD_RESET_TOKEN_EXPIRY_HOURS = 1` などの定数を定義する。

---

## 2. Project ドメイン

### 2.1 ThumbnailUrl の画像フォーマット検証欠落

**ファイル**: `src/core/domain/project/valueObject.ts:36-41`

**問題**: 仕様では .jpg, .jpeg, .png, .webp の拡張子検証が必要だが実装されていない。

**対応**: URL 検証に画像フォーマット拡張子のチェックを追加する。

### 2.2 FaviconUrl の画像フォーマット検証欠落

**ファイル**: `src/core/domain/project/valueObject.ts:43-48`

**問題**: 仕様では .ico, .png, .svg の拡張子検証が必要だが実装されていない。

**対応**: URL 検証に画像フォーマット拡張子のチェックを追加する。

### 2.3 ALLOWED_FORMATS.favicon の不一致

**ファイル**: `src/core/domain/imageUpload/valueObject.ts:43-49`

**問題**: favicon の ALLOWED_FORMATS に `image/jpeg` と `image/webp` が含まれているが、仕様には存在しない。`image/svg+xml` が不足している。

**対応**: `["image/png", "image/x-icon", "image/vnd.microsoft.icon", "image/svg+xml"]` に変更する。

### 2.4 uploadFavicon のトランザクション処理不正

**ファイル**: `src/core/application/project/uploadFavicon.ts:98-112`

**問題**: トランザクション内で `context.projectRepository.save()` を使用しているが、`txContext.projectRepository.save()` を使用すべき。Result 型の処理も不適切。

**対応**: `txContext` を使用し、Result 型を適切に処理する。

### 2.5 uploadThumbnail のトランザクション構造不整合

**ファイル**: `src/core/application/project/uploadThumbnail.ts:105-141`

**問題**: トランザクションコンテキストの作成方法が不正確 (`txContext.db = tx` を代入)。古いサムネイル削除がトランザクション内で不適切に処理されている。

**対応**: `context.withTransaction(tx)` を使用し、古いリソース削除をトランザクション外で "fire and forget" 方式にする。

### 2.6 ProjectDeleted イベントハンドラー未実装

**問題**: 仕様ではプロジェクト削除時の画像クリーンアップイベントハンドラーが定義されているが、実装が存在しない。

**対応**: `src/core/application/project/eventHandlers/onProjectDeleted.ts` を実装するか、現在の "fire and forget" アプローチを採用していることをドキュメント化する。

---

## 3. Component ドメイン

### 3.1 publishComponent の thumbnail 必須チェックが不適切

**ファイル**: `src/core/domain/component/entity.ts:216-221`

**問題**: `validate(z.never(), null)` を使用してエラーを生成しているが、セマンティックな MissingThumbnailError を返すべき。

**対応**: 適切なドメインエラー型を定義し返す。

### 3.2 uploadThumbnail の ImageUploadService 連携欠落

**ファイル**: `src/core/application/component/uploadThumbnail.ts:1-103`

**問題**: 仕様では `UploadFile` を受け取り ImageUploadService で画像をアップロードすべきだが、実装では URL を直接受け取っている。古いサムネイル削除も未実装。

**対応**: `file: UploadFile` を入力とし、ImageUploadService 連携、古いサムネイル削除を実装する。

### 3.3 updateComponentContent のトランザクションコンテキスト誤用

**ファイル**: `src/core/application/component/updateComponentContent.ts:82`

**問題**: `{ ...context, db: tx }` でコンテキストを作成しているが、`context.withTransaction(tx)` を使用すべき。

**対応**: `const txContext = context.withTransaction(tx);` に変更する。

### 3.4 duplicateComponent での初期バージョン保存欠落

**ファイル**: `src/core/application/component/duplicateComponent.ts:86-103`

**問題**: 仕様ではコンポーネント複製時に初期バージョンを保存すべきだが実装されていない。

**対応**: ComponentVersion を作成し保存する処理を追加する (versionNumber: 1, saveType: "manual")。

### 3.5 restoreComponentVersion の不適切なエラー型

**ファイル**: `src/core/application/component/restoreComponentVersion.ts:68`

**問題**: アーカイブ済みコンポーネントチェックで PERMISSION_DENIED を使用しているが、INVALID_STATE を使用すべき。

**対応**: エラーコードを INVALID_STATE に変更する。

### 3.6 reconstructComponent でのビジネスルール検証欠落

**ファイル**: `src/core/domain/component/entity.ts:86-102`

**問題**: 仕様では status='public' の場合 thumbnailUrl が必須だが、reconstructComponent で検証されていない。

**対応**: スキーマに `.refine()` を追加するか、再構築後に検証を追加する。

---

## 4. Page ドメイン

### 4.1 getLatestVersionNumber の戻り値型不一致

**ファイル**: `src/core/domain/page/ports/pageVersionRepository.ts:21-23`

**問題**: 仕様では `VersionNumber` を返すべきだが `number` を返している。

**対応**: 戻り値型を `Result<VersionNumber, RepositoryError>` に変更する。

### 4.2 getLatestVersionNumber の無効な戻り値

**ファイル**: `src/core/adapters/drizzlePglite/pageVersionRepository.ts:196-221`

**問題**: バージョンが存在しない場合 `0` を返しているが、VersionNumber は正の整数のみ有効。

**対応**: バージョンが存在しない場合は特定のエラーを返すか、別の方法で処理する。

### 4.3 duplicatePage のエラーコード不正

**ファイル**: `src/core/application/page/duplicatePage.ts:79-84`

**問題**: パス競合時に PERMISSION_DENIED を使用しているが、CONFLICT を使用すべき。

**対応**: エラーコードを CONFLICT に変更する。

### 4.4 savePageVersion の未使用定数

**ファイル**: `src/core/application/page/savePageVersion.ts:25-26`

**問題**: `MAX_AUTO_SAVE_THRESHOLD` と `MAX_AUTO_SAVE_VERSIONS` が定義されているが未使用。

**対応**: 未使用定数を削除する。

### 4.5 uploadThumbnail のトランザクション処理不正

**ファイル**: `src/core/application/page/uploadThumbnail.ts:110-144`

**問題**: 古いサムネイル削除がトランザクション内で実行されているがコメントでは "outside transaction" と記載。トランザクション失敗時に孤立画像が残る可能性。

**対応**: 古いサムネイル削除をトランザクションコミット後に移動する。

### 4.6 uploadThumbnail のコンテキスト作成不正

**ファイル**: `src/core/application/page/uploadThumbnail.ts:111`

**問題**: `{ ...context, db: tx }` でコンテキストを作成しているが、`context.withTransaction(tx)` を使用すべき。

**対応**: `const txContext = context.withTransaction(tx);` に変更する。

### 4.7 schema の型アサーション問題

**ファイル**: `src/core/adapters/drizzlePglite/schema.ts:159-161`

**問題**: `parentPageId` の定義で `(): any` 型アサーションを使用しており型安全性が損なわれている。

**対応**: 型アサーションを削除し、適切な型付けを行う。

---

## 5. Event ドメイン

**問題なし**: Event ドメインの実装は仕様に準拠している。

---

## 6. ImageUpload ドメイン

### 6.1 ALLOWED_FORMATS.favicon に SVG フォーマット欠落

**ファイル**: `src/core/domain/imageUpload/valueObject.ts:43-49`

**問題**: favicon の ALLOWED_FORMATS に `image/svg+xml` が含まれていない。

**対応**: `image/svg+xml` を追加する。

### 6.2 ICO と SVG のマジックナンバー検証欠落

**ファイル**: `src/core/adapters/cloudflareR2/imageUploadService.ts:27-39`

**問題**: IMAGE_SIGNATURES に ICO と SVG のシグネチャが含まれておらず、アップロード時の検証に失敗する。

**対応**: 以下を追加する:
```typescript
"image/x-icon": [[0x00, 0x00, 0x01, 0x00]],
"image/vnd.microsoft.icon": [[0x00, 0x00, 0x01, 0x00]],
"image/svg+xml": [[0x3c, 0x3f, 0x78, 0x6d], [0x3c, 0x73, 0x76, 0x67]],
```

### 6.3 ICO と SVG の拡張子マッピング欠落

**ファイル**: `src/core/adapters/cloudflareR2/imageUploadService.ts:41-45`

**問題**: MIMETYPE_TO_EXTENSION に ICO と SVG のマッピングが含まれておらず、デフォルトで "jpg" 拡張子になる。

**対応**: 以下を追加する:
```typescript
"image/x-icon": "ico",
"image/vnd.microsoft.icon": "ico",
"image/svg+xml": "svg",
```

### 6.4 Component サムネイルサイズ制限の不整合

**ファイル**: `src/core/domain/imageUpload/valueObject.ts:37`

**問題**: thumbnail の FILE_SIZE_LIMITS が 5MB だが、Component 仕様では 2MB を要求している。

**対応**: 仕様を統一するか、ユースケースごとに異なる maxSize を渡せるよう実装を変更する。

---

## 7. Adapter 層

### 7.1 Schema での TEXT 型使用

**ファイル**: `src/core/adapters/drizzlePglite/schema.ts` (複数箇所)

**問題**: データベース仕様では UUID 型を使用すべきだが、全ての ID カラムで `text()` を使用している。

**対応**: 意図的な設計判断であればドキュメント化する。そうでなければ `uuid()` 型に変更する。

---

## サマリー

### 優先度: Critical (即座に修正が必要)

- User: ステータスチェック欠落 (3件)
- Project: トランザクション処理不正 (2件)
- Component: トランザクションコンテキスト誤用、初期バージョン保存欠落
- Page: 戻り値型不一致、トランザクション処理不正 (2件)
- ImageUpload: ICO/SVG サポート欠落 (3件)

### 優先度: High (早急に対応すべき)

- User: 認証エラーハンドリング、出力型不一致 (3件)
- Project: 画像フォーマット検証、ALLOWED_FORMATS 不一致
- Component: ImageUploadService 連携欠落、ビジネスルール検証欠落
- Page: エラーコード不正

### 優先度: Medium (改善推奨)

- User: suspended ステータス関連 (2件)
- Project: イベントハンドラー未実装
- Component: エラー型不適切
- Page: 未使用定数、型アサーション
- ImageUpload: サイズ制限不整合

### 優先度: Low (コード品質)

- User: マジックナンバー
- Adapter: Schema の型選択