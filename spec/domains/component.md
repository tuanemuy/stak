# Component ドメイン設計

## 概要

再利用可能なUIコンポーネントのライフサイクル管理を担うドメイン。コンポーネントの作成、編集、検索、バージョン管理を行う。

---

## エンティティ

### Component

再利用可能なコンポーネントのライフサイクルを管理するエンティティ。

**属性**:
- `id: ComponentId` - コンポーネントID（UUID）
- `ownerId: UserId` - 所有者のユーザーID
- `name: ComponentName` - コンポーネント名
- `description: ComponentDescription` - 説明
- `category: ComponentCategory` - カテゴリ
- `tags: ComponentTag[]` - タグ一覧
- `content: JsonValue` - コンテンツ構造（JSON、フロントエンドで定義）
- `status: ComponentStatus` - 公開ステータス
- `thumbnailUrl: ThumbnailUrl | null` - サムネイル画像URL
- `createdAt: DateTime` - 作成日時
- `updatedAt: DateTime` - 更新日時

**不変条件**:
- nameは空文字列ではない
- contentは有効なJSON形式である（最小限の構造検証）
- statusがpublicの場合、thumbnailUrlが設定されている必要がある

---

### ComponentVersion

コンポーネントの編集履歴を記録するエンティティ。

**属性**:
- `id: ComponentVersionId` - バージョンID（UUID）
- `componentId: ComponentId` - 所属するコンポーネントID
- `versionNumber: VersionNumber` - バージョン番号（自動インクリメント）
- `content: JsonValue` - その時点のコンテンツ構造（JSON、フロントエンドで定義）
- `metadata: VersionMetadata` - バージョンメタデータ
- `createdAt: DateTime` - 作成日時

**不変条件**:
- versionNumberはコンポーネント内で一意かつ連番
- contentは有効なJSON形式である（最小限の構造検証）

---

## 値オブジェクト

### ComponentId

**型**: 文字列（ブランド型）

コンポーネントを一意に識別するID。

**推奨形式**: UUID v7

**検証ルール**:
- 空文字列は不可
- システム内で一意である必要がある

### ComponentName

**型**: `string`

**検証ルール**:
- 1文字以上100文字以下
- 空文字列は不可

### ComponentDescription

**型**: `string`

**検証ルール**:
- 最大500文字
- 空文字列も許可

### ComponentCategory

**型**: 以下のいずれか
- `'layout'`
- `'navigation'`
- `'content'`
- `'form'`
- `'media'`
- `'other'`

### ComponentTag

**型**: `string`

**検証ルール**:
- 1文字以上50文字以下
- 小文字英数字とハイフンのみ
- 最大10個まで

### ComponentStatus

**型**: 以下のいずれか
- `'draft'`
- `'public'`
- `'archived'`

- `draft`: 下書き（所有者のみ閲覧可能）
- `public`: 公開（他のユーザーも閲覧・利用可能）
- `archived`: アーカイブ済み（所有者のみ閲覧可能、編集不可）

### ThumbnailUrl

**型**: `string`

**検証ルール**:
- 有効なURL形式
- https://スキーム

### ComponentVersionId

**型**: 文字列（ブランド型）

コンポーネントバージョンを一意に識別するID。

**推奨形式**: UUID v7

**検証ルール**:
- 空文字列は不可

### VersionNumber

**型**: `number`

1から始まる連番。

### VersionMetadata

**型**: オブジェクト
- saveType: SaveType
- description: string（オプション）

**SaveType**: 以下のいずれか
- `'auto'`: 自動保存によるバージョン
- `'manual'`: ユーザーが明示的に保存したバージョン

---

## ポート（インターフェース）

### ComponentRepository

**メソッド**:

- **findById**: IDによるコンポーネント検索
  - 入力: id: ComponentId
  - 出力: Promise<Result<Component | null, RepositoryError>>

- **findByOwnerId**: 所有者によるフィルタリング
  - 入力:
    - ownerId: UserId
    - filter: ComponentFilter（オプション）
    - pagination: Pagination（オプション）
  - 出力: Promise<Result<PaginatedResult<Component>, RepositoryError>>

