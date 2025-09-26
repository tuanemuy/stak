# Notification Domain

メール送信、アプリ内通知を担当するドメイン。

## エンティティ

### Notification
通知

```typescript
interface Notification {
  id: NotificationId
  userId: UserId
  type: NotificationType
  channel: NotificationChannel
  title: string
  content: string
  metadata?: NotificationMetadata
  status: NotificationStatus
  readAt?: DateTime
  createdAt: DateTime
  sentAt?: DateTime
}
```

### EmailTemplate
メールテンプレート

```typescript
interface EmailTemplate {
  id: TemplateId
  name: string
  subject: string
  htmlContent: string
  textContent?: string
  variables: TemplateVariable[]
  category: EmailCategory
  createdAt: DateTime
  updatedAt: DateTime
}
```

### NotificationPreference
通知設定

```typescript
interface NotificationPreference {
  id: PreferenceId
  userId: UserId
  channel: NotificationChannel
  categories: NotificationCategory[]
  enabled: boolean
  frequency?: NotificationFrequency
  updatedAt: DateTime
}
```

### EmailLog
メール送信ログ

```typescript
interface EmailLog {
  id: LogId
  to: Email
  subject: string
  templateId?: TemplateId
  status: EmailStatus
  provider: EmailProvider
  messageId?: string
  error?: string
  sentAt?: DateTime
  openedAt?: DateTime
  clickedAt?: DateTime
}
```

## 値オブジェクト

### NotificationId
```typescript
type NotificationId = string // UUID形式
```

### NotificationType
```typescript
enum NotificationType {
  SYSTEM = 'system'
  MARKETING = 'marketing'
  TRANSACTIONAL = 'transactional'
  SECURITY = 'security'
  UPDATE = 'update'
}
```

### NotificationChannel
```typescript
enum NotificationChannel {
  EMAIL = 'email'
  IN_APP = 'in_app'
  PUSH = 'push'
  SMS = 'sms'
}
```

### NotificationStatus
```typescript
enum NotificationStatus {
  PENDING = 'pending'
  SENT = 'sent'
  DELIVERED = 'delivered'
  FAILED = 'failed'
  READ = 'read'
}
```

### NotificationCategory
```typescript
enum NotificationCategory {
  ACCOUNT = 'account'
  PROJECT = 'project'
  MARKETPLACE = 'marketplace'
  BILLING = 'billing'
  SECURITY = 'security'
  UPDATES = 'updates'
  TIPS = 'tips'
}
```

### EmailCategory
```typescript
enum EmailCategory {
  VERIFICATION = 'verification'
  PASSWORD_RESET = 'password_reset'
  WELCOME = 'welcome'
  PURCHASE = 'purchase'
  SUBSCRIPTION = 'subscription'
  ALERT = 'alert'
  NEWSLETTER = 'newsletter'
}
```

### NotificationFrequency
```typescript
enum NotificationFrequency {
  IMMEDIATE = 'immediate'
  HOURLY = 'hourly'
  DAILY = 'daily'
  WEEKLY = 'weekly'
  NEVER = 'never'
}
```

### TemplateVariable
```typescript
interface TemplateVariable {
  name: string
  type: 'string' | 'number' | 'boolean' | 'date'
  required: boolean
  defaultValue?: any
}
```

### EmailStatus
```typescript
enum EmailStatus {
  QUEUED = 'queued'
  SENT = 'sent'
  DELIVERED = 'delivered'
  BOUNCED = 'bounced'
  COMPLAINED = 'complained'
  FAILED = 'failed'
}
```

## ポート（インターフェース）

### NotificationRepository
```typescript
interface NotificationRepository {
  findById(id: NotificationId): Promise<Notification | null>
  findByUserId(userId: UserId, unreadOnly?: boolean): Promise<Notification[]>
  save(notification: Notification): Promise<void>
  markAsRead(id: NotificationId): Promise<void>
}
```

