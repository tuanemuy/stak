# Project ドメイン設計

## 概要

Webサイトプロジェクトのライフサイクルとメタデータ管理を担うドメイン。プロジェクトの作成、設定、公開管理を行う。

---

## エンティティ

### Project

Webサイトプロジェクトのライフサイクルを管理するエンティティ。

**属性**:
- `id: ProjectId` - プロジェクトID（UUID）
- `ownerId: UserId` - 所有者のユーザーID
- `name: ProjectName` - プロジェクト名
- `description: ProjectDescription` - 説明
- `status: ProjectStatus` - 公開ステータス
- `title: ProjectTitle` - タイトル（HTML titleタグ、OG titleに使用）
- `thumbnail: ThumbnailUrl | null` - サムネイル画像URL（OG imageに使用）
- `favicon: FaviconUrl | null` - ファビコンURL
- `createdAt: DateTime` - 作成日時
- `updatedAt: DateTime` - 更新日時

**不変条件**:
- nameは空文字列ではない
- statusがpublishedの場合、title、descriptionが設定されている必要がある
- statusがpublishedの場合、推奨項目としてthumbnailの設定も検証される

---

## 値オブジェクト

### ProjectId

**型**: `string` (UUID v7形式のプロジェクト識別子、ブランド型)

### ProjectName

**型**: `string` (ブランド型)

**検証ルール**:
- 1文字以上100文字以下
- 空文字列は不可

### ProjectDescription

**型**: `string` (ブランド型)

**検証ルール**:
- 最大500文字
- 空文字列も許可
- metaタグのdescription、OG descriptionに使用

### ProjectStatus

**型**: `'draft' | 'published' | 'archived'`

- `draft`: 下書き(編集中、非公開)
- `published`: 公開中
- `archived`: アーカイブ済み(閲覧のみ、編集不可)

### ProjectTitle

**型**: `string` (ブランド型)

**検証ルール**:
- 最大100文字
- HTML titleタグ、OG titleに使用

### ThumbnailUrl

**型**: `string` (ブランド型)

**検証ルール**:
- 有効なURL形式、https://スキーム
- 画像形式（.jpg, .jpeg, .png, .webp）
- OG imageに使用

### FaviconUrl

**型**: `string` (ブランド型)

**検証ルール**:
- 有効なURL形式、https://スキーム
- 画像形式（.ico, .png, .svg）

---

## ポート（インターフェース）

### ProjectRepository

**メソッド**:

- **findById**: プロジェクトをIDで検索
  - 入力:
    - `id: ProjectId`
  - 出力:
    - `Promise<Result<Project | null, RepositoryError>>`

- **findByOwnerId**: 所有者によるフィルタリング
  - 入力:
    - `ownerId: UserId`
    - `filter: ProjectFilter` (オプション)
    - `pagination: Pagination` (オプション)
  - 出力:
    - `Promise<Result<PaginatedResult<Project>, RepositoryError>>`

- **save**: プロジェクトを永続化
  - 入力:
    - `project: Project`
  - 出力:
    - `Promise<Result<Project, RepositoryError>>`

- **delete**: プロジェクトを削除(物理削除)
  - 入力:
    - `id: ProjectId`
  - 出力:
    - `Promise<Result<void, RepositoryError>>`

**ProjectFilter**: 複合型
- `query: string` (オプション、名前・説明で検索)
- `status: ProjectStatus` (オプション)
- `sortBy: 'createdAt' | 'updatedAt' | 'name'` (オプション)
- `sortOrder: 'asc' | 'desc'` (オプション)

**Pagination**: 複合型
- `page: number`
- `limit: number`

**PaginatedResult<T>**: 複合型
- `items: T[]`
- `total: number`
- `page: number`
- `limit: number`
- `totalPages: number`

---

## ユースケース

### 1. createProject

新規プロジェクトを作成。

**入力**:
- `ownerId: UserId`
- `name: ProjectName`
- `description: ProjectDescription` (オプション)

**出力**:
- `Result<Project, CreateProjectError>`

**処理フロー**:
1. Projectエンティティを生成
2. statusをdraftに設定
3. title、descriptionを空文字列に設定
4. thumbnail、faviconをnullに設定
5. Projectを永続化（ProjectRepository）
6. 結果を返す

**エラー**:
- InvalidNameError: 名前が検証ルールを満たさない
- RepositoryError: データベースエラー

---

### 2. getProject

プロジェクト情報を取得。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用

**出力**:
- `Result<Project, GetProjectError>`

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 3. listProjects

