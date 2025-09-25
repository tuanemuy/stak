# Notificationドメイン

## 概要
通知とコミュニケーションに関するドメイン

## エンティティ

### Notification
**説明**: システム通知

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | NotificationId | 通知識別子 |
| type | NotificationType | 通知タイプ |
| title | string | 通知タイトル |
| content | NotificationContent | 通知内容 |
| recipientId | UserId | 受信者識別子 |
| senderId | UserId? | 送信者識別子 |
| priority | NotificationPriority | 通知優先度 |
| channels | NotificationChannel[] | 配信チャネル一覧 |
| status | NotificationStatus | 通知ステータス |
| metadata | NotificationMetadata | 通知メタデータ |
| templateId | TemplateId? | 使用テンプレート識別子 |
| variables | VariableMap? | テンプレート変数 |
| deliveryStatus | DeliveryStatus[] | 配信状況一覧 |
| retryCount | number | 再試行回数 |
| maxRetries | number | 最大再試行回数 |
| batchId | string? | バッチ識別子 |
| tags | string[] | タグ一覧 |
| expiresAt | Date? | 有効期限 |
| scheduledAt | Date? | 予定送信日時 |
| sentAt | Date? | 送信日時 |
| readAt | Date? | 既読日時 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | send | 送信後の新しいNotificationインスタンスを作成 |
| 状態変更 | markAsRead | 既読後の新しいNotificationインスタンスを作成 |
| 状態変更 | markAsUnread | 未読後の新しいNotificationインスタンスを作成 |
| 状態変更 | cancel | キャンセル後の新しいNotificationインスタンスを作成 |
| 状態変更 | fail | 送信失敗後の新しいNotificationインスタンスを作成 |
| 状態変更 | retry | 再試行後の新しいNotificationインスタンスを作成 |
| 状態変更 | reschedule | 再スケジュール後の新しいNotificationインスタンスを作成 |
| 状態変更 | withUpdatedContent | コンテンツ更新後の新しいNotificationインスタンスを作成 |
| 状態変更 | withUpdatedPriority | 優先度更新後の新しいNotificationインスタンスを作成 |
| 状態変更 | withUpdatedChannels | チャネル更新後の新しいNotificationインスタンスを作成 |
| 状態変更 | withDeliveryStatus | 配信状況更新後の新しいNotificationインスタンスを作成 |
| 状態変更 | withTags | タグ設定後の新しいNotificationインスタンスを作成 |
| 状態変更 | withExpiration | 有効期限設定後の新しいNotificationインスタンスを作成 |
| 問い合わせ | isDraft | 下書き状態かどうか |
| 問い合わせ | isScheduled | スケジュール済みかどうか |
| 問い合わせ | isSending | 送信中かどうか |
| 問い合わせ | isSent | 送信済みかどうか |
| 問い合わせ | isRead | 既読かどうか |
| 問い合わせ | isFailed | 送信失敗かどうか |
| 問い合わせ | isCancelled | キャンセル済みかどうか |
| 問い合わせ | isExpired | 有効期限切れかどうか |
| 問い合わせ | canSend | 送信可能かどうか |
| 問い合わせ | canCancel | キャンセル可能かどうか |
| 問い合わせ | canRetry | 再試行可能かどうか |
| 問い合わせ | canReschedule | 再スケジュール可能かどうか |
| 問い合わせ | needsRetry | 再試行が必要かどうか |
| 問い合わせ | getRecipient | 受信者を取得 |
| 問い合わせ | getSender | 送信者を取得 |
| 問い合わせ | getChannelsEnabled | 有効なチャネル一覧を取得 |
| 問い合わせ | getDeliveryStatus | 指定チャネルの配信状況を取得 |
| 問い合わせ | getFailureReason | 失敗理由を取得 |
| 問い合わせ | getRetryCount | 再試行回数を取得 |
| 問い合わせ | getTimeSinceSent | 送信からの経過時間を取得 |
| 問い合わせ | getTimeUntilExpiry | 有効期限までの時間を取得 |
| ファクトリー | create | 新規通知作成 |
| ファクトリー | createFromTemplate | テンプレートから通知作成 |
| ファクトリー | createScheduled | スケジュール通知作成 |
| ファクトリー | createBulk | 一括通知作成 |

