# Marketplace Domain

コンポーネント・テンプレートの売買を担当するドメイン。

## エンティティ

### Listing
マーケットプレイス出品

```typescript
interface Listing {
  id: ListingId
  itemType: 'component' | 'template'
  itemId: ComponentId | TemplateId
  sellerId: UserId
  title: string
  description: string
  price: Money
  screenshots: Url[]
  demoUrl?: Url
  status: ListingStatus
  category: string
  tags: string[]
  stats: ListingStats
  createdAt: DateTime
  updatedAt: DateTime
  publishedAt?: DateTime
}
```

### Review
レビュー

```typescript
interface Review {
  id: ReviewId
  listingId: ListingId
  buyerId: UserId
  rating: Rating
  title?: string
  comment?: string
  helpful: number
  sellerResponse?: string
  createdAt: DateTime
  updatedAt: DateTime
}
```

### Purchase
購入記録

```typescript
interface Purchase {
  id: PurchaseId
  listingId: ListingId
  buyerId: UserId
  price: Money
  paymentId: PaymentId
  license: License
  downloadUrl?: Url
  createdAt: DateTime
}
```

### Question
Q&A質問

```typescript
interface Question {
  id: QuestionId
  listingId: ListingId
  askerId: UserId
  question: string
  answer?: string
  answeredBy?: UserId
  createdAt: DateTime
  answeredAt?: DateTime
}
```

## 値オブジェクト

### ListingId
```typescript
type ListingId = string // UUID形式
```

### ListingStatus
```typescript
enum ListingStatus {
  DRAFT = 'draft'
  PENDING_REVIEW = 'pending_review'
  APPROVED = 'approved'
  PUBLISHED = 'published'
  SUSPENDED = 'suspended'
  REMOVED = 'removed'
}
```

### ListingStats
```typescript
interface ListingStats {
  views: number
  purchases: number
  rating: number
  reviewCount: number
  revenue: Money
}
```

### Rating
```typescript
interface Rating {
  value: number // 1-5
  validate(): boolean
}
```

### Money
```typescript
interface Money {
  amount: number
  currency: Currency
  format(): string
}

enum Currency {
  USD = 'USD'
  EUR = 'EUR'
  JPY = 'JPY'
}
```

### License
```typescript
interface License {
  type: LicenseType
  key: string
  restrictions?: string[]
  expiresAt?: DateTime
}

enum LicenseType {
  SINGLE_USE = 'single_use'
  UNLIMITED = 'unlimited'
  COMMERCIAL = 'commercial'
  EDUCATIONAL = 'educational'
}
```

## ポート（インターフェース）

### ListingRepository
```typescript
interface ListingRepository {
  findById(id: ListingId): Promise<Listing | null>
  findBySeller(sellerId: UserId): Promise<Listing[]>
  search(criteria: SearchCriteria): Promise<Listing[]>
  save(listing: Listing): Promise<void>
  delete(id: ListingId): Promise<void>
}
```

### ReviewRepository
```typescript
interface ReviewRepository {
  findByListing(listingId: ListingId): Promise<Review[]>
  findByBuyer(buyerId: UserId): Promise<Review[]>
  save(review: Review): Promise<void>
  delete(id: ReviewId): Promise<void>
}
```

### PurchaseRepository
```typescript
interface PurchaseRepository {
  findById(id: PurchaseId): Promise<Purchase | null>
  findByBuyer(buyerId: UserId): Promise<Purchase[]>
  findByListing(listingId: ListingId): Promise<Purchase[]>
  save(purchase: Purchase): Promise<void>
}
```

### MarketplaceRecommender
```typescript
interface MarketplaceRecommender {
  getRecommendations(userId: UserId): Promise<Listing[]>
  getSimilarItems(listingId: ListingId): Promise<Listing[]>
  getTrending(): Promise<Listing[]>
}
```

## ユースケース

#### createMarketplaceItem
マーケットプレイスアイテム作成
```typescript
interface CreateMarketplaceItemInput {
  itemType: 'component' | 'template'
  itemId: string
  title: string
  description: string
  price: number
  category: string
  tags: string[]
  screenshots: File[]
  demoUrl?: string
  userId: UserId
}

interface CreateMarketplaceItemOutput {
  listing: Listing
}
```

#### submitForReview
審査申請
```typescript
interface SubmitForReviewInput {
  listingId: ListingId
  userId: UserId
}

interface SubmitForReviewOutput {
  listing: Listing
  estimatedReviewTime: number // hours
}
```

#### purchaseItem
アイテム購入
```typescript
interface PurchaseItemInput {
  listingId: ListingId
  buyerId: UserId
  paymentMethodId: string
}

interface PurchaseItemOutput {
  purchase: Purchase
  downloadUrl: Url
}
```

#### submitItemReview
レビュー投稿
```typescript
interface SubmitItemReviewInput {
  listingId: ListingId
  rating: number
  title?: string
  comment?: string
  userId: UserId
}

interface SubmitItemReviewOutput {
  review: Review
}
```

#### getMarketplaceItem
アイテム詳細取得
```typescript
interface GetMarketplaceItemInput {
  listingId: ListingId
}

interface GetMarketplaceItemOutput {
  listing: Listing
  reviews: Review[]
  questions: Question[]
  similar: Listing[]
}
```

#### searchMarketplaceItems
アイテム検索
```typescript
interface SearchMarketplaceItemsInput {
  query?: string
  category?: string
  priceRange?: { min: number; max: number }
  rating?: number
  tags?: string[]
  sortBy?: 'relevance' | 'price' | 'rating' | 'newest' | 'popular'
}

interface SearchMarketplaceItemsOutput {
  listings: Listing[]
  facets: SearchFacets
  total: number
}
```

## ドメインイベント

```typescript
interface ItemListed {
  listingId: ListingId
  sellerId: UserId
  timestamp: DateTime
}

interface ItemPurchased {
  purchaseId: PurchaseId
  listingId: ListingId
  buyerId: UserId
  price: Money
  timestamp: DateTime
}

interface ReviewSubmitted {
  reviewId: ReviewId
  listingId: ListingId
  rating: number
  timestamp: DateTime
}

interface ItemApproved {
  listingId: ListingId
  approvedBy: UserId
  timestamp: DateTime
}
```

## ビジネスルール

1. **価格設定**: 最低$1、最高$999
2. **手数料**: 売上の30%をプラットフォーム手数料として徴収
3. **レビュー資格**: 購入者のみレビュー可能
4. **返金ポリシー**: 購入後30日以内
5. **審査基準**: 品質、独自性、著作権遵守
6. **出品制限**: 同時出品は50アイテムまで
7. **ペイアウト**: 月末締め翌月15日払い
8. **最低売上**: $10未満はペイアウト保留