プロジェクト一覧を取得。

**入力**:
- `userId: UserId`
- `filter: ProjectFilter` (オプション)
- `pagination: Pagination` (オプション)

**出力**:
- `Result<PaginatedResult<Project>, ListProjectsError>`

**処理フロー**:
1. 所有するプロジェクト一覧を取得（ProjectRepository）
2. フィルタリング・ソート・ページネーションを適用
3. 結果を返す

**エラー**:
- RepositoryError: データベースエラー

---

### 4. updateProject

プロジェクト情報を更新。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用
- `name: ProjectName` (オプション)
- `description: ProjectDescription` (オプション)

**出力**:
- `Result<Project, UpdateProjectError>`

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. プロジェクト情報を更新
5. 更新日時を設定
6. Projectを永続化（ProjectRepository）
7. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- InvalidNameError: 名前が検証ルールを満たさない
- RepositoryError: データベースエラー

---

### 5. updatePublishStatus

プロジェクトの公開ステータスを変更。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用
- `status: ProjectStatus`

**出力**:
- `Result<UpdatePublishStatusResult, UpdatePublishStatusError>`

**UpdatePublishStatusResult**:
- `project: Project` - 更新されたプロジェクト
- `warnings: SEOWarning[]` - SEO設定に関する警告（空配列の場合は警告なし）

**SEOWarning**:
- `field: string` - 警告対象のフィールド名（例: 'seoMetadata.ogp.title'）
- `message: string` - 警告メッセージ

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. statusがpublishedの場合、メタデータを検証:
   - **必須項目**: `title`, `description`が設定されているか検証。未設定の場合はエラー（`IncompleteMetadataError`）を返す
   - **推奨項目**: `thumbnail`が設定されているか検証。未設定の場合は警告を生成（処理は継続）
4. statusを更新
5. 更新日時を設定
6. Projectを永続化（ProjectRepository）
7. 結果（プロジェクトと警告リスト）を返す

**警告例**:
- `thumbnail`が未設定: `{ field: 'thumbnail', message: 'サムネイル画像が設定されていません。SNSでのシェア時にサムネイルが表示されません。' }`

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- IncompleteMetadataError: メタデータが不完全
- RepositoryError: データベースエラー

---

### 6. updateMetadata

プロジェクトのメタデータ（タイトル、説明文）を更新。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用
- `title: ProjectTitle` (オプション)
- `description: ProjectDescription` (オプション)

**出力**:
- `Result<Project, UpdateMetadataError>`

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. title、descriptionを更新
5. 更新日時を設定
6. Projectを永続化（ProjectRepository）
7. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- InvalidMetadataError: メタデータが無効
- RepositoryError: データベースエラー

---

### 7. uploadFavicon

プロジェクトのファビコンをアップロード。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用
- `file: UploadFile` - ファビコン画像ファイル

