# Templateドメイン

## 概要

プロジェクトテンプレートの管理、適用、公開に関するドメイン

## エンティティ

### Template

**説明**: 再利用可能なプロジェクトテンプレートを表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | TemplateId | テンプレートの一意識別子 |
| name | TemplateName | テンプレート名 |
| description | TemplateDescription | テンプレートの説明 |
| category | TemplateCategory | テンプレートのカテゴリ |
| ownerId | UserId | 作成者のユーザーID |
| thumbnail | ThumbnailUrl | サムネイル画像URL |
| previewUrl | PreviewUrl? | プレビューURL |
| pages | TemplatePage[] | テンプレート内のページ |
| components | ComponentId[] | 使用するコンポーネント |
| settings | TemplateSettings | テンプレート設定 |
| marketplaceId | MarketplaceItemId? | マーケットプレイスアイテムID |
| status | TemplateStatus | 公開状態 |
| metadata | TemplateMetadata | メタデータ |
| tags | TemplateTag[] | タグリスト |
| pricing | TemplatePricing | 価格設定 |
| license | TemplateLicense | ライセンス情報 |
| version | TemplateVersion | バージョン情報 |
| compatibility | TemplateCompatibility | 互換性情報 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| publishedAt | Date? | 公開日時 |
| archivedAt | Date? | アーカイブ日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | customize | カスタマイズ後の新しいTemplateインスタンスを作成 |
| 状態変更 | publishToMarketplace | マーケットプレイス公開後の新しいTemplateインスタンスを作成 |
| 状態変更 | unpublishFromMarketplace | マーケットプレイス非公開後の新しいTemplateインスタンスを作成 |
| 状態変更 | duplicate | 複製された新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedMetadata | メタデータ更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | archive | アーカイブ後の新しいTemplateインスタンスを作成 |
| 状態変更 | restore | 復元後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedThumbnail | サムネイル更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedPreviewUrl | プレビューURL更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedPages | ページ更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedSettings | 設定更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedTags | タグ更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedPricing | 価格設定更新後の新しいTemplateインスタンスを作成 |
| 状態変更 | withUpdatedVersion | バージョン更新後の新しいTemplateインスタンスを作成 |
| 問い合わせ | canApplyTo | 指定プロジェクトタイプに適用可能かどうかを判定 |
| 問い合わせ | isPublished | 公開済みかどうかを判定 |
| 問い合わせ | isArchived | アーカイブ済みかどうかを判定 |
| 問い合わせ | hasPreview | プレビューがあるかどうかを判定 |
| 問い合わせ | getPageCount | ページ数を取得 |
| 問い合わせ | getComponentCount | 使用コンポーネント数を取得 |
| 問い合わせ | isOwnedBy | 指定ユーザーが所有者かどうかを判定 |
| 問い合わせ | canPublish | 公開可能かどうかを判定 |
| 問い合わせ | canBeEditedBy | 指定ユーザーが編集可能かどうかを判定 |
| 問い合わせ | hasTag | 指定タグを持つかどうかを判定 |
| 問い合わせ | isCompatibleWith | 指定バージョンと互換性があるかどうかを判定 |
| 問い合わせ | isPremium | 有料テンプレートかどうかを判定 |
| 問い合わせ | isFree | 無料テンプレートかどうかを判定 |
| 問い合わせ | getUsageCount | 使用回数を取得 |
| 問い合わせ | getRating | 評価を取得 |
| ファクトリー | create | 新規テンプレート作成 |
| ファクトリー | fromProject | プロジェクトからテンプレート作成 |
| ファクトリー | fromComponents | コンポーネント群からテンプレート作成 |

### TemplatePage

