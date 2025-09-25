# Commerceドメイン

## 概要

決済、サブスクリプション、収益管理に関するドメイン

## エンティティ

### Order

**説明**: 購入注文を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | OrderId | 注文の一意識別子 |
| buyerId | UserId | 購入者のユーザーID |
| sellerId | UserId? | 販売者のユーザーID（単一販売者の場合） |
| items | OrderItem[] | 注文アイテムリスト |
| subtotal | Money | 小計 |
| tax | Money | 税額 |
| discount | Money? | 割引額 |
| total | Money | 合計金額 |
| paymentMethod | PaymentMethod | 支払い方法 |
| billingAddress | Address | 請求先住所 |
| shippingAddress | Address? | 配送先住所 |
| status | OrderStatus | 注文状態 |
| transactionId | TransactionId? | 関連トランザクションID |
| couponCodes | CouponCode[] | 適用されたクーポンコード |
| metadata | OrderMetadata | 注文メタデータ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| completedAt | Date? | 完了日時 |
| cancelledAt | Date? | キャンセル日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | addItem | アイテム追加後の新しいOrderインスタンスを作成 |
| 状態変更 | removeItem | アイテム削除後の新しいOrderインスタンスを作成 |
| 状態変更 | updateQuantity | 数量更新後の新しいOrderインスタンスを作成 |
| 状態変更 | applyCoupon | クーポン適用後の新しいOrderインスタンスを作成 |
| 状態変更 | removeCoupon | クーポン削除後の新しいOrderインスタンスを作成 |
| 状態変更 | process | 処理開始後の新しいOrderインスタンスを作成 |
| 状態変更 | complete | 完了後の新しいOrderインスタンスを作成 |
| 状態変更 | cancel | キャンセル後の新しいOrderインスタンスを作成 |
| 状態変更 | refund | 返金後の新しいOrderインスタンスを作成 |
| 状態変更 | withBillingAddress | 請求先住所更新後の新しいOrderインスタンスを作成 |
| 状態変更 | withPaymentMethod | 支払い方法更新後の新しいOrderインスタンスを作成 |
| 状態変更 | withShippingAddress | 配送先住所更新後の新しいOrderインスタンスを作成 |
| 問い合わせ | calculateSubtotal | 小計を計算 |
| 問い合わせ | calculateTax | 税額を計算 |
| 問い合わせ | calculateTotal | 合計金額を計算 |
| 問い合わせ | isPending | 保留中かどうかを判定 |
| 問い合わせ | isProcessing | 処理中かどうかを判定 |
| 問い合わせ | isCompleted | 完了済みかどうかを判定 |
| 問い合わせ | isCancelled | キャンセル済みかどうかを判定 |
| 問い合わせ | isRefunded | 返金済みかどうかを判定 |
| 問い合わせ | canCancel | キャンセル可能かどうかを判定 |
| 問い合わせ | canRefund | 返金可能かどうかを判定 |
| 問い合わせ | hasItems | アイテムがあるかどうかを判定 |
| 問い合わせ | getItemCount | アイテム数を取得 |
| 問い合わせ | hasCoupon | クーポンが適用されているかどうかを判定 |
| 問い合わせ | getTotalDiscount | 総割引額を取得 |
| ファクトリー | create | 新規注文作成 |
| ファクトリー | fromCart | カートから注文作成 |

### Subscription