**出力**:
- `Result<Project, UploadFaviconError>`

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. 画像をアップロード（ImageUploadService）
   - type: 'favicon'
   - maxSize: 512KB
   - allowedFormats: ['image/png', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/svg+xml']
5. 古いファビコンがあれば削除（ImageUploadService）
6. faviconUrlを更新
7. 更新日時を設定
8. Projectを永続化（ProjectRepository）
9. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- ImageUploadError: 画像アップロードエラー（ファイルサイズ超過、不正なフォーマットなど）
- RepositoryError: データベースエラー

---

### 8. uploadThumbnail

プロジェクトのサムネイル画像をアップロード。サムネイルはOGP画像としても使用されます。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用
- `file: UploadFile` - サムネイル画像ファイル

**出力**:
- `Result<Project, UploadThumbnailError>`

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. archivedステータスでないことを確認
4. 画像をアップロード（ImageUploadService）
   - type: 'thumbnail'
   - maxSize: 5MB
   - allowedFormats: ['image/png', 'image/jpeg', 'image/webp']
5. 古いサムネイルがあれば削除（ImageUploadService）
6. thumbnailを更新
7. 更新日時を設定
8. Projectを永続化（ProjectRepository）
9. 結果を返す

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- ProjectArchivedError: アーカイブ済みプロジェクト
- ImageUploadError: 画像アップロードエラー（ファイルサイズ超過、不正なフォーマットなど）
- RepositoryError: データベースエラー

---

### 9. duplicateProject

プロジェクトを複製。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - 新しい所有者
- `newName: ProjectName` (オプション、省略時は元の名前 + " (Copy)")

**出力**:
- `Result<Project, DuplicateProjectError>`

**処理フロー**:
1. 元のプロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. 新しいProjectエンティティを生成:
   - 新しいID
   - ownerIdを新しいユーザーIDに設定
   - nameを設定（newName、または元の名前 + " (Copy)"）
   - title、descriptionをコピー
   - thumbnail、faviconをコピー
   - statusをdraftに設定
4. 新しいProjectを永続化（ProjectRepository）
5. 結果を返す

**注意**: ページは複製されない（別のユースケースで実施）

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

### 10. deleteProject

プロジェクトを削除（物理削除）。

**入力**:
- `projectId: ProjectId`
- `userId: UserId` - アクセス権限チェック用

**出力**:
- `Result<void, DeleteProjectError>`

**処理フロー**:
1. プロジェクトを取得（ProjectRepository）
2. 所有者であることを確認
3. プロジェクトに紐づくすべてのページとバージョンを一括削除（PageRepository.deleteByProjectId）
4. プロジェクトを削除（ProjectRepository）
5. ドメインイベント`ProjectDeleted`を発行
6. 結果を返す

**実装に関する重要な注意**:
- ページの一括削除は`PageRepository.deleteByProjectId`を使用してパフォーマンスを最適化します
- 個別の`deletePage`ユースケースは呼び出しません（子ページのparentPageId更新などのビジネスロジックは不要）
- データベースレベルで全ページとそのバージョン履歴を一括削除します
- トランザクション内で実行し、ページ削除とプロジェクト削除の両方が成功または失敗することを保証します
- イベント発行はトランザクションコミット後に実行します（イベントハンドラーでエラーが発生しても、削除は完了している）

**画像リソースのクリーンアップ**:
プロジェクト削除時には、以下の画像リソースも削除する必要があります:
- プロジェクトのサムネイル（`thumbnail`）
- プロジェクトのファビコン（`favicon`）
- ページのサムネイル（各ページの`thumbnail`）

**推奨実装方針**:
- **同期削除**: トランザクション内で`ImageUploadService.deleteByProject(projectId)`を呼び出し、プロジェクトに関連する全画像を削除
- **非同期削除（代替案）**: `ProjectDeleted`イベントハンドラーで非同期に画像を削除
  - メリット: データベース操作とは独立して実行され、画像削除の失敗がプロジェクト削除をブロックしない
  - デメリット: イベントハンドラーが失敗した場合、画像リソースが残る（定期クリーンアップバッチで補完可能）

**例（非同期削除）**:
```typescript
// src/core/application/project/eventHandlers/onProjectDeleted.ts
async function onProjectDeleted(event: ProjectDeleted, ctx: AppContext) {
  // 外部ストレージから画像を削除
  const result = await ctx.imageUploadService.deleteByProject(event.projectId);

  if (result.isErr()) {
    // ログに記録（監視アラートを発火）
    console.error('Failed to delete project images:', {
      projectId: event.projectId,
      error: result.error,
    });
    // エラーは無視（画像削除失敗はクリティカルではない）
  }
}
```

**エラー**:
- ProjectNotFoundError: プロジェクトが見つからない
- AccessDeniedError: 所有者以外がアクセスした
- RepositoryError: データベースエラー

---

## ドメインイベント

### ProjectCreated

プロジェクトが作成されたときに発行。

**ペイロード**:
- `projectId: ProjectId`
- `ownerId: UserId`
- `name: ProjectName`
- `createdAt: DateTime`

### ProjectPublished

プロジェクトが公開されたときに発行。

**ペイロード**:
- `projectId: ProjectId`
- `ownerId: UserId`
- `name: ProjectName`
- `publishedAt: DateTime`

### ProjectDeleted

プロジェクトが削除されたときに発行。

**ペイロード**:
- `projectId: ProjectId`
- `ownerId: UserId`
- `deletedAt: DateTime`

---

## ビジネスルール

1. **所有権**: プロジェクトの編集・削除は所有者のみ可能
2. **公開前のメタデータ検証**:
   - 必須項目: `title`（最大100文字）、`description`（最大500文字）
   - 推奨項目: `thumbnail`（OG imageとして使用）
3. **アーカイブ制限**: アーカイブ済みプロジェクトは編集不可、閲覧のみ可能
4. **プロジェクト削除時のページ削除**: プロジェクト削除時には紐づくすべてのページも削除される
5. **メタデータの使用用途**:
   - `title`: HTML titleタグ、OG titleに使用
   - `description`: metaタグのdescription、OG descriptionに使用
   - `thumbnail`: OG imageに使用
   - `favicon`: faviconとして使用
