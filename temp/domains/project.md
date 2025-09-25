# Projectドメイン

## 概要

Webサイトプロジェクトのライフサイクル管理、バージョニング、公開、ドメイン設定、APIキー管理に関するドメイン

## エンティティ

### Project

**説明**: Webサイトプロジェクトを表現するルートエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | ProjectId | プロジェクト識別子 |
| name | ProjectName | プロジェクト名 |
| description | ProjectDescription | プロジェクト説明 |
| ownerId | UserId | プロジェクト所有者ID |
| thumbnail | ThumbnailUrl? | サムネイルURL |
| status | ProjectStatus | プロジェクトステータス |
| settings | ProjectSettings | プロジェクト設定 |
| customDomain | CustomDomain? | カスタムドメイン設定 |
| publishedUrl | PublishedUrl? | 公開URL |
| pages | Page[] | ページリスト |
| collaborators | ProjectCollaborator[] | コラボレーターリスト |
| quotaUsage | QuotaUsage | クォータ使用状況 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |
| publishedAt | Date? | 公開日時 |
| archivedAt | Date? | アーカイブ日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | publish | 公開状態の新しいProjectインスタンスを作成 |
| 状態変更 | unpublish | 非公開状態の新しいProjectインスタンスを作成 |
| 状態変更 | archive | アーカイブ状態の新しいProjectインスタンスを作成 |
| 状態変更 | restore | 復元状態の新しいProjectインスタンスを作成 |
| 状態変更 | duplicate | 複製された新しいProjectインスタンスを作成 |
| 状態変更 | withAppliedTemplate | テンプレート適用後の新しいProjectインスタンスを作成 |
| 状態変更 | withUpdatedSettings | 設定更新後の新しいProjectインスタンスを作成 |
| 状態変更 | withCustomDomain | カスタムドメイン設定後の新しいProjectインスタンスを作成 |
| 状態変更 | withUpdatedThumbnail | サムネイル更新後の新しいProjectインスタンスを作成 |
| 状態変更 | withUpdatedMetadata | メタデータ更新後の新しいProjectインスタンスを作成 |
| 状態変更 | addCollaborator | コラボレーター追加後の新しいProjectインスタンスを作成 |
| 状態変更 | removeCollaborator | コラボレーター削除後の新しいProjectインスタンスを作成 |
| 状態変更 | updateQuotaUsage | クォータ使用量更新後の新しいProjectインスタンスを作成 |
| 問い合わせ | isPublished | 公開済みかどうか |
| 問い合わせ | isArchived | アーカイブ済みかどうか |
| 問い合わせ | isDraft | 下書き状態かどうか |
| 問い合わせ | canPublish | 公開可能かどうか |
| 問い合わせ | canUnpublish | 非公開にできるかどうか |
| 問い合わせ | hasCustomDomain | カスタムドメインが設定されているかどうか |
| 問い合わせ | hasSSL | SSL証明書が設定されているかどうか |
| 問い合わせ | getPublishedUrl | 公開URLを取得 |
| 問い合わせ | getPageCount | ページ数を取得 |
| 問い合わせ | getTotalSize | プロジェクトの総サイズを取得 |
| 問い合わせ | getOwner | オーナーを取得 |
| 問い合わせ | isOwnedBy | 指定ユーザーがオーナーかどうか |
| 問い合わせ | canBeEditedBy | 指定ユーザーが編集可能かどうか |
| 問い合わせ | hasReachedQuotaLimit | クォータ制限に達しているかどうか |
| 問い合わせ | getCollaboratorCount | コラボレーター数を取得 |
| ファクトリー | create | 新規プロジェクト作成 |
| ファクトリー | fromTemplate | テンプレートからプロジェクト作成 |

### ProjectVersion

