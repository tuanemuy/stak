# Adminドメイン

## 概要
システム管理とモデレーションに関するドメイン

## エンティティ

### Administrator
**説明**: システム管理者

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | AdminId | 管理者識別子 |
| userId | UserId | ユーザー識別子 |
| role | AdminRole | 管理者ロール |
| permissions | Permission[] | 権限一覧 |
| departments | string[] | 所属部署一覧 |
| accessLevel | AccessLevel | アクセスレベル |
| territory | Territory? | 管轄地域 |
| specializations | string[] | 専門分野一覧 |
| preferences | AdminPreferences | 管理者設定 |
| session | AdminSession? | 現在のセッション |
| status | AdminStatus | 管理者ステータス |
| failedLoginAttempts | number | ログイン失敗回数 |
| lockedUntil | Date? | アカウントロック解除時刻 |
| requiresMFA | boolean | MFA必須かどうか |
| mfaSecret | string? | MFA秘密鍵 |
| ipWhitelist | string[] | IPホワイトリスト |
| isActive | boolean | アクティブ状態 |
| isTemporary | boolean | 一時的な管理者かどうか |
| expiresAt | Date? | 有効期限 |
| metadata | AdminMetadata | 管理者メタデータ |
| createdBy | AdminId? | 作成者 |
| approvedBy | AdminId? | 承認者 |
| lastLoginAt | Date? | 最終ログイン日時 |
| lastPasswordChangeAt | Date? | 最終パスワード変更日時 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| deactivatedAt | Date? | 非アクティブ化日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | grantPermission | 権限付与後の新しいAdministratorインスタンスを作成 |
| 状態変更 | revokePermission | 権限取消後の新しいAdministratorインスタンスを作成 |
| 状態変更 | updateRole | ロール更新後の新しいAdministratorインスタンスを作成 |
| 状態変更 | activate | アクティブ化後の新しいAdministratorインスタンスを作成 |
| 状態変更 | deactivate | 非アクティブ化後の新しいAdministratorインスタンスを作成 |
| 状態変更 | suspend | 停止後の新しいAdministratorインスタンスを作成 |
| 状態変更 | lock | ロック後の新しいAdministratorインスタンスを作成 |
| 状態変更 | unlock | ロック解除後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withAccessLevel | アクセスレベル更新後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withDepartments | 部署更新後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withTerritory | 管轄地域更新後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withPreferences | 設定更新後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withMFA | MFA設定後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withIPWhitelist | IPホワイトリスト更新後の新しいAdministratorインスタンスを作成 |
| 状態変更 | recordFailedLogin | ログイン失敗記録後の新しいAdministratorインスタンスを作成 |
| 状態変更 | resetFailedLoginAttempts | ログイン失敗回数リセット後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withSession | セッション設定後の新しいAdministratorインスタンスを作成 |
| 状態変更 | withExpiration | 有効期限設定後の新しいAdministratorインスタンスを作成 |
| 問い合わせ | hasPermission | 指定権限を持っているかどうか |
| 問い合わせ | canPerformAction | 指定アクションを実行可能かどうか |
| 問い合わせ | isActive | アクティブかどうか |
| 問い合わせ | isSuspended | 停止されているかどうか |
| 問い合わせ | isLocked | ロックされているかどうか |
| 問い合わせ | isExpired | 有効期限切れかどうか |
| 問い合わせ | isSuperAdmin | スーパー管理者かどうか |
| 問い合わせ | isModerator | モデレーターかどうか |
| 問い合わせ | isReadonly | 読み取り専用かどうか |
| 問い合わせ | requiresMFA | MFAが必要かどうか |
| 問い合わせ | canLogin | ログイン可能かどうか |
| 問い合わせ | canAccessResource | 指定リソースにアクセス可能かどうか |
| 問い合わせ | getPermissionCount | 権限数を取得 |
| 問い合わせ | getEffectivePermissions | 有効な権限一覧を取得 |
| 問い合わせ | getDepartments | 所属部署一覧を取得 |
| 問い合わせ | getTerritory | 管轄地域を取得 |
| 問い合わせ | getSpecializations | 専門分野一覧を取得 |
| 問い合わせ | getRole | ロールを取得 |
| 問い合わせ | getAccessLevel | アクセスレベルを取得 |
| 問い合わせ | getFailedLoginAttempts | ログイン失敗回数を取得 |
| 問い合わせ | getTimeSinceLastLogin | 最終ログインからの経過時間を取得 |
| 問い合わせ | getSessionInfo | セッション情報を取得 |
| ファクトリー | create | 新規管理者作成 |
| ファクトリー | createTemporary | 一時管理者作成 |
| ファクトリー | fromUser | ユーザーから管理者作成 |

