# Project Domain

Webサイトプロジェクトのライフサイクル管理を担当するドメイン。

## エンティティ

### Project
プロジェクトの集約ルート

```typescript
interface Project {
  id: ProjectId
  userId: UserId
  name: ProjectName
  description?: string
  thumbnail?: Url
  settings: ProjectSettings
  status: ProjectStatus
  publishStatus: PublishStatus
  templateId?: TemplateId // テンプレートから作成された場合
  createdAt: DateTime
  updatedAt: DateTime
  publishedAt?: DateTime
  archivedAt?: DateTime
}
```

### ProjectSettings
プロジェクト設定

```typescript
interface ProjectSettings {
  id: SettingsId
  projectId: ProjectId
  seo: SeoSettings
  favicon?: Url
  customCode?: CustomCodeSettings
  analytics?: AnalyticsSettings
  createdAt: DateTime
  updatedAt: DateTime
}
```

### ProjectDomain
カスタムドメイン設定

```typescript
interface ProjectDomain {
  id: DomainId
  projectId: ProjectId
  domain: DomainName
  subdomain?: string // システム提供のサブドメイン
  status: DomainStatus
  sslStatus: SslStatus
  verificationToken?: string
  verifiedAt?: DateTime
  createdAt: DateTime
  updatedAt: DateTime
}
```

### ProjectHistory
プロジェクト履歴

```typescript
interface ProjectHistory {
  id: HistoryId
  projectId: ProjectId
  userId: UserId
  action: ProjectAction
  description: string
  metadata?: object
  createdAt: DateTime
}
```

### ApiKey
APIキー

```typescript
interface ApiKey {
  id: ApiKeyId
  projectId: ProjectId
  name: string
  key: HashedApiKey
  permissions: ApiPermissions[]
  lastUsedAt?: DateTime
  expiresAt?: DateTime
  createdAt: DateTime
  revokedAt?: DateTime
}
```

## 値オブジェクト

### ProjectId
```typescript
type ProjectId = string // UUID形式
```

### ProjectName
```typescript
interface ProjectName {
  value: string
  validate(): boolean // 1-100文字
}
```

### ProjectStatus
```typescript
enum ProjectStatus {
  ACTIVE = 'active'
  ARCHIVED = 'archived'
  DELETED = 'deleted'
}
```

### PublishStatus
```typescript
enum PublishStatus {
  DRAFT = 'draft'
  PUBLISHED = 'published'
  UNPUBLISHED = 'unpublished'
  DEPLOYING = 'deploying'
  FAILED = 'failed'
}
```

### SeoSettings
```typescript
interface SeoSettings {
  defaultTitle?: string
  titleTemplate?: string // %s - サイト名
  defaultDescription?: string
  defaultKeywords?: string[]
  ogImage?: Url
  twitterCard?: 'summary' | 'summary_large_image'
  robots?: string // index,follow
}
```

### CustomCodeSettings
```typescript
interface CustomCodeSettings {
  headCode?: string // <head>内に挿入
  bodyStartCode?: string // <body>開始直後
  bodyEndCode?: string // </body>直前
}
```

### AnalyticsSettings
```typescript
interface AnalyticsSettings {
  googleAnalyticsId?: string
  googleTagManagerId?: string
  facebookPixelId?: string
}
```

### DomainName
```typescript
interface DomainName {
  value: string
  validate(): boolean
  getTld(): string
  getSubdomains(): string[]
}
```

### DomainStatus
```typescript
enum DomainStatus {
  PENDING = 'pending'
  VERIFYING = 'verifying'
  VERIFIED = 'verified'
  ACTIVE = 'active'
  FAILED = 'failed'
}
```

### SslStatus
```typescript
enum SslStatus {
  NONE = 'none'
  PENDING = 'pending'
  PROVISIONING = 'provisioning'
  ACTIVE = 'active'
  EXPIRED = 'expired'
  FAILED = 'failed'
}
```

### ProjectAction
```typescript
enum ProjectAction {
  CREATED = 'created'
  UPDATED = 'updated'
  PUBLISHED = 'published'
  UNPUBLISHED = 'unpublished'
  ARCHIVED = 'archived'
  RESTORED = 'restored'
  DOMAIN_ADDED = 'domain_added'
  DOMAIN_VERIFIED = 'domain_verified'
  DOMAIN_REMOVED = 'domain_removed'
}
```

### ApiPermissions
```typescript
enum ApiPermissions {
  READ = 'read'
  WRITE = 'write'
  PUBLISH = 'publish'
  DELETE = 'delete'
}
```