### NotificationTemplate
**説明**: 通知テンプレート

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | TemplateId | テンプレート識別子 |
| name | string | テンプレート名 |
| description | string | テンプレート説明 |
| type | NotificationType | 通知タイプ |
| category | string | テンプレートカテゴリ |
| subject | TemplateString | 件名テンプレート |
| body | TemplateString | 本文テンプレート |
| htmlBody | TemplateString? | HTML本文テンプレート |
| channels | NotificationChannel[] | 対応チャネル一覧 |
| variables | TemplateVariable[] | テンプレート変数一覧 |
| metadata | TemplateMetadata | テンプレートメタデータ |
| defaultPriority | NotificationPriority | デフォルト優先度 |
| tags | string[] | タグ一覧 |
| locales | string[] | 対応ロケール一覧 |
| version | string | テンプレートバージョン |
| isActive | boolean | 有効状態 |
| isSystem | boolean | システムテンプレートかどうか |
| usage | TemplateUsage | 使用統計 |
| createdBy | UserId | 作成者 |
| updatedBy | UserId | 更新者 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| lastUsedAt | Date? | 最終使用日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | activate | 有効化後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | deactivate | 無効化後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | updateContent | コンテンツ更新後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | updateVariables | 変数更新後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | updateChannels | チャネル更新後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | withVersion | バージョン更新後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | withTags | タグ設定後の新しいNotificationTemplateインスタンスを作成 |
| 状態変更 | withUsage | 使用統計更新後の新しいNotificationTemplateインスタンスを作成 |
| 問い合わせ | isActive | 有効かどうか |
| 問い合わせ | isSystem | システムテンプレートかどうか |
| 問い合わせ | supportsChannel | 指定チャネルに対応しているかどうか |
| 問い合わせ | supportsLocale | 指定ロケールに対応しているかどうか |
| 問い合わせ | hasVariable | 指定変数を持っているかどうか |
| 問い合わせ | canActivate | 有効化可能かどうか |
| 問い合わせ | canDeactivate | 無効化可能かどうか |
| 問い合わせ | getRequiredVariables | 必須変数一覧を取得 |
| 問い合わせ | getOptionalVariables | オプション変数一覧を取得 |
| 問い合わせ | getUsageCount | 使用回数を取得 |
| 問い合わせ | getLastUsed | 最終使用日時を取得 |
| 問い合わせ | render | 変数を適用してコンテンツをレンダリング |
| 問い合わせ | validate | テンプレートの有効性を検証 |
| 問い合わせ | validateVariables | 変数値の有効性を検証 |
| 問い合わせ | preview | プレビューコンテンツを生成 |
| ファクトリー | create | 新規テンプレート作成 |
| ファクトリー | createFromExisting | 既存テンプレートから作成 |
| ファクトリー | createSystem | システムテンプレート作成 |

### SupportTicket
**説明**: サポートチケット

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | TicketId | チケット識別子 |
| userId | UserId | ユーザー識別子 |
| subject | string | 件名 |
| description | string | 問題の詳細 |
| category | TicketCategory | チケットカテゴリ |
| priority | TicketPriority | 優先度 |
| status | TicketStatus | チケットステータス |
| assigneeId | UserId? | 担当者識別子 |
| teamId | TeamId? | 担当チーム識別子 |
| messages | TicketMessage[] | メッセージ一覧 |
| attachments | Attachment[] | 添付ファイル一覧 |
| tags | string[] | タグ一覧 |
| metadata | TicketMetadata | チケットメタデータ |
| relatedTickets | TicketId[] | 関連チケット識別子一覧 |
| resolution | Resolution? | 解決情報 |
| satisfaction | SatisfactionRating? | 満足度評価 |
| escalationLevel | number | エスカレーションレベル |
| sla | SLAInfo | SLA情報 |
| autoClosesAt | Date? | 自動クローズ予定日時 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| firstResponseAt | Date? | 初回返信日時 |
| resolvedAt | Date? | 解決日時 |
| closedAt | Date? | クローズ日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | assign | 担当者割り当て後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | unassign | 担当者解除後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | escalate | エスカレーション後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | resolve | 解決後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | close | クローズ後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | reopen | 再オープン後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | addMessage | メッセージ追加後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | addAttachment | 添付ファイル追加後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | updatePriority | 優先度更新後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | updateCategory | カテゴリ更新後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | withTags | タグ設定後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | withSatisfaction | 満足度評価後の新しいSupportTicketインスタンスを作成 |
| 状態変更 | linkRelatedTicket | 関連チケット追加後の新しいSupportTicketインスタンスを作成 |
| 問い合わせ | isOpen | オープン状態かどうか |
| 問い合わせ | isInProgress | 進行中かどうか |
| 問い合わせ | isWaitingCustomer | 顧客待ち状態かどうか |
| 問い合わせ | isResolved | 解決済みかどうか |
| 問い合わせ | isClosed | クローズ済みかどうか |
| 問い合わせ | isAssigned | 担当者が割り当てられているかどうか |
| 問い合わせ | isOverdue | 期限切れかどうか |
| 問い合わせ | needsEscalation | エスカレーションが必要かどうか |
| 問い合わせ | canAssign | 担当者を割り当て可能かどうか |
| 問い合わせ | canResolve | 解決可能かどうか |
| 問い合わせ | canClose | クローズ可能かどうか |
| 問い合わせ | canReopen | 再オープン可能かどうか |
| 問い合わせ | getAssignee | 担当者を取得 |
| 問い合わせ | getTeam | 担当チームを取得 |
| 問い合わせ | getCustomer | 顧客を取得 |
| 問い合わせ | getLatestMessage | 最新メッセージを取得 |
| 問い合わせ | getResponseTime | 応答時間を取得 |
| 問い合わせ | getResolutionTime | 解決時間を取得 |
| 問い合わせ | getMessageCount | メッセージ数を取得 |
| 問い合わせ | getSLAStatus | SLA状況を取得 |
| 問い合わせ | getTimeToSLABreach | SLA違反までの時間を取得 |
| ファクトリー | create | 新規チケット作成 |
| ファクトリー | createFromForm | フォームからチケット作成 |
| ファクトリー | createFromEmail | メールからチケット作成 |

