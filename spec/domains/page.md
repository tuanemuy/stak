# Page ドメイン設計

## 概要

プロジェクト内の個別ページのライフサイクルとコンテンツ管理を担うドメイン。ページの作成、編集、階層管理、バージョン管理を行う。

---

## エンティティ

### Page

プロジェクト内の個別ページを管理するエンティティ。

**属性**:
- `id: PageId` - ページID（UUID）
- `projectId: ProjectId` - 所属するプロジェクトID
- `name: PageName` - ページ名
- `path: PagePath` - ページパス（プロジェクト内で一意）
- `content: JsonValue` - コンテンツ構造（JSON、フロントエンドで定義）
- `title: PageTitle | null` - ページタイトル（nullの場合はプロジェクトのtitleを使用）
- `description: PageDescription | null` - ページ説明文（nullの場合はプロジェクトのdescriptionを使用）
- `thumbnail: PageThumbnailUrl | null` - ページサムネイル画像URL（nullの場合はプロジェクトのthumbnailを使用）
- `parentPageId: PageId | null` - 親ページID（階層構造用）
- `order: PageOrder` - 表示順序
- `createdAt: DateTime` - 作成日時
- `updatedAt: DateTime` - 更新日時

**不変条件**:
- pathはプロジェクト内で一意である
- pathは安全なURL形式である（英数字、ハイフン、スラッシュのみ）
- contentは有効なJSON形式である（最小限の構造検証）
- 親ページとの循環参照は許可されない

---

### PageVersion

ページの編集履歴を記録するエンティティ。

**属性**:
- `id: PageVersionId` - バージョンID（UUID）
- `pageId: PageId` - 所属するページID
- `versionNumber: VersionNumber` - バージョン番号（自動インクリメント）
- `content: JsonValue` - その時点のコンテンツ構造（JSON、フロントエンドで定義）
- `metadata: VersionMetadata` - バージョンメタデータ
- `createdAt: DateTime` - 作成日時

**不変条件**:
- versionNumberはページ内で一意かつ連番
- contentは有効なJSON形式である（最小限の構造検証）

---

## 値オブジェクト

### PageId

**型**: 文字列（ブランド型）

ページを一意に識別するID。

**推奨形式**: UUID v7

**検証ルール**:
- 空文字列は不可
- プロジェクト内で一意である必要がある

### PageName

**型**: ページ名（文字列型のブランド型）

**検証ルール**:
- 1文字以上100文字以下
- 空文字列は不可

### PagePath

**型**: ページパス（文字列型のブランド型）

**検証ルール**:
- 1文字以上200文字以下
- `/`で始まる
- 英数字、ハイフン、スラッシュのみ許可
- 連続するスラッシュは不可（`//`は不可）
- 末尾のスラッシュは不可（`/path/`は不可、`/path`が正）
- プロジェクト内で一意

**正規表現**:
```
^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$
```

**検証詳細**:
- 許可: `/`, `/about`, `/blog/post-1`, `/products/item-123`
- 不許可: `//` (連続スラッシュ), `/path/` (末尾スラッシュ), `/Path` (大文字), `/path//to` (連続スラッシュ), `path` (先頭スラッシュなし)

**例**:
- `/` - トップページ
- `/about` - aboutページ
- `/blog/post-1` - ネストされたページ

### PageOrder

**型**: ページの表示順序を表す整数（0から始まる）（数値型のブランド型）

### PageTitle

**型**: ページタイトル（文字列型のブランド型）

**検証ルール**:
- 最大100文字
- nullの場合はプロジェクトのtitleを使用

### PageDescription

**型**: ページ説明文（文字列型のブランド型）

**検証ルール**:
- 最大500文字
- nullの場合はプロジェクトのdescriptionを使用

### PageThumbnailUrl

**型**: ページサムネイル画像URL（文字列型のブランド型）

**検証ルール**:
- 有効なURL形式、https://スキーム
- 画像形式（.jpg, .jpeg, .png, .webp）
- nullの場合はプロジェクトのthumbnailを使用

### PageVersionId

**型**: 文字列（ブランド型）

ページバージョンを一意に識別するID。

**推奨形式**: UUID v7

**検証ルール**:
- 空文字列は不可

### VersionNumber

**型**: 1から始まる連番（数値型のブランド型）

### VersionMetadata

**型**: バージョンメタデータ（複合型）

- saveType: `SaveType` - 保存タイプ（'auto' | 'manual'）
- description: `string`（オプション） - バージョンの説明

**SaveType**:
- `auto`: 自動保存によるバージョン
- `manual`: ユーザーが明示的に保存したバージョン