**説明**: プロジェクトのバージョン管理を行うエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | VersionId | バージョン識別子 |
| projectId | ProjectId | プロジェクト識別子 |
| versionNumber | VersionNumber | バージョン番号 |
| description | VersionDescription | バージョン説明 |
| snapshot | ProjectSnapshot | プロジェクトスナップショット |
| tags | VersionTag[] | バージョンタグリスト |
| changeLog | ChangeLog | 変更履歴 |
| createdBy | UserId | 作成者ID |
| createdAt | Date | 作成日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withDescription | 説明を更新した新しいProjectVersionインスタンスを作成 |
| 状態変更 | addTag | タグ追加後の新しいProjectVersionインスタンスを作成 |
| 状態変更 | removeTag | タグ削除後の新しいProjectVersionインスタンスを作成 |
| 状態変更 | withChangeLog | 変更履歴更新後の新しいProjectVersionインスタンスを作成 |
| 問い合わせ | compare | 他のバージョンとの比較結果を取得 |
| 問い合わせ | isNewerThan | 指定バージョンより新しいかどうか |
| 問い合わせ | isOlderThan | 指定バージョンより古いかどうか |
| 問い合わせ | isSameVersion | 同じバージョンかどうか |
| 問い合わせ | getDifferenceFrom | 差分を取得 |
| 問い合わせ | getSize | バージョンのサイズを取得 |
| 問い合わせ | canRestore | 復元可能かどうか |
| 問い合わせ | hasTag | 指定タグがあるかどうか |
| 問い合わせ | isMajorRelease | メジャーリリースかどうか |
| ファクトリー | create | 新規バージョン作成 |
| ファクトリー | createFromSnapshot | スナップショットからバージョン作成 |

### ProjectCollaborator

**説明**: プロジェクトのコラボレーターを管理するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | CollaboratorId | コラボレーター識別子 |
| projectId | ProjectId | プロジェクト識別子 |
| userId | UserId | ユーザーID |
| role | CollaboratorRole | ロール |
| permissions | CollaboratorPermission[] | 権限リスト |
| invitedBy | UserId | 招待者ID |
| invitedAt | Date | 招待日時 |
| acceptedAt | Date? | 承認日時 |
| lastActiveAt | Date? | 最終活動日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | accept | 招待承認後の新しいProjectCollaboratorインスタンスを作成 |
| 状態変更 | changeRole | ロール変更後の新しいProjectCollaboratorインスタンスを作成 |
| 状態変更 | updatePermissions | 権限更新後の新しいProjectCollaboratorインスタンスを作成 |
| 状態変更 | updateLastActive | 最終活動日時更新後の新しいProjectCollaboratorインスタンスを作成 |
| 問い合わせ | isAccepted | 招待が承認されているかどうか |
| 問い合わせ | isPending | 招待待ちかどうか |
| 問い合わせ | hasPermission | 指定権限を持っているかどうか |
| 問い合わせ | canEdit | 編集権限があるかどうか |
| 問い合わせ | canPublish | 公開権限があるかどうか |
| 問い合わせ | canManage | 管理権限があるかどうか |
| ファクトリー | create | 新規コラボレーター作成 |
| ファクトリー | invite | 招待コラボレーター作成 |

### ProjectApiKey

**説明**: プロジェクトAPIキーを管理するエンティティ

**属性**:

| 属性名 | 型 | 説明 |
|--------|----|----- |
| id | ApiKeyId | APIキー識別子 |
| projectId | ProjectId | プロジェクト識別子 |
| name | ApiKeyName | APIキー名 |
| key | ApiKeyValue | APIキー値 |
| permissions | ApiKeyPermission[] | 権限リスト |
| scopes | ApiKeyScope[] | スコープリスト |
| expiresAt | Date? | 有効期限 |
| lastUsedAt | Date? | 最終使用日時 |
| isActive | boolean | 有効状態 |
| createdBy | UserId | 作成者ID |
| createdAt | Date | 作成日時 |

**振る舞い**:

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | revoke | 無効化後の新しいProjectApiKeyインスタンスを作成 |
| 状態変更 | activate | 有効化後の新しいProjectApiKeyインスタンスを作成 |
| 状態変更 | updateLastUsed | 最終使用日時更新後の新しいProjectApiKeyインスタンスを作成 |
| 状態変更 | updatePermissions | 権限更新後の新しいProjectApiKeyインスタンスを作成 |
| 状態変更 | renewExpiry | 有効期限延長後の新しいProjectApiKeyインスタンスを作成 |
| 問い合わせ | isExpired | 有効期限切れかどうか |
| 問い合わせ | canAccess | 指定リソースにアクセス可能かどうか |
| 問い合わせ | hasPermission | 指定権限を持っているかどうか |
| 問い合わせ | isValidForScope | 指定スコープで有効かどうか |
| 問い合わせ | getDaysUntilExpiry | 有効期限までの日数を取得 |
| ファクトリー | create | 新規APIキー作成 |
| ファクトリー | createWithExpiry | 有効期限付きAPIキー作成 |