### AuditLog
**説明**: 監査ログエントリ

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | AuditLogId | 監査ログ識別子 |
| actorId | UserId | 実行者識別子 |
| actorType | ActorType | 実行者タイプ |
| action | AuditAction | 監査アクション |
| resource | ResourceReference | 対象リソース |
| resourceType | string | リソースタイプ |
| details | AuditDetails | 監査詳細 |
| outcome | AuditOutcome | 実行結果 |
| severity | AuditSeverity | 重要度 |
| category | string | カテゴリ |
| tags | string[] | タグ一覧 |
| correlationId | string? | 相関ID |
| sessionId | string? | セッションID |
| transactionId | string? | トランザクションID |
| ipAddress | string | IPアドレス |
| userAgent | string | ユーザーエージェント |
| location | GeolocationInfo? | 位置情報 |
| context | AuditContext | コンテキスト情報 |
| metadata | AuditMetadata | メタデータ |
| retentionPolicy | RetentionPolicy | 保持ポリシー |
| isCompliant | boolean | コンプライアンス準拠 |
| timestamp | Date | タイムスタンプ |
| createdAt | Date | 作成日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | addDetail | 詳細情報追加後の新しいAuditLogインスタンスを作成 |
| 状態変更 | withOutcome | 実行結果設定後の新しいAuditLogインスタンスを作成 |
| 状態変更 | withSeverity | 重要度設定後の新しいAuditLogインスタンスを作成 |
| 状態変更 | withTags | タグ設定後の新しいAuditLogインスタンスを作成 |
| 状態変更 | withContext | コンテキスト設定後の新しいAuditLogインスタンスを作成 |
| 状態変更 | withCorrelation | 相関情報設定後の新しいAuditLogインスタンスを作成 |
| 状態変更 | withLocation | 位置情報設定後の新しいAuditLogインスタンスを作成 |
| 状態変更 | markCompliant | コンプライアンス準拠設定後の新しいAuditLogインスタンスを作成 |
| 問い合わせ | isSuccess | 成功したかどうか |
| 問い合わせ | isFailure | 失敗したかどうか |
| 問い合わせ | isCritical | 重要かどうか |
| 問い合わせ | isSecurityRelated | セキュリティ関連かどうか |
| 問い合わせ | isCompliant | コンプライアンス準拠かどうか |
| 問い合わせ | getActor | 実行者を取得 |
| 問い合わせ | getResource | 対象リソースを取得 |
| 問い合わせ | getDetails | 詳細情報を取得 |
| 問い合わせ | getSeverityLevel | 重要度レベルを取得 |
| 問い合わせ | getCategory | カテゴリを取得 |
| 問い合わせ | getTags | タグ一覧を取得 |
| 問い合わせ | getContext | コンテキストを取得 |
| 問い合わせ | getTimestamp | タイムスタンプを取得 |
| ファクトリー | create | 新規監査ログ作成 |
| ファクトリー | createSystemLog | システム監査ログ作成 |
| ファクトリー | createSecurityLog | セキュリティ監査ログ作成 |

### SystemConfiguration
**説明**: システム設定

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | ConfigId | 設定識別子 |
| category | ConfigCategory | 設定カテゴリ |
| key | string | 設定キー |
| value | ConfigValue | 設定値 |
| defaultValue | ConfigValue | デフォルト値 |
| dataType | DataType | データ型 |
| name | string | 設定名 |
| description | string | 設定説明 |
| validation | ValidationRule[] | バリデーションルール一覧 |
| constraints | ConfigConstraint[] | 制約一覧 |
| dependencies | ConfigDependency[] | 依存関係一覧 |
| scope | ConfigScope | 適用範囲 |
| environment | Environment | 環境 |
| isSystem | boolean | システム設定かどうか |
| isEncrypted | boolean | 暗号化されているかどうか |
| isReadonly | boolean | 読み取り専用かどうか |
| isRequired | boolean | 必須かどうか |
| isAdvanced | boolean | 高度な設定かどうか |
| isDeprecated | boolean | 廃止予定かどうか |
| version | string | バージョン |
| history | ConfigHistory[] | 変更履歴 |
| tags | string[] | タグ一覧 |
| metadata | ConfigMetadata | メタデータ |
| updatedBy | AdminId | 更新者 |
| approvedBy | AdminId? | 承認者 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| effectiveFrom | Date? | 有効開始日時 |
| effectiveUntil | Date? | 有効終了日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | updateValue | 値更新後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | encrypt | 暗号化後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | decrypt | 復号化後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | validate | バリデーション後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | approve | 承認後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | deprecate | 廃止設定後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | withConstraints | 制約設定後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | withDependencies | 依存関係設定後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | withScope | 適用範囲設定後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | withHistory | 変更履歴追加後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | withTags | タグ設定後の新しいSystemConfigurationインスタンスを作成 |
| 状態変更 | withEffectivePeriod | 有効期間設定後の新しいSystemConfigurationインスタンスを作成 |
| 問い合わせ | isValid | 有効な設定値かどうか |
| 問い合わせ | isEncrypted | 暗号化されているかどうか |
| 問い合わせ | isSystem | システム設定かどうか |
| 問い合わせ | isReadonly | 読み取り専用かどうか |
| 問い合わせ | isRequired | 必須かどうか |
| 問い合わせ | isDeprecated | 廃止予定かどうか |
| 問い合わせ | isEffective | 現在有効かどうか |
| 問い合わせ | hasDefaultValue | デフォルト値があるかどうか |
| 問い合わせ | canUpdate | 更新可能かどうか |
| 問い合わせ | canDelete | 削除可能かどうか |
| 問い合わせ | getValue | 設定値を取得 |
| 問い合わせ | getDefaultValue | デフォルト値を取得 |
| 問い合わせ | getEffectiveValue | 有効な値を取得 |
| 問い合わせ | getDataType | データ型を取得 |
| 問い合わせ | getCategory | カテゴリを取得 |
| 問い合わせ | getValidationRules | バリデーションルール一覧を取得 |
| 問い合わせ | getConstraints | 制約一覧を取得 |
| 問い合わせ | getDependencies | 依存関係一覧を取得 |
| 問い合わせ | getHistory | 変更履歴を取得 |
| 問い合わせ | getLastUpdater | 最終更新者を取得 |
| ファクトリー | create | 新規システム設定作成 |
| ファクトリー | createDefault | デフォルト設定作成 |
| ファクトリー | createFromTemplate | テンプレートから設定作成 |

