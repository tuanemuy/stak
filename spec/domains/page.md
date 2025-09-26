# Page Domain

プロジェクト内のページ構造と内容の管理を担当するドメイン。

## エンティティ

### Page
ページの集約ルート

```typescript
interface Page {
  id: PageId
  projectId: ProjectId
  name: PageName
  path: PagePath
  content: PageContent
  seo: PageSeo
  status: PageStatus
  order: number
  parentPageId?: PageId // 階層構造サポート
  createdAt: DateTime
  updatedAt: DateTime
  publishedAt?: DateTime
}
```

### PageContent
ページコンテンツ（コンポーネント構造）

```typescript
interface PageContent {
  id: ContentId
  pageId: PageId
  structure: ComponentTree
  styles: PageStyles
  scripts?: PageScripts
  version: number
  createdAt: DateTime
  updatedAt: DateTime
}
```

### PageVersion
ページバージョン履歴

```typescript
interface PageVersion {
  id: VersionId
  pageId: PageId
  version: number
  content: PageContent
  createdBy: UserId
  message?: string
  createdAt: DateTime
}
```

### PageAsset
ページで使用されるアセット

```typescript
interface PageAsset {
  id: AssetId
  pageId: PageId
  type: AssetType
  url: Url
  name: string
  size: number
  metadata?: AssetMetadata
  createdAt: DateTime
  updatedAt: DateTime
}
```

## 値オブジェクト

### PageId
```typescript
type PageId = string // UUID形式
```

### PageName
```typescript
interface PageName {
  value: string
  validate(): boolean // 1-100文字
}
```

### PagePath
```typescript
interface PagePath {
  value: string
  validate(): boolean // URLパス形式 /path/to/page
  isRoot(): boolean
  getSegments(): string[]
  normalize(): string
}
```

### ComponentTree
コンポーネントのツリー構造
```typescript
interface ComponentTree {
  root: ComponentNode
  findNode(id: string): ComponentNode | null
  addNode(parentId: string, node: ComponentNode): void
  removeNode(id: string): void
  moveNode(nodeId: string, newParentId: string, index: number): void
}

interface ComponentNode {
  id: string
  componentId: ComponentId
  props: ComponentProps
  children: ComponentNode[]
  styles?: ComponentStyles
}

type ComponentProps = Record<string, any>
type ComponentStyles = Record<string, any>
```

### PageSeo
ページSEO設定
```typescript
interface PageSeo {
  title?: string
  description?: string
  keywords?: string[]
  ogTitle?: string
  ogDescription?: string
  ogImage?: Url
  canonical?: Url
  robots?: string
}
```

### PageStyles
ページスタイル設定
```typescript
interface PageStyles {
  globalStyles?: string // CSS
  responsive?: ResponsiveStyles
}

interface ResponsiveStyles {
  desktop?: string
  tablet?: string
  mobile?: string
}
```

### PageScripts
ページスクリプト
```typescript
interface PageScripts {
  headScripts?: string[]
  bodyScripts?: string[]
}
```

### PageStatus
```typescript
enum PageStatus {
  DRAFT = 'draft'
  PUBLISHED = 'published'
  ARCHIVED = 'archived'
}
```

### AssetType
```typescript
enum AssetType {
  IMAGE = 'image'
  VIDEO = 'video'
  AUDIO = 'audio'
  DOCUMENT = 'document'
  FONT = 'font'
  OTHER = 'other'
}
```

### AssetMetadata
```typescript
interface AssetMetadata {
  width?: number
  height?: number
  duration?: number
  mimeType?: string
  alt?: string
  title?: string
}
```

### PageRoute
ページルーティング情報
```typescript
interface PageRoute {
  path: PagePath
  pageId: PageId
  params?: RouteParams
  isDefault?: boolean
}

type RouteParams = Record<string, string>
```

## ポート（インターフェース）

### PageRepository
```typescript
interface PageRepository {
  findById(id: PageId): Promise<Page | null>
  findByProjectId(projectId: ProjectId): Promise<Page[]>
  findByPath(projectId: ProjectId, path: PagePath): Promise<Page | null>
  save(page: Page): Promise<void>
  delete(id: PageId): Promise<void>
}
```

