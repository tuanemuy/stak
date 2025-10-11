# バックエンドコードレビュー

**レビュー日時**: 2025-09-30 17:29

**対象範囲**: User, Project, Component, Page, Event, ImageUploadドメイン

---

## 1. User ドメイン

### 重大な問題

- **src/core/application/user/authenticateUser.ts:47-54** - ユーザーステータスがactive以外の場合、仕様書では`AccountSuspendedError`、`AccountDeletedError`を区別して返すべきだが、実装では汎用的な「Invalid email or password」エラーで統一されている。セキュリティ上の判断であれば仕様書を修正すべき

### 中程度の問題

- **src/core/application/user/uploadAvatar.ts:77,82** - `avatarUrl`の型と`uploadResult`の型の間で`unknown`を使った型キャストが実施されており、型の整合性に問題がある可能性

- **src/core/adapters/drizzlePglite/passwordResetTokenRepository.ts:63-64** - `as UserId`、`as PasswordResetToken`で型キャストを実施。`reconstructUser`同様に`validate`を通すべき

- **src/core/domain/user/ports/tokenService.ts:13-17** - TokenServiceのメソッドが同期的な`Result`を返しているが、他のサービス（PasswordHashService、EmailService）と異なり非同期の`Promise<Result>`を返していない。インターフェースの一貫性に欠ける

### 軽微な問題

- **src/core/application/user/updateUserProfile.ts:全体** - イベントが発行されていない（仕様書にも記載なし）。将来的に`UserProfileUpdated`イベントが必要になる可能性を検討すべき

- **src/core/application/user/uploadAvatar.ts:全体** - イベントが発行されていない。将来的に`UserAvatarUpdated`イベントが必要になる可能性を検討すべき

---

## 2. Project ドメイン

### 重大な問題

- **src/core/application/project/updateProject.ts:全体** - アーカイブ済みチェックが未実装（仕様書では必須）

- **src/core/application/project/updateMetadata.ts:全体** - アーカイブ済みチェックが未実装（仕様書では必須）

- **src/core/application/project/uploadFavicon.ts:全体** - アーカイブ済みチェックが未実装（仕様書では必須）

- **src/core/application/project/uploadThumbnail.ts:全体** - アーカイブ済みチェックが未実装（仕様書では必須）

- **src/core/application/project/uploadFavicon.ts:全体** - 画像アップロード処理が未実装。仕様書では`ImageUploadService`を使用すべきだが、現在は`faviconUrl`をそのまま受け取っている

- **src/core/application/project/uploadThumbnail.ts:全体** - 画像アップロード処理が未実装。仕様書では`ImageUploadService`を使用すべきだが、現在は`thumbnailUrl`をそのまま受け取っている

- **src/core/application/project/duplicateProject.ts:19** - `newName`が必須になっているが、仕様書では「(オプション、省略時は元の名前 + " (Copy)")」。オプショナルにしてデフォルト名生成ロジックを実装すべき

### 軽微な問題

- **src/core/domain/project/valueObject.ts:32-33** - `ProjectTitle`のスキーマに`.min(1)`がなく、空文字列を許容。公開時の必須チェックと矛盾する可能性

- **src/core/domain/project/valueObject.ts:36-50** - `ThumbnailUrl`と`FaviconUrl`のスキーマで画像拡張子の検証が未実装。仕様書では明確に許可される画像形式が指定されている

- **src/core/domain/project/entity.ts:99** - `title`を空文字列で初期化しているが、型として`ProjectTitle`（ブランド型）を使用。型安全性の観点から明示的にキャストするか、初期化専用ヘルパーを用意すべき

- **src/core/application/project/updateProject.ts:70-76** - トランザクション処理が未実装

- **src/core/application/project/updateMetadata.ts:70-76** - トランザクション処理が未実装

- **src/core/application/project/uploadFavicon.ts:64-68** - トランザクション処理が未実装

- **src/core/application/project/uploadThumbnail.ts:67-71** - トランザクション処理が未実装

### 確認が必要な点

