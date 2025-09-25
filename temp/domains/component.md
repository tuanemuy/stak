# Componentドメイン

## 概要

再利用可能なUIコンポーネントの作成、管理、公開に関するドメイン

## エンティティ

### Component

**説明**: 再利用可能なUIコンポーネントを表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | ComponentId | コンポーネントの一意識別子 |
| name | ComponentName | コンポーネント名 |
| description | ComponentDescription | コンポーネントの説明 |
| category | ComponentCategory | コンポーネントのカテゴリ |
| ownerId | UserId | 作成者のユーザーID |
| version | ComponentVersion | バージョン情報 |
| schema | ComponentSchema | コンポーネントスキーマ |
| defaultProps | ComponentProps | デフォルトプロパティ |
| thumbnail | ThumbnailUrl? | サムネイル画像URL |
| status | ComponentStatus | 公開状態 |
| marketplaceId | MarketplaceItemId? | マーケットプレイスアイテムID |
| tags | ComponentTag[] | タグリスト |
| documentation | ComponentDocumentation | ドキュメント |
| dependencies | ComponentDependency[] | 依存関係 |
| testSuite | ComponentTestSuite | テストスイート |
| metadata | ComponentMetadata | メタデータ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| publishedAt | Date? | 公開日時 |
| deprecatedAt | Date? | 非推奨化日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withUpdatedSchema | スキーマ更新後の新しいComponentインスタンスを作成 |
| 状態変更 | withUpdatedDefaultProps | デフォルトプロパティ更新後の新しいComponentインスタンスを作成 |
| 状態変更 | publishToMarketplace | マーケットプレイス公開後の新しいComponentインスタンスを作成 |
| 状態変更 | unpublishFromMarketplace | マーケットプレイス非公開後の新しいComponentインスタンスを作成 |
| 状態変更 | deprecate | 非推奨化後の新しいComponentインスタンスを作成 |
| 状態変更 | restore | 非推奨解除後の新しいComponentインスタンスを作成 |
| 状態変更 | createVersion | バージョン作成後の新しいComponentインスタンスを作成 |
| 状態変更 | withUpdatedMetadata | メタデータ更新後の新しいComponentインスタンスを作成 |
| 状態変更 | withUpdatedThumbnail | サムネイル更新後の新しいComponentインスタンスを作成 |
| 状態変更 | withUpdatedTags | タグ更新後の新しいComponentインスタンスを作成 |
| 状態変更 | withUpdatedDocumentation | ドキュメント更新後の新しいComponentインスタンスを作成 |
| 状態変更 | withAddedDependency | 依存関係追加後の新しいComponentインスタンスを作成 |
| 状態変更 | withRemovedDependency | 依存関係削除後の新しいComponentインスタンスを作成 |
| 状態変更 | withUpdatedTestSuite | テストスイート更新後の新しいComponentインスタンスを作成 |
| 問い合わせ | isPublished | 公開済みかどうかを判定 |
| 問い合わせ | isDeprecated | 非推奨かどうかを判定 |
| 問い合わせ | canPublish | 公開可能かどうかを判定 |
| 問い合わせ | canDeprecate | 非推奨にできるかどうかを判定 |
| 問い合わせ | getUsageCount | 使用回数を取得 |
| 問い合わせ | isCompatibleWith | 指定バージョンと互換性があるかどうかを判定 |
| 問い合わせ | hasMarketplaceId | マーケットプレイスIDがあるかどうかを判定 |
| 問い合わせ | getLatestVersion | 最新バージョンを取得 |
| 問い合わせ | getAllVersions | 全バージョンを取得 |
| 問い合わせ | isOwnedBy | 指定ユーザーが所有者かどうかを判定 |
| 問い合わせ | canBeEditedBy | 指定ユーザーが編集可能かどうかを判定 |
| 問い合わせ | hasTag | 指定タグを持つかどうかを判定 |
| 問い合わせ | getDependencyCount | 依存関係の数を取得 |
| 問い合わせ | hasValidSchema | 有効なスキーマを持つかどうかを判定 |
| 問い合わせ | getTestCoverage | テストカバレッジを取得 |
| ファクトリー | create | 新規コンポーネント作成 |
| ファクトリー | fromImport | インポートデータからコンポーネント作成 |
| ファクトリー | fromTemplate | テンプレートからコンポーネント作成 |