## 値オブジェクト

### 識別子

#### ProjectId
- value: string (UUID)

#### VersionId
- value: string (UUID)

#### CollaboratorId
- value: string (UUID)

#### ApiKeyId
- value: string (UUID)

### プロジェクト関連

#### ProjectName
- value: string
- maxLength: number
- validate(): boolean

#### ProjectDescription
- value: string
- maxLength: number
- validate(): boolean

#### ThumbnailUrl
- value: string
- validate(): boolean

#### ProjectStatus
- type: ProjectStatusType
- visibility: ProjectVisibility
- password: ProjectPassword?

#### ProjectStatusType
- type: "draft" | "published" | "archived" | "suspended"

#### ProjectVisibility
- type: "public" | "private" | "password_protected" | "unlisted"

#### ProjectPassword
- value: string
- encryptedValue: string
- hint: string?

#### ProjectSettings
- seo: SeoSettings
- analytics: AnalyticsSettings
- security: SecuritySettings
- performance: PerformanceSettings
- collaboration: CollaborationSettings

#### SeoSettings
- title: string
- description: string
- keywords: string[]
- ogImage: string?
- ogTitle: string?
- ogDescription: string?
- favicon: string?
- robots: RobotsDirective
- sitemap: boolean
- structuredData: StructuredDataConfig?

#### RobotsDirective
- index: boolean
- follow: boolean
- archive: boolean
- snippet: boolean
- translate: boolean
- imageindex: boolean

#### StructuredDataConfig
- enableOrganization: boolean
- enableWebsite: boolean
- enableBreadcrumbs: boolean
- customSchemas: CustomSchema[]

#### CustomSchema
- type: string
- data: any

#### AnalyticsSettings
- googleAnalyticsId: string?
- googleTagManagerId: string?
- facebookPixelId: string?
- hotjarId: string?
- customScripts: AnalyticsScript[]

#### AnalyticsScript
- name: string
- code: string
- placement: ScriptPlacement
- enabled: boolean

#### ScriptPlacement
- position: "head" | "body_start" | "body_end"

#### SecuritySettings
- allowedOrigins: string[]
- contentSecurityPolicy: string?
- requireHttps: boolean
- enableHSTS: boolean
- passwordProtection: PasswordProtection?
- rateLimiting: RateLimitingConfig

#### PasswordProtection
- enabled: boolean
- password: string
- message: string?
- allowedIPs: string[]

#### RateLimitingConfig
- enabled: boolean
- requestsPerMinute: number
- burstLimit: number

#### PerformanceSettings
- enableCdn: boolean
- enableCompression: boolean
- enableCaching: boolean
- cacheExpiry: number?
- enableMinification: boolean
- enableImageOptimization: boolean
- lazyLoading: boolean

#### CollaborationSettings
- maxCollaborators: number
- defaultRole: CollaboratorRole
- allowExternalSharing: boolean
- requireApprovalForPublish: boolean

### バージョン管理関連

#### VersionNumber
- major: number
- minor: number
- patch: number
- prerelease: string?
- build: string?
- toString(): string
- compare(other: VersionNumber): number

#### VersionDescription
- value: string
- maxLength: number

#### VersionTag
- name: string
- color: TagColor
- description: string?

#### TagColor
- value: string

#### ChangeLog
- entries: ChangeLogEntry[]
- summary: string?

#### ChangeLogEntry
- type: ChangeType
- description: string
- timestamp: Date
- author: UserId

#### ChangeType
- type: "feature" | "bugfix" | "improvement" | "breaking" | "deprecated" | "security"