### ModerationCase
**説明**: モデレーション案件

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | ModerationCaseId | モデレーション案件識別子 |
| type | ModerationType | モデレーションタイプ |
| resourceId | string | 対象リソース識別子 |
| resourceType | ResourceType | リソースタイプ |
| reportId | ReportId? | 報告識別子 |
| priority | ModerationPriority | 優先度 |
| severity | ModerationSeverity | 重要度 |
| status | ModerationStatus | ステータス |
| assigneeId | AdminId? | 担当者識別子 |
| reviewerId | AdminId? | レビュー担当者識別子 |
| category | ModerationCategory | カテゴリ |
| subcategory | string? | サブカテゴリ |
| flags | ModerationFlag[] | フラグ一覧 |
| content | ModerationContent | モデレーション対象コンテンツ |
| context | ModerationContext | コンテキスト情報 |
| decision | ModerationDecision? | モデレーション決定 |
| actions | ModerationAction[] | 実行されたアクション一覧 |
| appeals | Appeal[] | 異議申し立て一覧 |
| reviewHistory | Review[] | レビュー履歴 |
| notes | ModerationNote[] | ノート一覧 |
| evidence | Evidence[] | 証拠一覧 |
| timeline | ModerationEvent[] | タイムライン |
| metadata | ModerationMetadata | メタデータ |
| sla | SLAInfo | SLA情報 |
| escalationLevel | number | エスカレーションレベル |
| isUrgent | boolean | 緊急案件かどうか |
| isAutomated | boolean | 自動処理案件かどうか |
| isAppealed | boolean | 異議申し立てされているかどうか |
| requiresManualReview | boolean | 手動レビューが必要かどうか |
| createdBy | UserId? | 作成者（報告者） |
| createdAt | Date | 作成日時 |
| assignedAt | Date? | 割り当て日時 |
| reviewedAt | Date? | レビュー日時 |
| resolvedAt | Date? | 解決日時 |
| escalatedAt | Date? | エスカレーション日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | assign | 担当者割り当て後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | escalate | エスカレーション後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | approve | 承認後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | reject | 却下後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | suspend | 一時停止後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | resolve | 解決後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | reopen | 再オープン後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | addNote | ノート追加後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | addEvidence | 証拠追加後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | addFlag | フラグ追加後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | removeFlag | フラグ削除後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | updatePriority | 優先度更新後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | addAppeal | 異議申し立て追加後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | recordAction | アクション記録後の新しいModerationCaseインスタンスを作成 |
| 状態変更 | withDecision | モデレーション決定設定後の新しいModerationCaseインスタンスを作成 |
| 問い合わせ | isPending | 保留中かどうか |
| 問い合わせ | isAssigned | 担当者が割り当てられているかどうか |
| 問い合わせ | isInReview | レビュー中かどうか |
| 問い合わせ | isResolved | 解決済みかどうか |
| 問い合わせ | isEscalated | エスカレーション済みかどうか |
| 問い合わせ | isOverdue | 期限切れかどうか |
| 問い合わせ | isUrgent | 緊急案件かどうか |
| 問い合わせ | hasAppeals | 異議申し立てがあるかどうか |
| 問い合わせ | requiresAction | アクションが必要かどうか |
| 問い合わせ | canAssign | 割り当て可能かどうか |
| 問い合わせ | canEscalate | エスカレーション可能かどうか |
| 問い合わせ | canResolve | 解決可能かどうか |
| 問い合わせ | canAppeal | 異議申し立て可能かどうか |
| 問い合わせ | getAssignee | 担当者を取得 |
| 問い合わせ | getReviewer | レビュー担当者を取得 |
| 問い合わせ | getContent | 対象コンテンツを取得 |
| 問い合わせ | getDecision | モデレーション決定を取得 |
| 問い合わせ | getActions | 実行済みアクション一覧を取得 |
| 問い合わせ | getAppeals | 異議申し立て一覧を取得 |
| 問い合わせ | getEvidence | 証拠一覧を取得 |
| 問い合わせ | getNotes | ノート一覧を取得 |
| 問い合わせ | getProcessingTime | 処理時間を取得 |
| 問い合わせ | getTimeToResolution | 解決までの時間を取得 |
| 問い合わせ | getSLAStatus | SLA状況を取得 |
| ファクトリー | create | 新規モデレーション案件作成 |
| ファクトリー | createFromReport | 報告からモデレーション案件作成 |
| ファクトリー | createAutomatic | 自動モデレーション案件作成 |

## 値オブジェクト

### 識別子

#### AdminId
- value: string (UUID)

#### AuditLogId
- value: string (UUID)

#### ConfigId
- value: string (UUID)

#### ModerationCaseId
- value: string (UUID)

#### ReportId
- value: string (UUID)

### 管理者関連

#### AdminRole
- type: "super_admin" | "admin" | "moderator" | "support" | "analyst" | "readonly"
- level: number
- permissions: string[]
- description: string

#### AdminStatus
- status: "active" | "inactive" | "suspended" | "locked" | "pending_approval"
- reason?: string
- lockedUntil?: Date

#### Permission
- resource: string
- action: string
- scope?: string
- conditions?: PermissionCondition[]

#### PermissionCondition
- type: "time" | "location" | "resource_owner" | "approval_required"
- value: any

#### AccessLevel
- level: "system" | "organization" | "department" | "team" | "limited"
- restrictions: string[]
- timeConstraints?: TimeConstraint[]

#### Territory
- region: string
- countries: string[]
- timezones: string[]
- languages: string[]

#### AdminPreferences
- language: string
- timezone: string
- theme: "light" | "dark" | "auto"
- notifications: NotificationPreference[]
- dashboard: DashboardPreference

#### AdminSession
- sessionId: string
- ipAddress: string
- userAgent: string
- location?: GeolocationInfo
- startedAt: Date
- lastActiveAt: Date
- expiresAt: Date

#### AdminMetadata
- source: "internal" | "external" | "api" | "bulk_import"
- tags: string[]
- customFields: CustomField[]
- notes?: string

### 監査・ログ関連

#### ActorType
- type: "admin" | "user" | "system" | "api" | "service" | "anonymous"