### ComponentLibrary

**説明**: コンポーネントライブラリを表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | LibraryId | ライブラリの一意識別子 |
| name | LibraryName | ライブラリ名 |
| description | LibraryDescription | ライブラリの説明 |
| ownerId | UserId | 所有者のユーザーID |
| components | ComponentId[] | 含まれるコンポーネントIDリスト |
| visibility | LibraryVisibility | 可視性設定 |
| collaborators | LibraryCollaborator[] | 共同作業者リスト |
| settings | LibrarySettings | ライブラリ設定 |
| metadata | LibraryMetadata | メタデータ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | addComponent | コンポーネント追加後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | removeComponent | コンポーネント削除後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | shareWith | ユーザー共有後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | unshareWith | 共有解除後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | makePublic | 公開後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | makePrivate | 非公開後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | withUpdatedMetadata | メタデータ更新後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | withUpdatedSettings | 設定更新後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | addCollaborator | 共同作業者追加後の新しいComponentLibraryインスタンスを作成 |
| 状態変更 | removeCollaborator | 共同作業者削除後の新しいComponentLibraryインスタンスを作成 |
| 問い合わせ | contains | 指定コンポーネントを含むかどうかを判定 |
| 問い合わせ | isPublic | 公開されているかどうかを判定 |
| 問い合わせ | isSharedWith | 指定ユーザーと共有されているかどうかを判定 |
| 問い合わせ | getComponentCount | コンポーネント数を取得 |
| 問い合わせ | canAddComponent | コンポーネントを追加できるかどうかを判定 |
| 問い合わせ | canRemoveComponent | コンポーネントを削除できるかどうかを判定 |
| 問い合わせ | isOwnedBy | 指定ユーザーが所有者かどうかを判定 |
| 問い合わせ | getSharedUserCount | 共有ユーザー数を取得 |
| 問い合わせ | hasCollaborator | 指定ユーザーが共同作業者かどうかを判定 |
| 問い合わせ | canBeEditedBy | 指定ユーザーが編集可能かどうかを判定 |
| ファクトリー | create | 新規コンポーネントライブラリ作成 |

### ComponentVersion

**説明**: コンポーネントのバージョン管理を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | VersionId | バージョンの一意識別子 |
| componentId | ComponentId | 対象コンポーネントID |
| version | ComponentVersionNumber | バージョン番号 |
| changelog | string | 変更履歴 |
| snapshot | ComponentSnapshot | コンポーネントのスナップショット |
| createdBy | UserId | 作成者のユーザーID |
| createdAt | Date | 作成日時 |
| deprecatedAt | Date? | 非推奨化日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | deprecate | 非推奨化後の新しいComponentVersionインスタンスを作成 |
| 状態変更 | withUpdatedChangelog | 変更履歴更新後の新しいComponentVersionインスタンスを作成 |
| 問い合わせ | isDeprecated | 非推奨かどうかを判定 |
| 問い合わせ | isNewerThan | 指定バージョンより新しいかどうかを判定 |
| 問い合わせ | isOlderThan | 指定バージョンより古いかどうかを判定 |
| 問い合わせ | isCompatibleWith | 指定バージョンと互換性があるかどうかを判定 |
| 問い合わせ | getDifferenceFrom | 指定バージョンとの差分を取得 |
| ファクトリー | create | 新規バージョン作成 |

## 値オブジェクト

### 識別子

#### ComponentId
- value: string (UUID)

#### LibraryId
- value: string (UUID)

#### VersionId
- value: string (UUID)