---

## ポート（インターフェース）

### PageRepository

**メソッド**:

- **findById**: IDによるページ検索
  - 入力: id: `PageId`
  - 出力: `Promise<Result<Page | null, RepositoryError>>`

- **findByProjectId**: プロジェクトによるフィルタリング
  - 入力:
    - projectId: `ProjectId`
    - filter: `PageFilter`（オプション）
    - pagination: `Pagination`（オプション）
  - 出力: `Promise<Result<PaginatedResult<Page>, RepositoryError>>`

- **findByPath**: パスによる検索（プロジェクト内）
  - 入力:
    - projectId: `ProjectId`
    - path: `PagePath`
  - 出力: `Promise<Result<Page | null, RepositoryError>>`

- **findByParentPageId**: 親ページによるフィルタリング
  - 入力:
    - parentPageId: `PageId | null`
    - pagination: `Pagination`（オプション）
  - 出力: `Promise<Result<PaginatedResult<Page>, RepositoryError>>`

- **save**: ページの永続化
  - 入力: page: `Page`
  - 出力: `Promise<Result<Page, RepositoryError>>`

- **delete**: ページの削除（物理削除）
  - 入力: id: `PageId`
  - 出力: `Promise<Result<void, RepositoryError>>`

- **deleteByProjectId**: プロジェクト内のすべてのページとバージョンを一括削除
  - 入力: projectId: `ProjectId`
  - 出力: `Promise<Result<void, RepositoryError>>`
  - **注**: このメソッドはプロジェクト削除時の最適化のために使用され、個別の`deletePage`ユースケースを呼び出さず、データベースレベルで一括削除を実行します。子ページのparentPageId更新などは不要です（すべて削除されるため）。

- **isPathUnique**: パスの一意性チェック（プロジェクト内）
  - 入力:
    - projectId: `ProjectId`
    - path: `PagePath`
    - excludePageId: `PageId`（オプション）
  - 出力: `Promise<Result<boolean, RepositoryError>>`

- **hasCircularReference**: 循環参照チェック
  - 入力:
    - pageId: `PageId`
    - parentPageId: `PageId`
  - 出力: `Promise<Result<boolean, RepositoryError>>`

**PageFilter**:
- query: `string`（オプション） - 名前で検索
- sortBy: `'order' | 'createdAt' | 'updatedAt' | 'name'`（オプション）
- sortOrder: `'asc' | 'desc'`（オプション）

**Pagination**:
- page: `number`
- limit: `number`

**PaginatedResult**:
- items: `T[]`
- total: `number`
- page: `number`
- limit: `number`
- totalPages: `number`

### PageVersionRepository

**メソッド**:

- **findByPageId**: バージョン履歴の取得
  - 入力:
    - pageId: `PageId`
    - pagination: `Pagination`（オプション）
  - 出力: `Promise<Result<PaginatedResult<PageVersion>, RepositoryError>>`

- **findById**: 特定バージョンの取得
  - 入力: id: `PageVersionId`
  - 出力: `Promise<Result<PageVersion | null, RepositoryError>>`

- **save**: バージョンの保存
  - 入力: version: `PageVersion`
  - 出力: `Promise<Result<PageVersion, RepositoryError>>`

- **getLatestVersionNumber**: 最新バージョン番号の取得
  - 入力: pageId: `PageId`
  - 出力: `Promise<Result<VersionNumber, RepositoryError>>`

- **countAutoSaveVersions**: 自動保存バージョン数を取得
  - 入力: pageId: `PageId`
  - 出力: `Promise<Result<number, RepositoryError>>`

- **deleteOldVersions**: 古い自動保存バージョンの削除（保持数制限）
  - 入力:
    - pageId: `PageId`
    - keepCount: `number`
    - saveType: `'auto'`（自動保存バージョンのみ削除）
  - 出力: `Promise<Result<void, RepositoryError>>`

---

## ユースケース

### 1. createPage

新規ページを作成。

**入力**:
- projectId: `ProjectId`
- userId: `UserId` - アクセス権限チェック用
- name: `PageName`
- path: `PagePath`
- parentPageId: `PageId | null`（オプション）

**出力**:
- `Result<Page, CreatePageError>`

**処理フロー**:
1. プロジェクトを取得（Projectドメイン）
2. 所有者であることを確認
3. プロジェクトがarchivedでないことを確認
4. パスの一意性を検証（PageRepository）
5. パスの形式を検証
6. parentPageIdが指定されている場合、親ページの存在を確認
7. 初期のコンテンツ構造（空のJSON、例: `{}`）を生成
8. 最大orderを取得し、新しいorderを設定
9. Pageエンティティを生成
10. Pageを永続化（PageRepository）
11. 初期バージョンを保存（PageVersionRepository）
12. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- InvalidPathError: パスが検証ルールを満たさない
- PathAlreadyExistsError: パスが既に使用されている
- ParentPageNotFoundError: 親ページが見つからない
- RepositoryError: データベースエラー