**説明**: サブスクリプション契約を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | SubscriptionId | サブスクリプションの一意識別子 |
| userId | UserId | ユーザーID |
| planId | PlanId | プランID |
| status | SubscriptionStatus | サブスクリプション状態 |
| billingCycle | BillingCycle | 請求サイクル |
| currentPeriodStart | Date | 現在の期間開始日 |
| currentPeriodEnd | Date | 現在の期間終了日 |
| nextBillingDate | Date | 次回請求日 |
| paymentMethod | PaymentMethod | 支払い方法 |
| billingAddress | Address | 請求先住所 |
| trialStart | Date? | 試用期間開始日 |
| trialEnd | Date? | 試用期間終了日 |
| cancelAtPeriodEnd | boolean | 期間終了時にキャンセルするかどうか |
| cancelledAt | Date? | キャンセル日時 |
| pausedAt | Date? | 一時停止日時 |
| resumedAt | Date? | 再開日時 |
| history | SubscriptionHistory[] | 履歴 |
| metadata | SubscriptionMetadata | メタデータ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | upgrade | アップグレード後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | downgrade | ダウングレード後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | cancel | キャンセル後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | cancelAtPeriodEnd | 期間終了時キャンセル設定後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | pause | 一時停止後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | resume | 再開後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | renew | 更新後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | withPaymentMethod | 支払い方法更新後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | withBillingAddress | 請求先住所更新後の新しいSubscriptionインスタンスを作成 |
| 状態変更 | extendTrial | 試用期間延長後の新しいSubscriptionインスタンスを作成 |
| 問い合わせ | isActive | アクティブかどうかを判定 |
| 問い合わせ | isPaused | 一時停止中かどうかを判定 |
| 問い合わせ | isCancelled | キャンセル済みかどうかを判定 |
| 問い合わせ | isExpired | 期限切れかどうかを判定 |
| 問い合わせ | isInTrial | 試用期間中かどうかを判定 |
| 問い合わせ | canUpgrade | アップグレード可能かどうかを判定 |
| 問い合わせ | canDowngrade | ダウングレード可能かどうかを判定 |
| 問い合わせ | canPause | 一時停止可能かどうかを判定 |
| 問い合わせ | canResume | 再開可能かどうかを判定 |
| 問い合わせ | getDaysUntilRenewal | 更新まで残り日数を取得 |
| 問い合わせ | getDaysInTrial | 試用期間残り日数を取得 |
| 問い合わせ | isPastDue | 支払い遅延があるかどうかを判定 |
| 問い合わせ | getUsageInPeriod | 期間内の使用量を取得 |
| ファクトリー | create | 新規サブスクリプション作成 |
| ファクトリー | createWithTrial | 試用期間付きサブスクリプション作成 |

### Transaction

**説明**: 決済取引を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | TransactionId | トランザクションの一意識別子 |
| type | TransactionType | トランザクション種別 |
| amount | Money | 金額 |
| fee | Money? | 手数料 |
| netAmount | Money | 純額 |
| status | TransactionStatus | トランザクション状態 |
| paymentMethod | PaymentMethod | 支払い方法 |
| orderId | OrderId? | 関連注文ID |
| subscriptionId | SubscriptionId? | 関連サブスクリプションID |
| refundId | RefundId? | 関連返金ID |
| payoutId | PayoutId? | 関連振込ID |
| gatewayTransactionId | string? | ゲートウェイトランザクションID |
| metadata | TransactionMetadata | メタデータ |
| failureReason | string? | 失敗理由 |
| createdAt | Date | 作成日時 |
| processedAt | Date? | 処理日時 |
| settledAt | Date? | 決済完了日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | process | 処理開始後の新しいTransactionインスタンスを作成 |
| 状態変更 | authorize | 承認後の新しいTransactionインスタンスを作成 |
| 状態変更 | capture | 取消後の新しいTransactionインスタンスを作成 |
| 状態変更 | settle | 決済完了後の新しいTransactionインスタンスを作成 |
| 状態変更 | fail | 失敗後の新しいTransactionインスタンスを作成 |
| 状態変更 | reverse | 取消後の新しいTransactionインスタンスを作成 |
| 状態変更 | void | 無効化後の新しいTransactionインスタンスを作成 |
| 状態変更 | withFee | 手数料設定後の新しいTransactionインスタンスを作成 |
| 問い合わせ | isPending | 保留中かどうかを判定 |
| 問い合わせ | isAuthorized | 承認済みかどうかを判定 |
| 問い合わせ | isCaptured | キャプチャ済みかどうかを判定 |
| 問い合わせ | isSettled | 決済完了しているかどうかを判定 |
| 問い合わせ | isFailed | 失敗したかどうかを判定 |
| 問い合わせ | isReversed | 取消されたかどうかを判定 |
| 問い合わせ | isVoid | 無効化されているかどうかを判定 |
| 問い合わせ | canReverse | 取消可能かどうかを判定 |
| 問い合わせ | canVoid | 無効化可能かどうかを判定 |
| 問い合わせ | getProcessingTime | 処理時間を取得 |
| 問い合わせ | getFeePercentage | 手数料率を取得 |
| ファクトリー | create | 新規取引作成 |
| ファクトリー | createRefund | 返金取引作成 |
| ファクトリー | createPayout | 振込取引作成 |