**説明**: テンプレート内のページ定義を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | PageId | ページの一意識別子 |
| templateId | TemplateId | 所属テンプレートID |
| name | PageName | ページ名 |
| path | PagePath | ページパス |
| content | PageContent | ページコンテンツ |
| seoMetadata | SeoMetadata | SEOメタデータ |
| isHomePage | boolean | ホームページフラグ |
| isRequired | boolean | 必須ページフラグ |
| order | number | 表示順序 |
| customizationOptions | PageCustomizationOptions | カスタマイズオプション |
| dependencies | PageDependency[] | ページ依存関係 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | customize | カスタマイズ後の新しいTemplatePageインスタンスを作成 |
| 状態変更 | withUpdatedContent | コンテンツ更新後の新しいTemplatePageインスタンスを作成 |
| 状態変更 | withUpdatedSEO | SEO更新後の新しいTemplatePageインスタンスを作成 |
| 状態変更 | withUpdatedPath | パス更新後の新しいTemplatePageインスタンスを作成 |
| 状態変更 | withUpdatedOrder | 表示順序更新後の新しいTemplatePageインスタンスを作成 |
| 状態変更 | makeRequired | 必須設定後の新しいTemplatePageインスタンスを作成 |
| 状態変更 | makeOptional | オプション設定後の新しいTemplatePageインスタンスを作成 |
| 問い合わせ | validate | ページの検証結果を取得 |
| 問い合わせ | hasContent | コンテンツがあるかどうかを判定 |
| 問い合わせ | isHomePage | ホームページかどうかを判定 |
| 問い合わせ | isRequired | 必須ページかどうかを判定 |
| 問い合わせ | getContentSize | コンテンツサイズを取得 |
| 問い合わせ | canCustomize | カスタマイズ可能かどうかを判定 |
| 問い合わせ | hasDependencies | 依存関係があるかどうかを判定 |
| ファクトリー | create | 新規テンプレートページ作成 |

### TemplateVersion

**説明**: テンプレートのバージョン管理を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | VersionId | バージョンの一意識別子 |
| templateId | TemplateId | 対象テンプレートID |
| version | VersionNumber | バージョン番号 |
| changelog | string | 変更履歴 |
| snapshot | TemplateSnapshot | テンプレートのスナップショット |
| migrationGuide | MigrationGuide? | 移行ガイド |
| createdBy | UserId | 作成者のユーザーID |
| createdAt | Date | 作成日時 |
| deprecatedAt | Date? | 非推奨化日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | deprecate | 非推奨化後の新しいTemplateVersionインスタンスを作成 |
| 状態変更 | withUpdatedChangelog | 変更履歴更新後の新しいTemplateVersionインスタンスを作成 |
| 状態変更 | withMigrationGuide | 移行ガイド追加後の新しいTemplateVersionインスタンスを作成 |
| 問い合わせ | isDeprecated | 非推奨かどうかを判定 |
| 問い合わせ | isNewerThan | 指定バージョンより新しいかどうかを判定 |
| 問い合わせ | isOlderThan | 指定バージョンより古いかどうかを判定 |
| 問い合わせ | isCompatibleWith | 指定バージョンと互換性があるかどうかを判定 |
| 問い合わせ | getDifferenceFrom | 指定バージョンとの差分を取得 |
| 問い合わせ | hasMigrationGuide | 移行ガイドがあるかどうかを判定 |
| ファクトリー | create | 新規バージョン作成 |

## 値オブジェクト

### 識別子

#### TemplateId
- value: string (UUID)

#### PageId
- value: string (UUID)

#### VersionId
- value: string (UUID)

### テンプレート情報

#### TemplateName
- value: string
- maxLength: number = 100
- validate(): boolean

#### TemplateDescription
- value: string
- summary: string
- features: string[]
- requirements?: string[]
- maxLength: number = 1000
- validate(): boolean

#### PageName
- value: string
- maxLength: number = 100
- validate(): boolean

#### PagePath
- value: string
- segments: string[]
- validate(): boolean
- isAbsolute(): boolean
- normalize(): string

#### TemplateTag
- value: string
- category?: string
- color?: string
- validate(): boolean

### カテゴリ・分類

#### TemplateCategory
- type: "business" | "portfolio" | "blog" | "ecommerce" | "landing" | "personal" | "nonprofit" | "event" | "education" | "entertainment" | "other"
- subcategories: string[]
- description?: string

#### TemplateStatus
- type: "draft" | "published" | "archived" | "deprecated"
- publishedAt?: Date
- archivedAt?: Date
- deprecatedAt?: Date
- reason?: string

### ビジュアル・プレビュー

#### ThumbnailUrl
- value: string
- variants: ThumbnailVariant[]
- validate(): boolean

#### ThumbnailVariant
- size: "small" | "medium" | "large" | "xl"
- url: string
- width: number
- height: number

#### PreviewUrl
- value: string
- expiresAt?: Date
- accessToken?: string
- validate(): boolean