- **findPublic**: 公開コンポーネントの検索（全ユーザー対象）
  - 入力:
    - filter: ComponentFilter（オプション）
    - pagination: Pagination（オプション）
  - 出力: Promise<Result<PaginatedResult<Component>, RepositoryError>>

- **save**: 永続化
  - 入力: component: Component
  - 出力: Promise<Result<Component, RepositoryError>>

- **delete**: 削除（物理削除）
  - 入力: id: ComponentId
  - 出力: Promise<Result<void, RepositoryError>>

**ComponentFilter**: オブジェクト
- query: string（オプション） - 名前・説明で検索
- category: ComponentCategory（オプション）
- tags: ComponentTag[]（オプション）
- status: ComponentStatus（オプション）
- sortBy: 'createdAt' | 'updatedAt' | 'name'（オプション）
- sortOrder: 'asc' | 'desc'（オプション）

**Pagination**: オブジェクト
- page: number
- limit: number

**PaginatedResult<T>**: オブジェクト
- items: T[]
- total: number
- page: number
- limit: number
- totalPages: number

### ComponentVersionRepository

**メソッド**:

- **findByComponentId**: バージョン履歴の取得
  - 入力:
    - componentId: ComponentId
    - pagination: Pagination（オプション）
  - 出力: Promise<Result<PaginatedResult<ComponentVersion>, RepositoryError>>

- **findById**: 特定バージョンの取得
  - 入力: id: ComponentVersionId
  - 出力: Promise<Result<ComponentVersion | null, RepositoryError>>

- **save**: バージョンの保存
  - 入力: version: ComponentVersion
  - 出力: Promise<Result<ComponentVersion, RepositoryError>>

- **getLatestVersionNumber**: 最新バージョン番号の取得
  - 入力: componentId: ComponentId
  - 出力: Promise<Result<VersionNumber, RepositoryError>>

- **countAutoSaveVersions**: 自動保存バージョン数を取得
  - 入力: componentId: ComponentId
  - 出力: Promise<Result<number, RepositoryError>>

- **deleteOldVersions**: 古い自動保存バージョンの削除（保持数制限）
  - 入力:
    - componentId: ComponentId
    - keepCount: number
    - saveType: 'auto'（自動保存バージョンのみ削除）
  - 出力: Promise<Result<void, RepositoryError>>

---

## ユースケース

### 1. createComponent

新規コンポーネントを作成。

**入力**:
- ownerId: UserId
- name: ComponentName
- description: ComponentDescription（オプション）
- category: ComponentCategory
- tags: ComponentTag[]（オプション）

**出力**:
- Result<Component, CreateComponentError>

**処理フロー**:
1. 初期のコンテンツ構造（空のJSON、例: `{}`）を生成
2. Componentエンティティを生成
3. statusをdraftに設定
4. Componentを永続化（ComponentRepository）
5. 初期バージョンを保存（ComponentVersionRepository）
6. 結果を返す

**エラー**:
- InvalidNameError: 名前が検証ルールを満たさない
- InvalidTagsError: タグが検証ルールを満たさない
- RepositoryError: データベースエラー

---

### 2. getComponent

コンポーネント情報を取得。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用

**出力**:
- Result<Component, GetComponentError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. アクセス権限をチェック:
   - 所有者の場合: すべてのステータスでアクセス可能
   - 所有者以外の場合: statusがpublicの場合のみアクセス可能
3. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: アクセス権限がない
- RepositoryError: データベースエラー

---

### 3. listComponents

コンポーネント一覧を取得。

**入力**:
- userId: UserId
- filter: ComponentFilter（オプション）
- pagination: Pagination（オプション）

**出力**:
- Result<PaginatedResult<Component>, ListComponentsError>

**処理フロー**:
1. 所有するコンポーネント一覧を取得（ComponentRepository）
2. フィルタリング・ソート・ページネーションを適用
3. 結果を返す

**エラー**:
- RepositoryError: データベースエラー

---

### 4. searchPublicComponents

公開コンポーネントを検索（全ユーザー対象）。

**入力**:
- filter: ComponentFilter（オプション）
- pagination: Pagination（オプション）