### EmailService
```typescript
interface EmailService {
  send(to: Email, subject: string, content: string): Promise<EmailResult>
  sendWithTemplate(to: Email, templateId: TemplateId, variables: Record<string, any>): Promise<EmailResult>
  sendBulk(recipients: BulkEmailRequest[]): Promise<BulkEmailResult>
}

interface EmailResult {
  messageId: string
  status: EmailStatus
}
```

### PushNotificationService
```typescript
interface PushNotificationService {
  sendToDevice(deviceToken: string, notification: PushNotification): Promise<void>
  sendToTopic(topic: string, notification: PushNotification): Promise<void>
  registerDevice(userId: UserId, deviceToken: string): Promise<void>
}
```

### NotificationScheduler
```typescript
interface NotificationScheduler {
  schedule(notification: Notification, sendAt: DateTime): Promise<void>
  cancel(notificationId: NotificationId): Promise<void>
  getBatchQueue(frequency: NotificationFrequency): Promise<Notification[]>
}
```

## ユースケース

#### sendEmail
メール送信
```typescript
interface SendEmailInput {
  to: string
  subject: string
  content: string
  type: NotificationType
}

interface SendEmailOutput {
  messageId: string
  status: EmailStatus
}
```

#### sendVerificationEmail
確認メール送信
```typescript
interface SendVerificationEmailInput {
  userId: UserId
  email: string
  verificationToken: string
}

interface SendVerificationEmailOutput {
  sent: boolean
}
```

#### sendPasswordResetEmail
パスワードリセットメール送信
```typescript
interface SendPasswordResetEmailInput {
  email: string
  resetToken: string
}

interface SendPasswordResetEmailOutput {
  sent: boolean
}
```

#### sendInAppNotification
アプリ内通知送信
```typescript
interface SendInAppNotificationInput {
  userId: UserId
  title: string
  content: string
  type: NotificationType
  metadata?: any
}

interface SendInAppNotificationOutput {
  notification: Notification
}
```

#### updateNotificationPreferences
通知設定更新
```typescript
interface UpdateNotificationPreferencesInput {
  userId: UserId
  channel: NotificationChannel
  categories?: NotificationCategory[]
  enabled?: boolean
  frequency?: NotificationFrequency
}

interface UpdateNotificationPreferencesOutput {
  preference: NotificationPreference
}
```

#### getNotificationHistory
通知履歴取得
```typescript
interface GetNotificationHistoryInput {
  userId: UserId
  channel?: NotificationChannel
  limit?: number
  offset?: number
}

interface GetNotificationHistoryOutput {
  notifications: Notification[]
  total: number
  unreadCount: number
}
```

#### createNotificationTemplate
通知テンプレート作成
```typescript
interface CreateNotificationTemplateInput {
  name: string
  subject: string
  htmlContent: string
  textContent?: string
  variables: TemplateVariable[]
  category: EmailCategory
}

interface CreateNotificationTemplateOutput {
  template: EmailTemplate
}
```

## ドメインイベント

```typescript
interface NotificationSent {
  notificationId: NotificationId
  userId: UserId
  channel: NotificationChannel
  timestamp: DateTime
}

interface NotificationRead {
  notificationId: NotificationId
  userId: UserId
  timestamp: DateTime
}

interface EmailDelivered {
  messageId: string
  recipient: Email
  timestamp: DateTime
}

interface EmailBounced {
  messageId: string
  recipient: Email
  reason: string
  timestamp: DateTime
}

interface PreferencesUpdated {
  userId: UserId
  changes: string[]
  timestamp: DateTime
}
```

## ビジネスルール

1. **送信レート制限**: 1ユーザー1時間100通まで
2. **バウンス処理**: 3回連続バウンスでメール送信停止
3. **購読解除**: すべてのメールに購読解除リンク必須
4. **保持期間**: 通知履歴90日間保持
5. **再送制限**: 同一内容は24時間に1回まで
6. **バッチ送信**: 一括送信は1000件まで
7. **テンプレート変数**: 最大20個まで定義可能
8. **通知の既読**: 30日経過で自動既読