### PageContentRepository
```typescript
interface PageContentRepository {
  findByPageId(pageId: PageId): Promise<PageContent | null>
  save(content: PageContent): Promise<void>
}
```

### PageVersionRepository
```typescript
interface PageVersionRepository {
  findByPageId(pageId: PageId, limit?: number): Promise<PageVersion[]>
  findByVersion(pageId: PageId, version: number): Promise<PageVersion | null>
  save(version: PageVersion): Promise<void>
  deleteOldVersions(pageId: PageId, keepCount: number): Promise<void>
}
```

### PageAssetRepository
```typescript
interface PageAssetRepository {
  findByPageId(pageId: PageId): Promise<PageAsset[]>
  findById(id: AssetId): Promise<PageAsset | null>
  save(asset: PageAsset): Promise<void>
  delete(id: AssetId): Promise<void>
}
```

### AssetStorageService
```typescript
interface AssetStorageService {
  upload(file: File, pageId: PageId): Promise<Url>
  delete(url: Url): Promise<void>
  optimize(url: Url, options: OptimizationOptions): Promise<Url>
  getUsage(pageId: PageId): Promise<number>
}

interface OptimizationOptions {
  width?: number
  height?: number
  quality?: number
  format?: 'webp' | 'jpeg' | 'png'
}
```

### ComponentResolver
```typescript
interface ComponentResolver {
  resolve(componentId: ComponentId): Promise<ComponentDefinition>
  validateProps(componentId: ComponentId, props: ComponentProps): boolean
  getDefaults(componentId: ComponentId): ComponentProps
}
```

## ユースケース

### ページ管理

#### createPage
ページ作成
```typescript
interface CreatePageInput {
  projectId: ProjectId
  name: string
  path: string
  parentPageId?: PageId
  templatePageId?: PageId // テンプレートから作成
}

interface CreatePageOutput {
  page: Page
}
```

#### getPage
ページ詳細取得
```typescript
interface GetPageInput {
  pageId: PageId
}

interface GetPageOutput {
  page: Page
  content: PageContent
  assets: PageAsset[]
}
```

#### listPages
ページ一覧取得
```typescript
interface ListPagesInput {
  projectId: ProjectId
  status?: PageStatus
  parentPageId?: PageId
}

interface ListPagesOutput {
  pages: Page[]
  tree: PageTree
}

interface PageTree {
  id: PageId
  name: string
  path: string
  children: PageTree[]
}
```

#### updatePage
ページ更新
```typescript
interface UpdatePageInput {
  pageId: PageId
  name?: string
  path?: string
  seo?: PageSeo
  status?: PageStatus
}

interface UpdatePageOutput {
  page: Page
}
```

#### duplicatePage
ページ複製
```typescript
interface DuplicatePageInput {
  pageId: PageId
  newName: string
  newPath: string
}

interface DuplicatePageOutput {
  page: Page
}
```

#### deletePage
ページ削除
```typescript
interface DeletePageInput {
  pageId: PageId
  deleteChildren?: boolean
}

interface DeletePageOutput {
  success: boolean
  deletedCount: number
}
```

#### reorderPages
ページ並び替え
```typescript
interface ReorderPagesInput {
  projectId: ProjectId
  pageOrders: Array<{
    pageId: PageId
    order: number
  }>
}

interface ReorderPagesOutput {
  success: boolean
}
```

### コンテンツ編集

#### savePageContent
ページコンテンツ保存
```typescript
interface SavePageContentInput {
  pageId: PageId
  structure: ComponentTree
  styles?: PageStyles
  scripts?: PageScripts
  createVersion?: boolean
}

interface SavePageContentOutput {
  content: PageContent
  version?: PageVersion
}
```

#### addComponent
コンポーネント追加
```typescript
interface AddComponentInput {
  pageId: PageId
  componentId: ComponentId
  parentNodeId?: string
  index?: number
  props?: ComponentProps
}

interface AddComponentOutput {
  nodeId: string
  content: PageContent
}
```

#### updateComponent
コンポーネント更新
```typescript
interface UpdateComponentInput {
  pageId: PageId
  nodeId: string
  props?: ComponentProps
  styles?: ComponentStyles
}

interface UpdateComponentOutput {
  content: PageContent
}
```

