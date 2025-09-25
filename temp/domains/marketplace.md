# Marketplaceドメイン

## 概要

コンポーネントとテンプレートの売買プラットフォームに関するドメイン

## エンティティ

### MarketplaceItem

**説明**: マーケットプレイスで販売されるアイテムを表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | MarketplaceItemId | アイテムの一意識別子 |
| type | ItemType | アイテムタイプ（コンポーネント/テンプレート） |
| resourceId | ResourceId | 元リソースの識別子 |
| sellerId | UserId | 販売者のユーザーID |
| name | ItemName | アイテム名 |
| description | ItemDescription | アイテムの説明 |
| category | ItemCategory | アイテムのカテゴリ |
| pricing | PricingModel | 価格設定モデル |
| media | MediaAsset[] | メディアアセット |
| status | ItemStatus | アイテム状態 |
| reviews | ReviewId[] | レビューIDリスト |
| questions | QuestionId[] | 質問IDリスト |
| statistics | ItemStatistics | 統計情報 |
| approvalStatus | ApprovalStatus | 承認状態 |
| tags | ItemTag[] | タグリスト |
| license | LicenseInfo | ライセンス情報 |
| compatibility | CompatibilityInfo | 互換性情報 |
| featured | boolean | おすすめフラグ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| publishedAt | Date? | 公開日時 |
| suspendedAt | Date? | 停止日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | submitForReview | レビュー提出後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | approve | 承認後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | reject | 却下後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | withUpdatedPricing | 価格更新後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | withAddedMedia | メディア追加後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | withRemovedMedia | メディア削除後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | archive | アーカイブ後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | suspend | 停止後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | restore | 復元後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | withUpdatedDescription | 説明更新後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | withUpdatedTags | タグ更新後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | makeFeatured | おすすめ設定後の新しいMarketplaceItemインスタンスを作成 |
| 状態変更 | removeFeatured | おすすめ解除後の新しいMarketplaceItemインスタンスを作成 |
| 問い合わせ | isPending | 承認待ちかどうかを判定 |
| 問い合わせ | isApproved | 承認済みかどうかを判定 |
| 問い合わせ | isRejected | 却下されたかどうかを判定 |
| 問い合わせ | isSuspended | 停止中かどうかを判定 |
| 問い合わせ | canSubmit | 提出可能かどうかを判定 |
| 問い合わせ | canEdit | 編集可能かどうかを判定 |
| 問い合わせ | getAverageRating | 平均評価を取得 |
| 問い合わせ | getTotalReviews | 総レビュー数を取得 |
| 問い合わせ | isOwnedBy | 指定ユーザーが所有者かどうかを判定 |
| 問い合わせ | hasMedia | メディアがあるかどうかを判定 |
| 問い合わせ | isFeatured | おすすめかどうかを判定 |
| 問い合わせ | isPaid | 有料かどうかを判定 |
| 問い合わせ | isFree | 無料かどうかを判定 |
| 問い合わせ | hasTag | 指定タグを持つかどうかを判定 |
| ファクトリー | create | 新規マーケットプレイスアイテム作成 |
| ファクトリー | fromComponent | コンポーネントからアイテム作成 |
| ファクトリー | fromTemplate | テンプレートからアイテム作成 |

### Review

**説明**: アイテムのレビューを表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | ReviewId | レビューの一意識別子 |
| itemId | MarketplaceItemId | 対象アイテムID |
| userId | UserId | レビュー投稿者のユーザーID |
| rating | Rating | 評価 |
| title | string | レビュータイトル |
| comment | string | レビューコメント |
| pros | string[] | 良い点 |
| cons | string[] | 悪い点 |
| helpful | number | 役立つ投票数 |
| unhelpful | number | 役立たない投票数 |
| verified | boolean | 認証済みフラグ |
| sellerReply | SellerReply? | 販売者返信 |
| media | ReviewMedia[] | レビュー用メディア |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | markAsHelpful | 役立つマーク後の新しいReviewインスタンスを作成 |
| 状態変更 | markAsUnhelpful | 役立たないマーク後の新しいReviewインスタンスを作成 |
| 状態変更 | reportAsInappropriate | 不適切報告後の新しいReviewインスタンスを作成 |
| 状態変更 | withSellerReply | 販売者返信追加後の新しいReviewインスタンスを作成 |
| 状態変更 | withUpdatedComment | コメント更新後の新しいReviewインスタンスを作成 |
| 状態変更 | withAddedMedia | メディア追加後の新しいReviewインスタンスを作成 |
| 問い合わせ | isHelpful | 役立つとマークされているかどうかを判定 |
| 問い合わせ | hasSellerReply | 販売者の返信があるかどうかを判定 |
| 問い合わせ | isVerified | 認証済みかどうかを判定 |
| 問い合わせ | canAddReply | 返信を追加できるかどうかを判定 |
| 問い合わせ | getHelpfulScore | 役立つスコアを取得 |
| 問い合わせ | hasMedia | メディアがあるかどうかを判定 |
| ファクトリー | create | 新規レビュー作成 |

