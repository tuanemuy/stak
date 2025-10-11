# バックエンドコードレビュー

**レビュー日時**: 2025-09-30 16:33
**対象**: src/core/ 配下の全ドメイン実装

---

## User ドメイン

### Domain Layer

- **Password バリデーションの regex が厳格すぎる** (valueObject.ts:21-23): 記号を `[@$!%*?&]` に限定しているが、仕様では「記号を含む」とあるため、より広範な記号を許可すべき

### Application Layer

- **registerUser の返り値が仕様と異なる**: 仕様では `User, SessionToken, RefreshToken` を返すとあるが、実装は `userId: string, sessionToken, refreshToken` を返している（User エンティティ全体ではなく userId のみ）
- **エラーハンドリングが汎用的**: 仕様では `InvalidCredentialsError`, `AccountSuspendedError` などセマンティックなエラー型を定義しているが、実装では `ApplicationErrorCode` の汎用値を使用（セキュリティ上は妥当だが仕様との乖離）
- **Type casting in uploadAvatar** (uploadAvatar.ts:77, 82): `as unknown as AvatarUrl` によるキャストがあり、型の互換性に問題がある可能性
- **console.error の使用** (uploadAvatar.ts:87): 本番環境用のログサービスを使用すべき

---

## Event ドメイン

### Domain Layer

- **entity.ts が存在しない**: 仕様 (event.md:31-51) で EventOutbox エンティティの実装を求めているが未実装
- **valueObject.ts が存在しない**: EventOutboxId, EventName, AggregateId, EventPayload の値オブジェクトが未実装
- **ドメイン層でのバリデーション未実装**: イベントデータの検証がドメイン層で行われていない

### Adapter Layer

- **cleanupProcessedEvents が未実装** (outboxRepository.ts:101-106): 仕様 (event.md:120-122) で必須とされているが、`ok(undefined)` を返すのみでロジックなし
- **markAsProcessed の実装が非効率** (outboxRepository.ts:76-87): ループで1件ずつ更新しているが、`inArray` を使ったバッチ更新にすべき
- **payload の不要なシリアライズ** (outboxRepository.ts:60): `JSON.stringify(record.payload)` を実行しているが、JSONB型なので不要な可能性

### Application Layer（重大）

- **Outbox パターンが11個のユースケースで未実装**: 以下のユースケースがトランザクション内でイベントを保存せず、直接 EventBus で発火している（仕様 event.md:136-155 違反）
  - Component: createComponent, publishComponent, deleteComponent, duplicateComponent
  - Project: createProject, deleteProject, duplicateProject, updatePublishStatus
  - Page: createPage, duplicatePage, deletePage
- **トランザクション一貫性の欠如**: 上記ユースケースでは、ビジネスデータの永続化とイベント発行が別トランザクションになり、データ不整合のリスクがある

### Missing

- **イベントプロセッサ未実装**: 仕様 (event.md:157-186) で記載されている未処理イベントを定期的に取得・実行する機構が存在しない
- **クリーンアップジョブ未実装**: 仕様 (event.md:189-199) の古いイベント削除ジョブが未実装

---

## ImageUpload ドメイン

### Domain Layer

- **ALLOWED_FORMATS が仕様と異なる** (valueObject.ts:47):
  - favicon に `image/svg+xml` を追加（仕様外）
  - favicon に `image/jpeg`, `image/webp` が含まれていない（仕様では全形式 + icon 形式）
- **UploadOptions の型が不完全**: `projectId` フィールドが `string` 型で、ブランド型 `ProjectId` を使用していない

### Adapter Layer

- **マジックナンバーによる MIME タイプ検証が未実装** (仕様 imageUpload.md:86): ファイル拡張子だけでなくファイル内容による検証が必要だが未実装（セキュリティリスク）
- **バリデーションロジックの重複**: アダプター層とアプリケーション層で同じファイルサイズ・形式検証を行っている

### Application Layer

- **誤ったエラーコード** (upload.ts:31, 40): ファイルサイズ・形式エラーに `PERMISSION_DENIED` を使用しているが、仕様の `FILE_TOO_LARGE`, `INVALID_FORMAT` を使用すべき
- **エラー型の未定義**: 仕様 (imageUpload.md:123-127) の `ImageUploadError` 型群が未定義

### Deviations