### Invoice

**説明**: 請求書を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | InvoiceId | 請求書の一意識別子 |
| number | string | 請求書番号 |
| userId | UserId | ユーザーID |
| orderId | OrderId? | 関連注文ID |
| subscriptionId | SubscriptionId? | 関連サブスクリプションID |
| items | InvoiceItem[] | 請求項目リスト |
| subtotal | Money | 小計 |
| tax | Money | 税額 |
| discount | Money? | 割引額 |
| total | Money | 合計金額 |
| amountPaid | Money | 支払い済み金額 |
| amountDue | Money | 未払い金額 |
| status | InvoiceStatus | 請求書状態 |
| billingAddress | Address | 請求先住所 |
| issueDate | Date | 発行日 |
| dueDate | Date | 支払期限 |
| paidAt | Date? | 支払い日時 |
| voidedAt | Date? | 無効化日時 |
| currency | CurrencyCode | 通貨 |
| metadata | InvoiceMetadata | メタデータ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | addItem | 請求項目追加後の新しいInvoiceインスタンスを作成 |
| 状態変更 | removeItem | 請求項目削除後の新しいInvoiceインスタンスを作成 |
| 状態変更 | applyDiscount | 割引適用後の新しいInvoiceインスタンスを作成 |
| 状態変更 | send | 送信後の新しいInvoiceインスタンスを作成 |
| 状態変更 | markAsPaid | 支払い済み設定後の新しいInvoiceインスタンスを作成 |
| 状態変更 | markAsOverdue | 延滞設定後の新しいInvoiceインスタンスを作成 |
| 状態変更 | void | 無効化後の新しいInvoiceインスタンスを作成 |
| 状態変更 | withUpdatedDueDate | 支払期限更新後の新しいInvoiceインスタンスを作成 |
| 問い合わせ | isDraft | 下書き状態かどうかを判定 |
| 問い合わせ | isSent | 送信済みかどうかを判定 |
| 問い合わせ | isPaid | 支払い済みかどうかを判定 |
| 問い合わせ | isOverdue | 延滞しているかどうかを判定 |
| 問い合わせ | isVoid | 無効化されているかどうかを判定 |
| 問い合わせ | isPartiallyPaid | 一部支払い済みかどうかを判定 |
| 問い合わせ | canVoid | 無効化可能かどうかを判定 |
| 問い合わせ | getDaysOverdue | 延滞日数を取得 |
| 問い合わせ | getDaysUntilDue | 支払期限までの日数を取得 |
| 問い合わせ | calculateTotal | 合計金額を計算 |
| ファクトリー | create | 新規請求書作成 |
| ファクトリー | fromOrder | 注文から請求書作成 |
| ファクトリー | fromSubscription | サブスクリプションから請求書作成 |

### PaymentMethod

**説明**: 支払い方法を表現するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | PaymentMethodId | 支払い方法の一意識別子 |
| userId | UserId | ユーザーID |
| type | PaymentMethodType | 支払い方法種別 |
| provider | PaymentProvider | プロバイダー |
| details | PaymentDetails | 支払い詳細情報 |
| isDefault | boolean | デフォルトかどうか |
| isVerified | boolean | 認証済みかどうか |
| billingAddress | Address? | 請求先住所 |
| expiresAt | Date? | 有効期限 |
| lastUsedAt | Date? | 最終使用日時 |
| metadata | PaymentMethodMetadata | メタデータ |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | verify | 認証後の新しいPaymentMethodインスタンスを作成 |
| 状態変更 | makeDefault | デフォルト設定後の新しいPaymentMethodインスタンスを作成 |
| 状態変更 | removeDefault | デフォルト解除後の新しいPaymentMethodインスタンスを作成 |
| 状態変更 | updateDetails | 詳細情報更新後の新しいPaymentMethodインスタンスを作成 |
| 状態変更 | withBillingAddress | 請求先住所設定後の新しいPaymentMethodインスタンスを作成 |
| 状態変更 | recordUsage | 使用記録後の新しいPaymentMethodインスタンスを作成 |
| 問い合わせ | isExpired | 期限切れかどうかを判定 |
| 問い合わせ | isDefault | デフォルトかどうかを判定 |
| 問い合わせ | isVerified | 認証済みかどうかを判定 |
| 問い合わせ | canMakeDefault | デフォルトに設定可能かどうかを判定 |
| 問い合わせ | getDaysUntilExpiry | 有効期限までの日数を取得 |
| 問い合わせ | getUsageCount | 使用回数を取得 |
| ファクトリー | create | 新規支払い方法作成 |