### Question

**説明**: アイテムに関する質問を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | QuestionId | 質問の一意識別子 |
| itemId | MarketplaceItemId | 対象アイテムID |
| userId | UserId | 質問者のユーザーID |
| question | string | 質問内容 |
| answers | Answer[] | 回答リスト |
| votes | number | 投票数 |
| status | QuestionStatus | 質問状態 |
| priority | QuestionPriority | 優先度 |
| tags | QuestionTag[] | 質問タグ |
| createdAt | Date | 作成日時 |
| answeredAt | Date? | 回答日時 |
| closedAt | Date? | クローズ日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withAnswer | 回答追加後の新しいQuestionインスタンスを作成 |
| 状態変更 | upvote | アップボート後の新しいQuestionインスタンスを作成 |
| 状態変更 | downvote | ダウンボート後の新しいQuestionインスタンスを作成 |
| 状態変更 | close | クローズ後の新しいQuestionインスタンスを作成 |
| 状態変更 | reopen | 再オープン後の新しいQuestionインスタンスを作成 |
| 状態変更 | withUpdatedPriority | 優先度更新後の新しいQuestionインスタンスを作成 |
| 状態変更 | withUpdatedTags | タグ更新後の新しいQuestionインスタンスを作成 |
| 問い合わせ | isAnswered | 回答済みかどうかを判定 |
| 問い合わせ | hasOfficialAnswer | 公式回答があるかどうかを判定 |
| 問い合わせ | getVoteCount | 投票数を取得 |
| 問い合わせ | isClosed | クローズされているかどうかを判定 |
| 問い合わせ | getAnswerCount | 回答数を取得 |
| 問い合わせ | isHighPriority | 高優先度かどうかを判定 |
| ファクトリー | create | 新規質問作成 |

### Purchase

**説明**: 購入を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | PurchaseId | 購入の一意識別子 |
| itemId | MarketplaceItemId | 購入アイテムID |
| buyerId | UserId | 購入者のユーザーID |
| sellerId | UserId | 販売者のユーザーID |
| price | Money | 購入価格 |
| license | LicenseType | ライセンス種別 |
| transactionId | string | 決済トランザクションID |
| paymentMethod | PaymentMethod | 支払い方法 |
| status | PurchaseStatus | 購入状態 |
| refundInfo | RefundInfo? | 返金情報 |
| downloadInfo | DownloadInfo | ダウンロード情報 |
| purchasedAt | Date | 購入日時 |
| refundedAt | Date? | 返金日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | complete | 完了後の新しいPurchaseインスタンスを作成 |
| 状態変更 | cancel | キャンセル後の新しいPurchaseインスタンスを作成 |
| 状態変更 | refund | 返金後の新しいPurchaseインスタンスを作成 |
| 状態変更 | withDownloadInfo | ダウンロード情報設定後の新しいPurchaseインスタンスを作成 |
| 問い合わせ | isCompleted | 完了しているかどうかを判定 |
| 問い合わせ | isCancelled | キャンセルされているかどうかを判定 |
| 問い合わせ | isRefunded | 返金されているかどうかを判定 |
| 問い合わせ | canDownload | ダウンロード可能かどうかを判定 |
| 問い合わせ | canRefund | 返金可能かどうかを判定 |
| 問い合わせ | getRefundAmount | 返金額を取得 |
| ファクトリー | create | 新規購入作成 |

### SellerProfile