**出力**:
- Result<PaginatedResult<Component>, SearchPublicComponentsError>

**処理フロー**:
1. 公開コンポーネント一覧を取得（ComponentRepository）
2. フィルタリング・ソート・ページネーションを適用
3. 結果を返す

**エラー**:
- RepositoryError: データベースエラー

---

### 5. updateComponentContent

コンポーネントのコンテンツ構造を更新（自動保存）。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用
- content: JsonValue

**出力**:
- Result<Component, UpdateComponentContentError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. コンテンツ構造をバリデーション（最小限のJSON構造検証）
5. コンテンツを更新
6. 更新日時を設定
7. Componentを永続化（ComponentRepository）
8. 自動保存バージョンを作成（ComponentVersionRepository）
9. 自動保存バージョン数を確認し、閾値（60件）を超えている場合のみクリーンアップを実行（最新50件のみ保持）
10. 結果を返す

**バージョンクリーンアップ戦略**:
- **閾値ベースのクリーンアップ**: 自動保存バージョンが60件を超えたときのみクリーンアップを実行し、最新50件を保持
- **対象**: `saveType='auto'`のバージョンのみ。手動保存バージョン（`saveType='manual'`）は保持数制限の対象外
- **実装方法**: `ComponentVersionRepository.deleteOldVersions`を使用（閾値チェックはアプリケーション層で実施）
- **パフォーマンス最適化**: 毎回ではなく閾値を超えた場合のみ実行することで、レスポンスタイムへの影響を最小化
- **補完**: 定期バッチ処理（例: 毎日深夜のcronジョブ）でシステム全体の古いバージョンをクリーンアップすることを推奨

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ComponentArchivedError: アーカイブ済みコンポーネント
- InvalidContentError: コンテンツ構造が無効
- RepositoryError: データベースエラー

---

### 6. updateComponentMetadata

コンポーネントのメタデータを更新。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用
- name: ComponentName（オプション）
- description: ComponentDescription（オプション）
- category: ComponentCategory（オプション）
- tags: ComponentTag[]（オプション）

**出力**:
- Result<Component, UpdateComponentMetadataError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. メタデータを更新
5. 更新日時を設定
6. Componentを永続化（ComponentRepository）
7. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ComponentArchivedError: アーカイブ済みコンポーネント
- InvalidNameError: 名前が検証ルールを満たさない
- InvalidTagsError: タグが検証ルールを満たさない
- RepositoryError: データベースエラー

---

### 7. uploadThumbnail

コンポーネントのサムネイル画像をアップロード。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用
- file: UploadFile - サムネイル画像ファイル

**出力**:
- Result<Component, UploadThumbnailError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. 画像をアップロード（ImageUploadService）
   - type: 'thumbnail'
   - maxSize: 2MB
   - allowedFormats: ['image/png', 'image/jpeg', 'image/webp']
5. 古いサムネイルがあれば削除（ImageUploadService）
6. thumbnailUrlを更新
7. 更新日時を設定
8. Componentを永続化（ComponentRepository）
9. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ComponentArchivedError: アーカイブ済みコンポーネント
- ImageUploadError: 画像アップロードエラー（ファイルサイズ超過、不正なフォーマットなど）
- RepositoryError: データベースエラー

---

### 8. publishComponent

コンポーネントを公開。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用

**出力**:
- Result<Component, PublishComponentError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. thumbnailUrlが設定されているか確認（未設定の場合はエラー）
5. statusをpublicに変更
6. 更新日時を設定
7. Componentを永続化（ComponentRepository）
8. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ComponentArchivedError: アーカイブ済みコンポーネント
- MissingThumbnailError: サムネイル画像が未設定
- RepositoryError: データベースエラー

---

### 9. archiveComponent

コンポーネントをアーカイブ。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用

**出力**:
- Result<Component, ArchiveComponentError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. statusをarchivedに変更
4. 更新日時を設定
5. Componentを永続化（ComponentRepository）
6. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 10. duplicateComponent

コンポーネントを複製。

**入力**:
- componentId: ComponentId
- userId: UserId - 新しい所有者
- newName: ComponentName（オプション） - 新しい名前（省略時は元の名前 + " (Copy)"）