- **イベントハンドラー** - `src/core/application/project/eventHandlers/`ディレクトリが存在しない。仕様書では`ProjectDeleted`イベントハンドラーで非同期に画像削除を行う推奨実装が記載されているが未実装

- **src/core/application/project/createProject.ts:3** - 仕様書では`description`はオプションで省略時は空文字列だが、実装では必須として受け取っている

---

## 3. Component ドメイン

### 重大な問題

- **src/core/application/component/createComponent.ts:58** - 不要なnull assertion (`component!`)を使用

- **src/core/application/component/duplicateComponent.ts:77-80** - 仕様では`thumbnailUrl`を`null`に設定すべきだが、実装では`originalComponent.thumbnailUrl`をそのままコピー

- **src/core/application/component/duplicateComponent.ts:53-60** - 仕様では「所有者、またはpublic」の場合にアクセス可能だが、実装では所有者のみチェック。publicコンポーネントを他のユーザーが複製できない

- **src/core/application/component/listComponentVersions.ts:47-54** - 仕様では「所有者、またはpublic」の場合にアクセス可能だが、実装では所有者のみチェック

- **src/core/application/component/saveComponentVersion.ts:26,31** - 仕様では入力に`description`のみ記載されているが、実装では`content`と`metadata`も受け取っている。仕様と乖離

- **src/core/application/component/restoreComponentVersion.ts:全体** - 仕様の処理フロー8「復元を記録するバージョンを作成（手動保存扱い）」が未実装

- **src/core/application/component/restoreComponentVersion.ts:85-92** - archivedステータスのチェックが未実装

- **src/core/application/component/createComponent.ts:全体** - 仕様の処理フロー5「初期バージョンを保存（ComponentVersionRepository）」が未実装

### トランザクション関連の問題

- **src/core/application/component/updateComponentContent.ts:80-133** - トランザクション処理が未実装。コンポーネント保存、バージョン保存、クリーンアップが別々のトランザクションで実行されるため、一貫性が保証されない

- **src/core/application/component/updateComponentMetadata.ts:89** - トランザクションが未使用

- **src/core/application/component/uploadThumbnail.ts:78** - トランザクションが未使用

### その他の問題

- **src/core/application/component/saveComponentVersion.ts:31** - `MAX_AUTO_SAVE_VERSIONS`が10だが、仕様では閾値60件、保持数50件と記載。設定値の不整合

- **src/core/domain/component/entity.ts:219-221** - `publishComponent`関数でthumbnailUrlがnullの場合のエラーハンドリングが不適切。エラーメッセージが不明瞭

- 複数ファイルで不要なnull assertion（`!`）が使用されている

---

## 4. Page ドメイン

### 重大な問題

- **src/core/domain/page/valueObject.ts:44-49** - `PageThumbnailUrl`の画像形式検証（.jpg, .jpeg, .png, .webp）が未実装

- **src/core/application/page/createPage.ts:全体** - 初期バージョンの保存が未実装（仕様の処理フロー11）

- **src/core/application/page/createPage.ts:全体** - 最大orderの取得と設定が未実装（仕様の処理フロー8）

- **src/core/application/page/duplicatePage.ts:89** - `parentPageId`をコピーしているが、仕様では`null`に設定すべき

- **src/core/application/page/duplicatePage.ts:90** - `order`をコピーしているが、仕様では最大値+1を設定すべき

- **src/core/application/page/duplicatePage.ts:全体** - 初期バージョンの保存が未実装（仕様の処理フロー7）

- **src/core/application/page/deletePage.ts:57-69** - プロジェクトのarchivedチェックが未実装（仕様の処理フロー4）

- **src/core/application/page/restorePageVersion.ts:全体** - プロジェクトのarchivedチェックが未実装

- **src/core/application/page/restorePageVersion.ts:全体** - 復元を記録するバージョンの作成が未実装（仕様の処理フロー9）

- **src/core/application/page/savePageVersion.ts:22-32** - inputパラメータが仕様と異なる。仕様では`description`のみを受け取るべき

- **src/core/application/page/uploadThumbnail.ts:全体** - 画像アップロード処理が未実装。仕様では`ImageUploadService`を使用すべき