---

### 2. getPage

ページ情報を取得。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用

**出力**:
- `Result<Page, GetPageError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 3. listPages

プロジェクト内のページ一覧を取得。

**入力**:
- projectId: `ProjectId`
- userId: `UserId` - アクセス権限チェック用
- filter: `PageFilter`（オプション）
- pagination: `Pagination`（オプション）

**出力**:
- `Result<PaginatedResult<Page>, ListPagesError>`

**処理フロー**:
1. プロジェクトを取得（Projectドメイン）
2. 所有者であることを確認
3. ページ一覧を取得（PageRepository）
4. フィルタリング・ソート・ページネーションを適用
5. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 4. updatePageContent

ページのコンテンツ構造を更新（自動保存）。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- content: `JsonValue`

**出力**:
- `Result<Page, UpdatePageContentError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. プロジェクトがarchivedでないことを確認
5. コンテンツ構造をバリデーション（最小限のJSON構造検証）
6. コンテンツを更新
7. 更新日時を設定
8. Pageを永続化（PageRepository）
9. 自動保存バージョンを作成（PageVersionRepository）
10. 自動保存バージョン数を確認し、閾値（60件）を超えている場合のみクリーンアップを実行（最新50件のみ保持）
11. 結果を返す

**バージョンクリーンアップ戦略**:
- **閾値ベースのクリーンアップ**: 自動保存バージョンが60件を超えたときのみクリーンアップを実行し、最新50件を保持
- **対象**: `saveType='auto'`のバージョンのみ。手動保存バージョン（`saveType='manual'`）は保持数制限の対象外
- **実装方法**: `PageVersionRepository.deleteOldVersions`を使用（閾値チェックはアプリケーション層で実施）
- **パフォーマンス最適化**: 毎回ではなく閾値を超えた場合のみ実行することで、レスポンスタイムへの影響を最小化
- **補完**: 定期バッチ処理（例: 毎日深夜のcronジョブ）でシステム全体の古いバージョンをクリーンアップすることを推奨

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- InvalidContentError: コンテンツ構造が無効
- RepositoryError: データベースエラー

---

### 5. updatePageMetadata

ページのメタデータを更新。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- name: `PageName`（オプション）
- path: `PagePath`（オプション）
- parentPageId: `PageId | null`（オプション）
- title: `PageTitle | null`（オプション）
- description: `PageDescription | null`（オプション）

**出力**:
- `Result<Page, UpdatePageMetadataError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. プロジェクトがarchivedでないことを確認
5. pathが指定されている場合、一意性と形式を検証
6. parentPageIdが指定されている場合、循環参照をチェック
7. メタデータを更新
8. 更新日時を設定
9. Pageを永続化（PageRepository）
10. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- InvalidPathError: パスが検証ルールを満たさない
- PathAlreadyExistsError: パスが既に使用されている
- CircularReferenceError: 循環参照が発生する
- RepositoryError: データベースエラー

---

### 6. updatePageOrder

ページの表示順序を変更。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- newOrder: `PageOrder`

**出力**:
- `Result<Page, UpdatePageOrderError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. プロジェクトがarchivedでないことを確認
5. orderを更新
6. 更新日時を設定
7. Pageを永続化（PageRepository）
8. 他のページのorderを調整（必要に応じて）
9. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- RepositoryError: データベースエラー

---

### 7. uploadThumbnail

ページのサムネイル画像をアップロード。ページ固有のサムネイルはOGP画像としても使用されます。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- file: `UploadFile` - サムネイル画像ファイル