### NotificationCampaign
**説明**: 通知キャンペーン

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | CampaignId | キャンペーン識別子 |
| name | string | キャンペーン名 |
| description | string | キャンペーン説明 |
| templateId | TemplateId | 使用テンプレート |
| targetAudience | AudienceSegment | 対象オーディエンス |
| schedule | CampaignSchedule | 配信スケジュール |
| status | CampaignStatus | キャンペーンステータス |
| channels | NotificationChannel[] | 配信チャネル一覧 |
| variables | VariableMap | 共通変数 |
| personalization | PersonalizationSettings | パーソナライゼーション設定 |
| abTest | ABTestSettings? | A/Bテスト設定 |
| analytics | CampaignAnalytics | キャンペーン分析 |
| budget | CampaignBudget? | キャンペーン予算 |
| createdBy | UserId | 作成者 |
| approvedBy | UserId? | 承認者 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| scheduledAt | Date? | 予定配信日時 |
| startedAt | Date? | 開始日時 |
| completedAt | Date? | 完了日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | start | キャンペーン開始後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | pause | キャンペーン一時停止後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | resume | キャンペーン再開後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | complete | キャンペーン完了後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | cancel | キャンペーンキャンセル後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | approve | 承認後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | withUpdatedAudience | オーディエンス更新後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | withUpdatedSchedule | スケジュール更新後の新しいNotificationCampaignインスタンスを作成 |
| 状態変更 | withAnalytics | 分析データ更新後の新しいNotificationCampaignインスタンスを作成 |
| 問い合わせ | isDraft | 下書き状態かどうか |
| 問い合わせ | isScheduled | スケジュール済みかどうか |
| 問い合わせ | isRunning | 実行中かどうか |
| 問い合わせ | isPaused | 一時停止中かどうか |
| 問い合わせ | isCompleted | 完了済みかどうか |
| 問い合わせ | isCancelled | キャンセル済みかどうか |
| 問い合わせ | isApproved | 承認済みかどうか |
| 問い合わせ | needsApproval | 承認が必要かどうか |
| 問い合わせ | canStart | 開始可能かどうか |
| 問い合わせ | canPause | 一時停止可能かどうか |
| 問い合わせ | canCancel | キャンセル可能かどうか |
| 問い合わせ | getTargetCount | 対象者数を取得 |
| 問い合わせ | getSentCount | 送信済み数を取得 |
| 問い合わせ | getDeliveryRate | 配信率を取得 |
| 問い合わせ | getOpenRate | 開封率を取得 |
| 問い合わせ | getClickRate | クリック率を取得 |
| 問い合わせ | getBudgetUsed | 使用予算を取得 |
| ファクトリー | create | 新規キャンペーン作成 |
| ファクトリー | createFromTemplate | テンプレートからキャンペーン作成 |

## 値オブジェクト

### 識別子

#### NotificationId
- value: string (UUID)

#### TemplateId
- value: string (UUID)

#### TicketId
- value: string (UUID)

#### CampaignId
- value: string (UUID)

#### TeamId
- value: string (UUID)

### 通知関連

#### NotificationType
- type: "email" | "in_app" | "push" | "sms" | "webhook" | "slack"

#### NotificationContent
- subject?: string
- body: string
- html?: string
- plainText?: string
- attachments?: Attachment[]
- metadata?: ContentMetadata

#### NotificationPriority
- level: "low" | "normal" | "high" | "urgent" | "critical"
- score: number
- description?: string