### コンポーネント情報

#### ComponentName
- value: string
- maxLength: number = 100
- validate(): boolean

#### ComponentDescription
- value: string
- maxLength: number = 500
- validate(): boolean

#### LibraryName
- value: string
- maxLength: number = 100
- validate(): boolean

#### LibraryDescription
- value: string
- maxLength: number = 500
- validate(): boolean

#### ComponentTag
- value: string
- color?: string
- category?: string
- validate(): boolean

#### ComponentDocumentation
- overview: string
- usage: string
- examples: CodeExample[]
- properties: PropertyDoc[]
- methods?: MethodDoc[]

#### CodeExample
- title: string
- code: string
- language: string
- description?: string

#### PropertyDoc
- name: string
- type: string
- description: string
- required: boolean
- defaultValue?: string

#### MethodDoc
- name: string
- description: string
- parameters: ParameterDoc[]
- returnType?: string

#### ParameterDoc
- name: string
- type: string
- description: string
- required: boolean

### カテゴリ・分類

#### ComponentCategory
- type: "layout" | "navigation" | "form" | "media" | "text" | "data" | "utility" | "custom"
- subcategory?: string

#### ComponentStatus
- type: "draft" | "published" | "deprecated"
- publishedAt?: Date
- deprecatedAt?: Date
- deprecationMessage?: string

#### LibraryVisibility
- type: "private" | "shared" | "public"
- sharedWith?: UserId[]

### バージョン管理

#### ComponentVersion
- major: number
- minor: number
- patch: number
- prerelease?: string
- toString(): string
- increment(type: "major" | "minor" | "patch"): ComponentVersion

#### ComponentVersionNumber
- major: number
- minor: number
- patch: number
- prerelease?: string
- build?: string
- toString(): string
- isNewerThan(version: ComponentVersionNumber): boolean
- isOlderThan(version: ComponentVersionNumber): boolean
- isCompatibleWith(version: ComponentVersionNumber): boolean

#### ComponentSnapshot
- schema: ComponentSchema
- defaultProps: ComponentProps
- documentation: ComponentDocumentation
- dependencies: ComponentDependency[]
- metadata: ComponentMetadata

### スキーマ・構造

#### ComponentSchema
- props: PropSchema[]
- slots: SlotSchema[]
- events: EventSchema[]
- styles: StyleSchema
- validation: ValidationSchema
- validate(): ValidationResult

#### PropSchema
- name: string
- type: PropType
- defaultValue?: any
- required: boolean
- description?: string
- enum?: any[]
- validation?: PropValidation

#### PropType
- type: "string" | "number" | "boolean" | "object" | "array" | "function" | "node" | "element" | "any"
- arrayOf?: PropType
- objectOf?: { [key: string]: PropType }

#### PropValidation
- min?: number
- max?: number
- minLength?: number
- maxLength?: number
- pattern?: string
- custom?: string

#### SlotSchema
- name: string
- description?: string
- allowedComponents?: string[]
- maxItems?: number
- required: boolean

#### EventSchema
- name: string
- description?: string
- payload?: PropType

#### StyleSchema
- customizable: boolean
- properties: StyleProperty[]
- responsive: boolean
- themes?: ThemeSchema[]

#### StyleProperty
- name: string
- type: "color" | "size" | "spacing" | "font" | "border" | "shadow"
- defaultValue: any
- options?: any[]

#### ThemeSchema
- name: string
- styles: { [key: string]: any }

#### ValidationSchema
- rules: ValidationRule[]
- messages: { [key: string]: string }

#### ValidationRule
- field: string
- type: string
- value?: any
- message: string

### プロパティ・設定

#### ComponentProps
- [key: string]: any

#### LibrarySettings
- autoUpdate: boolean
- versionConstraints: VersionConstraint[]
- buildSettings: BuildSettings

#### VersionConstraint
- componentId: ComponentId
- constraint: string