#### AuditAction
- type: "create" | "read" | "update" | "delete" | "login" | "logout" | "approve" | "reject" | "suspend" | "restore" | "export" | "import"
- category: string
- subcategory?: string

#### AuditOutcome
- result: "success" | "failure" | "partial" | "cancelled"
- errorCode?: string
- message?: string

#### AuditSeverity
- level: "critical" | "high" | "medium" | "low" | "info"
- score: number

#### AuditDetails
- before?: any
- after?: any
- changes: ChangeDetail[]
- metadata: AuditMetadataFields

#### ChangeDetail
- field: string
- oldValue: any
- newValue: any
- changeType: "added" | "removed" | "modified"

#### AuditContext
- service: string
- version: string
- environment: string
- requestId?: string
- feature?: string

#### AuditMetadata
- source: string
- version: string
- schemaVersion: string
- compliance: ComplianceInfo[]

#### AuditMetadataFields
- [key: string]: any

#### GeolocationInfo
- country: string
- region: string
- city: string
- coordinates?: Coordinates

#### Coordinates
- latitude: number
- longitude: number

#### RetentionPolicy
- period: number // days
- archiveAfter: number // days
- deleteAfter: number // days
- isImmutable: boolean

### システム設定関連

#### ConfigCategory
- type: "security" | "performance" | "features" | "integrations" | "limits" | "notifications" | "ui" | "api" | "billing"

#### ConfigValue
- value: any
- encrypt?: boolean
- validate(): boolean
- format(): string

#### DataType
- type: "string" | "number" | "boolean" | "json" | "array" | "date" | "url" | "email" | "password"

#### ValidationRule
- type: "required" | "min" | "max" | "pattern" | "enum" | "custom"
- value: any
- message: string

#### ConfigConstraint
- type: "immutable" | "requires_approval" | "environment_specific" | "deprecated"
- description: string

#### ConfigDependency
- configKey: string
- relationship: "requires" | "excludes" | "implies"
- condition?: any

#### ConfigScope
- scope: "global" | "organization" | "user" | "feature" | "environment"
- targets?: string[]

#### Environment
- name: string
- type: "production" | "staging" | "development" | "test"
- isActive: boolean

#### ConfigHistory
- version: string
- value: ConfigValue
- updatedBy: AdminId
- updatedAt: Date
- reason?: string

#### ConfigMetadata
- source: string
- lastValidated: Date?
- validationErrors: string[]
- migrationNotes?: string

### モデレーション関連

#### ModerationType
- type: "content_review" | "user_report" | "automated_flag" | "manual_review" | "appeal_review"

#### ModerationPriority
- level: "low" | "normal" | "high" | "urgent" | "critical"
- score: number
- slaHours: number

#### ModerationSeverity
- level: "minor" | "moderate" | "serious" | "severe" | "extreme"
- riskScore: number

#### ModerationStatus
- status: "pending" | "assigned" | "reviewing" | "escalated" | "approved" | "rejected" | "resolved" | "appealed"
- reviewedBy?: AdminId
- reviewedAt?: Date
- notes?: string

#### ModerationCategory
- category: "spam" | "harassment" | "inappropriate_content" | "copyright" | "fraud" | "security" | "policy_violation" | "other"
- subcategories: string[]

#### ModerationFlag
- type: string
- severity: ModerationSeverity
- autoGenerated: boolean
- confidence: number

#### ModerationContent
- title?: string
- description?: string
- media?: MediaInfo[]
- metadata: ContentMetadata
- hash?: string

#### MediaInfo
- type: "image" | "video" | "audio" | "document"
- url: string
- size: number
- hash: string

#### ContentMetadata
- [key: string]: any

#### ModerationContext
- source: string
- userContext: UserContextInfo
- reportContext?: ReportContextInfo
- automaticFlags: AutomaticFlag[]

#### UserContextInfo
- accountAge: number
- trustScore: number
- violationHistory: ViolationSummary
- activityLevel: "low" | "normal" | "high"

#### ReportContextInfo
- reporterTrustScore: number
- reporterHistory: ReporterHistory
- reportDetails: string

#### AutomaticFlag
- type: string
- confidence: number
- source: "ml_model" | "rule_engine" | "external_service"

#### ModerationDecision
- decision: "approve" | "reject" | "restrict" | "escalate" | "require_changes"
- reason: string
- confidence: number
- reviewedBy: AdminId
- reviewedAt: Date
- appealable: boolean

#### ModerationAction
- action: "content_removal" | "user_warning" | "user_suspension" | "account_ban" | "content_restriction" | "no_action"
- duration?: number
- reason: string
- executedBy: AdminId
- executedAt: Date
- reversible: boolean

#### Appeal
- id: string
- reason: string
- evidence: Evidence[]
- submittedBy: UserId
- submittedAt: Date
- status: AppealStatus
- reviewedBy?: AdminId

#### AppealStatus
- status: "pending" | "under_review" | "approved" | "rejected" | "cancelled"
- decision?: string
- decidedAt?: Date

#### Review
- reviewerId: AdminId
- decision: ModerationDecision
- timeSpent: number
- notes?: string
- reviewedAt: Date

#### ModerationNote
- id: string
- content: string
- type: "internal" | "public"
- createdBy: AdminId
- createdAt: Date
- isHighlighted: boolean

#### Evidence
- type: "screenshot" | "url" | "text" | "file" | "log_entry"
- content: string
- metadata?: EvidenceMetadata
- verificationStatus?: "pending" | "verified" | "invalid"

#### EvidenceMetadata
- source?: string
- timestamp?: Date
- hash?: string
- [key: string]: any

#### ModerationEvent
- type: "created" | "assigned" | "reviewed" | "escalated" | "resolved" | "appealed"
- actorId: AdminId
- timestamp: Date
- details?: any

#### ModerationMetadata
- autoModerationScore?: number
- riskFactors: string[]
- similarCases: string[]
- complianceNotes?: string