#### NotificationChannel
- type: "email" | "in_app" | "push" | "sms" | "webhook" | "slack"
- enabled: boolean
- config?: ChannelConfig
- fallback?: NotificationChannel

#### NotificationStatus
- type: "draft" | "scheduled" | "sending" | "sent" | "failed" | "cancelled" | "expired"
- message?: string
- error?: string
- attempts: number
- lastAttemptAt?: Date

#### NotificationMetadata
- category: string
- tags: string[]
- relatedResource?: ResourceReference
- templateId?: TemplateId
- source: string
- tracking: TrackingInfo

#### DeliveryStatus
- notificationId: NotificationId
- channel: NotificationChannel
- status: "pending" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "unsubscribed"
- timestamp: Date
- error?: string
- metadata?: DeliveryMetadata

#### NotificationHistory
- userId: UserId
- notifications: NotificationSummary[]
- totalCount: number
- unreadCount: number
- readCount: number
- lastReadAt?: Date

#### NotificationSummary
- id: NotificationId
- title: string
- type: NotificationType
- priority: NotificationPriority
- isRead: boolean
- sentAt: Date
- category: string

### テンプレート関連

#### TemplateString
- template: string
- variables: string[]
- syntax: "mustache" | "handlebars" | "liquid"
- compiled?: string

#### TemplateVariable
- name: string
- type: "string" | "number" | "boolean" | "date" | "url" | "email" | "json"
- required: boolean
- defaultValue?: any
- description?: string
- validation?: VariableValidation

#### VariableValidation
- pattern?: string
- minLength?: number
- maxLength?: number
- enum?: string[]

#### VariableMap
- [key: string]: any

#### TemplateMetadata
- category: string
- description: string
- version: string
- locales: string[]
- tags: string[]
- author: string

#### TemplateUsage
- totalUses: number
- lastUsedAt?: Date
- successRate: number
- averageDeliveryTime: number

#### ValidationResult
- isValid: boolean
- errors: ValidationError[]
- warnings: ValidationWarning[]

#### ValidationError
- field: string
- message: string
- code: string

#### ValidationWarning
- field: string
- message: string
- suggestion?: string

### ユーザー設定関連

#### NotificationPreferences
- userId: UserId
- globalEnabled: boolean
- email: ChannelPreference
- inApp: ChannelPreference
- push: ChannelPreference
- sms: ChannelPreference
- webhook: ChannelPreference
- categories: CategoryPreference[]
- updatedAt: Date

#### ChannelPreference
- enabled: boolean
- quietHours?: QuietHours
- frequency?: FrequencySettings
- filters?: NotificationFilter[]

#### QuietHours
- enabled: boolean
- startTime: string // HH:mm
- endTime: string // HH:mm
- timezone: string
- days: number[] // 0-6 (Sunday-Saturday)

#### FrequencySettings
- immediate: boolean
- digest: DigestSettings?
- rateLimit?: RateLimitSettings

#### DigestSettings
- enabled: boolean
- interval: "hourly" | "daily" | "weekly" | "monthly"
- time?: string // HH:mm for daily/weekly/monthly
- day?: number // 0-6 for weekly, 1-31 for monthly
- maxItems?: number

#### RateLimitSettings
- maxPerHour: number
- maxPerDay: number
- burstLimit: number

#### CategoryPreference
- category: string
- enabled: boolean
- channels: string[]
- priority?: NotificationPriority

#### NotificationFilter
- type: "include" | "exclude"
- field: string
- operator: "equals" | "contains" | "starts_with" | "regex"
- value: string

### サポートチケット関連

#### TicketCategory
- type: "technical" | "billing" | "general" | "feature_request" | "bug_report" | "account" | "security"
- description?: string
- sla?: SLAInfo

#### TicketPriority
- level: "low" | "normal" | "high" | "urgent" | "critical"
- responseTime: number // hours
- resolutionTime: number // hours

#### TicketStatus
- type: "open" | "in_progress" | "waiting_customer" | "waiting_internal" | "resolved" | "closed" | "cancelled"
- description?: string
- allowedTransitions: string[]

#### TicketMessage
- id: string
- authorId: UserId
- authorType: "customer" | "agent" | "system"
- content: string
- contentType: "text" | "html" | "markdown"
- isInternal: boolean
- attachments: Attachment[]
- mentions: UserId[]
- metadata?: MessageMetadata
- createdAt: Date
- updatedAt?: Date

#### TicketMetadata
- source: "web" | "email" | "api" | "mobile"
- ipAddress?: string
- userAgent?: string
- referrer?: string
- customFields?: CustomField[]