#### BuildSettings
- minify: boolean
- treeshake: boolean
- bundleFormat: "esm" | "cjs" | "umd"
- target: string[]

### メタデータ・統計

#### ComponentMetadata
- usage: number
- rating: number
- reviews: number
- downloads: number
- lastUsed?: Date
- size: number
- complexity: ComplexityMetrics

#### LibraryMetadata
- totalComponents: number
- totalSize: number
- lastUpdated: Date
- popularity: number

#### ComplexityMetrics
- cyclomaticComplexity: number
- cognitiveComplexity: number
- maintainabilityIndex: number

### 依存関係・関連性

#### ComponentDependency
- componentId: ComponentId
- version: ComponentVersionRange
- optional: boolean
- type: DependencyType

#### ComponentVersionRange
- min?: ComponentVersionNumber
- max?: ComponentVersionNumber
- exact?: ComponentVersionNumber

#### DependencyType
- type: "peer" | "dev" | "runtime"

### ライブラリ・協力

#### LibraryCollaborator
- userId: UserId
- role: CollaboratorRole
- permissions: Permission[]
- addedAt: Date

#### CollaboratorRole
- type: "viewer" | "editor" | "admin"

#### Permission
- type: "read" | "write" | "delete" | "publish" | "manage"

### インポート・エクスポート

#### ComponentBundle
- components: Component[]
- dependencies: ComponentDependency[]
- metadata: BundleMetadata

#### BundleMetadata
- name: string
- version: string
- author: string
- license: string
- size: number

#### ComponentExport
- component: Component
- format: ExportFormat
- includeAssets: boolean
- minified: boolean

#### ComponentImport
- data: string | object
- format: ImportFormat
- overwrite: boolean
- mapping?: ImportMapping

#### ExportFormat
- type: "json" | "jsx" | "vue" | "webcomponent" | "zip"

#### ImportFormat
- type: "json" | "jsx" | "vue" | "webcomponent" | "figma" | "sketch"

#### ImportMapping
- [key: string]: string

### テスト・品質

#### ComponentTestSuite
- unitTests: ComponentTest[]
- integrationTests: ComponentTest[]
- visualTests: VisualTest[]
- accessibilityTests: AccessibilityTest[]

#### ComponentTest
- id: string
- name: string
- description?: string
- props: ComponentProps
- expected: TestExpectation
- actual?: any
- status: TestStatus

#### TestExpectation
- type: "render" | "behavior" | "snapshot" | "performance"
- value: any
- threshold?: number

#### TestStatus
- type: "pending" | "running" | "passed" | "failed" | "skipped"
- message?: string
- duration?: number

#### VisualTest
- id: string
- name: string
- viewport: ViewportSize
- screenshot: string
- baseline?: string
- diff?: string
- threshold: number

#### AccessibilityTest
- id: string
- name: string
- rules: A11yRule[]
- results: A11yResult[]

#### A11yRule
- id: string
- severity: "error" | "warning" | "info"
- description: string

#### A11yResult
- rule: string
- status: "pass" | "fail" | "inapplicable"
- message?: string
- element?: string

#### ViewportSize
- width: number
- height: number
- devicePixelRatio?: number

### 使用状況・分析

#### ComponentUsage
- componentId: ComponentId
- projectId: ProjectId
- pageId?: PageId
- instanceCount: number
- lastUsed: Date
- context: UsageContext

#### UsageContext
- location: string
- props: ComponentProps
- parentComponent?: ComponentId
- depth: number

#### UsageAnalytics
- componentId: ComponentId
- period: DatePeriod
- metrics: UsageMetrics

#### UsageMetrics
- totalInstances: number
- uniqueProjects: number
- avgPropsPerInstance: number
- popularProps: PropUsage[]
- errorRate: number

#### PropUsage
- propName: string
- frequency: number
- uniqueValues: any[]

#### DatePeriod
- startDate: Date
- endDate: Date

## ユースケース