#### Screenshot
- url: string
- device: "desktop" | "tablet" | "mobile"
- page: string
- title?: string
- description?: string

### 設定・カスタマイゼーション

#### TemplateSettings
- colors: ColorScheme
- fonts: FontSettings
- layout: LayoutSettings
- features: FeatureFlags
- responsive: ResponsiveSettings
- accessibility: AccessibilitySettings

#### ColorScheme
- primary: string
- secondary: string
- accent: string
- background: string
- surface: string
- text: string
- muted: string
- border: string
- custom: { [key: string]: string }
- validate(): boolean

#### FontSettings
- heading: FontFamily
- body: FontFamily
- code?: FontFamily
- display?: FontFamily

#### FontFamily
- family: string
- fallback: string[]
- weight: number[]
- style: string[]
- source?: FontSource

#### FontSource
- type: "system" | "google" | "custom"
- url?: string

#### LayoutSettings
- maxWidth: string
- spacing: SpacingScale
- breakpoints: Breakpoints
- grid: GridSettings

#### SpacingScale
- xs: string
- sm: string
- md: string
- lg: string
- xl: string
- xxl: string

#### Breakpoints
- mobile: string
- tablet: string
- desktop: string
- wide: string

#### GridSettings
- columns: number
- gap: string
- containerPadding: string

#### FeatureFlags
- [feature: string]: boolean

#### ResponsiveSettings
- enabled: boolean
- breakpoints: Breakpoints
- fluidTypography: boolean

#### AccessibilitySettings
- highContrast: boolean
- focusIndicators: boolean
- screenReaderSupport: boolean
- keyboardNavigation: boolean

#### PageCustomizationOptions
- allowContentEdit: boolean
- allowStyleEdit: boolean
- allowLayoutEdit: boolean
- allowSEOEdit: boolean
- restrictedElements: string[]

### メタデータ・バージョン

#### TemplateMetadata
- version: TemplateVersionNumber
- author: AuthorInfo
- license: LicenseInfo
- tags: string[]
- compatibility: TemplateCompatibility
- statistics: TemplateStatistics
- seoScore?: number
- performanceScore?: number

#### AuthorInfo
- name: string
- email?: string
- website?: string
- bio?: string
- avatar?: string

#### LicenseInfo
- type: LicenseType
- url?: string
- attribution: boolean
- commercial: boolean

#### LicenseType
- type: "MIT" | "GPL" | "CC0" | "CC-BY" | "CC-BY-SA" | "proprietary" | "custom"

#### TemplateVersionNumber
- major: number
- minor: number
- patch: number
- prerelease?: string
- build?: string
- toString(): string
- increment(type: "major" | "minor" | "patch"): TemplateVersionNumber

#### TemplateCompatibility
- minPlatformVersion: string
- maxPlatformVersion?: string
- browsers: BrowserSupport[]
- features: string[]
- dependencies: TemplateDependency[]

#### BrowserSupport
- name: string
- minVersion: string
- supported: boolean

#### TemplateDependency
- name: string
- version: string
- type: "required" | "optional"

#### TemplateStatistics
- uses: number
- downloads: number
- rating: number
- reviews: number
- favorites: number
- views: number
- lastUsed?: Date

#### VersionNumber
- major: number
- minor: number
- patch: number
- prerelease?: string
- toString(): string

#### TemplateSnapshot
- pages: TemplatePage[]
- settings: TemplateSettings
- metadata: TemplateMetadata
- components: ComponentSnapshot[]

#### MigrationGuide
- fromVersion: VersionNumber
- toVersion: VersionNumber
- steps: MigrationStep[]
- automated: boolean

#### MigrationStep
- description: string
- action: string
- automated: boolean
- breaking: boolean

### カスタマイゼーション

#### Customization
- type: CustomizationType
- target: string
- value: any
- scope: CustomizationScope

#### CustomizationType
- type: "color" | "font" | "content" | "layout" | "spacing" | "border" | "shadow" | "animation"

#### CustomizationScope
- type: "global" | "page" | "component" | "element"

#### PageCustomization
- pageId: string
- content?: ContentCustomization[]
- styles?: StyleCustomization[]
- layout?: LayoutCustomization[]

#### ContentCustomization
- selector: string
- property: string
- value: any
- dataBinding?: DataBinding