#### removeComponent
コンポーネント削除
```typescript
interface RemoveComponentInput {
  pageId: PageId
  nodeId: string
}

interface RemoveComponentOutput {
  content: PageContent
}
```

#### moveComponent
コンポーネント移動
```typescript
interface MoveComponentInput {
  pageId: PageId
  nodeId: string
  targetParentId?: string
  targetIndex: number
}

interface MoveComponentOutput {
  content: PageContent
}
```

### バージョン管理

#### getPageVersions
ページバージョン一覧取得
```typescript
interface GetPageVersionsInput {
  pageId: PageId
  limit?: number
  offset?: number
}

interface GetPageVersionsOutput {
  versions: PageVersion[]
  total: number
}
```

#### restorePageVersion
ページバージョン復元
```typescript
interface RestorePageVersionInput {
  pageId: PageId
  version: number
}

interface RestorePageVersionOutput {
  page: Page
  content: PageContent
}
```

#### compareVersions
バージョン比較
```typescript
interface CompareVersionsInput {
  pageId: PageId
  versionA: number
  versionB: number
}

interface CompareVersionsOutput {
  differences: VersionDiff[]
}

interface VersionDiff {
  type: 'added' | 'removed' | 'modified'
  path: string
  oldValue?: any
  newValue?: any
}
```

### アセット管理

#### uploadAsset
アセットアップロード
```typescript
interface UploadAssetInput {
  pageId: PageId
  file: File
  metadata?: AssetMetadata
}

interface UploadAssetOutput {
  asset: PageAsset
}
```

#### optimizeAsset
アセット最適化
```typescript
interface OptimizeAssetInput {
  assetId: AssetId
  options: OptimizationOptions
}

interface OptimizeAssetOutput {
  asset: PageAsset
  originalSize: number
  optimizedSize: number
}
```

#### deleteAsset
アセット削除
```typescript
interface DeleteAssetInput {
  assetId: AssetId
}

interface DeleteAssetOutput {
  success: boolean
}
```

### ルーティング管理

#### updatePageRoute
ページルート更新
```typescript
interface UpdatePageRouteInput {
  pageId: PageId
  path: string
  params?: RouteParams
}

interface UpdatePageRouteOutput {
  page: Page
  conflicts?: PagePath[] // 競合するパス
}
```

#### validatePagePath
ページパス検証
```typescript
interface ValidatePagePathInput {
  projectId: ProjectId
  path: string
  excludePageId?: PageId
}

interface ValidatePagePathOutput {
  valid: boolean
  reason?: string
  suggestions?: string[]
}
```

## ドメインイベント

```typescript
interface PageCreated {
  pageId: PageId
  projectId: ProjectId
  path: PagePath
  timestamp: DateTime
}

interface PageUpdated {
  pageId: PageId
  changes: string[]
  timestamp: DateTime
}

interface PageDeleted {
  pageId: PageId
  projectId: ProjectId
  timestamp: DateTime
}

interface PagePublished {
  pageId: PageId
  version: number
  timestamp: DateTime
}

interface ComponentAdded {
  pageId: PageId
  componentId: ComponentId
  nodeId: string
  timestamp: DateTime
}

interface ComponentRemoved {
  pageId: PageId
  nodeId: string
  timestamp: DateTime
}

interface AssetUploaded {
  pageId: PageId
  assetId: AssetId
  size: number
  timestamp: DateTime
}

interface VersionCreated {
  pageId: PageId
  version: number
  createdBy: UserId
  timestamp: DateTime
}
```

## ビジネスルール

1. **パスの一意性**: プロジェクト内でページパスは一意
2. **ルートページ**: 各プロジェクトには必ず1つのルートページ（/）が必要
3. **階層制限**: ページの階層は最大5レベルまで
4. **コンポーネント数制限**: 1ページあたり最大500コンポーネント
5. **バージョン保持**: 最新50バージョンを保持、古いものは自動削除
6. **アセットサイズ制限**: 画像は10MB、動画は100MBまで
7. **パス形式**: 英数字、ハイフン、スラッシュのみ使用可能
8. **削除制限**: 子ページが存在する場合は削除不可（オプションで一括削除可能）
9. **公開条件**: コンテンツが空でないこと
10. **アセット最適化**: 画像は自動的にWebP形式に変換（オプション）