**出力**:
- Result<Component, DuplicateComponentError>

**処理フロー**:
1. 元のコンポーネントを取得（ComponentRepository）
2. アクセス権限をチェック（所有者、またはpublic）
3. 新しいComponentエンティティを生成:
   - 新しいID
   - ownerIdを新しいユーザーIDに設定
   - nameを設定（newName、または元の名前 + " (Copy)"）
   - contentをコピー
   - statusをdraftに設定
   - thumbnailUrlをnullに設定
4. 新しいComponentを永続化（ComponentRepository）
5. 初期バージョンを保存（ComponentVersionRepository）
6. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: アクセス権限がない
- RepositoryError: データベースエラー

---

### 11. deleteComponent

コンポーネントを削除（物理削除）。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用

**出力**:
- Result<void, DeleteComponentError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. コンポーネントを削除（ComponentRepository）
4. バージョン履歴も削除（ComponentVersionRepository）
5. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 12. saveComponentVersion

コンポーネントの現在の状態を手動でバージョンとして保存。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用
- description: string（オプション） - バージョンの説明

**出力**:
- Result<ComponentVersion, SaveComponentVersionError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. 最新バージョン番号を取得（ComponentVersionRepository）
4. 新しいバージョン番号を計算（+1）
5. ComponentVersionエンティティを生成（saveType: manual）
6. バージョンを保存（ComponentVersionRepository）
7. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 13. listComponentVersions

コンポーネントのバージョン履歴を取得。

**入力**:
- componentId: ComponentId
- userId: UserId - アクセス権限チェック用
- pagination: Pagination（オプション）

**出力**:
- Result<PaginatedResult<ComponentVersion>, ListComponentVersionsError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. アクセス権限をチェック（所有者、またはpublic）
3. バージョン履歴を取得（ComponentVersionRepository）
4. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- AccessDeniedError: アクセス権限がない
- RepositoryError: データベースエラー

---

### 14. restoreComponentVersion

コンポーネントを特定のバージョンに復元。

**入力**:
- componentId: ComponentId
- versionId: ComponentVersionId
- userId: UserId - アクセス権限チェック用

**出力**:
- Result<Component, RestoreComponentVersionError>

**処理フロー**:
1. コンポーネントを取得（ComponentRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. 指定されたバージョンを取得（ComponentVersionRepository）
5. バージョンのcontentをコンポーネントに適用
6. 更新日時を設定
7. Componentを永続化（ComponentRepository）
8. 復元を記録するバージョンを作成（手動保存扱い）
9. 結果を返す

**エラー**:
- ComponentNotFoundError: コンポーネントが見つからない
- VersionNotFoundError: バージョンが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ComponentArchivedError: アーカイブ済みコンポーネント
- RepositoryError: データベースエラー

---

## ドメインイベント

### ComponentCreated

コンポーネントが作成されたときに発行。

**ペイロード**:
- componentId: ComponentId
- ownerId: UserId
- name: ComponentName
- createdAt: DateTime

### ComponentPublished

コンポーネントが公開されたときに発行。

**ペイロード**:
- componentId: ComponentId
- ownerId: UserId
- name: ComponentName
- publishedAt: DateTime

### ComponentDeleted

コンポーネントが削除されたときに発行。

**ペイロード**:
- componentId: ComponentId
- ownerId: UserId
- deletedAt: DateTime

---

## ビジネスルール

1. **所有権**: コンポーネントの編集・削除は所有者のみ可能
2. **公開ステータス**: 公開コンポーネントは全ユーザーが閲覧・複製可能
3. **サムネイル**: 公開時にはサムネイル画像が必須
4. **アーカイブ制限**: アーカイブ済みコンポーネントは編集不可、閲覧のみ可能
5. **バージョン保持数**: 自動保存バージョンは最新50件のみ保持、手動保存バージョンはすべて保持
6. **タグ数制限**: 1つのコンポーネントに最大10個のタグ
7. **コンテンツ検証**: 最小限のJSON構造検証のみ実施（詳細なバリデーションはフロントエンドの責務）