#### Resolution
- type: "solved" | "duplicate" | "wont_fix" | "invalid" | "works_as_designed"
- description: string
- resolvedBy: UserId
- resolvedAt: Date
- relatedTickets?: TicketId[]

#### SatisfactionRating
- score: number // 1-5
- feedback?: string
- ratedAt: Date
- anonymous: boolean

#### SLAInfo
- responseTime: number // hours
- resolutionTime: number // hours
- breached: boolean
- timeRemaining?: number // hours

### 配信設定・チャネル関連

#### ChannelConfig
- [key: string]: any

#### EmailConfig
- smtpHost: string
- smtpPort: number
- security: "none" | "tls" | "ssl"
- username: string
- password: string
- fromAddress: string
- fromName: string
- replyToAddress?: string
- bounceAddress?: string

#### PushConfig
- provider: "fcm" | "apns" | "web_push"
- apiKey: string
- appId: string
- vapidKeys?: VapidKeys
- certificatePath?: string
- sandbox?: boolean

#### VapidKeys
- publicKey: string
- privateKey: string
- subject: string

#### SMSConfig
- provider: "twilio" | "aws_sns" | "nexmo"
- apiKey: string
- apiSecret?: string
- fromNumber: string
- region?: string

#### WebhookConfig
- url: string
- method: "POST" | "PUT"
- headers?: HeaderMap
- secret?: string
- retryCount: number
- timeout: number

#### HeaderMap
- [key: string]: string

### キャンペーン・一括通知関連

#### CampaignStatus
- type: "draft" | "scheduled" | "running" | "paused" | "completed" | "failed" | "cancelled"
- progress?: number
- message?: string

#### CampaignSchedule
- type: "immediate" | "scheduled" | "recurring"
- scheduledAt?: Date
- recurrence?: RecurrenceSettings
- timezone: string

#### RecurrenceSettings
- interval: "daily" | "weekly" | "monthly"
- frequency: number
- daysOfWeek?: number[]
- dayOfMonth?: number
- endAt?: Date
- maxOccurrences?: number

#### AudienceSegment
- type: "all_users" | "user_list" | "query" | "segment" | "cohort"
- userIds?: UserId[]
- query?: UserQuery
- segmentId?: string
- estimatedSize?: number

#### UserQuery
- filters: QueryFilter[]
- sorting?: QuerySort[]
- limit?: number
- includeInactive?: boolean

#### QueryFilter
- field: string
- operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in" | "not_in"
- value: any
- caseSensitive?: boolean

#### QuerySort
- field: string
- direction: "asc" | "desc"

#### PersonalizationSettings
- enabled: boolean
- fields: PersonalizationField[]
- fallbackValues: VariableMap

#### PersonalizationField
- name: string
- source: "user_profile" | "behavior" | "custom"
- fallback?: string

#### ABTestSettings
- enabled: boolean
- variants: ABTestVariant[]
- trafficSplit: number[]
- goalMetric: "open_rate" | "click_rate" | "conversion_rate"
- duration: number // days

#### ABTestVariant
- name: string
- templateId: TemplateId
- percentage: number

#### CampaignAnalytics
- targetCount: number
- sentCount: number
- deliveredCount: number
- openedCount: number
- clickedCount: number
- unsubscribedCount: number
- bounceCount: number
- deliveryRate: number
- openRate: number
- clickRate: number
- unsubscribeRate: number
- bounceRate: number
- channelBreakdown: ChannelStats[]
- timeSeriesData: TimeSeriesPoint[]

#### ChannelStats
- channel: string
- sent: number
- delivered: number
- opened: number
- clicked: number
- bounced: number
- unsubscribed: number

#### TimeSeriesPoint
- timestamp: Date
- metric: string
- value: number

#### CampaignBudget
- maxCost: number
- currency: string
- costPerDelivery: number
- currentCost: number

### 分析・統計関連

#### NotificationAnalytics
- period: AnalyticsPeriod
- totalSent: number
- totalDelivered: number
- totalOpened: number
- totalClicked: number
- totalBounced: number
- totalUnsubscribed: number
- deliveryRate: number
- openRate: number
- clickRate: number
- bounceRate: number
- unsubscribeRate: number
- channelBreakdown: ChannelStats[]
- categoryBreakdown: CategoryStats[]
- timeDistribution: TimeDistribution[]

#### AnalyticsPeriod
- startDate: Date
- endDate: Date
- granularity: "hour" | "day" | "week" | "month"

#### CategoryStats
- category: string
- sent: number
- delivered: number
- opened: number
- clicked: number
- averageDeliveryTime: number

#### TimeDistribution
- hour: number
- count: number
- percentage: number