**出力**:
- `Result<Page, UploadThumbnailError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. プロジェクトがarchivedでないことを確認
5. 画像をアップロード（ImageUploadService）
   - type: 'thumbnail'
   - maxSize: 5MB
   - allowedFormats: ['image/png', 'image/jpeg', 'image/webp']
6. 古いサムネイルがあれば削除（ImageUploadService）
7. thumbnailを更新
8. 更新日時を設定
9. Pageを永続化（PageRepository）
10. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- ImageUploadError: 画像アップロードエラー（ファイルサイズ超過、不正なフォーマットなど）
- RepositoryError: データベースエラー

---

### 8. duplicatePage

ページを複製。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- newName: `PageName`（オプション） - 新しい名前（省略時は元の名前 + " (Copy)"）
- newPath: `PagePath`（オプション） - 新しいパス（省略時は元のパス + "-copy"）

**出力**:
- `Result<Page, DuplicatePageError>`

**処理フロー**:
1. 元のページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. 新しいパスの一意性を検証
5. 新しいPageエンティティを生成:
   - 新しいID
   - nameを設定（newName、または元の名前 + " (Copy)"）
   - pathを設定（newPath、または元のパス + "-copy"）
   - contentをコピー
   - title、description、thumbnailをコピー
   - parentPageIdをnullに設定
   - orderを最大値+1に設定
6. 新しいPageを永続化（PageRepository）
7. 初期バージョンを保存（PageVersionRepository）
8. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- PathAlreadyExistsError: パスが既に使用されている
- RepositoryError: データベースエラー

---

### 8. deletePage

ページを削除（物理削除）。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用

**出力**:
- `Result<void, DeletePageError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. プロジェクトがarchivedでないことを確認
5. 子ページが存在する場合、それらのparentPageIdをnullに設定
6. ページを削除（PageRepository）
7. バージョン履歴も削除（PageVersionRepository）
8. 結果を返す

**注**: プロジェクト削除時のページ一括削除との違い
- 個別ページ削除（このユースケース）: 子ページのparentPageIdをnullに設定し、孤立化させる
- プロジェクト削除時の一括削除: `PageRepository.deleteByProjectId`で全ページとバージョンを一括削除。子ページの処理は不要（すべて削除されるため）

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- RepositoryError: データベースエラー

---

### 9. savePageVersion

ページの現在の状態を手動でバージョンとして保存。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- description: `string`（オプション） - バージョンの説明

**出力**:
- `Result<PageVersion, SavePageVersionError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. 最新バージョン番号を取得（PageVersionRepository）
5. 新しいバージョン番号を計算（+1）
6. PageVersionエンティティを生成（saveType: manual）
7. バージョンを保存（PageVersionRepository）
8. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 10. listPageVersions

ページのバージョン履歴を取得。

**入力**:
- pageId: `PageId`
- userId: `UserId` - アクセス権限チェック用
- pagination: `Pagination`（オプション）

**出力**:
- `Result<PaginatedResult<PageVersion>, ListPageVersionsError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. バージョン履歴を取得（PageVersionRepository）
5. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 11. restorePageVersion

ページを特定のバージョンに復元。

**入力**:
- pageId: `PageId`
- versionId: `PageVersionId`
- userId: `UserId` - アクセス権限チェック用

**出力**:
- `Result<Page, RestorePageVersionError>`

**処理フロー**:
1. ページを取得（PageRepository）
2. プロジェクトを取得（Projectドメイン）
3. 所有者であることを確認
4. プロジェクトがarchivedでないことを確認
5. 指定されたバージョンを取得（PageVersionRepository）
6. バージョンのcontentをページに適用
7. 更新日時を設定
8. Pageを永続化（PageRepository）
9. 復元を記録するバージョンを作成（手動保存扱い）
10. 結果を返す

**エラー**:
- PageNotFoundError: ページが見つからない
- ProjectNotFoundError: プロジェクトが見つからない
- VersionNotFoundError: バージョンが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- RepositoryError: データベースエラー

---

## ドメインイベント

### PageCreated

ページが作成されたときに発行。

**ペイロード**:
- pageId: `PageId`
- projectId: `ProjectId`
- name: `PageName`
- path: `PagePath`
- createdAt: `DateTime`

### PageDeleted

ページが削除されたときに発行。

**ペイロード**:
- pageId: `PageId`
- projectId: `ProjectId`
- deletedAt: `DateTime`

---

## ビジネスルール

1. **プロジェクト所有権**: ページの編集・削除はプロジェクト所有者のみ可能
2. **パスの一意性**: ページパスはプロジェクト内で一意である必要がある
3. **パスの形式**: パスは`/`で始まり、英数字・ハイフン・スラッシュのみ許可
4. **循環参照の禁止**: ページの親子関係で循環参照は許可されない
5. **バージョン保持数**: 自動保存バージョンは最新50件のみ保持、手動保存バージョンはすべて保持
6. **コンテンツ検証**: 最小限のJSON構造検証のみ実施（詳細なバリデーションはフロントエンドの責務）
7. **ページ削除時の子ページ処理**: ページ削除時、子ページのparentPageIdはnullに設定される（孤立化）
8. **メタデータの継承**: ページ固有のメタデータ（title、description、thumbnail）がnullの場合、プロジェクトのメタデータを使用