#### ProjectSnapshot
- version: VersionNumber
- pages: PageSnapshot[]
- components: ComponentSnapshot[]
- settings: ProjectSettings
- metadata: ProjectMetadata
- checksum: string

#### PageSnapshot
- id: PageId
- path: string
- content: any
- metadata: any
- timestamp: Date

#### ComponentSnapshot
- id: ComponentId
- type: string
- properties: any
- children: ComponentSnapshot[]

#### ProjectMetadata
- pageCount: number
- componentCount: number
- assetCount: number
- lastModifiedBy: UserId
- size: ProjectSize
- complexity: ProjectComplexity

#### ProjectSize
- bytes: number
- formatted: string
- breakdown: SizeBreakdown

#### SizeBreakdown
- pages: number
- components: number
- assets: number
- styles: number

#### ProjectComplexity
- score: number
- factors: ComplexityFactor[]

#### ComplexityFactor
- type: string
- weight: number
- value: number

#### VersionDiff
- added: Change[]
- modified: Change[]
- deleted: Change[]
- moved: Change[]
- summary: DiffSummary

#### DiffSummary
- totalChanges: number
- impactLevel: ImpactLevel
- affectedPages: number
- affectedComponents: number

#### ImpactLevel
- level: "minor" | "moderate" | "major" | "breaking"

#### Change
- type: ChangeItemType
- path: string
- before: any?
- after: any?
- metadata: ChangeMetadata

#### ChangeItemType
- type: "page" | "component" | "asset" | "setting" | "style"

#### ChangeMetadata
- author: UserId
- timestamp: Date
- comment: string?

### コラボレーション関連

#### CollaboratorRole
- type: "owner" | "admin" | "editor" | "viewer" | "custom"
- permissions: CollaboratorPermission[]

#### CollaboratorPermission
- resource: PermissionResource
- actions: PermissionAction[]

#### PermissionResource
- type: "project" | "pages" | "components" | "settings" | "collaborators" | "api_keys"

#### PermissionAction
- type: "create" | "read" | "update" | "delete" | "publish" | "share"

### APIキー関連

#### ApiKeyName
- value: string
- validate(): boolean

#### ApiKeyValue
- value: string
- hashedValue: string
- prefix: string

#### ApiKeyPermission
- resource: ApiResource
- actions: ApiAction[]
- restrictions: ApiRestriction[]

#### ApiResource
- type: "pages" | "components" | "analytics" | "publishing" | "webhooks"

#### ApiAction
- type: "read" | "write" | "execute"

#### ApiRestriction
- type: "ip_whitelist" | "rate_limit" | "time_window"
- config: any

#### ApiKeyScope
- name: string
- description: string
- resources: ApiResource[]

### ドメイン・公開関連

#### CustomDomain
- domain: DomainName
- verified: boolean
- sslStatus: SslStatus
- dnsRecords: DnsRecord[]
- verificationToken: string?
- aliases: DomainAlias[]

#### DomainName
- value: string
- validate(): boolean
- isApexDomain(): boolean
- getSubdomain(): string?

#### SslStatus
- status: "pending" | "provisioning" | "active" | "failed" | "expired"
- certificate: SslCertificate?
- expiresAt: Date?
- autoRenewal: boolean

#### SslCertificate
- issuer: string
- validFrom: Date
- validTo: Date
- fingerprint: string

#### DnsRecord
- type: DnsRecordType
- name: string
- value: string
- ttl: number
- priority: number?

#### DnsRecordType
- type: "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS"

#### DomainAlias
- alias: string
- redirectType: RedirectType

#### RedirectType
- type: "permanent" | "temporary"

#### PublishedUrl
- value: string
- customDomain: CustomDomain?
- subdomain: string?
- isSecure: boolean

### クォータ・使用量関連

#### QuotaUsage
- projectId: ProjectId
- period: UsagePeriod
- metrics: UsageMetrics
- limits: QuotaLimits

#### UsagePeriod
- startDate: Date
- endDate: Date
- type: "monthly" | "daily" | "yearly"

#### UsageMetrics
- pageViews: number
- bandwidth: BandwidthUsage
- storage: StorageUsage
- apiCalls: number
- buildMinutes: number