### その他

#### ResourceReference
- type: string
- id: string
- metadata?: any

#### Attachment
- id: string
- filename: string
- mimeType: string
- size: number
- url: string
- checksum?: string
- virusScanStatus?: "pending" | "clean" | "infected" | "unknown"

#### ContentMetadata
- encoding?: string
- language?: string
- keywords?: string[]
- classification?: string

#### TrackingInfo
- trackOpens: boolean
- trackClicks: boolean
- pixelUrl?: string
- shortLinks?: ShortLink[]

#### ShortLink
- original: string
- shortened: string
- clickCount: number

#### DeliveryMetadata
- provider?: string
- messageId?: string
- attemptCount: number
- latency?: number

#### CustomField
- name: string
- value: any
- type: string

#### MessageMetadata
- source: string
- version?: string
- contentHash?: string

## ユースケース

### createNotification
通知を作成する

- 入力: recipientId, type, title, content, priority?, channels?
- 出力: Notification
- 事前条件: 受信者が存在
- 事後条件: 通知が作成され、配信待ち状態になる

### createNotificationFromTemplate
テンプレートから通知を作成する

- 入力: templateId, recipientId, variables
- 出力: Notification
- 事前条件: テンプレートが存在、有効
- 事後条件: テンプレートから通知が作成される

### sendNotification
通知を送信する

- 入力: notificationId
- 出力: void
- 事前条件: 通知が存在、送信可能状態
- 事後条件: 通知が送信される

### scheduleNotification
通知をスケジュールする

- 入力: notificationId, scheduledAt
- 出力: void
- 事前条件: 通知が存在、未送信
- 事後条件: 通知がスケジュールされる

### cancelNotification
通知をキャンセルする

- 入力: notificationId
- 出力: void
- 事前条件: 通知が存在、キャンセル可能
- 事後条件: 通知がキャンセルされる

### retryNotification
通知を再試行する

- 入力: notificationId
- 出力: void
- 事前条件: 通知が送信失敗、再試行可能
- 事後条件: 通知が再送信される

### markNotificationAsRead
通知を既読にする

- 入力: notificationId, userId
- 出力: void
- 事前条件: 通知が存在、ユーザーが受信者
- 事後条件: 通知が既読になる

### markAllNotificationsAsRead
全通知を既読にする

- 入力: userId, categories?
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: 指定された通知が既読になる

### getNotification
通知詳細を取得する

- 入力: notificationId
- 出力: Notification
- 事前条件: 通知が存在
- 事後条件: なし（副作用なし）

### listNotifications
通知一覧を取得する

- 入力: userId, filters?, pagination?
- 出力: Notification[]
- 事前条件: ユーザーが存在
- 事後条件: なし（副作用なし）

### getUnreadNotifications
未読通知を取得する

- 入力: userId, limit?
- 出力: Notification[]
- 事前条件: ユーザーが存在
- 事後条件: なし（副作用なし）

### getNotificationHistory
通知履歴を取得する

- 入力: userId, period?, categories?
- 出力: NotificationHistory
- 事前条件: ユーザーが存在
- 事後条件: なし（副作用なし）

### createNotificationTemplate
通知テンプレートを作成する

- 入力: name, type, subject, body, channels, variables?
- 出力: NotificationTemplate
- 事前条件: なし
- 事後条件: テンプレートが作成される

### updateNotificationTemplate
通知テンプレートを更新する

- 入力: templateId, updates
- 出力: void
- 事前条件: テンプレートが存在
- 事後条件: テンプレートが更新される

### activateNotificationTemplate
通知テンプレートを有効化する

- 入力: templateId
- 出力: void
- 事前条件: テンプレートが存在、有効化可能
- 事後条件: テンプレートが有効化される

### deactivateNotificationTemplate
通知テンプレートを無効化する

- 入力: templateId
- 出力: void
- 事前条件: テンプレートが存在、無効化可能
- 事後条件: テンプレートが無効化される

### getNotificationTemplate
通知テンプレート詳細を取得する

- 入力: templateId
- 出力: NotificationTemplate
- 事前条件: テンプレートが存在
- 事後条件: なし（副作用なし）

### listNotificationTemplates
通知テンプレート一覧を取得する

- 入力: filters?, pagination?
- 出力: NotificationTemplate[]
- 事前条件: なし
- 事後条件: なし（副作用なし）

### validateNotificationTemplate
通知テンプレートを検証する

- 入力: templateId, variables?
- 出力: ValidationResult
- 事前条件: テンプレートが存在
- 事後条件: なし（副作用なし）

### previewNotificationTemplate
通知テンプレートをプレビューする