#### StyleCustomization
- selector: string
- styles: { [key: string]: any }
- responsive?: ResponsiveStyles

#### LayoutCustomization
- selector: string
- layout: LayoutType
- properties: LayoutProperties

#### LayoutType
- type: "flex" | "grid" | "absolute" | "relative"

#### LayoutProperties
- [key: string]: any

#### ResponsiveStyles
- mobile?: { [key: string]: any }
- tablet?: { [key: string]: any }
- desktop?: { [key: string]: any }

#### DataBinding
- source: string
- property: string
- transform?: string

### プレビュー・デモ

#### TemplatePreview
- url: string
- screenshots: Screenshot[]
- demoData: DemoData
- livePreview: boolean
- interactiveFeatures: string[]

#### DemoData
- pages: DemoPage[]
- content: { [key: string]: any }
- users: DemoUser[]
- settings: DemoSettings

#### DemoPage
- path: string
- title: string
- description: string
- featured: boolean
- mockData?: any

#### DemoUser
- name: string
- email: string
- avatar?: string
- role?: string

#### DemoSettings
- brandName: string
- primaryColor: string
- logo?: string
- socialLinks?: SocialLinks

#### SocialLinks
- [platform: string]: string

### レビュー・評価

#### TemplateReview
- id: string
- templateId: TemplateId
- userId: UserId
- rating: number
- comment: string
- pros?: string[]
- cons?: string[]
- helpful: number
- flagged: boolean
- createdAt: Date
- updatedAt?: Date

#### ReviewFilter
- rating?: number
- dateRange?: DateRange
- verified?: boolean
- sortBy?: ReviewSortBy

#### ReviewSortBy
- type: "newest" | "oldest" | "rating-high" | "rating-low" | "helpful"

#### DateRange
- startDate: Date
- endDate: Date

### 検索・フィルタ

#### TemplateFilter
- categories?: string[]
- priceRange?: PriceRange
- rating?: number
- features?: string[]
- tags?: string[]
- author?: string
- license?: LicenseType
- compatibility?: string
- sortBy?: TemplateSortBy

#### TemplateSortBy
- type: "popular" | "recent" | "rating" | "price" | "name" | "downloads" | "updated"

#### PriceRange
- min: number
- max: number
- currency: string

### 価格・ライセンス

#### TemplatePricing
- type: PricingType
- price?: number
- currency?: string
- subscriptionPlan?: SubscriptionPlan
- discounts?: Discount[]

#### PricingType
- type: "free" | "one-time" | "subscription" | "pay-what-you-want"

#### SubscriptionPlan
- interval: "monthly" | "yearly"
- price: number
- currency: string
- features: string[]

#### Discount
- type: "percentage" | "fixed"
- value: number
- code?: string
- validUntil?: Date
- minPurchase?: number

#### TemplateLicense
- type: LicenseType
- commercial: boolean
- attribution: boolean
- modification: boolean
- distribution: boolean
- sublicense: boolean
- warranty: boolean
- customTerms?: string

### インポート・エクスポート

#### TemplateExport
- template: Template
- format: ExportFormat
- includeAssets: boolean
- includeComponents: boolean
- compression: boolean

#### TemplateImport
- data: string | Buffer
- format: ImportFormat
- overwrite: boolean
- mapping?: ImportMapping
- validation: boolean

#### ExportFormat
- type: "json" | "zip" | "figma" | "sketch" | "pdf"

#### ImportFormat
- type: "json" | "zip" | "figma" | "sketch" | "html" | "css"

#### ImportMapping
- [key: string]: string

### 関連性・使用状況

#### RelatedTemplate
- templateId: TemplateId
- similarity: number
- reason: RelatedReason
- score: number

#### RelatedReason
- type: "category" | "tags" | "style" | "components" | "author" | "usage-pattern"

#### TemplateUsage
- templateId: TemplateId
- projectId: ProjectId
- userId: UserId
- appliedAt: Date
- customizations: Customization[]
- completed: boolean

#### UsageAnalytics
- templateId: TemplateId
- period: DatePeriod
- metrics: UsageMetrics

#### UsageMetrics
- totalApplications: number
- uniqueUsers: number
- completionRate: number
- popularCustomizations: CustomizationUsage[]
- averageTimeToComplete: number