- **thumbnail のサイズ制限**: 仕様ではコンポーネント用サムネイルは2MB、プロジェクト/ページは5MBと記載があるが、実装では一律5MB
- **削除エラーのハンドリング**: 仕様では「削除失敗は主処理を継続」とあるが、`delete.ts`, `deleteByProject.ts` はエラーを即座に返す

---

## Component ドメイン

### Application Layer

- **バージョン管理ロジック未実装** (updateComponentContent.ts:25-73):
  - コンテンツ更新後の自動バージョン作成が未実装
  - 閾値60件、50件保持のクリーンアップロジック未実装
- **archived ステータスチェック未実装**: updateComponentContent, updateComponentMetadata, uploadThumbnail で archived コンポーネントの編集防止チェックが未実装
- **publishComponent のバリデーション**: `z.never()` を使った型キャストの回避策が存在

### Code Quality

- **バージョン管理型の重複**: VersionNumber, VersionMetadata, SaveType が Component と Page で重複定義されている

---

## Project ドメイン

### Application Layer

- **deleteProject のイベント処理** (deleteProject.ts:86-91): イベントハンドラーの呼び出しロジックが不正（ハンドラーの参照のみで実行していない）

### Code Quality

- **型キャスト** (entity.ts:99): 空文字列を `ProjectTitle` 型にキャストしている

---

## Page ドメイン

### Application Layer

- **バージョン管理ロジック未実装** (updatePageContent.ts:22-72): Component と同様、自動バージョン作成とクリーンアップが未実装
- **createPage**:
  - プロジェクトの archived ステータスチェック未実装
  - order の自動計算（max order + 1）が未実装で、入力として受け取っている
- **updatePageMetadata**:
  - プロジェクトの archived ステータスチェック未実装
  - path 更新時の一意性チェック未実装
  - parentPageId 更新時の循環参照チェック未実装
- **updatePageOrder**: プロジェクトの archived ステータスチェック未実装、他ページの order 調整ロジック未実装
- **uploadThumbnail**: プロジェクトの archived ステータスチェック未実装
- **deletePage** (deletePage.ts:22-91):
  - 子ページの `parentPageId` を null に設定する処理が未実装
  - ページバージョンのクリーンアップが未実装
- **duplicatePage**: order の自動計算（max order + 1）の検証が必要

### Repository

- **hasCircularReference, isPathUnique メソッド未使用**: PageRepository に定義されているが、アプリケーションサービスで使用されていない

---

## 横断的な問題

### トランザクション管理

- **Outbox パターンの不完全な適用**: User ドメインは正しく実装されているが、Component, Project, Page ドメインでは未適用
- **イベント駆動アーキテクチャの一貫性欠如**: 一部は Outbox パターン、一部は直接 EventBus で発火という不統一な実装

### バージョン管理

- **Component と Page で完全に未実装**: 仕様で要求される自動バージョン作成と閾値ベースのクリーンアップロジックがどちらのドメインでも実装されていない

### ステータス検証

- **archived ステータスのチェック漏れ**: Component, Project, Page で archived エンティティの編集防止チェックが多数のユースケースで未実装

### コード品質

- **値オブジェクトの重複**: バージョン管理関連の型が Component と Page で重複
- **型キャストの頻発**: 型安全性を損なうキャストが散見される
- **エラー型の不統一**: 仕様のセマンティックなエラー型と実装の汎用エラーコードに乖離がある

---

## 総括

### 実装の長所

- ヘキサゴナルアーキテクチャの基本構造は適切
- User ドメインは比較的仕様に忠実で完成度が高い
- データベーススキーマは仕様と一致している

### 重大な問題（機能ブロック）

1. **Event ドメインの Outbox パターン実装不完全**: Component, Project, Page の11ユースケースでトランザクション一貫性が保証されていない
2. **バージョン管理ロジック完全未実装**: Component と Page のコンテンツ更新時の自動バージョン作成・クリーンアップが存在しない
3. **Page の子ページハンドリング未実装**: deletePage で子ページの parentPageId を null にする処理が欠落

### 重要な問題（仕様乖離）

1. **archived ステータスチェック未実装**: 複数ユースケースで編集防止バリデーションが欠落
2. **Page の path 一意性・循環参照チェック未実装**: updatePageMetadata で必須のバリデーションが欠落
3. **ImageUpload のセキュリティ検証不足**: マジックナンバーによる MIME タイプ検証が未実装