**説明**: 販売者プロフィールを表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| userId | UserId | ユーザーID |
| displayName | string | 表示名 |
| bio | string? | プロフィール |
| avatar | string? | アバターURL |
| coverImage | string? | カバー画像URL |
| verified | boolean | 認証済みフラグ |
| rating | number | 評価 |
| totalSales | number | 総売上数 |
| totalRevenue | Money | 総売上額 |
| specialties | Specialty[] | 専門分野 |
| socialLinks | SocialLinks | ソーシャルリンク |
| badges | SellerBadge[] | バッジ |
| statistics | SellerStatistics | 統計情報 |
| joinedAt | Date | 参加日時 |
| lastActiveAt | Date? | 最終アクティブ日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | verify | 認証後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | unverify | 認証解除後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | withUpdatedBio | プロフィール更新後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | withUpdatedAvatar | アバター更新後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | addBadge | バッジ追加後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | removeBadge | バッジ削除後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | withUpdatedSpecialties | 専門分野更新後の新しいSellerProfileインスタンスを作成 |
| 状態変更 | withUpdatedSocialLinks | ソーシャルリンク更新後の新しいSellerProfileインスタンスを作成 |
| 問い合わせ | isVerified | 認証済みかどうかを判定 |
| 問い合わせ | hasSpecialty | 指定専門分野を持つかどうかを判定 |
| 問い合わせ | hasBadge | 指定バッジを持つかどうかを判定 |
| 問い合わせ | getResponseRate | 応答率を取得 |
| 問い合わせ | getAverageRating | 平均評価を取得 |
| 問い合わせ | isActive | アクティブかどうかを判定 |
| ファクトリー | create | 新規販売者プロフィール作成 |

## 値オブジェクト

### 識別子

#### MarketplaceItemId
- value: string (UUID)

#### ReviewId
- value: string (UUID)

#### QuestionId
- value: string (UUID)

#### PurchaseId
- value: string (UUID)

#### ResourceId
- value: string (UUID)

### アイテム情報

#### ItemName
- value: string
- maxLength: number = 100
- validate(): boolean

#### ItemDescription
- summary: string
- details: string
- features: string[]
- requirements: string[]
- changelog: ChangelogEntry[]
- maxSummaryLength: number = 300
- maxDetailsLength: number = 2000
- validate(): boolean

#### ChangelogEntry
- version: string
- date: Date
- changes: string[]
- type: "major" | "minor" | "patch" | "hotfix"

#### ItemTag
- value: string
- category: string?
- color: string?
- validate(): boolean

### カテゴリ・分類

#### ItemType
- type: "component" | "template" | "bundle" | "theme" | "plugin"

#### ItemCategory
- main: string
- sub: string[]
- tags: string[]
- hierarchy: CategoryHierarchy

#### CategoryHierarchy
- level1: string
- level2: string?
- level3: string?

#### ItemStatus
- type: "draft" | "published" | "archived" | "suspended" | "under-review"
- reason: string?
- suspendedUntil: Date?

#### ApprovalStatus
- status: "pending" | "approved" | "rejected" | "requires-changes"
- reviewedBy: UserId?
- reviewedAt: Date?
- feedback: string?
- reviewScore: number?

### 価格・決済

#### PricingModel
- type: PricingType
- basePrice: Money?
- subscriptionPlans: SubscriptionPlan[]
- licenses: LicenseOption[]
- discounts: Discount[]

#### PricingType
- type: "free" | "paid" | "freemium" | "subscription" | "pay-what-you-want" | "bundle"

#### Money
- amount: number
- currency: CurrencyCode
- validate(): boolean
- convertTo(currency: CurrencyCode): Money

#### CurrencyCode
- code: string // ISO 4217
- symbol: string
- decimals: number

#### SubscriptionPlan
- id: string
- name: string
- price: Money
- interval: "monthly" | "yearly" | "lifetime"
- features: string[]
- limitations: PlanLimitation[]

#### PlanLimitation
- type: "downloads" | "projects" | "users" | "support"
- limit: number
- description: string

#### Discount
- type: "percentage" | "fixed" | "bogo" | "volume"
- value: number
- code: string?
- validFrom: Date
- validUntil: Date?
- minPurchase: Money?
- maxUses: number?
- usedCount: number

#### LicenseOption
- type: LicenseType
- price: Money
- description: string
- permissions: Permission[]
- restrictions: Restriction[]