## 値オブジェクト

### 識別子

#### OrderId
- value: string (UUID)

#### SubscriptionId
- value: string (UUID)

#### TransactionId
- value: string (UUID)

#### InvoiceId
- value: string (UUID)

#### PaymentMethodId
- value: string (UUID)

#### PlanId
- value: string (UUID)

#### RefundId
- value: string (UUID)

#### PayoutId
- value: string (UUID)

### 金額・通貨

#### Money
- amount: number
- currency: CurrencyCode
- validate(): boolean
- add(money: Money): Money
- subtract(money: Money): Money
- multiply(multiplier: number): Money
- divide(divisor: number): Money
- convertTo(currency: CurrencyCode): Money
- format(): string

#### CurrencyCode
- code: string // ISO 4217
- symbol: string
- decimals: number
- name: string

### 注文関連

#### OrderItem
- itemId: MarketplaceItemId
- name: string
- description: string
- type: ItemType
- license: LicenseType
- price: Money
- originalPrice: Money?
- quantity: number
- discount: Money?
- metadata: OrderItemMetadata

#### OrderItemMetadata
- downloadUrl: string?
- licenseKey: string?
- expiresAt: Date?

#### OrderStatus
- type: OrderStatusType
- updatedAt: Date
- reason: string?

#### OrderStatusType
- type: "pending" | "processing" | "authorized" | "completed" | "cancelled" | "refunded" | "partially_refunded"

#### OrderMetadata
- ipAddress: string?
- userAgent: string?
- referrer: string?
- utm: UTMParameters?
- notes: string?

#### UTMParameters
- source: string?
- medium: string?
- campaign: string?
- term: string?
- content: string?

### 支払い関連

#### PaymentMethodType
- type: "credit_card" | "debit_card" | "paypal" | "stripe" | "bank_transfer" | "apple_pay" | "google_pay" | "cryptocurrency"

#### PaymentProvider
- name: string
- type: ProviderType

#### ProviderType
- type: "stripe" | "paypal" | "square" | "braintree" | "adyen" | "razorpay"

#### PaymentDetails
- lastFourDigits: string?
- brand: CardBrand?
- expiryMonth: number?
- expiryYear: number?
- holderName: string?
- email: string?
- bankName: string?
- accountType: AccountType?
- fingerprint: string?

#### CardBrand
- type: "visa" | "mastercard" | "amex" | "discover" | "jcb" | "diners" | "unionpay"

#### AccountType
- type: "checking" | "savings"

#### PaymentMethodMetadata
- processorId: string?
- customerId: string?
- setupIntentId: string?

### サブスクリプション関連

#### SubscriptionPlan
- id: PlanId
- name: string
- description: string
- price: Money
- interval: BillingInterval
- intervalCount: number
- trialPeriod: TrialPeriod?
- features: PlanFeature[]
- limits: PlanLimits
- metadata: PlanMetadata

#### BillingInterval
- unit: IntervalUnit
- count: number

#### IntervalUnit
- type: "day" | "week" | "month" | "year"

#### TrialPeriod
- duration: number
- unit: IntervalUnit

#### PlanFeature
- name: string
- description: string
- included: boolean
- limit: number?

#### PlanLimits
- projects: number?
- pages: number?
- storage: number // bytes
- bandwidth: number // bytes
- customDomains: number?
- collaborators: number?
- apiRequests: number?

#### PlanMetadata
- tier: PlanTier
- popular: boolean
- deprecated: boolean

#### PlanTier
- type: "free" | "basic" | "pro" | "enterprise"

#### SubscriptionStatus
- type: SubscriptionStatusType
- reason: string?

#### SubscriptionStatusType
- type: "active" | "paused" | "cancelled" | "expired" | "past_due" | "incomplete" | "trialing"

#### BillingCycle
- startDate: Date
- endDate: Date
- interval: BillingInterval
- number: number