### エラーコードの不適切な使用

- **src/core/application/page/createPage.ts:82-87** - `PathAlreadyExists`エラーを`PERMISSION_DENIED`で表現。`INVALID_INPUT`や`ALREADY_EXISTS`が適切

- **src/core/application/page/updatePageMetadata.ts:93-98** - 同様に`PathAlreadyExists`エラーが`PERMISSION_DENIED`

- **src/core/application/page/updatePageMetadata.ts:112-117** - `CircularReference`エラーが`PERMISSION_DENIED`。`INVALID_INPUT`が適切

### バージョン番号の型安全性の問題

- **src/core/adapters/drizzlePglite/pageVersionRepository.ts:209** - `getLatestVersionNumber`でバージョンが存在しない場合に`0 as VersionNumber`を返しているが、`VersionNumber`は`positive()`と定義されており0は正の数ではない

### トランザクション処理の不整合

- **src/core/application/page/updatePageContent.ts:84-133** - トランザクションが未使用

- **src/core/application/page/updatePageMetadata.ts:134-139** - トランザクションが未使用

- **src/core/application/page/updatePageOrder.ts:79-84** - トランザクションが未使用

- **src/core/application/page/uploadThumbnail.ts:76-81** - トランザクションが未使用

- **src/core/application/page/restorePageVersion.ts:93-98** - トランザクションが未使用

### 欠落しているメソッド

- **PageRepository** - `getMaxOrder`メソッドがない。createPageとduplicatePageで最大orderを取得する必要があるが、ポート定義とアダプター実装の両方に該当メソッドが欠落

### バージョン管理の設定値不整合

- **src/core/application/page/savePageVersion.ts:31-32** - `MAX_AUTO_SAVE_VERSIONS = 10`だが、仕様では閾値60件、保持数50件

---

## 5. Event ドメイン

### 設計準拠の問題

- **src/core/domain/event/entity.ts:全体** - エンティティの設計がdocs/backend.mdのパターンに従っていない。`reconstructEventOutbox`関数が存在せず、`createEventOutbox`がneverthrowの`Result`型を返さずに独自の`{ ok: boolean, ... }`型を返している

- **src/core/domain/event/valueObject.ts:全体** - Zodスキーマのブランド型（`z.brand<"EventOutboxId">()`）を使用せず、手動で型交差を定義。ファクトリ関数がneverthrowの`Result`を返さず、独自の`{ ok: boolean, ... }`型を返している

### Hexagonal Architectureの問題

- **src/core/adapters/drizzlePglite/outboxRepository.ts:26** - `event.payload as any`という型安全性を無視したキャストが存在

- **src/core/adapters/drizzlePglite/outboxRepository.ts:46** - 戻り値の型が`Promise<Result<any[], RepositoryError>>`になっており、`OutboxRecord[]`ではなく`any[]`を返している

### エラーハンドリングの問題

- **src/core/domain/event/entity.ts:36-74** - `createEventOutbox`関数がneverthrowの`Result`型を返していない。他のドメインエンティティと一貫性がない

- **src/core/domain/event/valueObject.ts:9-80** - すべてのファクトリ関数がneverthrowの`Result`を返していない。プロジェクト全体のエラーハンドリング方針と一貫性がない

### Outboxパターンの問題

- **src/core/domain/event/ports/outboxRepository.ts:5-12** - `OutboxRecord`型と`EventOutbox`エンティティの関係が不明瞭。仕様書では`EventOutbox`エンティティを返すべき

- **src/core/adapters/drizzlePglite/outboxRepository.ts:60** - `JSON.stringify(record.payload)`を実行しているが、schema定義で`payload: jsonb("payload")`となっているため、二重にJSON化している可能性

### 型安全性の問題

- **src/core/event/index.ts:3-8** - `DomainEvent<T>`インターフェースの`payload: T`と、Event仕様書で定義されている`EventPayload`型（Record<string, unknown>）の関係が不明瞭

---

## 6. ImageUpload ドメイン

### 設計準拠の問題

- **src/core/domain/imageUpload/valueObject.ts:17-22** - `UploadFile`型がZodスキーマで定義されていない。他の値オブジェクトと異なりバリデーションが実行されない可能性