#### LicenseType
- type: "personal" | "commercial" | "extended" | "developer" | "enterprise"

#### Permission
- type: "use" | "modify" | "distribute" | "sublicense" | "commercial-use"
- description: string

#### Restriction
- type: "attribution" | "no-resale" | "single-project" | "user-limit"
- description: string
- value: any?

### メディア・プレビュー

#### MediaAsset
- type: MediaType
- url: string
- thumbnail: string?
- caption: string?
- alt: string?
- order: number
- size: FileSize?
- metadata: MediaMetadata

#### MediaType
- type: "image" | "video" | "demo" | "screenshot" | "icon" | "cover"

#### FileSize
- bytes: number
- formatted: string

#### MediaMetadata
- width: number?
- height: number?
- duration: number?
- format: string
- quality: MediaQuality?

#### MediaQuality
- type: "low" | "medium" | "high" | "ultra"

#### ReviewMedia
- type: MediaType
- url: string
- caption: string?

### レビュー・評価

#### Rating
- value: number // 1-5
- validate(): boolean

#### SellerReply
- text: string
- createdAt: Date
- updatedAt: Date?
- helpful: number

#### Answer
- text: string
- answeredBy: UserId
- isOfficial: boolean
- helpful: number
- unhelpful: number
- createdAt: Date
- updatedAt: Date?

#### QuestionStatus
- type: "pending" | "answered" | "closed" | "escalated"

#### QuestionPriority
- level: "low" | "medium" | "high" | "urgent"

#### QuestionTag
- value: string
- category: string?

### 統計・分析

#### ItemStatistics
- views: number
- uniqueViews: number
- purchases: number
- revenue: Money
- averageRating: number
- totalReviews: number
- totalQuestions: number
- conversionRate: number
- bounceRate: number
- timeOnPage: number
- downloadCount: number
- shareCount: number

#### SellerStatistics
- totalItems: number
- totalSales: number
- totalRevenue: Money
- averageRating: number
- totalReviews: number
- responseRate: number
- responseTime: number
- refundRate: number
- repeatCustomerRate: number

### 検索・フィルタ

#### SearchQuery
- text: string
- filters: SearchFilter[]
- sortBy: SortOption
- page: number
- limit: number
- facets: string[]

#### SearchFilter
- field: string
- operator: FilterOperator
- value: any

#### FilterOperator
- type: "eq" | "ne" | "gt" | "gte" | "lt" | "lte" | "in" | "nin" | "contains" | "startswith" | "endswith" | "range"

#### SortOption
- field: string
- order: "asc" | "desc"
- priority: number?

#### SearchResult
- items: MarketplaceItem[]
- total: number
- page: number
- hasMore: boolean
- facets: Facet[]
- suggestions: string[]

#### Facet
- field: string
- values: FacetValue[]

#### FacetValue
- value: string
- count: number
- selected: boolean

### 購入・決済

#### PaymentMethod
- type: PaymentType
- provider: string
- last4: string?
- expiryMonth: number?
- expiryYear: number?

#### PaymentType
- type: "credit-card" | "debit-card" | "paypal" | "stripe" | "bank-transfer" | "cryptocurrency"

#### PurchaseStatus
- type: "pending" | "processing" | "completed" | "failed" | "cancelled" | "refunded"

#### RefundInfo
- reason: string
- amount: Money
- requestedAt: Date
- processedAt: Date?
- status: RefundStatus

#### RefundStatus
- type: "requested" | "approved" | "rejected" | "processing" | "completed"

#### DownloadInfo
- downloadUrl: string
- expiresAt: Date?
- downloadCount: number
- maxDownloads: number?
- accessType: AccessType

#### AccessType
- type: "permanent" | "temporary" | "limited"

### 販売者関連

#### Specialty
- name: string
- level: ExpertiseLevel
- verified: boolean

#### ExpertiseLevel
- level: "beginner" | "intermediate" | "advanced" | "expert"

#### SocialLinks
- website: string?
- twitter: string?
- github: string?
- linkedin: string?
- dribbble: string?
- behance: string?
- instagram: string?

#### SellerBadge
- type: BadgeType
- name: string
- description: string
- iconUrl: string
- earnedAt: Date

#### BadgeType
- type: "verified" | "top-seller" | "rising-star" | "quality" | "responsive" | "milestone"

### 互換性・技術仕様

