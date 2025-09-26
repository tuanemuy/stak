# Publishing Domain

Webサイトの公開、配信、ドメイン管理を担当するドメイン。

## エンティティ

### Deployment
デプロイメント

```typescript
interface Deployment {
  id: DeploymentId
  projectId: ProjectId
  version: string
  status: DeploymentStatus
  environment: Environment
  url: Url
  metadata: DeploymentMetadata
  startedAt: DateTime
  completedAt?: DateTime
  deployedBy: UserId
}
```

### Domain
ドメイン設定

```typescript
interface Domain {
  id: DomainId
  projectId: ProjectId
  domainName: string
  type: DomainType
  status: DomainStatus
  dnsRecords: DnsRecord[]
  sslCertificate?: SslCertificate
  verifiedAt?: DateTime
  createdAt: DateTime
}
```

### SslCertificate
SSL証明書

```typescript
interface SslCertificate {
  id: CertificateId
  domainId: DomainId
  status: SslStatus
  issuer: string
  validFrom: DateTime
  validTo: DateTime
  autoRenew: boolean
}
```

### CDNConfiguration
CDN設定

```typescript
interface CDNConfiguration {
  id: ConfigId
  projectId: ProjectId
  enabled: boolean
  provider: CDNProvider
  regions: string[]
  cacheRules: CacheRule[]
  createdAt: DateTime
  updatedAt: DateTime
}
```

## 値オブジェクト

### DeploymentId
```typescript
type DeploymentId = string // UUID形式
```

### DeploymentStatus
```typescript
enum DeploymentStatus {
  PENDING = 'pending'
  BUILDING = 'building'
  DEPLOYING = 'deploying'
  COMPLETED = 'completed'
  FAILED = 'failed'
  ROLLED_BACK = 'rolled_back'
}
```

### Environment
```typescript
enum Environment {
  PRODUCTION = 'production'
  STAGING = 'staging'
  PREVIEW = 'preview'
}
```

### DeploymentMetadata
```typescript
interface DeploymentMetadata {
  buildTime: number // ms
  bundleSize: number // bytes
  pageCount: number
  assetCount: number
  commitHash?: string
}
```

### DomainType
```typescript
enum DomainType {
  SUBDOMAIN = 'subdomain'
  CUSTOM = 'custom'
  TEMPORARY = 'temporary'
}
```

### DnsRecord
```typescript
interface DnsRecord {
  type: 'A' | 'AAAA' | 'CNAME' | 'TXT'
  name: string
  value: string
  ttl: number
}
```

### CacheRule
```typescript
interface CacheRule {
  pattern: string
  maxAge: number
  sMaxAge?: number
  staleWhileRevalidate?: number
}
```

### CDNProvider
```typescript
enum CDNProvider {
  CLOUDFLARE = 'cloudflare'
  CLOUDFRONT = 'cloudfront'
  FASTLY = 'fastly'
}
```

## ポート（インターフェース）

### DeploymentRepository
```typescript
interface DeploymentRepository {
  findById(id: DeploymentId): Promise<Deployment | null>
  findByProjectId(projectId: ProjectId): Promise<Deployment[]>
  save(deployment: Deployment): Promise<void>
}
```

### HostingProvider
```typescript
interface HostingProvider {
  deploy(project: DeploymentPackage): Promise<DeploymentResult>
  rollback(deploymentId: DeploymentId): Promise<void>
  getStatus(deploymentId: DeploymentId): Promise<DeploymentStatus>
  getLogs(deploymentId: DeploymentId): Promise<string[]>
}
```

### DomainProvider
```typescript
interface DomainProvider {
  checkAvailability(domain: string): Promise<boolean>
  configureDNS(domain: string, records: DnsRecord[]): Promise<void>
  verifyCNAME(domain: string): Promise<boolean>
  provisionSSL(domain: string): Promise<SslCertificate>
}
```

### CDNService
```typescript
interface CDNService {
  configure(config: CDNConfiguration): Promise<void>
  purgeCache(projectId: ProjectId, paths?: string[]): Promise<void>
  getUsageStats(projectId: ProjectId): Promise<CDNStats>
}
```

### StaticSiteGenerator
```typescript
interface StaticSiteGenerator {
  build(project: Project): Promise<BuildResult>
  optimize(assets: Asset[]): Promise<OptimizedAssets>
  generateSitemap(pages: Page[]): Promise<string>
}
```

## ユースケース

#### deployWebsite
ウェブサイトデプロイ
```typescript
interface DeployWebsiteInput {
  projectId: ProjectId
  environment: Environment
  userId: UserId
}

interface DeployWebsiteOutput {
  deployment: Deployment
  url: Url
  buildTime: number
}
```

#### rollbackDeployment
デプロイメントロールバック
```typescript
interface RollbackDeploymentInput {
  deploymentId: DeploymentId
  userId: UserId
}

interface RollbackDeploymentOutput {
  deployment: Deployment
}
```

#### configureCustomDomain
カスタムドメイン設定
```typescript
interface ConfigureCustomDomainInput {
  projectId: ProjectId
  domainName: string
  userId: UserId
}

interface ConfigureCustomDomainOutput {
  domain: Domain
  dnsInstructions: DnsRecord[]
}
```

#### verifyDomainOwnership
ドメイン所有権確認
```typescript
interface VerifyDomainOwnershipInput {
  domainId: DomainId
}

interface VerifyDomainOwnershipOutput {
  verified: boolean
  domain: Domain
}
```

#### provisionSSLCertificate
SSL証明書プロビジョニング
```typescript
interface ProvisionSSLCertificateInput {
  domainId: DomainId
}

interface ProvisionSSLCertificateOutput {
  certificate: SslCertificate
}
```

#### configureCDN
CDN設定
```typescript
interface ConfigureCDNInput {
  projectId: ProjectId
  provider: CDNProvider
  regions: string[]
  cacheRules?: CacheRule[]
}

interface ConfigureCDNOutput {
  configuration: CDNConfiguration
}
```

#### buildStaticSite
静的サイト生成
```typescript
interface BuildStaticSiteInput {
  projectId: ProjectId
  optimize?: boolean
}

interface BuildStaticSiteOutput {
  buildId: string
  files: BuildFile[]
  size: number
}
```

## ドメインイベント

```typescript
interface DeploymentStarted {
  deploymentId: DeploymentId
  projectId: ProjectId
  environment: Environment
  timestamp: DateTime
}

interface DeploymentCompleted {
  deploymentId: DeploymentId
  url: Url
  duration: number
  timestamp: DateTime
}

interface DeploymentFailed {
  deploymentId: DeploymentId
  error: string
  timestamp: DateTime
}

interface DomainVerified {
  domainId: DomainId
  domainName: string
  timestamp: DateTime
}

interface SSLProvisioned {
  certificateId: CertificateId
  domainName: string
  timestamp: DateTime
}
```

## ビジネスルール

1. **デプロイ頻度**: 1プロジェクトあたり1時間に10回まで
2. **ビルド時間制限**: 最大10分
3. **ファイルサイズ制限**: 1ファイル50MBまで
4. **総サイズ制限**: 1デプロイ500MBまで
5. **ドメイン数**: 1プロジェクト5ドメインまで
6. **SSL自動更新**: 有効期限30日前に自動更新
7. **ロールバック保持**: 直近10デプロイメントまで
8. **CDNキャッシュ**: デフォルト1時間