#### SLAInfo
- responseTime: number // hours
- resolutionTime: number // hours
- breached: boolean
- timeRemaining?: number // hours

### 報告・アラート関連

#### ViolationReport
- id: string
- reportedResourceId: string
- reportedResourceType: string
- reporterId: UserId
- reason: ViolationReason
- description: string
- evidence: Evidence[]
- status: ReportStatus
- priority: ReportPriority
- createdAt: Date

#### ViolationReason
- type: "spam" | "inappropriate_content" | "copyright" | "harassment" | "fraud" | "impersonation" | "privacy_violation" | "other"
- subcategory?: string

#### ReportStatus
- status: "open" | "investigating" | "resolved" | "dismissed" | "duplicate" | "invalid"
- resolvedBy?: AdminId
- resolution?: string
- resolvedAt?: Date

#### ReportPriority
- level: "low" | "normal" | "high" | "urgent"
- autoEscalate: boolean

#### SystemAlert
- id: string
- type: AlertType
- severity: AlertSeverity
- title: string
- description: string
- source: string
- category: AlertCategory
- tags: string[]
- correlationId?: string
- acknowledged: boolean
- acknowledgedBy?: AdminId
- acknowledgedAt?: Date
- resolvedBy?: AdminId
- resolvedAt?: Date
- createdAt: Date

#### AlertType
- type: "security" | "performance" | "error" | "warning" | "info" | "compliance" | "business"

#### AlertSeverity
- level: "critical" | "high" | "medium" | "low" | "info"
- escalationMinutes: number

#### AlertCategory
- category: "system" | "application" | "security" | "infrastructure" | "user_activity" | "business_metrics"

### システム監視・統計関連

#### SystemMetrics
- timestamp: Date
- userCount: number
- activeUsers: number
- projectCount: number
- pageViewsToday: number
- apiRequests: number
- revenue: Money
- storageUsed: number
- bandwidthUsed: number
- errorRate: number
- responseTime: number

#### UserStatistics
- period: StatsPeriod
- totalUsers: number
- activeUsers: number
- newUsers: number
- suspendedUsers: number
- deletedUsers: number
- usersByPlan: PlanStatistics[]
- usersByRegion: RegionStatistics[]
- churnRate: number

#### StatsPeriod
- start: Date
- end: Date
- granularity: "hour" | "day" | "week" | "month"

#### PlanStatistics
- planName: string
- planType: string
- userCount: number
- revenue: Money
- averageUsage: number

#### RegionStatistics
- region: string
- userCount: number
- activeUsers: number
- revenue: Money

#### SystemHealth
- status: "healthy" | "degraded" | "warning" | "critical" | "maintenance"
- components: ComponentHealth[]
- uptime: number
- uptimePercentage: number
- lastChecked: Date
- issues: HealthIssue[]

#### ComponentHealth
- name: string
- type: "service" | "database" | "cache" | "queue" | "storage"
- status: "operational" | "degraded" | "partial_outage" | "major_outage" | "maintenance"
- responseTime?: number
- errorRate?: number
- lastChecked: Date
- dependencies: string[]

#### HealthIssue
- component: string
- issue: string
- severity: "minor" | "major" | "critical"
- startedAt: Date
- resolvedAt?: Date

#### ApiUsage
- period: StatsPeriod
- endpoint: string
- method: string
- calls: number
- successfulCalls: number
- errors: number
- avgResponseTime: number
- p95ResponseTime: number
- uniqueUsers: number

#### UserActivity
- userId: UserId
- sessionId?: string
- action: string
- resource?: string
- resourceType?: string
- outcome: "success" | "failure" | "timeout"
- timestamp: Date
- ipAddress: string
- userAgent: string
- location?: GeolocationInfo
- duration?: number

#### ErrorLog
- id: string
- level: "error" | "warning" | "info" | "debug"
- message: string
- stack?: string
- context: ErrorContext
- tags: string[]
- userId?: UserId
- sessionId?: string
- requestId?: string
- timestamp: Date
- resolved: boolean

#### ErrorContext
- service: string
- version: string
- environment: string
- [key: string]: any

### バックアップ・メンテナンス関連

#### BackupInfo
- id: string
- type: "full" | "incremental" | "differential"
- scope: "system" | "database" | "files" | "configuration"
- size: number
- compressedSize: number
- status: "scheduled" | "in_progress" | "completed" | "failed" | "cancelled"
- location: string
- encryption: EncryptionInfo
- retention: RetentionInfo
- verification: BackupVerification
- createdAt: Date
- completedAt?: Date

#### EncryptionInfo
- encrypted: boolean
- algorithm?: string
- keyId?: string

#### RetentionInfo
- keepDays: number
- archiveDays?: number
- deleteAfter: Date

#### BackupVerification
- verified: boolean
- verificationMethod: "checksum" | "test_restore" | "integrity_check"
- verifiedAt?: Date

#### MaintenanceWindow
- id: string
- title: string
- description: string
- type: "scheduled" | "emergency" | "planned"
- impact: "no_impact" | "low" | "medium" | "high" | "outage"
- services: string[]
- scheduledStart: Date
- scheduledEnd: Date
- actualStart?: Date
- actualEnd?: Date
- status: "scheduled" | "in_progress" | "completed" | "cancelled" | "failed"
- notifications: MaintenanceNotification[]
- updates: MaintenanceUpdate[]

#### MaintenanceNotification
- type: "advance_notice" | "start" | "update" | "completion"
- sentAt: Date
- recipients: string[]

#### MaintenanceUpdate
- message: string
- updatedBy: AdminId
- updatedAt: Date

### 機能フラグ・設定関連