### ProjectQuota
```typescript
interface ProjectQuota {
  maxPages: number
  maxAssets: number
  maxBandwidth: number // MB/月
  maxStorage: number // MB
  currentPages: number
  currentAssets: number
  currentBandwidth: number
  currentStorage: number
}
```

## ポート（インターフェース）

### ProjectRepository
```typescript
interface ProjectRepository {
  findById(id: ProjectId): Promise<Project | null>
  findByUserId(userId: UserId): Promise<Project[]>
  findByDomain(domain: DomainName): Promise<Project | null>
  search(criteria: SearchCriteria): Promise<Project[]>
  save(project: Project): Promise<void>
  delete(id: ProjectId): Promise<void>
}
```

### ProjectSettingsRepository
```typescript
interface ProjectSettingsRepository {
  findByProjectId(projectId: ProjectId): Promise<ProjectSettings | null>
  save(settings: ProjectSettings): Promise<void>
}
```

### ProjectDomainRepository
```typescript
interface ProjectDomainRepository {
  findByProjectId(projectId: ProjectId): Promise<ProjectDomain[]>
  findByDomain(domain: DomainName): Promise<ProjectDomain | null>
  save(domain: ProjectDomain): Promise<void>
  delete(id: DomainId): Promise<void>
}
```

### ApiKeyRepository
```typescript
interface ApiKeyRepository {
  findByProjectId(projectId: ProjectId): Promise<ApiKey[]>
  findByKey(key: string): Promise<ApiKey | null>
  save(apiKey: ApiKey): Promise<void>
  delete(id: ApiKeyId): Promise<void>
}
```

### DomainVerificationService
```typescript
interface DomainVerificationService {
  generateVerificationToken(): string
  verifyDomain(domain: DomainName, token: string): Promise<boolean>
  checkDnsRecords(domain: DomainName): Promise<DnsRecords>
}
```

### SslProvisioningService
```typescript
interface SslProvisioningService {
  provisionCertificate(domain: DomainName): Promise<SslCertificate>
  renewCertificate(domain: DomainName): Promise<SslCertificate>
  getCertificateStatus(domain: DomainName): Promise<SslStatus>
}
```

### StorageService
```typescript
interface StorageService {
  uploadThumbnail(projectId: ProjectId, file: File): Promise<Url>
  deleteProjectAssets(projectId: ProjectId): Promise<void>
  getStorageUsage(projectId: ProjectId): Promise<number>
}
```

## ユースケース

### プロジェクト管理

#### createProject
プロジェクト作成
```typescript
interface CreateProjectInput {
  userId: UserId
  name: string
  description?: string
  templateId?: TemplateId
}

interface CreateProjectOutput {
  project: Project
}
```

#### getProject
プロジェクト詳細取得
```typescript
interface GetProjectInput {
  projectId: ProjectId
  userId: UserId
}

interface GetProjectOutput {
  project: Project
  settings: ProjectSettings
  domains: ProjectDomain[]
  quota: ProjectQuota
}
```

#### listProjects
プロジェクト一覧取得
```typescript
interface ListProjectsInput {
  userId: UserId
  status?: ProjectStatus
  publishStatus?: PublishStatus
  sortBy?: 'name' | 'createdAt' | 'updatedAt'
  order?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

interface ListProjectsOutput {
  projects: Project[]
  total: number
}
```

#### updateProject
プロジェクト更新
```typescript
interface UpdateProjectInput {
  projectId: ProjectId
  userId: UserId
  name?: string
  description?: string
  thumbnail?: File
}

interface UpdateProjectOutput {
  project: Project
}
```

#### duplicateProject
プロジェクト複製
```typescript
interface DuplicateProjectInput {
  projectId: ProjectId
  userId: UserId
  newName: string
}

interface DuplicateProjectOutput {
  project: Project
}
```

#### deleteProject
プロジェクト削除
```typescript
interface DeleteProjectInput {
  projectId: ProjectId
  userId: UserId
}

interface DeleteProjectOutput {
  success: boolean
}
```

#### archiveProject
プロジェクトアーカイブ
```typescript
interface ArchiveProjectInput {
  projectId: ProjectId
  userId: UserId
}

interface ArchiveProjectOutput {
  project: Project
}
```

#### restoreProject
プロジェクト復元
```typescript
interface RestoreProjectInput {
  projectId: ProjectId
  userId: UserId
}

interface RestoreProjectOutput {
  project: Project
}
```

### 設定管理