### listComponents
コンポーネント一覧を取得する

- **入力**: userId: UserId, filters?: ComponentFilters
- **出力**: Component[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### createComponent
新しいコンポーネントを作成する

- **入力**: name: ComponentName, schema: ComponentSchema, ownerId: UserId, category?: ComponentCategory
- **出力**: Component
- **事前条件**:
  - スキーマが有効であること
  - ユーザーが存在すること
- **事後条件**: 新しいコンポーネントが作成される

### updateComponent
コンポーネントを更新する

- **入力**: componentId: ComponentId, updates: ComponentUpdates, userId: UserId
- **出力**: void
- **事前条件**:
  - コンポーネントが存在すること
  - ユーザーが更新権限を持つこと
- **事後条件**: コンポーネントが更新される

### deleteComponent
コンポーネントを削除する

- **入力**: componentId: ComponentId, userId: UserId
- **出力**: void
- **事前条件**:
  - コンポーネントが存在すること
  - コンポーネントが他のプロジェクトで使用されていないこと
  - ユーザーが削除権限を持つこと
- **事後条件**: コンポーネントが削除される

### getComponent
コンポーネント詳細を取得する

- **入力**: componentId: ComponentId, userId?: UserId
- **出力**: Component
- **事前条件**: コンポーネントが存在し、ユーザーがアクセス権限を持つこと
- **事後条件**: なし（副作用なし）

### searchComponents
コンポーネントを検索する

- **入力**: query: string, filters?: ComponentFilters, userId?: UserId
- **出力**: Component[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### filterComponentsByCategory
カテゴリ別にコンポーネントをフィルタリング

- **入力**: category: ComponentCategory, userId?: UserId
- **出力**: Component[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### publishComponentToMarketplace
マーケットプレイスにコンポーネントを公開する

- **入力**: componentId: ComponentId, pricing: PricingModel, metadata: MarketplaceMetadata
- **出力**: MarketplaceItemId
- **事前条件**:
  - コンポーネントが有効であること
  - ユーザーが公開権限を持つこと
- **事後条件**: コンポーネントがマーケットプレイスに公開される

### unpublishFromMarketplace
マーケットプレイスからコンポーネントを非公開にする

- **入力**: componentId: ComponentId, userId: UserId
- **出力**: void
- **事前条件**:
  - コンポーネントがマーケットプレイスに公開されていること
  - ユーザーが非公開権限を持つこと
- **事後条件**: コンポーネントがマーケットプレイスから非公開になる

### exportComponent
コンポーネントをエクスポートする

- **入力**: componentId: ComponentId, format: ExportFormat, options?: ExportOptions
- **出力**: ExportData
- **事前条件**: コンポーネントが存在すること
- **事後条件**: なし（副作用なし）

### importComponent
コンポーネントをインポートする

- **入力**: importData: ComponentImport, ownerId: UserId
- **出力**: Component
- **事前条件**:
  - インポートデータが有効であること
  - ユーザーが存在すること
- **事後条件**: 新しいコンポーネントがインポートされる

### duplicateComponent
コンポーネントを複製する

- **入力**: componentId: ComponentId, newName: ComponentName, userId: UserId
- **出力**: Component
- **事前条件**:
  - コンポーネントが存在すること
  - ユーザーがアクセス権限を持つこと
- **事後条件**: 新しいコンポーネントが作成される

### deprecateComponent
コンポーネントを非推奨にする

- **入力**: componentId: ComponentId, message?: string, userId: UserId
- **出力**: void
- **事前条件**:
  - コンポーネントが存在すること
  - ユーザーが管理権限を持つこと
- **事後条件**: コンポーネントが非推奨状態になる

### validateComponentSchema
コンポーネントスキーマを検証する

- **入力**: schema: ComponentSchema
- **出力**: ValidationResult
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### validateComponentProperties
コンポーネントプロパティを検証する

- **入力**: componentId: ComponentId, props: ComponentProps
- **出力**: ValidationResult
- **事前条件**: コンポーネントが存在すること
- **事後条件**: なし（副作用なし）

### testComponent
コンポーネントをテストする

- **入力**: componentId: ComponentId, testCases: ComponentTest[]
- **出力**: TestResult[]
- **事前条件**: コンポーネントが存在すること
- **事後条件**: なし（副作用なし）

### checkComponentUsage
コンポーネントの使用状況を確認する

- **入力**: componentId: ComponentId
- **出力**: ComponentUsage[]
- **事前条件**: コンポーネントが存在すること
- **事後条件**: なし（副作用なし）

### getAvailableComponents
利用可能なコンポーネント一覧を取得する

- **入力**: projectId: ProjectId, userId: UserId
- **出力**: Component[]
- **事前条件**:
  - プロジェクトが存在すること
  - ユーザーがプロジェクトにアクセス権限を持つこと
- **事後条件**: なし（副作用なし）

### generateComponentDocumentation
コンポーネントドキュメントを生成する

- **入力**: componentId: ComponentId
- **出力**: string (Markdown)
- **事前条件**: コンポーネントが存在すること
- **事後条件**: なし（副作用なし）

### saveComponentVersion
コンポーネントバージョンを保存する

- **入力**: componentId: ComponentId, changes: string, userId: UserId
- **出力**: ComponentVersion
- **事前条件**:
  - コンポーネントが存在すること
  - ユーザーが更新権限を持つこと
- **事後条件**: 新しいバージョンが保存される

### createComponentLibrary
コンポーネントライブラリを作成する

- **入力**: name: LibraryName, description?: LibraryDescription, ownerId: UserId
- **出力**: ComponentLibrary
- **事前条件**: ユーザーが存在すること
- **事後条件**: 新しいライブラリが作成される

### addToLibrary
ライブラリにコンポーネントを追加する

- **入力**: libraryId: LibraryId, componentId: ComponentId, userId: UserId
- **出力**: void
- **事前条件**:
  - ライブラリとコンポーネントが存在すること
  - ユーザーがライブラリの編集権限を持つこと
- **事後条件**: コンポーネントがライブラリに追加される

### removeFromLibrary
ライブラリからコンポーネントを削除する

- **入力**: libraryId: LibraryId, componentId: ComponentId, userId: UserId
- **出力**: void
- **事前条件**:
  - ライブラリとコンポーネントが存在すること
  - ユーザーがライブラリの編集権限を持つこと
- **事後条件**: コンポーネントがライブラリから削除される

### shareLibrary
ライブラリを共有する

- **入力**: libraryId: LibraryId, userIds: UserId[], permissions: Permission[], sharerId: UserId
- **出力**: void
- **事前条件**:
  - ライブラリが存在すること
  - ユーザーがライブラリの管理権限を持つこと
- **事後条件**: ライブラリが指定ユーザーと共有される

### unshareLibrary
ライブラリの共有を解除する

- **入力**: libraryId: LibraryId, userId: UserId, unsharerId: UserId
- **出力**: void
- **事前条件**:
  - ライブラリが存在すること
  - ライブラリが対象ユーザーと共有されていること
  - ユーザーがライブラリの管理権限を持つこと
- **事後条件**: ライブラリの共有が解除される

### createCustomTemplate
コンポーネントからカスタムテンプレートを作成する

- **入力**: components: ComponentId[], metadata: TemplateMetadata, creatorId: UserId
- **出力**: Template
- **事前条件**:
  - 全てのコンポーネントが存在すること
  - ユーザーが全てのコンポーネントにアクセス権限を持つこと
- **事後条件**: 新しいテンプレートが作成される

### applyTemplate
テンプレートを適用する

- **入力**: templateId: TemplateId, targetId: ProjectId | PageId, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートとターゲットが存在すること
  - ユーザーがターゲットの編集権限を持つこと
- **事後条件**: テンプレートが適用される