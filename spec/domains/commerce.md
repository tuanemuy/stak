# Commerce Domain

決済処理、サブスクリプション、請求管理を担当するドメイン。

## エンティティ

### Payment
決済

```typescript
interface Payment {
  id: PaymentId
  userId: UserId
  type: PaymentType
  amount: Money
  status: PaymentStatus
  method: PaymentMethod
  transactionId?: string
  metadata?: PaymentMetadata
  createdAt: DateTime
  completedAt?: DateTime
}
```

### Subscription
サブスクリプション

```typescript
interface Subscription {
  id: SubscriptionId
  userId: UserId
  plan: PlanType
  status: SubscriptionStatus
  currentPeriod: BillingPeriod
  paymentMethodId?: string
  cancelledAt?: DateTime
  createdAt: DateTime
  updatedAt: DateTime
}
```

### Invoice
請求書

```typescript
interface Invoice {
  id: InvoiceId
  userId: UserId
  subscriptionId?: SubscriptionId
  items: InvoiceItem[]
  subtotal: Money
  tax: Money
  total: Money
  status: InvoiceStatus
  dueDate: DateTime
  paidAt?: DateTime
  createdAt: DateTime
}
```

### PaymentMethod
支払方法

```typescript
interface PaymentMethod {
  id: PaymentMethodId
  userId: UserId
  type: 'card' | 'bank' | 'paypal'
  isDefault: boolean
  details: PaymentMethodDetails
  createdAt: DateTime
}
```

## 値オブジェクト

### PaymentId
```typescript
type PaymentId = string // UUID形式
```

### PaymentType
```typescript
enum PaymentType {
  SUBSCRIPTION = 'subscription'
  ONE_TIME = 'one_time'
  MARKETPLACE = 'marketplace'
  REFUND = 'refund'
}
```

### PaymentStatus
```typescript
enum PaymentStatus {
  PENDING = 'pending'
  PROCESSING = 'processing'
  SUCCEEDED = 'succeeded'
  FAILED = 'failed'
  CANCELLED = 'cancelled'
  REFUNDED = 'refunded'
}
```

### SubscriptionStatus
```typescript
enum SubscriptionStatus {
  TRIAL = 'trial'
  ACTIVE = 'active'
  PAST_DUE = 'past_due'
  CANCELLED = 'cancelled'
  EXPIRED = 'expired'
}
```

### BillingPeriod
```typescript
interface BillingPeriod {
  start: DateTime
  end: DateTime
  interval: 'monthly' | 'yearly'
}
```

### InvoiceItem
```typescript
interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: Money
  total: Money
}
```

### InvoiceStatus
```typescript
enum InvoiceStatus {
  DRAFT = 'draft'
  OPEN = 'open'
  PAID = 'paid'
  VOID = 'void'
  UNCOLLECTIBLE = 'uncollectible'
}
```

## ポート（インターフェース）

### PaymentRepository
```typescript
interface PaymentRepository {
  findById(id: PaymentId): Promise<Payment | null>
  findByUserId(userId: UserId): Promise<Payment[]>
  save(payment: Payment): Promise<void>
}
```

### SubscriptionRepository
```typescript
interface SubscriptionRepository {
  findByUserId(userId: UserId): Promise<Subscription | null>
  save(subscription: Subscription): Promise<void>
  delete(id: SubscriptionId): Promise<void>
}
```

### PaymentGateway
```typescript
interface PaymentGateway {
  createPaymentIntent(amount: Money, metadata?: any): Promise<PaymentIntent>
  confirmPayment(paymentIntentId: string): Promise<PaymentResult>
  refundPayment(paymentId: string, amount?: Money): Promise<RefundResult>
  createSubscription(customerId: string, planId: string): Promise<SubscriptionResult>
  cancelSubscription(subscriptionId: string): Promise<void>
}
```

### TaxCalculator
```typescript
interface TaxCalculator {
  calculate(amount: Money, location: TaxLocation): Promise<Money>
  getRate(location: TaxLocation): Promise<number>
}
```

## ユースケース

#### processPayment
決済処理
```typescript
interface ProcessPaymentInput {
  userId: UserId
  amount: number
  currency: Currency
  paymentMethodId: string
  metadata?: any
}

interface ProcessPaymentOutput {
  payment: Payment
  receipt: Receipt
}
```

#### createSubscription
サブスクリプション作成
```typescript
interface CreateSubscriptionInput {
  userId: UserId
  planType: PlanType
  paymentMethodId: string
}

interface CreateSubscriptionOutput {
  subscription: Subscription
  invoice: Invoice
}
```

#### cancelSubscription
サブスクリプションキャンセル
```typescript
interface CancelSubscriptionInput {
  userId: UserId
  reason?: string
  immediate?: boolean
}

interface CancelSubscriptionOutput {
  subscription: Subscription
  refundAmount?: Money
}
```

#### updateSubscription
サブスクリプション変更
```typescript
interface UpdateSubscriptionInput {
  userId: UserId
  newPlanType: PlanType
}

interface UpdateSubscriptionOutput {
  subscription: Subscription
  invoice?: Invoice
  refund?: Money
}
```

#### addPaymentMethod
支払方法追加
```typescript
interface AddPaymentMethodInput {
  userId: UserId
  type: 'card' | 'bank' | 'paypal'
  details: PaymentMethodDetails
  setAsDefault?: boolean
}

interface AddPaymentMethodOutput {
  paymentMethod: PaymentMethod
}
```

#### generateInvoice
請求書生成
```typescript
interface GenerateInvoiceInput {
  userId: UserId
  items: InvoiceItem[]
  dueDate?: DateTime
}

interface GenerateInvoiceOutput {
  invoice: Invoice
  downloadUrl: Url
}
```

## ドメインイベント

```typescript
interface PaymentCompleted {
  paymentId: PaymentId
  userId: UserId
  amount: Money
  timestamp: DateTime
}

interface SubscriptionCreated {
  subscriptionId: SubscriptionId
  userId: UserId
  plan: PlanType
  timestamp: DateTime
}

interface SubscriptionCancelled {
  subscriptionId: SubscriptionId
  userId: UserId
  reason?: string
  timestamp: DateTime
}

interface PaymentFailed {
  paymentId: PaymentId
  userId: UserId
  reason: string
  timestamp: DateTime
}
```

## ビジネスルール

1. **最小決済額**: $1以上
2. **返金期限**: 購入後30日以内
3. **支払方法**: 最大5つまで登録可能
4. **試用期間**: 14日間（プロプランのみ）
5. **支払猶予**: 3日間（失敗後）
6. **自動再試行**: 失敗後3回まで自動再試行
7. **プラン変更**: 即時適用、日割り計算
8. **通貨**: USD、EUR、JPYのみサポート