#### BandwidthUsage
- bytes: number
- formatted: string
- peak: BandwidthPeak

#### BandwidthPeak
- value: number
- timestamp: Date

#### StorageUsage
- totalBytes: number
- breakdown: StorageBreakdown
- compression: CompressionRatio

#### StorageBreakdown
- pages: number
- assets: number
- backups: number
- logs: number

#### CompressionRatio
- original: number
- compressed: number
- ratio: number

#### QuotaLimits
- maxPageViews: number?
- maxBandwidth: number?
- maxStorage: number?
- maxApiCalls: number?
- maxBuildMinutes: number?

### アクティビティ関連

#### ProjectActivity
- type: ActivityType
- userId: UserId
- resourceId: string?
- resourceType: string?
- timestamp: Date
- details: ActivityDetails?
- ipAddress: string?
- userAgent: string?

#### ActivityType
- type: "created" | "updated" | "published" | "unpublished" | "archived" | "restored" |
         "shared" | "cloned" | "deleted" | "collaborated" | "api_accessed"

#### ActivityDetails
- before: any?
- after: any?
- summary: string?
- metadata: any

### テンプレート関連

#### TemplateData
- templateId: TemplateId
- version: TemplateVersion
- pages: TemplatePageData[]
- components: TemplateComponentData[]
- settings: TemplateSettings
- metadata: TemplateMetadata

#### TemplateVersion
- major: number
- minor: number
- patch: number

#### TemplatePageData
- name: string
- path: string
- content: any
- seoMetadata: TemplateSeoMetadata
- variables: TemplateVariable[]

#### TemplateComponentData
- id: string
- type: string
- properties: any
- slots: TemplateSlot[]

#### TemplateSlot
- name: string
- type: string
- required: boolean
- defaultValue: any

#### TemplateSeoMetadata
- title: string?
- description: string?
- ogImage: string?

#### TemplateSettings
- theme: ThemeConfig
- layout: LayoutConfig
- features: FeatureFlags

#### ThemeConfig
- primaryColor: string
- secondaryColor: string
- fontFamily: string
- customCss: string?

#### LayoutConfig
- headerType: string
- footerType: string
- sidebarEnabled: boolean

#### FeatureFlags
- [key: string]: boolean

#### TemplateMetadata
- name: string
- description: string
- category: TemplateCategory
- tags: string[]
- version: TemplateVersion
- previewImages: string[]
- compatibility: CompatibilityInfo

#### TemplateCategory
- name: string
- slug: string

#### CompatibilityInfo
- minPlatformVersion: string
- supportedFeatures: string[]

#### TemplateVariable
- name: string
- type: VariableType
- defaultValue: any
- description: string?
- required: boolean

#### VariableType
- type: "string" | "number" | "boolean" | "color" | "image" | "text" | "select"
- options: VariableOption[]?

#### VariableOption
- value: any
- label: string

## ユースケース

### createProject

新規プロジェクトを作成する

- 入力: name: ProjectName, description: ProjectDescription, ownerId: UserId, settings: ProjectSettings?
- 出力: Project
- 事前条件: ユーザーが存在し、プロジェクト作成権限がある
- 事後条件: 新しいプロジェクトが作成され、初期バージョンが自動生成される

### createProjectFromTemplate

テンプレートからプロジェクトを作成する

- 入力: templateId: TemplateId, name: ProjectName, ownerId: UserId, variables: TemplateVariable[]
- 出力: Project
- 事前条件: テンプレートが存在し、ユーザーに利用権限がある
- 事後条件: テンプレートを基にしたプロジェクトが作成される

### getProject

プロジェクト詳細を取得する

- 入力: projectId: ProjectId, userId: UserId
- 出力: Project
- 事前条件: プロジェクトが存在し、ユーザーに閲覧権限がある
- 事後条件: なし（副作用なし）

### listProjects

ユーザーのプロジェクト一覧を取得する

- 入力: userId: UserId, filters: ProjectFilter[], pagination: PaginationOptions
- 出力: ProjectList
- 事前条件: ユーザーが存在する
- 事後条件: なし（副作用なし）

### searchProjects

プロジェクトを検索する

