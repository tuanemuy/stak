# Admin Domain

システム管理、モデレーション、サポートを担当するドメイン。

## エンティティ

### AdminUser
管理者ユーザー

```typescript
interface AdminUser {
  id: AdminUserId
  email: Email
  name: string
  role: AdminRole
  permissions: Permission[]
  lastLoginAt?: DateTime
  createdAt: DateTime
  updatedAt: DateTime
}
```

### AdminAction
管理者アクション

```typescript
interface AdminAction {
  id: ActionId
  adminUserId: AdminUserId
  action: ActionType
  targetType: string
  targetId: string
  reason?: string
  metadata?: ActionMetadata
  timestamp: DateTime
}
```

### SupportTicket
サポートチケット

```typescript
interface SupportTicket {
  id: TicketId
  userId: UserId
  assignedTo?: AdminUserId
  subject: string
  description: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  messages: TicketMessage[]
  createdAt: DateTime
  updatedAt: DateTime
  resolvedAt?: DateTime
}
```

### SystemConfig
システム設定

```typescript
interface SystemConfig {
  id: ConfigId
  key: string
  value: any
  description?: string
  modifiable: boolean
  updatedBy?: AdminUserId
  updatedAt: DateTime
}
```

### ModerationQueue
モデレーションキュー

```typescript
interface ModerationQueue {
  id: QueueId
  itemType: 'project' | 'component' | 'template' | 'listing'
  itemId: string
  status: ModerationStatus
  priority: ModerationPriority
  reportedBy?: UserId
  reason?: string
  assignedTo?: AdminUserId
  createdAt: DateTime
  reviewedAt?: DateTime
}
```

## 値オブジェクト

### AdminRole
```typescript
enum AdminRole {
  SUPER_ADMIN = 'super_admin'
  ADMIN = 'admin'
  MODERATOR = 'moderator'
  SUPPORT = 'support'
}
```

### Permission
```typescript
enum Permission {
  USER_MANAGE = 'user_manage'
  USER_VIEW = 'user_view'
  CONTENT_MODERATE = 'content_moderate'
  MARKETPLACE_MANAGE = 'marketplace_manage'
  SYSTEM_CONFIG = 'system_config'
  SUPPORT_MANAGE = 'support_manage'
  ANALYTICS_VIEW = 'analytics_view'
  BILLING_MANAGE = 'billing_manage'
}
```

### ActionType
```typescript
enum ActionType {
  USER_SUSPEND = 'user_suspend'
  USER_UNSUSPEND = 'user_unsuspend'
  USER_DELETE = 'user_delete'
  CONTENT_REMOVE = 'content_remove'
  CONTENT_RESTORE = 'content_restore'
  LISTING_APPROVE = 'listing_approve'
  LISTING_REJECT = 'listing_reject'
  CONFIG_UPDATE = 'config_update'
  TICKET_ASSIGN = 'ticket_assign'
  TICKET_RESOLVE = 'ticket_resolve'
}
```

### TicketCategory
```typescript
enum TicketCategory {
  TECHNICAL = 'technical'
  BILLING = 'billing'
  ACCOUNT = 'account'
  MARKETPLACE = 'marketplace'
  CONTENT = 'content'
  ABUSE = 'abuse'
  OTHER = 'other'
}
```

### TicketPriority
```typescript
enum TicketPriority {
  LOW = 'low'
  MEDIUM = 'medium'
  HIGH = 'high'
  URGENT = 'urgent'
}
```

### TicketStatus
```typescript
enum TicketStatus {
  NEW = 'new'
  OPEN = 'open'
  IN_PROGRESS = 'in_progress'
  WAITING_FOR_USER = 'waiting_for_user'
  RESOLVED = 'resolved'
  CLOSED = 'closed'
}
```

### ModerationStatus
```typescript
enum ModerationStatus {
  PENDING = 'pending'
  IN_REVIEW = 'in_review'
  APPROVED = 'approved'
  REJECTED = 'rejected'
  ESCALATED = 'escalated'
}
```

### TicketMessage
```typescript
interface TicketMessage {
  id: MessageId
  senderId: UserId | AdminUserId
  senderType: 'user' | 'admin'
  content: string
  attachments?: Attachment[]
  createdAt: DateTime
}
```

## ポート（インターフェース）

### AdminRepository
```typescript
interface AdminRepository {
  findAdminById(id: AdminUserId): Promise<AdminUser | null>
  findByEmail(email: Email): Promise<AdminUser | null>
  save(admin: AdminUser): Promise<void>
  delete(id: AdminUserId): Promise<void>
}
```