#### CompatibilityInfo
- platforms: string[]
- frameworks: FrameworkSupport[]
- browsers: BrowserSupport[]
- dependencies: DependencyInfo[]

#### FrameworkSupport
- name: string
- minVersion: string
- maxVersion: string?
- supported: boolean

#### BrowserSupport
- name: string
- minVersion: string
- supported: boolean

#### DependencyInfo
- name: string
- version: string
- type: DependencyType

#### DependencyType
- type: "required" | "optional" | "peer"

#### LicenseInfo
- type: LicenseType
- url: string?
- attribution: boolean
- commercial: boolean
- modification: boolean
- distribution: boolean

### 振込・収益

#### PayoutRequest
- id: string
- sellerId: UserId
- amount: Money
- method: PayoutMethod
- status: PayoutStatus
- requestedAt: Date
- processedAt: Date?
- completedAt: Date?

#### PayoutMethod
- type: "bank-transfer" | "paypal" | "stripe" | "wire"
- accountInfo: string

#### PayoutStatus
- type: "pending" | "processing" | "completed" | "failed" | "cancelled"

### カート・ウィッシュリスト

#### CartItem
- itemId: MarketplaceItemId
- license: LicenseType
- quantity: number
- price: Money
- addedAt: Date

#### WishlistItem
- itemId: MarketplaceItemId
- addedAt: Date
- notifyOnDiscount: boolean
- notifyOnUpdate: boolean

### 推薦・パーソナライゼーション

#### RecommendationReason
- type: "viewed-together" | "purchased-together" | "similar-category" | "same-author" | "trending" | "personalized"

#### UserPreference
- categories: string[]
- priceRange: PriceRange
- licenseTypes: LicenseType[]
- ratings: number
- features: string[]

#### PriceRange
- min: Money
- max: Money

### 通知・コミュニケーション

#### ItemNotification
- type: NotificationType
- itemId: MarketplaceItemId
- userId: UserId
- message: string
- read: boolean
- createdAt: Date

#### NotificationType
- type: "price-drop" | "new-version" | "back-in-stock" | "question-answered" | "review-replied"

### 管理・モデレーション

#### ModerationAction
- type: ActionType
- itemId: MarketplaceItemId
- moderatorId: UserId
- reason: string
- createdAt: Date

#### ActionType
- type: "approve" | "reject" | "suspend" | "remove" | "feature" | "unfeature"

#### QualityScore
- overall: number
- design: number
- code: number
- documentation: number
- usability: number
- uniqueness: number

## ユースケース

### searchMarketplaceItems
マーケットプレイスアイテムを検索する

- **入力**: query: SearchQuery, userId?: UserId
- **出力**: SearchResult
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### getMarketplaceItem
マーケットプレイスアイテム詳細を取得する

- **入力**: itemId: MarketplaceItemId, userId?: UserId
- **出力**: MarketplaceItem
- **事前条件**: アイテムが存在し、公開されていること
- **事後条件**: なし（副作用なし）

### createMarketplaceItem
マーケットプレイスアイテムを作成する

- **入力**: type: ItemType, resourceId: ResourceId, itemData: ItemData, sellerId: UserId
- **出力**: MarketplaceItem
- **事前条件**:
  - リソースが存在すること
  - 販売者が認証済みであること
- **事後条件**: 新しいアイテムが作成される

### updateMarketplaceItem
マーケットプレイスアイテムを更新する

- **入力**: itemId: MarketplaceItemId, updates: ItemUpdates, userId: UserId
- **出力**: void
- **事前条件**:
  - アイテムが存在すること
  - ユーザーが編集権限を持つこと
- **事後条件**: アイテムが更新される

### deleteMarketplaceItem
マーケットプレイスアイテムを削除する

- **入力**: itemId: MarketplaceItemId, userId: UserId
- **出力**: void
- **事前条件**:
  - アイテムが存在すること
  - ユーザーが削除権限を持つこと
- **事後条件**: アイテムが削除される

### submitForReview
アイテムをレビューに提出する

- **入力**: itemId: MarketplaceItemId, userId: UserId
- **出力**: void
- **事前条件**:
  - アイテムが下書き状態であること
  - 必要な情報が揃っていること
- **事後条件**: アイテムが承認待ち状態になる

### approveItem
アイテムを承認する