#### SubscriptionHistory
- id: string
- date: Date
- event: SubscriptionEvent
- details: string
- metadata: SubscriptionHistoryMetadata

#### SubscriptionEvent
- type: "created" | "activated" | "renewed" | "upgraded" | "downgraded" | "cancelled" | "paused" | "resumed" | "trial_started" | "trial_ended" | "payment_failed"

#### SubscriptionHistoryMetadata
- oldPlan: PlanId?
- newPlan: PlanId?
- prorationAmount: Money?
- failureReason: string?

#### SubscriptionMetadata
- source: string?
- campaignId: string?
- couponCode: string?

### トランザクション関連

#### TransactionType
- type: "payment" | "refund" | "payout" | "fee" | "adjustment" | "chargeback" | "dispute"

#### TransactionStatus
- type: TransactionStatusType
- message: string?

#### TransactionStatusType
- type: "pending" | "processing" | "authorized" | "captured" | "settled" | "failed" | "reversed" | "void"

#### TransactionMetadata
- orderId: OrderId?
- subscriptionId: SubscriptionId?
- invoiceId: InvoiceId?
- description: string?
- processorResponseCode: string?
- processorMessage: string?
- riskScore: number?

### 請求書関連

#### InvoiceItem
- description: string
- quantity: number
- unitPrice: Money
- totalPrice: Money
- taxRate: number?
- taxAmount: Money?
- periodStart: Date?
- periodEnd: Date?

#### InvoiceStatus
- type: InvoiceStatusType
- updatedAt: Date

#### InvoiceStatusType
- type: "draft" | "open" | "paid" | "void" | "overdue" | "partially_paid"

#### InvoiceMetadata
- paymentTerms: string?
- notes: string?
- footer: string?

### 住所関連

#### Address
- line1: string
- line2: string?
- city: string
- state: string?
- postalCode: string
- country: CountryCode
- validate(): boolean

#### CountryCode
- code: string // ISO 3166-1 alpha-2
- name: string

### 税金・手数料

#### TaxCalculation
- subtotal: Money
- taxRate: number
- taxAmount: Money
- total: Money
- taxType: TaxType

#### TaxType
- type: "vat" | "sales_tax" | "gst" | "none"

#### Commission
- rate: number // percentage
- minimum: Money?
- maximum: Money?
- flatFee: Money?

#### Fee
- type: FeeType
- amount: Money
- rate: number?
- description: string

#### FeeType
- type: "processing" | "transaction" | "platform" | "marketplace" | "gateway"

### 返金関連

#### RefundRequest
- id: RefundId
- orderId: OrderId
- transactionId: TransactionId?
- amount: Money
- reason: RefundReason
- status: RefundStatus
- requestedBy: UserId
- processedBy: UserId?
- metadata: RefundMetadata
- requestedAt: Date
- processedAt: Date?

#### RefundReason
- type: "customer_request" | "fraud" | "duplicate" | "product_issue" | "seller_request" | "chargeback"
- description: string?

#### RefundStatus
- type: RefundStatusType
- message: string?

#### RefundStatusType
- type: "requested" | "approved" | "rejected" | "processing" | "completed" | "failed"

#### RefundMetadata
- processorRefundId: string?
- partialRefund: boolean
- refundFee: Money?

### 振込関連

#### PayoutRequest
- id: PayoutId
- sellerId: UserId
- amount: Money
- method: PayoutMethod
- status: PayoutStatus
- scheduledAt: Date
- requestedAt: Date
- processedAt: Date?
- completedAt: Date?
- metadata: PayoutMetadata

#### PayoutMethod
- type: PayoutMethodType
- details: PayoutDetails
- currency: CurrencyCode

#### PayoutMethodType
- type: "bank_transfer" | "paypal" | "stripe_express" | "wire" | "check"

#### PayoutDetails
- accountNumber: string?
- routingNumber: string?
- iban: string?
- swift: string?
- email: string?
- recipientName: string

#### PayoutStatus
- type: PayoutStatusType
- reason: string?

#### PayoutStatusType
- type: "scheduled" | "pending" | "processing" | "completed" | "failed" | "cancelled"

#### PayoutMetadata
- batchId: string?
- processorPayoutId: string?
- fee: Money?

### 収益・統計