- 入力: templateId, variables
- 出力: NotificationContent
- 事前条件: テンプレートが存在
- 事後条件: なし（副作用なし）

### testNotificationTemplate
通知テンプレートをテストする

- 入力: templateId, testRecipientId, variables
- 出力: Notification
- 事前条件: テンプレートが存在、テスト受信者が存在
- 事後条件: テスト通知が送信される

### getNotificationPreferences
通知設定を取得する

- 入力: userId
- 出力: NotificationPreferences
- 事前条件: ユーザーが存在
- 事後条件: なし（副作用なし）

### updateNotificationPreferences
通知設定を更新する

- 入力: userId, preferences
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: 通知設定が更新される

### resetNotificationPreferences
通知設定をリセットする

- 入力: userId
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: 通知設定がデフォルト値にリセットされる

### enableNotificationChannel
通知チャネルを有効化する

- 入力: userId, channel
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: 指定チャネルが有効化される

### disableNotificationChannel
通知チャネルを無効化する

- 入力: userId, channel
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: 指定チャネルが無効化される

### setQuietHours
静寂時間を設定する

- 入力: userId, channel, quietHours
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: 静寂時間が設定される

### subscribeToCategory
カテゴリ通知を購読する

- 入力: userId, category, channels?
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: カテゴリ通知購読が開始される

### unsubscribeFromCategory
カテゴリ通知購読を停止する

- 入力: userId, category
- 出力: void
- 事前条件: ユーザーが存在
- 事後条件: カテゴリ通知購読が停止される

### createNotificationCampaign
通知キャンペーンを作成する

- 入力: name, templateId, targetAudience, schedule, channels
- 出力: NotificationCampaign
- 事前条件: テンプレートが存在、有効
- 事後条件: キャンペーンが作成される

### startNotificationCampaign
通知キャンペーンを開始する

- 入力: campaignId
- 出力: void
- 事前条件: キャンペーンが存在、開始可能
- 事後条件: キャンペーンが開始される

### pauseNotificationCampaign
通知キャンペーンを一時停止する

- 入力: campaignId
- 出力: void
- 事前条件: キャンペーンが実行中
- 事後条件: キャンペーンが一時停止される

### resumeNotificationCampaign
通知キャンペーンを再開する

- 入力: campaignId
- 出力: void
- 事前条件: キャンペーンが一時停止中
- 事後条件: キャンペーンが再開される

### cancelNotificationCampaign
通知キャンペーンをキャンセルする

- 入力: campaignId
- 出力: void
- 事前条件: キャンペーンが存在、キャンセル可能
- 事後条件: キャンペーンがキャンセルされる

### getNotificationCampaign
通知キャンペーン詳細を取得する

- 入力: campaignId
- 出力: NotificationCampaign
- 事前条件: キャンペーンが存在
- 事後条件: なし（副作用なし）

### getCampaignAnalytics
キャンペーン分析を取得する

- 入力: campaignId
- 出力: CampaignAnalytics
- 事前条件: キャンペーンが存在
- 事後条件: なし（副作用なし）

### sendBulkNotifications
一括通知を送信する

- 入力: templateId, recipients, variables, schedule?
- 出力: NotificationCampaign
- 事前条件: テンプレートが存在
- 事後条件: 一括通知が配信される

### createSupportTicket
サポートチケットを作成する

- 入力: userId, subject, description, category, priority?, attachments?
- 出力: SupportTicket
- 事前条件: ユーザーが存在
- 事後条件: サポートチケットが作成される

### assignSupportTicket
サポートチケットを担当者に割り当てる

- 入力: ticketId, assigneeId
- 出力: void
- 事前条件: チケットが存在、担当者が存在
- 事後条件: チケットが担当者に割り当てられる

### escalateSupportTicket
サポートチケットをエスカレーションする

- 入力: ticketId, reason?
- 出力: void
- 事前条件: チケットが存在、エスカレーション可能
- 事後条件: チケットがエスカレーションされる

### resolveSupportTicket
サポートチケットを解決する

- 入力: ticketId, resolution
- 出力: void
- 事前条件: チケットが存在、解決可能
- 事後条件: チケットが解決される

### closeSupportTicket
サポートチケットをクローズする

- 入力: ticketId
- 出力: void
- 事前条件: チケットが解決済み
- 事後条件: チケットがクローズされる

### reopenSupportTicket
サポートチケットを再オープンする

- 入力: ticketId, reason?
- 出力: void
- 事前条件: チケットがクローズ済み、再オープン可能
- 事後条件: チケットが再オープンされる

### addTicketMessage
サポートチケットにメッセージを追加する