#### updateProjectSettings
プロジェクト設定更新
```typescript
interface UpdateProjectSettingsInput {
  projectId: ProjectId
  userId: UserId
  seo?: SeoSettings
  favicon?: File
  customCode?: CustomCodeSettings
  analytics?: AnalyticsSettings
}

interface UpdateProjectSettingsOutput {
  settings: ProjectSettings
}
```

### ドメイン管理

#### configureCustomDomain
カスタムドメイン設定
```typescript
interface ConfigureCustomDomainInput {
  projectId: ProjectId
  userId: UserId
  domain: string
}

interface ConfigureCustomDomainOutput {
  domain: ProjectDomain
  verificationToken: string
  dnsInstructions: DnsInstructions
}
```

#### verifyDomain
ドメイン検証
```typescript
interface VerifyDomainInput {
  domainId: DomainId
  userId: UserId
}

interface VerifyDomainOutput {
  domain: ProjectDomain
  sslProvisioningStarted: boolean
}
```

#### removeDomain
ドメイン削除
```typescript
interface RemoveDomainInput {
  domainId: DomainId
  userId: UserId
}

interface RemoveDomainOutput {
  success: boolean
}
```

### 公開管理

#### publishProject
プロジェクト公開
```typescript
interface PublishProjectInput {
  projectId: ProjectId
  userId: UserId
}

interface PublishProjectOutput {
  project: Project
  deploymentId: DeploymentId
  url: Url
}
```

#### unpublishProject
公開停止
```typescript
interface UnpublishProjectInput {
  projectId: ProjectId
  userId: UserId
}

interface UnpublishProjectOutput {
  project: Project
}
```

### APIキー管理

#### generateApiKey
APIキー生成
```typescript
interface GenerateApiKeyInput {
  projectId: ProjectId
  userId: UserId
  name: string
  permissions: ApiPermissions[]
  expiresAt?: DateTime
}

interface GenerateApiKeyOutput {
  apiKey: ApiKey
  plainKey: string // 初回のみ表示
}
```

#### revokeApiKey
APIキー無効化
```typescript
interface RevokeApiKeyInput {
  apiKeyId: ApiKeyId
  userId: UserId
}

interface RevokeApiKeyOutput {
  success: boolean
}
```

### 履歴管理

#### getProjectHistory
プロジェクト履歴取得
```typescript
interface GetProjectHistoryInput {
  projectId: ProjectId
  userId: UserId
  limit?: number
  offset?: number
}

interface GetProjectHistoryOutput {
  history: ProjectHistory[]
  total: number
}
```

### クォータ管理

#### checkQuotaUsage
クォータ使用状況確認
```typescript
interface CheckQuotaUsageInput {
  projectId: ProjectId
  userId: UserId
}

interface CheckQuotaUsageOutput {
  quota: ProjectQuota
  percentageUsed: {
    pages: number
    assets: number
    bandwidth: number
    storage: number
  }
}
```

## ドメインイベント

```typescript
interface ProjectCreated {
  projectId: ProjectId
  userId: UserId
  name: ProjectName
  timestamp: DateTime
}

interface ProjectPublished {
  projectId: ProjectId
  userId: UserId
  url: Url
  timestamp: DateTime
}

interface ProjectUnpublished {
  projectId: ProjectId
  userId: UserId
  timestamp: DateTime
}

interface ProjectDeleted {
  projectId: ProjectId
  userId: UserId
  timestamp: DateTime
}

interface DomainVerified {
  projectId: ProjectId
  domain: DomainName
  timestamp: DateTime
}

interface QuotaExceeded {
  projectId: ProjectId
  quotaType: 'pages' | 'assets' | 'bandwidth' | 'storage'
  currentUsage: number
  limit: number
  timestamp: DateTime
}
```

## ビジネスルール

1. **プロジェクト名の一意性**: ユーザー内でプロジェクト名は一意
2. **プロジェクト数制限**: プランに応じた最大プロジェクト数
3. **カスタムドメイン**: 有料プランのみ利用可能
4. **サブドメイン**: システムが自動的に一意のサブドメインを割り当て
5. **プロジェクト削除**: 削除後7日間は復元可能（ソフトデリート）
6. **公開制限**: ページが1つ以上必要
7. **ドメイン検証**: DNSレコードによる所有権確認が必要
8. **SSL証明書**: ドメイン検証後に自動的にプロビジョニング
9. **APIキー**: プロジェクトごとに最大10個まで
10. **履歴保存期間**: 90日間保存