#### Revenue
- sellerId: UserId
- period: DatePeriod
- sales: Sale[]
- grossRevenue: Money
- fees: Money
- taxes: Money
- netRevenue: Money
- totalTransactions: number
- averageOrderValue: Money

#### Sale
- orderId: OrderId
- itemId: MarketplaceItemId
- buyerId: UserId
- grossAmount: Money
- commission: Money
- processingFee: Money
- netAmount: Money
- soldAt: Date
- refundedAmount: Money?

#### DatePeriod
- startDate: Date
- endDate: Date
- periodType: PeriodType

#### PeriodType
- type: "day" | "week" | "month" | "quarter" | "year"

### クーポン・割引

#### CouponCode
- code: string
- discountType: DiscountType
- discountValue: number
- minimumAmount: Money?
- maximumDiscount: Money?
- expiresAt: Date?
- usageLimit: number?
- usageCount: number
- restrictions: CouponRestrictions?

#### DiscountType
- type: "percentage" | "fixed_amount" | "free_shipping"

#### CouponRestrictions
- applicableItems: MarketplaceItemId[]?
- applicableCategories: string[]?
- firstTimeCustomersOnly: boolean
- minimumQuantity: number?

### カート関連

#### Cart
- userId: UserId
- items: CartItem[]
- subtotal: Money
- estimatedTax: Money?
- estimatedTotal: Money?
- appliedCoupons: CouponCode[]
- expiresAt: Date
- createdAt: Date
- updatedAt: Date

#### CartItem
- itemId: MarketplaceItemId
- name: string
- price: Money
- license: LicenseType
- quantity: number
- addedAt: Date

### 価格設定

#### PricingModel
- basePrice: Money
- tiers: PricingTier[]
- volume: VolumeDiscount[]
- currency: CurrencyCode
- taxInclusive: boolean

#### PricingTier
- name: string
- minQuantity: number
- maxQuantity: number?
- price: Money
- discount: number?

#### VolumeDiscount
- minQuantity: number
- discountPercentage: number

### レシート・領収書

#### Receipt
- id: string
- invoiceId: InvoiceId
- transactionId: TransactionId
- amount: Money
- paymentMethod: PaymentMethodType
- receiptNumber: string
- issuedAt: Date
- downloadUrl: string?

### 分析・レポート

#### PaymentAnalytics
- period: DatePeriod
- totalRevenue: Money
- totalTransactions: number
- averageOrderValue: Money
- successRate: number
- refundRate: number
- chargebackRate: number
- topPaymentMethods: PaymentMethodUsage[]

#### PaymentMethodUsage
- method: PaymentMethodType
- count: number
- percentage: number
- revenue: Money

#### SubscriptionAnalytics
- period: DatePeriod
- newSubscriptions: number
- cancelledSubscriptions: number
- churnRate: number
- monthlyRecurringRevenue: Money
- averageRevenuePerUser: Money
- lifetimeValue: Money

### バンドル・パッケージ

#### Bundle
- id: string
- name: string
- description: string
- items: BundleItem[]
- originalPrice: Money
- bundlePrice: Money
- savings: Money
- validUntil: Date?

#### BundleItem
- itemId: MarketplaceItemId
- license: LicenseType
- originalPrice: Money

## ユースケース

### createOrder
注文を作成する

- **入力**: buyerId: UserId, items: OrderItem[], paymentMethodId: PaymentMethodId, billingAddress: Address
- **出力**: Order
- **事前条件**:
  - ユーザーが存在すること
  - アイテムが存在し、購入可能であること
  - 支払い方法が有効であること
- **事後条件**: 新しい注文が作成される

### processPayment
決済を処理する

- **入力**: orderId: OrderId, paymentDetails: PaymentDetails
- **出力**: Transaction
- **事前条件**:
  - 注文が存在すること
  - 支払い方法が有効であること
- **事後条件**: 決済処理が開始される

### confirmPurchase
購入を確認する

- **入力**: orderId: OrderId
- **出力**: void
- **事前条件**: 決済が完了していること
- **事後条件**: 注文が確定され、ライセンスが付与される

### refundPayment
返金を処理する

- **入力**: orderId: OrderId, amount?: Money, reason: RefundReason
- **出力**: RefundRequest
- **事前条件**:
  - 注文が完了済みであること
  - 返金可能な期間内であること
- **事後条件**: 返金処理が開始される

### addPaymentMethod
支払い方法を追加する