#### FeatureFlag
- name: string
- key: string
- enabled: boolean
- description: string
- type: "boolean" | "multivariate" | "percentage"
- rolloutPercentage?: number
- variants?: FlagVariant[]
- conditions?: FlagCondition[]
- environment: string
- createdBy: AdminId
- createdAt: Date
- updatedAt: Date

#### FlagVariant
- name: string
- value: any
- weight: number
- description?: string

#### FlagCondition
- type: "user_id" | "user_role" | "plan" | "country" | "custom_attribute"
- operator: "equals" | "not_equals" | "in" | "not_in" | "greater_than" | "less_than" | "contains"
- value: any

### レポート関連

#### AdminReport
- id: string
- type: ReportType
- title: string
- description: string
- data: ReportData
- format: "json" | "csv" | "pdf" | "excel"
- filters: ReportFilter[]
- schedule?: ReportSchedule
- recipients: string[]
- generatedBy: AdminId
- generatedAt: Date
- status: "generating" | "completed" | "failed"

#### ReportType
- type: "user_activity" | "content_moderation" | "system_performance" | "revenue" | "security" | "compliance" | "usage_analytics"

#### ReportData
- summary: ReportSummary
- details: any[]
- charts?: ChartData[]
- metadata: ReportMetadata

#### ReportSummary
- [key: string]: any

#### ReportMetadata
- generationTime: number
- recordCount: number
- filters: ReportFilter[]
- version: string

#### ReportFilter
- field: string
- operator: string
- value: any

#### ReportSchedule
- frequency: "daily" | "weekly" | "monthly" | "quarterly"
- time?: string
- day?: number
- enabled: boolean

#### ChartData
- type: "line" | "bar" | "pie" | "table" | "scatter" | "heatmap"
- title: string
- data: any[]
- config: ChartConfig

#### ChartConfig
- xAxis?: string
- yAxis?: string
- groupBy?: string
- colors?: string[]
- [key: string]: any

### その他

#### ResourceType
- type: "user" | "project" | "page" | "component" | "template" | "review" | "comment" | "marketplace_item"

#### ResourceReference
- type: string
- id: string
- metadata?: any

#### TimeConstraint
- startTime: string
- endTime: string
- days: number[]
- timezone: string

#### NotificationPreference
- type: string
- enabled: boolean
- channels: string[]

#### DashboardPreference
- layout: string
- widgets: string[]
- refreshInterval: number

#### CustomField
- name: string
- value: any
- type: string

#### ComplianceInfo
- standard: string
- requirement: string
- status: "compliant" | "non_compliant" | "partial"

#### ViolationSummary
- totalViolations: number
- recentViolations: number
- severity: "low" | "medium" | "high"

#### ReporterHistory
- totalReports: number
- validReports: number
- accuracy: number
- trustScore: number

## ユースケース

### createAdministrator
管理者を作成する

- 入力: userId, role, accessLevel, permissions?
- 出力: Administrator
- 事前条件: 上級管理者権限がある、ユーザーが存在
- 事後条件: 新しい管理者が作成される

### updateAdministratorRole
管理者ロールを更新する

- 入力: adminId, newRole
- 出力: void
- 事前条件: 管理者が存在、上級管理者権限がある
- 事後条件: 管理者ロールが更新される

### grantPermission
管理者に権限を付与する

- 入力: adminId, permission
- 出力: void
- 事前条件: 管理者が存在、権限付与権限がある
- 事後条件: 権限が付与される

### revokePermission
管理者から権限を取り消す

- 入力: adminId, permission
- 出力: void
- 事前条件: 管理者が存在、権限取り消し権限がある
- 事後条件: 権限が取り消される

### deactivateAdministrator
管理者を非アクティブにする

- 入力: adminId, reason?
- 出力: void
- 事前条件: 管理者が存在、上級管理者権限がある
- 事後条件: 管理者が非アクティブになる

### getSystemMetrics
システムメトリクスを取得する

- 入力: period?, metrics?
- 出力: SystemMetrics
- 事前条件: 管理者権限がある
- 事後条件: なし（副作用なし）

### getUserStatistics
ユーザー統計を取得する

- 入力: period?, groupBy?
- 出力: UserStatistics
- 事前条件: 管理者権限がある
- 事後条件: なし（副作用なし）

### searchUsers
ユーザーを検索する

- 入力: query, filters?, pagination?
- 出力: User[]
- 事前条件: 管理者権限がある
- 事後条件: なし（副作用なし）

### getUserDetails
ユーザー詳細を取得する

- 入力: userId
- 出力: UserDetails
- 事前条件: ユーザーが存在、管理者権限がある
- 事後条件: なし（副作用なし）

### getUserActivity
ユーザーアクティビティを取得する

- 入力: userId, period?, activityTypes?
- 出力: UserActivity[]
- 事前条件: ユーザーが存在、管理者権限がある
- 事後条件: なし（副作用なし）

### suspendUser
ユーザーを停止する

- 入力: userId, reason, duration?
- 出力: void
- 事前条件: ユーザーが存在、ユーザー管理権限がある
- 事後条件: ユーザーが停止される、通知が送信される

### reactivateUser
ユーザーを再アクティブ化する

- 入力: userId, reason?
- 出力: void
- 事前条件: ユーザーが停止中、ユーザー管理権限がある
- 事後条件: ユーザーが再アクティブ化される

### banUser
ユーザーをBANする

- 入力: userId, reason, permanent?
- 出力: void
- 事前条件: ユーザーが存在、BAN権限がある
- 事後条件: ユーザーがBANされる、関連コンテンツが制限される

### updateUserRole
ユーザーロールを更新する

- 入力: userId, newRole, reason?
- 出力: void
- 事前条件: ユーザーが存在、ロール管理権限がある
- 事後条件: ユーザーロールが更新される

### impersonateUser
ユーザーになりすます

- 入力: userId, reason, duration?
- 出力: Session
- 事前条件: ユーザーが存在、なりすまし権限がある
- 事後条件: なりすましセッションが作成される、監査ログが記録される

