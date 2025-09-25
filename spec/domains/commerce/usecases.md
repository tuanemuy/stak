# Commerceドメインのユースケース

## processPayment
**説明**: 決済処理を実行する
**入力**:
- userId: string
- itemId: string
- paymentMethodId: string
- amount: number
- currency: string
**出力**:
- transactionId: string
- status: PaymentStatus
- receipt: Receipt
**事前条件**:
- ユーザーが認証済みである
- 支払い方法が有効である
- アイテムが購入可能である
**事後条件**:
- 決済が完了する
- 注文が作成される
- アイテムへのアクセス権が付与される

## createOrder
**説明**: 新しい注文を作成する
**入力**:
- userId: string
- items: OrderItem[]
- paymentMethodId: string
- billingInfo: BillingInfo
**出力**:
- order: Order
- orderId: string
**事前条件**:
- ユーザーが認証済みである
- カートにアイテムが存在する
**事後条件**:
- 注文が作成される
- カートがクリアされる

## getUserPurchaseHistory
**説明**: ユーザーの購入履歴を取得する
**入力**:
- userId: string
- filter?: PurchaseFilter
- pagination?: Pagination
**出力**:
- purchases: Purchase[]
- totalAmount: number
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## generateInvoice
**説明**: 請求書を生成する
**入力**:
- orderId: string
- userId: string
**出力**:
- invoice: Invoice
- pdfUrl: string
**事前条件**:
- 注文が存在する
- ユーザーが注文の所有者である
**事後条件**:
- 請求書が生成される

## downloadReceipt
**説明**: 領収書をダウンロードする
**入力**:
- transactionId: string
- userId: string
**出力**:
- receiptUrl: string
**事前条件**:
- 取引が存在する
- ユーザーが購入者である
**事後条件**:
- なし

## addPaymentMethod
**説明**: 新しい支払い方法を追加する
**入力**:
- userId: string
- paymentType: PaymentType
- paymentDetails: PaymentDetails
**出力**:
- paymentMethodId: string
- status: VerificationStatus
**事前条件**:
- ユーザーが認証済みである
- 支払い情報が有効である
**事後条件**:
- 支払い方法が保存される

## removePaymentMethod
**説明**: 支払い方法を削除する
**入力**:
- paymentMethodId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- 支払い方法が存在する
- ユーザーが所有者である
**事後条件**:
- 支払い方法が削除される