- **入力**: userId: UserId, paymentMethod: PaymentMethodDetails
- **出力**: PaymentMethodId
- **事前条件**: ユーザーが存在すること
- **事後条件**: 新しい支払い方法が追加される

### removePaymentMethod
支払い方法を削除する

- **入力**: paymentMethodId: PaymentMethodId, userId: UserId
- **出力**: void
- **事前条件**:
  - 支払い方法が存在すること
  - 使用中でないこと
  - ユーザーが所有者であること
- **事後条件**: 支払い方法が削除される

### updateDefaultPaymentMethod
デフォルト支払い方法を更新する

- **入力**: userId: UserId, paymentMethodId: PaymentMethodId
- **出力**: void
- **事前条件**:
  - 支払い方法が存在すること
  - ユーザーが所有者であること
- **事後条件**: デフォルト支払い方法が更新される

### getPaymentMethods
支払い方法一覧を取得する

- **入力**: userId: UserId
- **出力**: PaymentMethod[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### createSubscription
サブスクリプションを作成する

- **入力**: userId: UserId, planId: PlanId, paymentMethodId: PaymentMethodId, trialDays?: number
- **出力**: Subscription
- **事前条件**:
  - ユーザーが存在すること
  - プランが存在すること
  - 支払い方法が有効であること
- **事後条件**: 新しいサブスクリプションが作成される

### upgradeDowngradeSubscription
サブスクリプションプランを変更する

- **入力**: subscriptionId: SubscriptionId, newPlanId: PlanId, prorationBehavior: ProrationBehavior
- **出力**: void
- **事前条件**:
  - サブスクリプションがアクティブであること
  - 新しいプランが存在すること
- **事後条件**: サブスクリプションプランが変更される

### cancelSubscription
サブスクリプションをキャンセルする

- **入力**: subscriptionId: SubscriptionId, immediately: boolean, reason?: string
- **出力**: void
- **事前条件**: サブスクリプションがアクティブであること
- **事後条件**: サブスクリプションがキャンセルされる

### pauseSubscription
サブスクリプションを一時停止する

- **入力**: subscriptionId: SubscriptionId, resumeDate?: Date
- **出力**: void
- **事前条件**: サブスクリプションがアクティブであること
- **事後条件**: サブスクリプションが一時停止される

### resumeSubscription
サブスクリプションを再開する

- **入力**: subscriptionId: SubscriptionId
- **出力**: void
- **事前条件**: サブスクリプションが一時停止中であること
- **事後条件**: サブスクリプションが再開される

### processRecurringBilling
定期請求を処理する

- **入力**: subscriptionId: SubscriptionId
- **出力**: Transaction
- **事前条件**: サブスクリプションが請求対象であること
- **事後条件**: 定期請求が処理される

### generateInvoice
請求書を生成する

- **入力**: orderId?: OrderId, subscriptionId?: SubscriptionId, customItems?: InvoiceItem[]
- **出力**: Invoice
- **事前条件**: 少なくとも一つの請求対象があること
- **事後条件**: 請求書が生成される

### sendInvoice
請求書を送信する

- **入力**: invoiceId: InvoiceId
- **出力**: void
- **事前条件**: 請求書が存在すること
- **事後条件**: 請求書が送信される

### markInvoiceAsPaid
請求書を支払い済みにする

- **入力**: invoiceId: InvoiceId, transactionId: TransactionId
- **出力**: void
- **事前条件**:
  - 請求書が存在すること
  - 支払いが完了していること
- **事後条件**: 請求書が支払い済み状態になる

### downloadReceipt
領収書をダウンロードする

- **入力**: orderId: OrderId, userId: UserId
- **出力**: Receipt
- **事前条件**:
  - 注文が完了済みであること
  - ユーザーが購入者であること
- **事後条件**: なし（副作用なし）

### calculateTax
税金を計算する

- **入力**: subtotal: Money, billingAddress: Address, items: OrderItem[]
- **出力**: TaxCalculation
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### calculateOrderTotal
注文合計を計算する

- **入力**: items: OrderItem[], billingAddress: Address, coupons?: CouponCode[]
- **出力**: OrderTotal
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### applyCoupon
クーポンを適用する

- **入力**: orderId: OrderId, couponCode: string
- **出力**: void
- **事前条件**:
  - 注文が存在すること
  - クーポンが有効であること
- **事後条件**: クーポンが注文に適用される

### removeCoupon
クーポンを削除する

- **入力**: orderId: OrderId, couponCode: string
- **出力**: void
- **事前条件**:
  - 注文が存在すること
  - クーポンが適用されていること
- **事後条件**: クーポンが注文から削除される

### calculateCommission
手数料を計算する

- **入力**: saleAmount: Money, sellerId: UserId, itemCategory?: string
- **出力**: Commission
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### recordSale
売上を記録する

- **入力**: orderId: OrderId, sellerId: UserId
- **出力**: void
- **事前条件**: 注文が完了していること
- **事後条件**: 売上が記録される

### calculateSellerRevenue
販売者収益を計算する

- **入力**: sellerId: UserId, period: DatePeriod
- **出力**: Revenue
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### requestPayout
振込を申請する

- **入力**: sellerId: UserId, amount: Money, payoutMethod: PayoutMethod
- **出力**: PayoutRequest
- **事前条件**: 十分な利用可能残高があること
- **事後条件**: 振込申請が作成される

### processPayout
振込を処理する

- **入力**: payoutId: PayoutId
- **出力**: Transaction
- **事前条件**: 振込申請が承認されていること
- **事後条件**: 振込処理が開始される

### getPayoutHistory
振込履歴を取得する

- **入力**: sellerId: UserId, period?: DatePeriod
- **出力**: PayoutRequest[]
- **事前条件**: 販売者が存在すること
- **事後条件**: なし（副作用なし）

### addToCart
カートにアイテムを追加する

- **入力**: userId: UserId, itemId: MarketplaceItemId, license: LicenseType
- **出力**: void
- **事前条件**: アイテムが存在し、購入可能であること
- **事後条件**: アイテムがカートに追加される

### removeFromCart
カートからアイテムを削除する

- **入力**: userId: UserId, itemId: MarketplaceItemId
- **出力**: void
- **事前条件**: アイテムがカートに存在すること
- **事後条件**: アイテムがカートから削除される

### updateCartItemQuantity
カートアイテムの数量を更新する

- **入力**: userId: UserId, itemId: MarketplaceItemId, quantity: number
- **出力**: void
- **事前条件**: アイテムがカートに存在すること
- **事後条件**: アイテムの数量が更新される

### getCartItems
カートアイテム一覧を取得する

- **入力**: userId: UserId
- **出力**: CartItem[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### clearCart
カートを空にする

- **入力**: userId: UserId
- **出力**: void
- **事前条件**: ユーザーが存在すること
- **事後条件**: カートが空になる

### validatePaymentMethod
支払い方法を検証する

- **入力**: paymentMethodDetails: PaymentMethodDetails
- **出力**: ValidationResult
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### processRefund
返金を処理する

- **入力**: refundId: RefundId
- **出力**: Transaction
- **事前条件**: 返金申請が承認されていること
- **事後条件**: 返金処理が開始される

### getTransactionHistory
取引履歴を取得する

- **入力**: userId: UserId, filters?: TransactionFilters
- **出力**: Transaction[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### getBillingHistory
請求履歴を取得する

- **入力**: userId: UserId, period?: DatePeriod
- **出力**: Invoice[]
- **事前条件**: ユーザーが存在すること
- **事後条件**: なし（副作用なし）

### generatePaymentAnalytics
決済分析を生成する

- **入力**: period: DatePeriod, filters?: AnalyticsFilters
- **出力**: PaymentAnalytics
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### generateSubscriptionAnalytics
サブスクリプション分析を生成する

- **入力**: period: DatePeriod
- **出力**: SubscriptionAnalytics
- **事前条件**: なし
- **事後条件**: なし（副作用なし）

### createBundle
バンドルを作成する

- **入力**: bundleData: BundleData, creatorId: UserId
- **出力**: Bundle
- **事前条件**: 全てのアイテムが存在すること
- **事後条件**: 新しいバンドルが作成される

### purchaseBundle
バンドルを購入する

- **入力**: bundleId: string, userId: UserId, paymentMethodId: PaymentMethodId
- **出力**: Order
- **事前条件**:
  - バンドルが有効であること
  - 支払い方法が有効であること
- **事後条件**: バンドル購入注文が作成される