### AuditLogRepository
```typescript
interface AuditLogRepository {
  log(action: AdminAction): Promise<void>
  findByAdmin(adminUserId: AdminUserId): Promise<AdminAction[]>
  findByTarget(targetType: string, targetId: string): Promise<AdminAction[]>
  search(criteria: SearchCriteria): Promise<AdminAction[]>
}
```

### TicketRepository
```typescript
interface TicketRepository {
  findById(id: TicketId): Promise<SupportTicket | null>
  findByStatus(status: TicketStatus): Promise<SupportTicket[]>
  findByAssignee(adminUserId: AdminUserId): Promise<SupportTicket[]>
  save(ticket: SupportTicket): Promise<void>
}
```

### SystemMonitor
```typescript
interface SystemMonitor {
  getSystemHealth(): Promise<SystemHealth>
  getErrorLogs(period: ReportPeriod): Promise<ErrorLog[]>
  getPerformanceMetrics(): Promise<PerformanceMetrics>
}
```

## ユースケース

#### suspendUser
ユーザー停止
```typescript
interface SuspendUserInput {
  userId: UserId
  reason: string
  duration?: number // days
  adminUserId: AdminUserId
}

interface SuspendUserOutput {
  success: boolean
  suspendedUntil?: DateTime
}
```

#### moderateContent
コンテンツモデレーション
```typescript
interface ModerateContentInput {
  itemType: 'project' | 'component' | 'template'
  itemId: string
  action: 'approve' | 'reject' | 'remove'
  reason?: string
  adminUserId: AdminUserId
}

interface ModerateContentOutput {
  success: boolean
}
```

#### handleViolationReports
違反報告処理
```typescript
interface HandleViolationReportsInput {
  reportId: string
  action: 'investigate' | 'dismiss' | 'takeAction'
  notes?: string
  adminUserId: AdminUserId
}

interface HandleViolationReportsOutput {
  handled: boolean
  actionTaken?: ActionType
}
```

#### createSupportTicket
サポートチケット作成
```typescript
interface CreateSupportTicketInput {
  userId: UserId
  subject: string
  description: string
  category: TicketCategory
  priority?: TicketPriority
}

interface CreateSupportTicketOutput {
  ticket: SupportTicket
}
```

#### getSystemMetrics
システムメトリクス取得
```typescript
interface GetSystemMetricsInput {
  period: ReportPeriod
}

interface GetSystemMetricsOutput {
  totalUsers: number
  activeUsers: number
  totalProjects: number
  publishedSites: number
  marketplaceSales: number
  revenue: Money
  systemHealth: SystemHealth
}
```

#### updateSystemConfiguration
システム設定更新
```typescript
interface UpdateSystemConfigurationInput {
  key: string
  value: any
  adminUserId: AdminUserId
}

interface UpdateSystemConfigurationOutput {
  config: SystemConfig
}
```

#### reviewMarketplaceItem
マーケットプレイスアイテム審査
```typescript
interface ReviewMarketplaceItemInput {
  listingId: ListingId
  decision: 'approve' | 'reject'
  feedback?: string
  adminUserId: AdminUserId
}

interface ReviewMarketplaceItemOutput {
  listing: Listing
  notificationSent: boolean
}
```

## ドメインイベント

```typescript
interface UserSuspended {
  userId: UserId
  adminUserId: AdminUserId
  reason: string
  timestamp: DateTime
}

interface ContentModerated {
  itemType: string
  itemId: string
  action: ActionType
  adminUserId: AdminUserId
  timestamp: DateTime
}

interface TicketCreated {
  ticketId: TicketId
  userId: UserId
  priority: TicketPriority
  timestamp: DateTime
}

interface SystemConfigUpdated {
  key: string
  oldValue: any
  newValue: any
  adminUserId: AdminUserId
  timestamp: DateTime
}

interface AdminActionLogged {
  actionId: ActionId
  adminUserId: AdminUserId
  action: ActionType
  timestamp: DateTime
}
```

## ビジネスルール

1. **権限階層**: SuperAdmin > Admin > Moderator > Support
2. **アクション記録**: すべての管理者アクションは監査ログに記録
3. **二要素認証**: 管理者アカウントは2FA必須
4. **セッションタイムアウト**: 30分無操作でセッション終了
5. **チケット自動割り当て**: 優先度とカテゴリに基づく自動割り当て
6. **エスカレーション**: 24時間未対応で自動エスカレーション
7. **一括操作制限**: 一度に100件まで
8. **設定変更**: 重要設定はSuperAdminのみ変更可能
9. **ログ保持**: 監査ログは5年間保持
10. **代理ログイン**: ユーザー同意とログ記録が必須