#### CustomizationUsage
- customization: Customization
- frequency: number
- users: number

#### DatePeriod
- startDate: Date
- endDate: Date

### 依存関係

#### PageDependency
- pageId: string
- type: DependencyType
- required: boolean

#### DependencyType
- type: "component" | "asset" | "font" | "script" | "style"

## ユースケース

### listTemplates
テンプレート一覧を取得する

- **入力**: userId?: UserId, filters?: TemplateFilter
- **出力**: Template[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### createTemplate
新しいテンプレートを作成する

- **入力**: name: TemplateName, description: TemplateDescription, pages: TemplatePage[], ownerId: UserId, category?: TemplateCategory
- **出力**: Template
- **事前条件**:
  - ユーザーが存在すること
  - 少なくとも1つのページが定義されていること
- **事後条件**: 新しいテンプレートが作成される

### createTemplateFromProject
プロジェクトからテンプレートを作成する

- **入力**: projectId: ProjectId, name: TemplateName, description: TemplateDescription, creatorId: UserId
- **出力**: Template
- **事前条件**:
  - プロジェクトが存在すること
  - ユーザーがプロジェクトにアクセス権限を持つこと
- **事後条件**: プロジェクトからテンプレートが作成される

### updateTemplate
テンプレートを更新する

- **入力**: templateId: TemplateId, updates: TemplateUpdates, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートが存在すること
  - ユーザーが更新権限を持つこと
- **事後条件**: テンプレートが更新される

### deleteTemplate
テンプレートを削除する

- **入力**: templateId: TemplateId, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートが存在すること
  - ユーザーが削除権限を持つこと
- **事後条件**: テンプレートが削除される

### getTemplateDetails
テンプレート詳細を取得する

- **入力**: templateId: TemplateId, userId?: UserId
- **出力**: Template
- **事前条件**: テンプレートが存在し、ユーザーがアクセス権限を持つこと
- **事後条件**: なし（副作用なし）

### searchTemplates
テンプレートを検索する

- **入力**: query: string, filters?: TemplateFilter, userId?: UserId
- **出力**: Template[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### filterTemplatesByCategory
カテゴリ別にテンプレートをフィルタリングする

- **入力**: category: TemplateCategory, userId?: UserId
- **出力**: Template[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### publishTemplateToMarketplace
マーケットプレイスにテンプレートを公開する

- **入力**: templateId: TemplateId, pricing: TemplatePricing, metadata: MarketplaceMetadata, userId: UserId
- **出力**: MarketplaceItemId
- **事前条件**:
  - テンプレートが有効であること
  - ユーザーが公開権限を持つこと
- **事後条件**: テンプレートがマーケットプレイスに公開される

### unpublishFromMarketplace
マーケットプレイスからテンプレートを非公開にする

- **入力**: templateId: TemplateId, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートがマーケットプレイスに公開されていること
  - ユーザーが非公開権限を持つこと
- **事後条件**: テンプレートがマーケットプレイスから非公開になる

### generateTemplatePreview
テンプレートプレビューを生成する

- **入力**: templateId: TemplateId, customizations?: Customization[]
- **出力**: PreviewUrl
- **事前条件**: テンプレートが存在すること
- **事後条件**: プレビューが生成される

### generateTemplateLivePreview
ライブプレビューを生成する

- **入力**: templateId: TemplateId, customizations: Customization[]
- **出力**: PreviewUrl
- **事前条件**: テンプレートが存在すること
- **事後条件**: カスタマイズされたプレビューが生成される

### applyTemplate
テンプレートをプロジェクトに適用する

- **入力**: templateId: TemplateId, projectId: ProjectId, customizations?: Customization[], userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートとプロジェクトが存在すること
  - ユーザーがプロジェクトの編集権限を持つこと
- **事後条件**: テンプレートがプロジェクトに適用される

### createProjectFromTemplate
テンプレートからプロジェクトを作成する

- **入力**: templateId: TemplateId, projectName: string, customizations?: Customization[], creatorId: UserId
- **出力**: ProjectId
- **事前条件**:
  - テンプレートが存在すること
  - ユーザーが存在すること
- **事後条件**: テンプレートから新しいプロジェクトが作成される

### initializeProjectFromTemplate
テンプレートからプロジェクトを初期化する

- **入力**: templateId: TemplateId, projectId: ProjectId, customizations: Customization[]
- **出力**: void
- **事前条件**:
  - テンプレートとプロジェクトが存在すること
  - プロジェクトが空であること
- **事後条件**: プロジェクトがテンプレートで初期化される

### duplicateTemplate
テンプレートを複製する

- **入力**: templateId: TemplateId, newName: TemplateName, userId: UserId
- **出力**: Template
- **事前条件**:
  - テンプレートが存在すること
  - ユーザーがアクセス権限を持つこと
- **事後条件**: 新しいテンプレートが作成される

### archiveTemplate
テンプレートをアーカイブする

- **入力**: templateId: TemplateId, reason?: string, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートが存在すること
  - ユーザーが管理権限を持つこと
- **事後条件**: テンプレートがアーカイブされる

### restoreTemplate
テンプレートを復元する

- **入力**: templateId: TemplateId, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートがアーカイブされていること
  - ユーザーが管理権限を持つこと
- **事後条件**: テンプレートが復元される

### getRelatedTemplates
関連テンプレートを取得する

- **入力**: templateId: TemplateId, limit?: number
- **出力**: RelatedTemplate[]
- **事前条件**: テンプレートが存在すること
- **事後条件**: なし（副作用なし）

### getTemplateReviews
テンプレートレビューを取得する

- **入力**: templateId: TemplateId, filters?: ReviewFilter
- **出力**: TemplateReview[]
- **事前条件**: テンプレートが存在すること
- **事後条件**: なし（副作用なし）

### submitTemplateReview
テンプレートレビューを投稿する

- **入力**: templateId: TemplateId, userId: UserId, rating: number, comment: string, pros?: string[], cons?: string[]
- **出力**: TemplateReview
- **事前条件**:
  - テンプレートとユーザーが存在すること
  - ユーザーがテンプレートを使用したことがあること
- **事後条件**: レビューが投稿される

### saveUserFavoriteTemplate
お気に入りテンプレートを保存する

- **入力**: userId: UserId, templateId: TemplateId
- **出力**: void
- **事前条件**: ユーザーとテンプレートが存在すること
- **事後条件**: テンプレートがお気に入りに追加される

### removeUserFavoriteTemplate
お気に入りテンプレートを削除する

- **入力**: userId: UserId, templateId: TemplateId
- **出力**: void
- **事前条件**:
  - ユーザーとテンプレートが存在すること
  - テンプレートがお気に入りに登録されていること
- **事後条件**: テンプレートがお気に入りから削除される

### trackPreviewViews
プレビュー表示を追跡する

- **入力**: templateId: TemplateId, viewData: ViewData
- **出力**: void
- **事前条件**: テンプレートが存在すること
- **事後条件**: プレビュー統計が更新される

### validatePreviewAccess
プレビューアクセスを検証する

- **入力**: previewToken: string
- **出力**: ValidationResult
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### exportTemplate
テンプレートをエクスポートする

- **入力**: templateId: TemplateId, format: ExportFormat, options?: ExportOptions
- **出力**: ExportData
- **事前条件**: テンプレートが存在すること
- **事後条件**: なし（副作用なし）

### importTemplate
テンプレートをインポートする

- **入力**: importData: TemplateImport, ownerId: UserId
- **出力**: Template
- **事前条件**:
  - インポートデータが有効であること
  - ユーザーが存在すること
- **事後条件**: 新しいテンプレートがインポートされる

### getTemplatePages
テンプレートのページ一覧を取得する

- **入力**: templateId: TemplateId
- **出力**: TemplatePage[]
- **事前条件**: テンプレートが存在すること
- **事後条件**: なし（副作用なし）

### updateTemplatePage
テンプレートページを更新する

- **入力**: templateId: TemplateId, pageId: PageId, updates: PageUpdates, userId: UserId
- **出力**: void
- **事前条件**:
  - テンプレートとページが存在すること
  - ユーザーが更新権限を持つこと
- **事後条件**: ページが更新される

### getTemplateUsageAnalytics
テンプレート使用状況分析を取得する

- **入力**: templateId: TemplateId, period?: DatePeriod
- **出力**: UsageAnalytics
- **事前条件**: テンプレートが存在すること
- **事後条件**: なし（副作用なし）