- **src/core/domain/imageUpload/valueObject.ts:25-31** - `UploadOptions`型がZodスキーマで定義されていない

### Hexagonal Architectureの問題

- **src/core/application/imageUpload/upload.ts:27-35** - アプリケーション層でファイルサイズとフォーマットのバリデーションを実行。同じバリデーションが`CloudflareR2ImageUploadService`のアダプター層でも実行されており、バリデーションロジックが重複

- **src/core/adapters/cloudflareR2/imageUploadService.ts:49-67** - アダプター層がビジネスルール（ファイルサイズ・フォーマット検証）を持っている。Hexagonal Architectureの原則に反する

### エラーハンドリングの問題

- **src/core/application/imageUpload/upload.ts:31** - ファイルサイズ超過やフォーマット不正で`ApplicationErrorCode.PERMISSION_DENIED`を使用しているが、これは権限エラーではなくバリデーションエラー。適切なエラーコードが必要

### 画像バリデーションの問題

- **src/core/domain/imageUpload/valueObject.ts:8** - `imageUrlSchema`は`startsWith("https://")`で検証しているが、仕様書には「本番環境のみhttpsスキーム」と記載。開発環境でhttpを許可すべきか不明

- **src/core/adapters/cloudflareR2/imageUploadService.ts:全体** - 仕様書で言及されている「マジックナンバーによるMIMEタイプ検証」が未実装。ファイル拡張子のみでMIMEタイプを信頼しており、セキュリティリスク

### その他の問題

- **src/core/adapters/cloudflareR2/imageUploadService.ts:70** - ファイル拡張子を`file.originalName.split(".").pop()`で抽出。仕様書では「ユーザー提供のファイル名を使用せず、ランダムIDを生成」と記載されており、拡張子もMIMEタイプから推測すべき

- **src/core/adapters/cloudflareR2/imageUploadService.ts:89** - `imageUrl as ImageUrl`という型アサーションを使用しているが、生成されたURLがZodスキーマで検証されていない

---

## 全体的な推奨事項

### 最優先で対応すべき項目

1. **archivedステータスチェックの実装** - Project、Component、Pageドメインの更新系ユースケースで必須
2. **初期バージョンの保存** - Component、Pageドメインのcreate/duplicateユースケースで未実装
3. **バージョン復元時の記録** - Component、Pageドメインのrestoreユースケースで未実装
4. **画像アップロード処理の実装** - Project、Page、Componentのuploadユースケースで仕様と実装が乖離
5. **publicコンポーネントのアクセス制御** - Componentドメインのduplicate/listVersionsで未実装

### 設計の一貫性向上

1. **Eventドメインのneverthrow統一** - 独自の`{ ok: boolean, ... }`型からneverthrowの`Result`型へ移行
2. **トランザクション処理の統一** - イベント発行の有無に関わらず、一貫性のためトランザクションを使用
3. **エラーコードの適切な使用** - `PERMISSION_DENIED`の誤用を修正し、`INVALID_INPUT`や`ALREADY_EXISTS`など適切なエラーコードを使用
4. **バリデーションの責任分離** - アプリケーション層とアダプター層でのバリデーションロジック重複を解消

### セキュリティとバリデーション

1. **画像ファイルのマジックナンバー検証** - MIMEタイプのセキュリティ検証を実装
2. **ファイル名サニタイゼーション** - ユーザー提供のファイル名を使用せず、ランダムIDを生成
3. **画像拡張子の検証** - ThumbnailUrl、FaviconUrl、PageThumbnailUrlの拡張子検証を実装
4. **型安全性の向上** - 不要なnull assertionや型アサーションを削除

### コード品質

1. **バージョン管理の設定値統一** - MAX_AUTO_SAVE_VERSIONS、閾値、保持数を仕様書と一致させる
2. **PageRepository.getMaxOrderメソッドの追加** - orderの自動設定に必要
3. **型定義の整合性確認** - `DomainEvent<T>`と`EventPayload`、`UploadFile`のZodスキーマ定義など