- 入力: query: SearchQuery, userId: UserId, scope: SearchScope
- 出力: ProjectSearchResult[]
- 事前条件: ユーザーが存在する
- 事後条件: なし（副作用なし）

### updateProject

プロジェクトの基本情報を更新する

- 入力: projectId: ProjectId, updates: ProjectUpdates, userId: UserId
- 出力: Project
- 事前条件: プロジェクトが存在し、ユーザーに編集権限がある
- 事後条件: プロジェクト情報が更新され、アクティビティが記録される

### deleteProject

プロジェクトを削除する

- 入力: projectId: ProjectId, userId: UserId, confirmation: boolean
- 出力: void
- 事前条件: プロジェクトが存在し、ユーザーに削除権限がある
- 事後条件: プロジェクトが削除され、関連データがクリーンアップされる

### duplicateProject

プロジェクトを複製する

- 入力: projectId: ProjectId, newName: ProjectName, userId: UserId, includeData: boolean
- 出力: Project
- 事前条件: 元プロジェクトが存在し、ユーザーに複製権限がある
- 事後条件: 元プロジェクトのコピーが新しいプロジェクトとして作成される

### archiveProject

プロジェクトをアーカイブする

- 入力: projectId: ProjectId, userId: UserId
- 出力: void
- 事前条件: プロジェクトが存在し、ユーザーにアーカイブ権限がある
- 事後条件: プロジェクトがアーカイブされ、公開が停止される

### restoreProject

アーカイブされたプロジェクトを復元する

- 入力: projectId: ProjectId, userId: UserId
- 出力: void
- 事前条件: プロジェクトがアーカイブされており、ユーザーに復元権限がある
- 事後条件: プロジェクトが復元され、編集可能になる

### publishProject

プロジェクトを公開する

- 入力: projectId: ProjectId, userId: UserId, publishSettings: PublishSettings?
- 出力: PublishedUrl
- 事前条件: プロジェクトが存在し、公開可能な状態で、ユーザーに公開権限がある
- 事後条件: プロジェクトが公開され、アクセス可能なURLが生成される

### unpublishProject

プロジェクトの公開を停止する

- 入力: projectId: ProjectId, userId: UserId
- 出力: void
- 事前条件: プロジェクトが公開されており、ユーザーに公開停止権限がある
- 事後条件: プロジェクトの公開が停止され、URLが無効になる

### updateProjectSettings

プロジェクト設定を更新する

- 入力: projectId: ProjectId, settings: ProjectSettings, userId: UserId
- 出力: void
- 事前条件: プロジェクトが存在し、ユーザーに設定変更権限がある
- 事後条件: プロジェクト設定が更新され、変更が反映される

### configureCustomDomain

カスタムドメインを設定する

- 入力: projectId: ProjectId, domain: DomainName, userId: UserId
- 出力: CustomDomain
- 事前条件: プロジェクトが存在し、ドメイン設定権限がある
- 事後条件: カスタムドメインが設定され、DNS検証プロセスが開始される

### verifyDomainOwnership

ドメイン所有権を検証する

- 入力: projectId: ProjectId, domain: DomainName
- 出力: DomainVerificationResult
- 事前条件: ドメインが設定されており、DNS設定が完了している
- 事後条件: ドメイン所有権が検証され、ステータスが更新される

### provisionSSLCertificate

SSL証明書をプロビジョニングする

- 入力: projectId: ProjectId, domain: DomainName
- 出力: SslCertificate
- 事前条件: ドメインの所有権が検証済みである
- 事後条件: SSL証明書が発行され、HTTPS通信が有効になる

### createProjectVersion

プロジェクトの新しいバージョンを作成する

- 入力: projectId: ProjectId, description: VersionDescription, userId: UserId, tags: VersionTag[]
- 出力: ProjectVersion
- 事前条件: プロジェクトが存在し、ユーザーにバージョン作成権限がある
- 事後条件: 新しいバージョンが作成され、プロジェクトの現在状態がスナップショットとして保存される

### restoreToVersion

指定バージョンにプロジェクトを復元する

- 入力: projectId: ProjectId, versionId: VersionId, userId: UserId
- 出力: void
- 事前条件: プロジェクトとバージョンが存在し、ユーザーに復元権限がある
- 事後条件: プロジェクトが指定バージョンの状態に復元される