### createModerationCase
モデレーション案件を作成する

- 入力: resourceId, resourceType, type, priority?
- 出力: ModerationCase
- 事前条件: リソースが存在
- 事後条件: モデレーション案件が作成される

### assignModerationCase
モデレーション案件を担当者に割り当てる

- 入力: caseId, assigneeId
- 出力: void
- 事前条件: 案件が存在、担当者が存在、割り当て権限がある
- 事後条件: 案件が担当者に割り当てられる

### reviewModerationCase
モデレーション案件をレビューする

- 入力: caseId, decision, notes?, actions?
- 出力: void
- 事前条件: 案件が存在、レビュー権限がある
- 事後条件: レビュー決定が記録される、必要なアクションが実行される

### escalateModerationCase
モデレーション案件をエスカレーションする

- 入力: caseId, reason, escalationLevel?
- 出力: void
- 事前条件: 案件が存在、エスカレーション可能
- 事後条件: 案件がエスカレーションされる

### approveModerationCase
モデレーション案件を承認する

- 入力: caseId, feedback?, actions?
- 出力: void
- 事前条件: 案件が存在、承認権限がある
- 事後条件: 案件が承認される、関連コンテンツが公開される

### rejectModerationCase
モデレーション案件を却下する

- 入力: caseId, reason, actions?
- 出力: void
- 事前条件: 案件が存在、却下権限がある
- 事後条件: 案件が却下される、関連コンテンツが制限される

### getModerationQueue
モデレーションキューを取得する

- 入力: filters?, assigneeId?, priority?, pagination?
- 出力: ModerationCase[]
- 事前条件: モデレーター権限がある
- 事後条件: なし（副作用なし）

### createViolationReport
違反報告を作成する

- 入力: resourceId, resourceType, reason, description, evidence?
- 出力: ViolationReport
- 事前条件: リソースが存在
- 事後条件: 違反報告が作成される、モデレーション案件が自動生成される可能性がある

### processViolationReport
違反報告を処理する

- 入力: reportId, decision, resolution?, actions?
- 出力: void
- 事前条件: 報告が存在、処理権限がある
- 事後条件: 報告が処理される、必要なアクションが実行される

### dismissViolationReport
違反報告を却下する

- 入力: reportId, reason
- 出力: void
- 事前条件: 報告が存在、処理権限がある
- 事後条件: 報告が却下される

### createAuditLog
監査ログを作成する

- 入力: actorId, action, resource, details, severity?
- 出力: AuditLog
- 事前条件: なし
- 事後条件: 監査ログが記録される

### getAuditLogs
監査ログを取得する

- 入力: filters?, period?, actorIds?, actions?, pagination?
- 出力: AuditLog[]
- 事前条件: 監査ログ閲覧権限がある
- 事後条件: なし（副作用なし）

### analyzeAuditLogs
監査ログを分析する

- 入力: period?, analysisType, filters?
- 出力: AuditAnalysis
- 事前条件: 監査分析権限がある
- 事後条件: なし（副作用なし）

### exportAuditLogs
監査ログをエクスポートする

- 入力: filters?, format, period?
- 出力: ExportData
- 事前条件: 監査エクスポート権限がある
- 事後条件: なし（副作用なし）

### getSystemConfiguration
システム設定を取得する

- 入力: category?, key?, environment?
- 出力: SystemConfiguration[]
- 事前条件: 設定閲覧権限がある
- 事後条件: なし（副作用なし）

### updateSystemConfiguration
システム設定を更新する

- 入力: configId, value, reason?
- 出力: void
- 事前条件: 設定が存在、設定更新権限がある
- 事後条件: 設定が更新される、変更履歴が記録される

### createSystemConfiguration
システム設定を作成する

- 入力: category, key, value, dataType, description
- 出力: SystemConfiguration
- 事前条件: 設定作成権限がある、キーが一意
- 事後条件: 新しい設定が作成される

### deleteSystemConfiguration
システム設定を削除する

- 入力: configId, reason
- 出力: void
- 事前条件: 設定が存在、削除可能、設定削除権限がある
- 事後条件: 設定が削除される

### validateSystemConfiguration
システム設定を検証する

- 入力: configId?, category?
- 出力: ValidationResult[]
- 事前条件: 設定検証権限がある
- 事後条件: なし（副作用なし）

### monitorSystemHealth
システムヘルスを監視する

- 入力: components?, detailed?
- 出力: SystemHealth
- 事前条件: システム監視権限がある
- 事後条件: なし（副作用なし）

### getSystemAlerts
システムアラートを取得する

- 入力: severity?, category?, acknowledged?, pagination?
- 出力: SystemAlert[]
- 事前条件: アラート閲覧権限がある
- 事後条件: なし（副作用なし）

### createSystemAlert
システムアラートを作成する

- 入力: type, severity, title, description, source
- 出力: SystemAlert
- 事前条件: アラート作成権限がある
- 事後条件: アラートが作成される、必要に応じて通知が送信される

### acknowledgeAlert
アラートを確認する

- 入力: alertId, notes?
- 出力: void
- 事前条件: アラートが存在、確認権限がある
- 事後条件: アラートが確認済みになる

### resolveAlert
アラートを解決する

- 入力: alertId, resolution, actions?
- 出力: void
- 事前条件: アラートが存在、解決権限がある
- 事後条件: アラートが解決済みになる

### getErrorLogs
エラーログを取得する

- 入力: level?, service?, period?, resolved?, pagination?
- 出力: ErrorLog[]
- 事前条件: ログ閲覧権限がある
- 事後条件: なし（副作用なし）

### resolveErrorLog
エラーログを解決済みにする

- 入力: errorLogId, resolution?
- 出力: void
- 事前条件: エラーログが存在、解決権限がある
- 事後条件: エラーログが解決済みになる