## getPaymentMethods
**説明**: 保存済みの支払い方法一覧を取得する
**入力**:
- userId: string
**出力**:
- paymentMethods: PaymentMethod[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## updateDefaultPaymentMethod
**説明**: デフォルトの支払い方法を更新する
**入力**:
- userId: string
- paymentMethodId: string
**出力**:
- success: boolean
**事前条件**:
- 支払い方法が存在する
- ユーザーが所有者である
**事後条件**:
- デフォルトの支払い方法が更新される

## getRevenueReport
**説明**: 販売者の収益レポートを取得する
**入力**:
- sellerId: string
- dateRange: DateRange
**出力**:
- revenue: RevenueReport
- transactions: Transaction[]
**事前条件**:
- ユーザーが販売者である
**事後条件**:
- なし

## requestPayout
**説明**: 売上の振込を申請する
**入力**:
- sellerId: string
- amount: number
- payoutMethod: PayoutMethod
**出力**:
- payoutId: string
- estimatedDate: Date
**事前条件**:
- 利用可能な残高が十分である
- 最小振込額を満たしている
**事後条件**:
- 振込申請が作成される

## getPayoutHistory
**説明**: 振込履歴を取得する
**入力**:
- sellerId: string
- status?: PayoutStatus
- pagination?: Pagination
**出力**:
- payouts: Payout[]
- totalPaid: number
**事前条件**:
- ユーザーが販売者である
**事後条件**:
- なし

## calculateCommissions
**説明**: 販売手数料を計算する
**入力**:
- itemPrice: number
- itemType: ItemType
- sellerTier?: SellerTier
**出力**:
- commission: number
- netRevenue: number
**事前条件**:
- なし
**事後条件**:
- なし

## refundPayment
**説明**: 支払いを返金する
**入力**:
- transactionId: string
- reason: string
- amount?: number
**出力**:
- refundId: string
- status: RefundStatus
**事前条件**:
- 取引が存在する
- 返金期限内である
**事後条件**:
- 返金が処理される
- アイテムへのアクセス権が取り消される

## manageSubscription
**説明**: サブスクリプションを管理する
**入力**:
- userId: string
- action: 'create' | 'update' | 'cancel'
- planId?: string
**出力**:
- subscription: Subscription
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- サブスクリプション状態が更新される

## updateSubscription
**説明**: サブスクリプションプランを変更する
**入力**:
- subscriptionId: string
- newPlanId: string
- userId: string
**出力**:
- subscription: Subscription
- prorationAmount?: number
**事前条件**:
- サブスクリプションが有効である
- 新しいプランが存在する
**事後条件**:
- サブスクリプションが更新される

## cancelSubscription
**説明**: サブスクリプションをキャンセルする
**入力**:
- subscriptionId: string
- userId: string
- reason?: string
**出力**:
- cancellationDate: Date
- refundAmount?: number
**事前条件**:
- サブスクリプションが有効である
**事後条件**:
- サブスクリプションがキャンセルされる

## getSubscriptionStatus
**説明**: サブスクリプションのステータスを取得する
**入力**:
- subscriptionId: string
- userId: string
**出力**:
- status: SubscriptionStatus
- nextBillingDate?: Date
**事前条件**:
- サブスクリプションが存在する
**事後条件**:
- なし

## processRecurringBilling
**説明**: 定期課金を処理する
**入力**:
- subscriptionId: string
**出力**:
- transactionId: string
- status: BillingStatus
**事前条件**:
- サブスクリプションが有効である
- 支払い方法が有効である
**事後条件**:
- 課金が処理される
- 次回課金日が更新される

## addToCart
**説明**: アイテムをカートに追加する
**入力**:
- userId: string
- itemId: string
- quantity?: number
**出力**:
- cart: Cart
**事前条件**:
- アイテムが存在する
- アイテムが購入可能である
**事後条件**:
- カートが更新される

## getCartItems
**説明**: カート内のアイテムを取得する
**入力**:
- userId: string
**出力**:
- cart: Cart
- items: CartItem[]
- total: number
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## calculateTotal
**説明**: カートの合計金額を計算する
**入力**:
- items: CartItem[]
- discountCode?: string
**出力**:
- subtotal: number
- discount: number
- tax: number
- total: number
**事前条件**:
- なし
**事後条件**:
- なし

## calculateTaxes
**説明**: 税金を計算する
**入力**:
- amount: number
- location: Location
**出力**:
- taxAmount: number
- taxRate: number
**事前条件**:
- なし
**事後条件**:
- なし

## selectPlan
**説明**: サブスクリプションプランを選択する
**入力**:
- userId: string
- planId: string
**出力**:
- selectedPlan: Plan
- pricing: PricingDetails
**事前条件**:
- プランが存在する
**事後条件**:
- なし

## comparePlans
**説明**: 複数のプランを比較する
**入力**:
- planIds: string[]
**出力**:
- comparison: PlanComparison
**事前条件**:
- プランが存在する
**事後条件**:
- なし

## checkPricing
**説明**: アイテムの価格を確認する
**入力**:
- itemId: string
- userId?: string
**出力**:
- price: number
- currency: string
- discount?: Discount
**事前条件**:
- アイテムが存在する
**事後条件**:
- なし

## grantLicense
**説明**: ユーザーにライセンスを付与する
**入力**:
- userId: string
- itemId: string
- licenseType: LicenseType
**出力**:
- license: License
**事前条件**:
- 購入が完了している
**事後条件**:
- ライセンスが発行される

## checkLicenseCompatibility
**説明**: ライセンスの互換性を確認する
**入力**:
- licenseId: string
- usageType: UsageType
**出力**:
- isCompatible: boolean
- restrictions: string[]
**事前条件**:
- ライセンスが存在する
**事後条件**:
- なし