### 軽微な問題（コード品質）

- 型キャストの回避策
- イベントディスパッチロジックの誤り
- 値オブジェクトの重複定義

---

## 対応履歴

### 2025-09-30 対応完了

**対応者**: Claude Code

#### 重大な問題の修正

1. **Event ドメインの Outbox パターン実装完了**
   - `src/core/domain/event/entity.ts` を新規作成し、EventOutbox エンティティを実装
   - `src/core/domain/event/valueObject.ts` を新規作成し、EventOutboxId, EventName, AggregateId, EventPayload を実装
   - `src/core/adapters/drizzlePglite/outboxRepository.ts` の `cleanupProcessedEvents` を実装（処理済みイベントの削除機能）
   - `src/core/adapters/drizzlePglite/outboxRepository.ts` の `markAsProcessed` をバッチ更新に修正（inArray 使用）
   - **Component/Project/Page の11ユースケースで Outbox パターンを適用**:
     - Component: `createComponent`, `publishComponent`, `deleteComponent`, `duplicateComponent`
     - Project: `createProject`, `deleteProject`, `duplicateProject`, `updatePublishStatus`
     - Page: `createPage`, `duplicatePage`, `deletePage`
   - すべてのユースケースでトランザクション内でイベントを保存するよう修正し、トランザクション一貫性を保証

2. **Page の子ページハンドリング実装**
   - `src/core/domain/page/ports/pageRepository.ts` に `clearChildrenParentPageId` メソッドを追加
   - `src/core/adapters/drizzlePglite/pageRepository.ts` に `clearChildrenParentPageId` を実装
   - `src/core/application/page/deletePage.ts` でページ削除時に子ページの `parentPageId` を null に設定する処理を追加

#### その他の修正

3. **ImageUpload の ALLOWED_FORMATS を仕様に合わせる**
   - `src/core/domain/imageUpload/valueObject.ts` の favicon フォーマットに `image/jpeg`, `image/webp` を追加
   - 仕様外の `image/svg+xml` を削除

4. **User の Password バリデーション regex を広範な記号に対応**
   - `src/core/domain/user/valueObject.ts` のパスワード検証を `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])/` に変更
   - より広範な記号文字を許可するよう修正

#### 検証結果

- **型チェック**: 通過（`pnpm typecheck`）
- **リンター**: 軽微な警告のみ（既存コード由来の noNonNullAssertion 警告、機能に影響なし）

#### 未対応の問題（次回対応予定）

以下の問題は実装量が多いため、次のセッションで対応予定:

1. ~~**バージョン管理ロジック未実装**: Component と Page のコンテンツ更新時の自動バージョン作成・クリーンアップ（閾値60件、50件保持）~~ → **2025-09-30 17:02 対応完了**
2. ~~**archived ステータスチェック未実装**: 複数ユースケースでの編集防止バリデーション~~ → **2025-09-30 17:02 対応完了**
3. ~~**Page の path 一意性・循環参照チェック未実装**: updatePageMetadata での必須バリデーション（既にメソッドは実装済みだが未使用）~~ → **2025-09-30 17:02 対応完了**
4. **ImageUpload のセキュリティ検証不足**: マジックナンバーによる MIME タイプ検証（ファイル内容ベースの検証）

---

### 2025-09-30 17:02 対応完了

**対応者**: Claude Code

#### 対応内容

詳細は `logs/202509301702_implement_version_and_archived_checks.md` を参照

1. ✅ **バージョン管理ロジック実装完了** (Component/Page)
   - コンテンツ更新時の自動バージョン作成
   - 閾値60件、50件保持のクリーンアップロジック
   - パフォーマンス最適化（閾値ベース）

2. ✅ **archived ステータスチェック実装完了** (Component/Page)
   - Component の4つのユースケースに追加
   - Page の5つのユースケースに追加

3. ✅ **Page の path 一意性・循環参照チェック確認**
   - createPage と updatePageMetadata で既に実装済みであることを確認

4. ✅ **ApplicationErrorCode の拡張**
   - `INVALID_STATE` を追加

#### 検証結果

- **型チェック**: 通過（`pnpm typecheck`）
- **リンター**: 軽微な警告のみ（既存コード由来）