### compareVersions

プロジェクトの2つのバージョンを比較する

- 入力: projectId: ProjectId, fromVersionId: VersionId, toVersionId: VersionId
- 出力: VersionDiff
- 事前条件: 両方のバージョンが存在する
- 事後条件: なし（副作用なし）

### inviteCollaborator

プロジェクトにコラボレーターを招待する

- 入力: projectId: ProjectId, email: EmailAddress, role: CollaboratorRole, userId: UserId
- 出力: ProjectCollaborator
- 事前条件: プロジェクトが存在し、ユーザーに招待権限がある
- 事後条件: 招待が送信され、コラボレーター情報が記録される

### acceptCollaborationInvite

コラボレーター招待を承認する

- 入力: inviteToken: string, userId: UserId
- 出力: ProjectCollaborator
- 事前条件: 有効な招待トークンが存在する
- 事後条件: ユーザーがプロジェクトのコラボレーターになる

### removeCollaborator

コラボレーターをプロジェクトから削除する

- 入力: projectId: ProjectId, collaboratorId: CollaboratorId, userId: UserId
- 出力: void
- 事前条件: コラボレーターが存在し、ユーザーに削除権限がある
- 事後条件: コラボレーターがプロジェクトから削除される

### updateCollaboratorRole

コラボレーターのロールを変更する

- 入力: projectId: ProjectId, collaboratorId: CollaboratorId, newRole: CollaboratorRole, userId: UserId
- 出力: void
- 事前条件: コラボレーターが存在し、ユーザーにロール変更権限がある
- 事後条件: コラボレーターのロールが更新される

### generateApiKey

プロジェクト用のAPIキーを生成する

- 入力: projectId: ProjectId, name: ApiKeyName, permissions: ApiKeyPermission[], userId: UserId
- 出力: ProjectApiKey
- 事前条件: プロジェクトが存在し、ユーザーにAPIキー管理権限がある
- 事後条件: 新しいAPIキーが生成され、プロジェクトに関連付けられる

### revokeApiKey

APIキーを無効化する

- 入力: apiKeyId: ApiKeyId, userId: UserId
- 出力: void
- 事前条件: APIキーが存在し、ユーザーに削除権限がある
- 事後条件: APIキーが無効化され、アクセスが不可能になる

### updateApiKeyPermissions

APIキーの権限を更新する

- 入力: apiKeyId: ApiKeyId, permissions: ApiKeyPermission[], userId: UserId
- 出力: void
- 事前条件: APIキーが存在し、ユーザーに権限変更権限がある
- 事後条件: APIキーの権限が更新される

### checkQuotaUsage

プロジェクトのクォータ使用状況を確認する

- 入力: projectId: ProjectId, period: UsagePeriod?
- 出力: QuotaUsage
- 事前条件: プロジェクトが存在する
- 事後条件: なし（副作用なし）

### getProjectAnalytics

プロジェクトの分析データを取得する

- 入力: projectId: ProjectId, period: DateRange, metrics: AnalyticsMetric[]
- 出力: ProjectAnalytics
- 事前条件: プロジェクトが存在し、分析データが利用可能
- 事後条件: なし（副作用なし）

### exportProject

プロジェクトをエクスポートする

- 入力: projectId: ProjectId, format: ExportFormat, includeAssets: boolean, userId: UserId
- 出力: ExportResult
- 事前条件: プロジェクトが存在し、ユーザーにエクスポート権限がある
- 事後条件: プロジェクトデータが指定形式でエクスポートされる（副作用なし）

### importProject

プロジェクトをインポートする

- 入力: importData: ImportData, name: ProjectName, userId: UserId
- 出力: Project
- 事前条件: インポートデータが有効で、ユーザーにインポート権限がある
- 事後条件: インポートされたデータから新しいプロジェクトが作成される

### createPage

プロジェクトに新しいページを作成する

- 入力: projectId: ProjectId, pageData: PageCreationData, userId: UserId
- 出力: Page
- 事前条件: プロジェクトが存在し、ユーザーにページ作成権限がある
- 事後条件: 新しいページがプロジェクトに追加される