- 入力: ticketId, authorId, content, isInternal?, attachments?
- 出力: void
- 事前条件: チケットが存在、作成者が存在
- 事後条件: メッセージがチケットに追加される

### getSupportTicket
サポートチケット詳細を取得する

- 入力: ticketId
- 出力: SupportTicket
- 事前条件: チケットが存在
- 事後条件: なし（副作用なし）

### listSupportTickets
サポートチケット一覧を取得する

- 入力: filters?, assigneeId?, userId?, pagination?
- 出力: SupportTicket[]
- 事前条件: なし
- 事後条件: なし（副作用なし）

### searchSupportTickets
サポートチケットを検索する

- 入力: query, filters?
- 出力: SupportTicket[]
- 事前条件: なし
- 事後条件: なし（副作用なし）

### sendVerificationEmail
確認メールを送信する

- 入力: userId, verificationType, callbackUrl?
- 出力: Notification
- 事前条件: ユーザーが存在
- 事後条件: 確認メールが送信される

### sendPasswordResetEmail
パスワードリセットメールを送信する

- 入力: userId, resetToken, expiresAt
- 出力: Notification
- 事前条件: ユーザーが存在
- 事後条件: リセットメールが送信される

### sendWelcomeEmail
ウェルカムメールを送信する

- 入力: userId, welcomeData?
- 出力: Notification
- 事前条件: ユーザーが作成済み
- 事後条件: ウェルカムメールが送信される

### sendPurchaseConfirmation
購入確認メールを送信する

- 入力: userId, orderId, orderDetails
- 出力: Notification
- 事前条件: 注文が完了、ユーザーが存在
- 事後条件: 購入確認メールが送信される

### sendSubscriptionReminder
サブスクリプション更新リマインダーを送信する

- 入力: userId, subscriptionId, reminderType
- 出力: Notification
- 事前条件: サブスクリプションが有効、ユーザーが存在
- 事後条件: リマインダーが送信される

### sendSecurityAlert
セキュリティアラートを送信する

- 入力: userId, alertType, alertData, urgent?
- 出力: Notification
- 事前条件: ユーザーが存在
- 事後条件: セキュリティアラートが送信される

### sendSystemMaintenanceNotice
システムメンテナンス通知を送信する

- 入力: targetAudience, maintenanceInfo, notifyBefore?
- 出力: NotificationCampaign
- 事前条件: なし
- 事後条件: メンテナンス通知が送信される

### sendContentModerationNotification
コンテンツモデレーション通知を送信する

- 入力: userId, contentId, moderationResult, reason?
- 出力: Notification
- 事前条件: ユーザーが存在、コンテンツが存在
- 事後条件: モデレーション通知が送信される

### sendPaymentNotification
支払い関連通知を送信する

- 入力: userId, paymentId, notificationType, details
- 出力: Notification
- 事前条件: ユーザーが存在、支払い情報が存在
- 事後条件: 支払い通知が送信される

### trackNotificationDelivery
通知配信状況を追跡・記録する

- 入力: notificationId, deliveryStatus
- 出力: void
- 事前条件: 通知が存在
- 事後条件: 配信状況が記録される

### handleNotificationWebhook
通知Webhookを処理する

- 入力: provider, webhookData
- 出力: void
- 事前条件: Webhookが有効
- 事後条件: Webhookイベントが処理される

### generateNotificationAnalytics
通知分析レポートを生成する

- 入力: period, filters?, groupBy?
- 出力: NotificationAnalytics
- 事前条件: なし
- 事後条件: なし（副作用なし）

### getDeliveryStatistics
配信統計を取得する

- 入力: period, channels?, categories?
- 出力: DeliveryStatistics
- 事前条件: なし
- 事後条件: なし（副作用なし）

### cleanupExpiredNotifications
期限切れ通知をクリーンアップする

- 入力: olderThan?
- 出力: number
- 事前条件: なし
- 事後条件: 期限切れ通知が削除される

### archiveOldNotifications
古い通知をアーカイブする

- 入力: olderThan, archiveLocation?
- 出力: number
- 事前条件: なし
- 事後条件: 古い通知がアーカイブされる

### configureChannelSettings
チャネル設定を構成する

- 入力: channel, config
- 出力: void
- 事前条件: なし
- 事後条件: チャネル設定が更新される

### testChannelConnection
チャネル接続をテストする

- 入力: channel, config?
- 出力: TestResult
- 事前条件: なし
- 事後条件: なし（副作用なし）

### migrateNotificationData
通知データを移行する

- 入力: sourceProvider, targetProvider, migrationConfig
- 出力: MigrationResult
- 事前条件: 移行元・移行先が有効
- 事後条件: データが移行される