### createBackup
バックアップを作成する

- 入力: type, scope, location?, encryption?
- 出力: BackupInfo
- 事前条件: バックアップ作成権限がある
- 事後条件: バックアップ処理が開始される

### restoreBackup
バックアップを復元する

- 入力: backupId, targetEnvironment?, options?
- 出力: void
- 事前条件: バックアップが存在、復元権限がある
- 事後条件: 復元処理が開始される

### verifyBackup
バックアップを検証する

- 入力: backupId, verificationMethod?
- 出力: BackupVerification
- 事前条件: バックアップが存在、検証権限がある
- 事後条件: バックアップの整合性が検証される

### scheduleMaintenanceWindow
メンテナンスウィンドウをスケジュールする

- 入力: title, description, scheduledStart, scheduledEnd, services?
- 出力: MaintenanceWindow
- 事前条件: メンテナンス管理権限がある
- 事後条件: メンテナンスがスケジュールされる、通知が送信される

### startMaintenance
メンテナンスを開始する

- 入力: maintenanceId
- 出力: void
- 事前条件: メンテナンスがスケジュール済み、開始権限がある
- 事後条件: メンテナンスが開始される、ステータスが更新される

### completeMaintenance
メンテナンスを完了する

- 入力: maintenanceId, summary?
- 出力: void
- 事前条件: メンテナンスが進行中、完了権限がある
- 事後条件: メンテナンスが完了される、通知が送信される

### createFeatureFlag
機能フラグを作成する

- 入力: name, description, type, defaultValue, conditions?
- 出力: FeatureFlag
- 事前条件: フィーチャーフラグ管理権限がある
- 事後条件: 機能フラグが作成される

### updateFeatureFlag
機能フラグを更新する

- 入力: flagName, updates
- 出力: void
- 事前条件: フラグが存在、更新権限がある
- 事後条件: 機能フラグが更新される

### toggleFeatureFlag
機能フラグを切り替える

- 入力: flagName, enabled, rolloutPercentage?
- 出力: void
- 事前条件: フラグが存在、切り替え権限がある
- 事後条件: 機能フラグの状態が変更される

### generateAdminReport
管理者レポートを生成する

- 入力: reportType, period, filters?, format?, recipients?
- 出力: AdminReport
- 事前条件: レポート生成権限がある
- 事後条件: レポートが生成される、指定があれば送信される

### scheduleReport
レポートをスケジュールする

- 入力: reportType, schedule, filters?, recipients
- 出力: void
- 事前条件: レポート管理権限がある
- 事後条件: レポートスケジュールが設定される

### exportSystemData
システムデータをエクスポートする

- 入力: dataTypes, format, period?, filters?, includePersonalData?
- 出力: ExportData
- 事前条件: データエクスポート権限がある、GDPR準拠
- 事後条件: データがエクスポートされる

### importSystemData
システムデータをインポートする

- 入力: dataType, source, format, validationRules?
- 出力: ImportResult
- 事前条件: データインポート権限がある、データが有効
- 事後条件: データがインポートされる、監査ログが記録される

### analyzeUserBehavior
ユーザー行動を分析する

- 入力: analysisType, period?, userSegment?, metrics?
- 出力: BehaviorAnalysis
- 事前条件: 行動分析権限がある
- 事後条件: なし（副作用なし）

### detectAnomalies
異常を検出する

- 入力: metricTypes, period?, sensitivity?
- 出力: Anomaly[]
- 事前条件: 異常検出権限がある
- 事後条件: なし（副作用なし）

### configureSecurity
セキュリティ設定を構成する

- 入力: securityPolicies
- 出力: void
- 事前条件: セキュリティ管理権限がある
- 事後条件: セキュリティポリシーが適用される

### reviewSecurityIncidents
セキュリティインシデントをレビューする

- 入力: incidentId, analysis, actions?
- 出力: void
- 事前条件: インシデントが存在、セキュリティレビュー権限がある
- 事後条件: インシデント分析が記録される

### manageApiUsage
API使用量を管理する

- 入力: action, targetUser?, limits?
- 出力: void
- 事前条件: API管理権限がある
- 事後条件: API使用制限が適用される

### auditCompliance
コンプライアンス監査を実行する

- 入力: complianceStandard, scope?, period?
- 出力: ComplianceAudit
- 事前条件: コンプライアンス監査権限がある
- 事後条件: なし（副作用なし）

### generateComplianceReport
コンプライアンスレポートを生成する

- 入力: standard, period, includeRemediation?
- 出力: ComplianceReport
- 事前条件: コンプライアンスレポート権限がある
- 事後条件: レポートが生成される

### configureRetentionPolicies
保持ポリシーを設定する

- 入力: dataType, retentionPeriod, archivingOptions?
- 出力: void
- 事前条件: データ管理権限がある
- 事後条件: 保持ポリシーが設定される

### executeDataRetention
データ保持処理を実行する

- 入力: policyIds?, dryRun?
- 出力: RetentionResult
- 事前条件: データ保持実行権限がある
- 事後条件: 古いデータが保持ポリシーに従って処理される

### monitorPerformance
パフォーマンスを監視する

- 入力: services?, metrics?, period?
- 出力: PerformanceMetrics
- 事前条件: パフォーマンス監視権限がある
- 事後条件: なし（副作用なし）

### optimizePerformance
パフォーマンスを最適化する

- 入力: optimizationType, targets?, parameters?
- 出力: void
- 事前条件: パフォーマンス最適化権限がある
- 事後条件: システムパフォーマンスが最適化される

### manageResourceQuotas
リソースクォータを管理する

- 入力: resourceType, quotas, enforcement?
- 出力: void
- 事前条件: クォータ管理権限がある
- 事後条件: リソースクォータが適用される