### deletePage

プロジェクトからページを削除する

- 入力: projectId: ProjectId, pageId: PageId, userId: UserId
- 出力: void
- 事前条件: ページが存在し、ユーザーに削除権限がある
- 事後条件: ページがプロジェクトから削除される

### reorderPages

プロジェクト内のページ順序を変更する

- 入力: projectId: ProjectId, pageOrder: PageOrderConfig[], userId: UserId
- 出力: void
- 事前条件: プロジェクトが存在し、ユーザーにページ編集権限がある
- 事後条件: ページの表示順序が更新される

### bulkUpdateProjects

複数プロジェクトを一括更新する

- 入力: projectIds: ProjectId[], updates: BulkUpdateConfig, userId: UserId
- 出力: BulkUpdateResult
- 事前条件: 対象プロジェクトが存在し、ユーザーに編集権限がある
- 事後条件: 指定されたプロジェクトが一括更新される

### bulkDeleteProjects

複数プロジェクトを一括削除する

- 入力: projectIds: ProjectId[], userId: UserId, confirmation: boolean
- 出力: BulkDeleteResult
- 事前条件: 対象プロジェクトが存在し、ユーザーに削除権限がある
- 事後条件: 指定されたプロジェクトが削除される

### getRecentProjects

最近のプロジェクトを取得する

- 入力: userId: UserId, limit: number, includeArchived: boolean
- 出力: Project[]
- 事前条件: ユーザーが存在する
- 事後条件: なし（副作用なし）

### getFavoriteProjects

お気に入りプロジェクトを取得する

- 入力: userId: UserId
- 出力: Project[]
- 事前条件: ユーザーが存在する
- 事後条件: なし（副作用なし）

### addProjectToFavorites

プロジェクトをお気に入りに追加する

- 入力: projectId: ProjectId, userId: UserId
- 出力: void
- 事前条件: プロジェクトが存在し、ユーザーにアクセス権限がある
- 事後条件: プロジェクトがお気に入りに追加される

### removeProjectFromFavorites

プロジェクトをお気に入りから削除する

- 入力: projectId: ProjectId, userId: UserId
- 出力: void
- 事前条件: プロジェクトがお気に入りに登録されている
- 事後条件: プロジェクトがお気に入りから削除される

### getProjectActivity

プロジェクトのアクティビティ履歴を取得する

- 入力: projectId: ProjectId, period: DateRange?, activityTypes: ActivityType[], limit: number
- 出力: ProjectActivity[]
- 事前条件: プロジェクトが存在し、ユーザーに閲覧権限がある
- 事後条件: なし（副作用なし）

### getProjectStatistics

プロジェクトの統計情報を取得する

- 入力: projectId: ProjectId, period: DateRange?
- 出力: ProjectStatistics
- 事前条件: プロジェクトが存在し、統計データが利用可能
- 事後条件: なし（副作用なし）

### validateProjectPath

プロジェクトのページパスを検証する

- 入力: projectId: ProjectId, path: string
- 出力: PathValidationResult
- 事前条件: プロジェクトが存在する
- 事後条件: なし（副作用なし）

### optimizeProjectAssets

プロジェクトのアセットを最適化する

- 入力: projectId: ProjectId, optimizationConfig: AssetOptimizationConfig, userId: UserId
- 出力: OptimizationResult
- 事前条件: プロジェクトが存在し、最適化が可能
- 事後条件: プロジェクトのアセットが最適化される

### scheduleProjectBackup

プロジェクトバックアップをスケジュールする

- 入力: projectId: ProjectId, schedule: BackupSchedule, userId: UserId
- 出力: void
- 事前条件: プロジェクトが存在し、ユーザーにバックアップ権限がある
- 事後条件: 定期バックアップがスケジュールされる

### transferProjectOwnership

プロジェクトの所有権を移譲する

- 入力: projectId: ProjectId, newOwnerId: UserId, currentOwnerId: UserId
- 出力: void
- 事前条件: プロジェクトが存在し、現在の所有者による操作である
- 事後条件: プロジェクトの所有権が新しいユーザーに移譲される

