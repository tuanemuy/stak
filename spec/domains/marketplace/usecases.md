# Marketplaceドメインのユースケース

## searchMarketplaceItems
**説明**: マーケットプレイスのアイテムを検索する
**入力**:
- query: string
- filters?: MarketplaceFilter
- sort?: SortOptions
- pagination?: Pagination
**出力**:
- items: MarketplaceItem[]
- totalCount: number
**事前条件**:
- なし
**事後条件**:
- 検索履歴が記録される

## getMarketplaceCategories
**説明**: マーケットプレイスのカテゴリ一覧を取得する
**入力**:
- type?: 'template' | 'component' | 'all'
**出力**:
- categories: Category[]
**事前条件**:
- なし
**事後条件**:
- なし

## getFeaturedItems
**説明**: おすすめのマーケットプレイスアイテムを取得する
**入力**:
- limit?: number
- category?: string
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- なし
**事後条件**:
- なし

## getPopularItems
**説明**: 人気のマーケットプレイスアイテムを取得する
**入力**:
- period?: 'day' | 'week' | 'month' | 'all'
- limit?: number
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- なし
**事後条件**:
- なし

## getNewItems
**説明**: 新着のマーケットプレイスアイテムを取得する
**入力**:
- limit?: number
- category?: string
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- なし
**事後条件**:
- なし

## applySearchFilters
**説明**: 検索結果にフィルターを適用する
**入力**:
- items: MarketplaceItem[]
- filters: MarketplaceFilter
**出力**:
- filteredItems: MarketplaceItem[]
**事前条件**:
- なし
**事後条件**:
- なし

## getMarketplaceItem
**説明**: マーケットプレイスアイテムの詳細を取得する
**入力**:
- itemId: string
- userId?: string
**出力**:
- item: MarketplaceItem
- seller: SellerInfo
- relatedItems: MarketplaceItem[]
**事前条件**:
- アイテムが存在する
- アイテムが公開されている
**事後条件**:
- 閲覧数が増加する

## getItemReviews
**説明**: アイテムのレビュー一覧を取得する
**入力**:
- itemId: string
- sort?: 'recent' | 'helpful' | 'rating'
- pagination?: Pagination
**出力**:
- reviews: Review[]
- averageRating: number
- ratingDistribution: RatingDistribution
**事前条件**:
- アイテムが存在する
**事後条件**:
- なし

## getItemQA
**説明**: アイテムのQ&A一覧を取得する
**入力**:
- itemId: string
- pagination?: Pagination
**出力**:
- questions: Question[]
- totalCount: number
**事前条件**:
- アイテムが存在する
**事後条件**:
- なし

## submitQuestion
**説明**: アイテムに関する質問を投稿する
**入力**:
- itemId: string
- userId: string
- question: string
**出力**:
- questionId: string
**事前条件**:
- アイテムが存在する
- ユーザーが認証済みである
**事後条件**:
- 質問が投稿される
- 販売者に通知が送信される

## submitItemReview
**説明**: アイテムのレビューを投稿する
**入力**:
- itemId: string
- userId: string
- rating: number
- title: string
- comment: string
**出力**:
- reviewId: string
**事前条件**:
- アイテムが存在する
- ユーザーがアイテムを購入済みである
- まだレビューを投稿していない
**事後条件**:
- レビューが投稿される
- 平均評価が更新される

## createMarketplaceItem
**説明**: 新しいマーケットプレイスアイテムを作成する
**入力**:
- sellerId: string
- type: 'template' | 'component'
- itemData: MarketplaceItemData
**出力**:
- item: MarketplaceItem
- draftId: string
**事前条件**:
- ユーザーが販売者登録済みである
**事後条件**:
- アイテムが下書きとして作成される

## updateMarketplaceItem
**説明**: マーケットプレイスアイテムを更新する
**入力**:
- itemId: string
- sellerId: string
- updates: Partial<MarketplaceItem>
**出力**:
- item: MarketplaceItem
**事前条件**:
- アイテムが存在する
- ユーザーが所有者である
**事後条件**:
- アイテム情報が更新される

## removeMarketplaceItem
**説明**: マーケットプレイスアイテムを削除する
**入力**:
- itemId: string
- sellerId: string
- reason?: string
**出力**:
- success: boolean
**事前条件**:
- アイテムが存在する
- ユーザーが所有者である
**事後条件**:
- アイテムが削除または非公開になる

## submitForReview
**説明**: アイテムを審査に提出する
**入力**:
- itemId: string
- sellerId: string
**出力**:
- reviewId: string
- estimatedReviewTime: Date
**事前条件**:
- アイテムが下書き状態である
- 必要な情報がすべて入力されている
**事後条件**:
- アイテムが審査待ち状態になる

## getSellerStatistics
**説明**: 販売者の統計情報を取得する
**入力**:
- sellerId: string
- period?: DateRange
**出力**:
- statistics: SellerStatistics
**事前条件**:
- ユーザーが販売者である
**事後条件**:
- なし

## getSellerItems
**説明**: 販売者のアイテム一覧を取得する
**入力**:
- sellerId: string
- status?: 'published' | 'draft' | 'review' | 'all'
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- 販売者が存在する
**事後条件**:
- なし

## trackItemView
**説明**: アイテムの閲覧を記録する
**入力**:
- itemId: string
- userId?: string
- referrer?: string
**出力**:
- success: boolean
**事前条件**:
- アイテムが存在する
**事後条件**:
- 閲覧履歴が記録される

## answerQuestion
**説明**: アイテムの質問に回答する
**入力**:
- questionId: string
- sellerId: string
- answer: string
**出力**:
- success: boolean
**事前条件**:
- 質問が存在する
- ユーザーがアイテムの所有者である
**事後条件**:
- 回答が投稿される
- 質問者に通知が送信される

## replyToReview
**説明**: レビューに対して返信する
**入力**:
- reviewId: string
- sellerId: string
- reply: string
**出力**:
- success: boolean
**事前条件**:
- レビューが存在する
- ユーザーがアイテムの所有者である
**事後条件**:
- 返信が投稿される

## getTrendingItems
**説明**: トレンドのアイテムを取得する
**入力**:
- period?: 'day' | 'week'
- limit?: number
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- なし
**事後条件**:
- なし

## getRelatedItems
**説明**: 関連するアイテムを取得する
**入力**:
- itemId: string
- limit?: number
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- アイテムが存在する
**事後条件**:
- なし

## getPersonalizedRecommendations
**説明**: パーソナライズされたおすすめアイテムを取得する
**入力**:
- userId: string
- limit?: number
**出力**:
- items: MarketplaceItem[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## sortSearchResults
**説明**: 検索結果をソートする
**入力**:
- items: MarketplaceItem[]
- sortBy: 'price' | 'rating' | 'popularity' | 'date'
- order: 'asc' | 'desc'
**出力**:
- sortedItems: MarketplaceItem[]
**事前条件**:
- なし
**事後条件**:
- なし

## generateQuickPreview
**説明**: アイテムのクイックプレビューを生成する
**入力**:
- itemId: string
**出力**:
- previewData: QuickPreview
**事前条件**:
- アイテムが存在する
**事後条件**:
- なし

## trackSearchAnalytics
**説明**: 検索分析データを記録する
**入力**:
- query: string
- filters: MarketplaceFilter
- resultCount: number
- userId?: string
**出力**:
- success: boolean
**事前条件**:
- なし
**事後条件**:
- 検索データが記録される