- **入力**: itemId: MarketplaceItemId, reviewerId: UserId, feedback?: string
- **出力**: void
- **事前条件**:
  - アイテムが承認待ち状態であること
  - ユーザーが承認権限を持つこと
- **事後条件**: アイテムが承認される

### rejectItem
アイテムを却下する

- **入力**: itemId: MarketplaceItemId, reason: string, reviewerId: UserId
- **出力**: void
- **事前条件**:
  - アイテムが承認待ち状態であること
  - ユーザーが却下権限を持つこと
- **事後条件**: アイテムが却下される

### getMarketplaceCategories
マーケットプレイスカテゴリ一覧を取得する

- **入力**: なし
- **出力**: MarketplaceCategory[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### getFeaturedItems
おすすめアイテムを取得する

- **入力**: limit?: number, category?: string
- **出力**: MarketplaceItem[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### getPopularItems
人気アイテムを取得する

- **入力**: timeframe: TimeFrame, limit?: number, category?: string
- **出力**: MarketplaceItem[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### getNewItems
新着アイテムを取得する

- **入力**: limit?: number, category?: string
- **出力**: MarketplaceItem[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### getTrendingItems
トレンドアイテムを取得する

- **入力**: timeframe: TimeFrame, limit?: number
- **出力**: MarketplaceItem[]
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### getRelatedItems
関連アイテムを取得する

- **入力**: itemId: MarketplaceItemId, limit?: number
- **出力**: MarketplaceItem[]
- **事前条件**: アイテムが存在すること
- **事後条件**: なし（副作用なし）

### getItemReviews
アイテムのレビューを取得する

- **入力**: itemId: MarketplaceItemId, filters?: ReviewFilter, page?: number, limit?: number
- **出力**: ReviewResult
- **事前条件**: アイテムが存在すること
- **事後条件**: なし（副作用なし）

### submitItemReview
アイテムレビューを投稿する

- **入力**: itemId: MarketplaceItemId, userId: UserId, rating: Rating, comment: string, media?: ReviewMedia[]
- **出力**: Review
- **事前条件**:
  - アイテムを購入済みであること
  - まだレビューを投稿していないこと
- **事後条件**: レビューが投稿される

### replyToReview
レビューに返信する

- **入力**: reviewId: ReviewId, reply: SellerReply, userId: UserId
- **出力**: void
- **事前条件**:
  - レビューが存在すること
  - ユーザーが販売者であること
- **事後条件**: レビューに返信が追加される

### getItemQuestions
アイテムの質問を取得する

- **入力**: itemId: MarketplaceItemId, filters?: QuestionFilter
- **出力**: Question[]
- **事前条件**: アイテムが存在すること
- **事後条件**: なし（副作用なし）

### submitQuestion
質問を投稿する

- **入力**: itemId: MarketplaceItemId, userId: UserId, question: string
- **出力**: Question
- **事前条件**: アイテムが存在すること
- **事後条件**: 質問が投稿される

### answerQuestion
質問に回答する

- **入力**: questionId: QuestionId, answer: Answer, userId: UserId
- **出力**: void
- **事前条件**:
  - 質問が存在すること
  - ユーザーが回答権限を持つこと
- **事後条件**: 質問に回答が追加される

### addToCart
カートにアイテムを追加する

- **入力**: userId: UserId, itemId: MarketplaceItemId, license: LicenseType
- **出力**: void
- **事前条件**: アイテムが購入可能な状態であること
- **事後条件**: カートにアイテムが追加される

### removeFromCart
カートからアイテムを削除する

- **入力**: userId: UserId, itemId: MarketplaceItemId
- **出力**: void
- **事前条件**: カートにアイテムが存在すること
- **事後条件**: カートからアイテムが削除される

### getCartItems
カートのアイテムを取得する

- **入力**: userId: UserId
- **出力**: CartItem[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### purchaseItem
アイテムを購入する

- **入力**: userId: UserId, itemId: MarketplaceItemId, paymentMethod: PaymentMethod, license: LicenseType
- **出力**: Purchase
- **事前条件**:
  - アイテムが購入可能な状態であること
  - ユーザーが有効な支払い方法を持つこと
- **事後条件**: 購入が完了し、ライセンスが付与される

### processPayment
決済を処理する

- **入力**: purchaseId: PurchaseId, paymentDetails: PaymentDetails
- **出力**: PaymentResult
- **事前条件**: 購入が存在し、決済待ち状態であること
- **事後条件**: 決済が処理される

### getUserPurchaseHistory
ユーザーの購入履歴を取得する

- **入力**: userId: UserId, filters?: PurchaseFilter
- **出力**: Purchase[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### downloadPurchasedItem
購入済みアイテムをダウンロードする

- **入力**: purchaseId: PurchaseId, userId: UserId
- **出力**: DownloadInfo
- **事前条件**:
  - 購入が存在し、完了していること
  - ユーザーが購入者であること
- **事後条件**: ダウンロード情報が提供される

### getSellerItems
販売者のアイテムを取得する

- **入力**: sellerId: UserId, filters?: ItemFilter
- **出力**: MarketplaceItem[]
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### getSellerProfile
販売者プロフィールを取得する

- **入力**: sellerId: UserId
- **出力**: SellerProfile
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### updateSellerProfile
販売者プロフィールを更新する

- **入力**: sellerId: UserId, updates: ProfileUpdates
- **出力**: void
- **事前条件**: 販売者が存在すること
- **事後条件**: プロフィールが更新される

### getSellerStatistics
販売統計を取得する

- **入力**: sellerId: UserId, period?: DatePeriod
- **出力**: SellerStatistics
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### getRevenueReport
収益レポートを取得する

- **入力**: sellerId: UserId, period: DatePeriod
- **出力**: RevenueReport
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### requestPayout
収益の振込を申請する

- **入力**: sellerId: UserId, amount: Money, method: PayoutMethod
- **出力**: PayoutRequest
- **事前条件**: 十分な利用可能残高があること
- **事後条件**: 振込申請が作成される

### getPayoutHistory
振込履歴を取得する

- **入力**: sellerId: UserId
- **出力**: PayoutRequest[]
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### trackItemView
アイテム表示を追跡する

- **入力**: itemId: MarketplaceItemId, viewData: ViewData
- **出力**: void
- **事前条件**: アイテムが存在すること
- **事後条件**: 表示統計が更新される

### getPersonalizedRecommendations
パーソナライズされた推薦を取得する

- **入力**: userId: UserId, limit?: number
- **出力**: RecommendationResult
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### trackSearchAnalytics
検索分析を追跡する

- **入力**: query: SearchQuery, results: SearchResult, userId?: UserId
- **出力**: void
- **事前条件**: なし
- **事後条件**: 検索分析データが記録される

### generateQuickPreview
クイックプレビューを生成する

- **入力**: itemId: MarketplaceItemId
- **出力**: PreviewData
- **事前条件**: アイテムが存在すること
- **事後条件**: なし（副作用なし）

### validateItemSubmission
アイテム提出を検証する

- **入力**: itemData: ItemData
- **出力**: ValidationResult
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### addToWishlist
ウィッシュリストに追加する

- **入力**: userId: UserId, itemId: MarketplaceItemId
- **出力**: void
- **事前条件**: アイテムが存在すること
- **事後条件**: ウィッシュリストに追加される

### removeFromWishlist
ウィッシュリストから削除する

- **入力**: userId: UserId, itemId: MarketplaceItemId
- **出力**: void
- **事前条件**: ウィッシュリストにアイテムが存在すること
- **事後条件**: ウィッシュリストから削除される

### getWishlist
ウィッシュリストを取得する

- **入力**: userId: UserId
- **出力**: WishlistItem[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### checkLicenseCompatibility
ライセンス互換性を確認する

- **入力**: itemId: MarketplaceItemId, projectType: string, usage: string
- **出力**: CompatibilityResult
- **事前条件**: アイテムが存在すること
- **事後条件**: なし（副作用なし）

### reportItem
アイテムを報告する

- **入力**: itemId: MarketplaceItemId, reason: string, details: string, reporterId: UserId
- **出力**: void
- **事前条件**: アイテムが存在すること
- **事後条件**: 報告が記録される

### moderateItem
アイテムをモデレートする

- **入力**: itemId: MarketplaceItemId, action: ModerationAction, moderatorId: UserId
- **出力**: void
- **事前条件**:
  - アイテムが存在すること
  - ユーザーがモデレーション権限を持つこと
- **事後条件**: モデレーション処置が適用される