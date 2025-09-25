# Publishingドメイン

## 概要
Webサイトの公開とホスティングに関するドメイン

## エンティティ

### Deployment
**説明**: Webサイトのデプロイメント

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | DeploymentId | デプロイメント識別子 |
| projectId | ProjectId | プロジェクト識別子 |
| version | string | デプロイメントバージョン |
| buildId | BuildId | ビルド識別子 |
| status | DeploymentStatus | デプロイメントステータス |
| url | DeploymentUrl | デプロイメントURL |
| customDomain | CustomDomain? | カスタムドメイン設定 |
| sslCertificate | SSLCertificate? | SSL証明書 |
| buildLogs | BuildLog[] | ビルドログ一覧 |
| assets | DeployedAsset[] | デプロイ済みアセット一覧 |
| metadata | DeploymentMetadata | デプロイメントメタデータ |
| environment | DeploymentEnvironment | デプロイメント環境 |
| rollbackTarget | RollbackTarget? | ロールバック対象 |
| previewUrl | PreviewUrl? | プレビューURL |
| deploymentHooks | DeploymentHook[] | デプロイメントフック一覧 |
| performanceMetrics | PerformanceMetrics? | パフォーマンスメトリクス |
| healthChecks | HealthCheck[] | ヘルスチェック設定 |
| configuration | DeploymentConfiguration | デプロイメント設定 |
| createdBy | UserId | 作成者 |
| createdAt | Date | 作成日時 |
| startedAt | Date? | 開始日時 |
| completedAt | Date? | 完了日時 |
| lastHealthCheck | Date? | 最終ヘルスチェック日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | start | デプロイメント開始後の新しいDeploymentインスタンスを作成 |
| 状態変更 | complete | デプロイメント完了後の新しいDeploymentインスタンスを作成 |
| 状態変更 | fail | デプロイメント失敗後の新しいDeploymentインスタンスを作成 |
| 状態変更 | cancel | デプロイメントキャンセル後の新しいDeploymentインスタンスを作成 |
| 状態変更 | rollback | ロールバック後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withUpdatedAssets | アセット更新後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withUpdatedConfiguration | 設定更新後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withCustomDomain | カスタムドメイン設定後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withSSLCertificate | SSL証明書設定後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withUpdatedHealthChecks | ヘルスチェック更新後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withPerformanceMetrics | パフォーマンスメトリクス記録後の新しいDeploymentインスタンスを作成 |
| 状態変更 | withDeploymentHook | デプロイメントフック追加後の新しいDeploymentインスタンスを作成 |
| 問い合わせ | isPending | 保留中かどうか |
| 問い合わせ | isBuilding | ビルド中かどうか |
| 問い合わせ | isDeploying | デプロイ中かどうか |
| 問い合わせ | isCompleted | 完了済みかどうか |
| 問い合わせ | isFailed | 失敗したかどうか |
| 問い合わせ | isCancelled | キャンセルされたかどうか |
| 問い合わせ | canRollback | ロールバック可能かどうか |
| 問い合わせ | canCancel | キャンセル可能かどうか |
| 問い合わせ | canRedeploy | 再デプロイ可能かどうか |
| 問い合わせ | hasCustomDomain | カスタムドメインが設定されているかどうか |
| 問い合わせ | hasSSLCertificate | SSL証明書が設定されているかどうか |
| 問い合わせ | isHealthy | ヘルスチェックが正常かどうか |
| 問い合わせ | getTotalSize | 総サイズを取得 |
| 問い合わせ | getAssetCount | アセット数を取得 |
| 問い合わせ | getDeploymentTime | デプロイ時間を取得 |
| 問い合わせ | getBuildTime | ビルド時間を取得 |
| 問い合わせ | getDeploymentUrl | デプロイメントURLを取得 |
| 問い合わせ | getPreviewUrl | プレビューURLを取得 |
| 問い合わせ | getEnvironment | デプロイメント環境を取得 |
| 問い合わせ | getLastErrorMessage | 最後のエラーメッセージを取得 |
| 問い合わせ | getHealthStatus | ヘルスステータスを取得 |
| 問い合わせ | getPerformanceScore | パフォーマンススコアを取得 |
| ファクトリー | create | 新規デプロイメント作成 |
| ファクトリー | createFromBuild | ビルドからデプロイメント作成 |
| ファクトリー | createPreview | プレビューデプロイメント作成 |

### Build
**説明**: ビルドプロセス

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | BuildId | ビルド識別子 |
| projectId | ProjectId | プロジェクト識別子 |
| trigger | BuildTrigger | ビルドトリガー |
| status | BuildStatus | ビルドステータス |
| branch | string | ビルド対象ブランチ |
| commit | string | コミットハッシュ |
| artifacts | BuildArtifact[] | ビルド成果物一覧 |
| logs | BuildLog[] | ビルドログ一覧 |
| metrics | BuildMetrics | ビルドメトリクス |
| environment | BuildEnvironment | ビルド環境 |
| configuration | BuildConfiguration | ビルド設定 |
| optimization | BuildOptimization | ビルド最適化設定 |
| dependencies | BuildDependency[] | 依存関係一覧 |
| errors | BuildError[] | エラー一覧 |
| warnings | BuildWarning[] | 警告一覧 |
| bundleAnalysis | BundleAnalysis? | バンドル分析結果 |
| createdBy | UserId | 作成者 |
| startedAt | Date | 開始日時 |
| completedAt | Date? | 完了日時 |
| lastLogAt | Date? | 最終ログ日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | start | ビルド開始後の新しいBuildインスタンスを作成 |
| 状態変更 | complete | ビルド完了後の新しいBuildインスタンスを作成 |
| 状態変更 | fail | ビルド失敗後の新しいBuildインスタンスを作成 |
| 状態変更 | cancel | ビルドキャンセル後の新しいBuildインスタンスを作成 |
| 状態変更 | addLog | ログ追加後の新しいBuildインスタンスを作成 |
| 状態変更 | addArtifact | 成果物追加後の新しいBuildインスタンスを作成 |
| 状態変更 | addError | エラー追加後の新しいBuildインスタンスを作成 |
| 状態変更 | addWarning | 警告追加後の新しいBuildインスタンスを作成 |
| 状態変更 | withBundleAnalysis | バンドル分析結果設定後の新しいBuildインスタンスを作成 |
| 状態変更 | withUpdatedMetrics | メトリクス更新後の新しいBuildインスタンスを作成 |
| 状態変更 | withOptimization | 最適化設定後の新しいBuildインスタンスを作成 |
| 問い合わせ | isPending | 保留中かどうか |
| 問い合わせ | isRunning | 実行中かどうか |
| 問い合わせ | isCompleted | 完了済みかどうか |
| 問い合わせ | isFailed | 失敗したかどうか |
| 問い合わせ | isCancelled | キャンセルされたかどうか |
| 問い合わせ | hasErrors | エラーがあるかどうか |
| 問い合わせ | hasWarnings | 警告があるかどうか |
| 問い合わせ | canRedeploy | 再デプロイ可能かどうか |
| 問い合わせ | canCancel | キャンセル可能かどうか |
| 問い合わせ | getBuildTime | ビルド時間を取得 |
| 問い合わせ | getArtifactCount | 成果物数を取得 |
| 問い合わせ | getTotalSize | 総サイズを取得 |
| 問い合わせ | getOptimizationRatio | 最適化率を取得 |
| 問い合わせ | getErrorCount | エラー数を取得 |
| 問い合わせ | getWarningCount | 警告数を取得 |
| 問い合わせ | getMemoryUsage | メモリ使用量を取得 |
| 問い合わせ | getCpuUsage | CPU使用量を取得 |
| 問い合わせ | getExitCode | 終了コードを取得 |
| 問い合わせ | getLastLogMessage | 最後のログメッセージを取得 |
| ファクトリー | create | 新規ビルド作成 |
| ファクトリー | createFromTrigger | トリガーからビルド作成 |

### SSLCertificate
**説明**: SSL証明書管理

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | CertificateId | 証明書識別子 |
| domain | DomainName | 対象ドメイン |
| status | CertificateStatus | 証明書ステータス |
| type | CertificateType | 証明書タイプ |
| issuer | string | 発行者 |
| serialNumber | string | シリアル番号 |
| validFrom | Date | 有効期間開始日 |
| validTo | Date | 有効期間終了日 |
| isWildcard | boolean | ワイルドカード証明書かどうか |
| certificateChain | string | 証明書チェーン |
| privateKey | string | 秘密鍵 |
| publicKey | string | 公開鍵 |
| fingerprint | string | フィンガープリント |
| autoRenew | boolean | 自動更新設定 |
| renewalThreshold | number | 更新閾値（日数） |
| validationMethod | ValidationMethod | 検証方法 |
| validationRecords | ValidationRecord[] | 検証レコード一覧 |
| lastRenewalAt | Date? | 最終更新日時 |
| nextRenewalAt | Date? | 次回更新予定日時 |
| createdAt | Date | 作成日時 |
| updatedAt | Date | 更新日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | issue | 証明書発行後の新しいSSLCertificateインスタンスを作成 |
| 状態変更 | renew | 証明書更新後の新しいSSLCertificateインスタンスを作成 |
| 状態変更 | revoke | 証明書失効後の新しいSSLCertificateインスタンスを作成 |
| 状態変更 | activate | 証明書有効化後の新しいSSLCertificateインスタンスを作成 |
| 状態変更 | withAutoRenewal | 自動更新設定後の新しいSSLCertificateインスタンスを作成 |
| 状態変更 | withValidationRecords | 検証レコード設定後の新しいSSLCertificateインスタンスを作成 |
| 状態変更 | withUpdatedPrivateKey | 秘密鍵更新後の新しいSSLCertificateインスタンスを作成 |
| 問い合わせ | isPending | 発行待ちかどうか |
| 問い合わせ | isValid | 有効かどうか |
| 問い合わせ | isExpired | 期限切れかどうか |
| 問い合わせ | isRevoked | 失効済みかどうか |
| 問い合わせ | canRenew | 更新可能かどうか |
| 問い合わせ | needsRenewal | 更新が必要かどうか |
| 問い合わせ | isAutoRenewEnabled | 自動更新が有効かどうか |
| 問い合わせ | getDaysUntilExpiry | 期限切れまでの日数を取得 |
| 問い合わせ | getDaysUntilRenewal | 更新予定日までの日数を取得 |
| 問い合わせ | getExpiryDate | 有効期限を取得 |
| 問い合わせ | getIssueDate | 発行日を取得 |
| 問い合わせ | getCertificateInfo | 証明書情報を取得 |
| 問い合わせ | validateChain | 証明書チェーンの有効性を検証 |
| 問い合わせ | validatePrivateKey | 秘密鍵の有効性を検証 |
| 問い合わせ | matchesDomain | ドメインと一致するかどうか |
| ファクトリー | create | 新規証明書作成 |
| ファクトリー | createWildcard | ワイルドカード証明書作成 |
| ファクトリー | createFromRequest | 証明書要求から作成 |

### EdgeDeployment
**説明**: エッジデプロイメント

**属性**:
| 属性名 | 型 | 説明 |
|-------|-----|------|
| id | EdgeDeploymentId | エッジデプロイメント識別子 |
| deploymentId | DeploymentId | 親デプロイメント識別子 |
| regions | EdgeRegion[] | デプロイ対象リージョン一覧 |
| status | EdgeDeploymentStatus | エッジデプロイメントステータス |
| functions | EdgeFunction[] | エッジファンクション一覧 |
| cdnConfig | CDNConfig | CDN設定 |
| cacheConfig | CacheConfig | キャッシュ設定 |
| compressionConfig | CompressionConfig | 圧縮設定 |
| redirects | Redirect[] | リダイレクト設定一覧 |
| headers | ResponseHeader[] | レスポンスヘッダー設定一覧 |
| rateLimits | RateLimit[] | レート制限設定一覧 |
| healthChecks | EdgeHealthCheck[] | エッジヘルスチェック一覧 |
| metrics | EdgeMetrics? | エッジメトリクス |
| createdAt | Date | 作成日時 |
| deployedAt | Date? | デプロイ日時 |
| lastUpdatedAt | Date? | 最終更新日時 |

**振る舞い**:
| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | deploy | エッジデプロイ後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | update | エッジ更新後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | rollback | エッジロールバック後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withCDNConfig | CDN設定更新後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withCacheConfig | キャッシュ設定更新後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withEdgeFunction | エッジファンクション追加後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withRedirects | リダイレクト設定後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withHeaders | ヘッダー設定後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withRateLimits | レート制限設定後の新しいEdgeDeploymentインスタンスを作成 |
| 状態変更 | withMetrics | メトリクス更新後の新しいEdgeDeploymentインスタンスを作成 |
| 問い合わせ | isDeployed | デプロイ済みかどうか |
| 問い合わせ | isPending | デプロイ待ちかどうか |
| 問い合わせ | hasCDNEnabled | CDNが有効かどうか |
| 問い合わせ | hasCompressionEnabled | 圧縮が有効かどうか |
| 問い合わせ | hasRateLimiting | レート制限が設定されているかどうか |
| 問い合わせ | getRegionCount | リージョン数を取得 |
| 問い合わせ | getFunctionCount | エッジファンクション数を取得 |
| 問い合わせ | getCacheHitRatio | キャッシュヒット率を取得 |
| 問い合わせ | getAverageResponseTime | 平均レスポンス時間を取得 |
| 問い合わせ | getTotalRequests | 総リクエスト数を取得 |
| 問い合わせ | getErrorRate | エラー率を取得 |
| ファクトリー | create | 新規エッジデプロイメント作成 |
| ファクトリー | createFromDeployment | デプロイメントからエッジデプロイメント作成 |

## 値オブジェクト

### 識別子

#### DeploymentId
- value: string (UUID)

#### BuildId
- value: string (UUID)

#### CertificateId
- value: string (UUID)

#### EdgeDeploymentId
- value: string (UUID)

#### PreviewUrl
- value: string
- expiresAt?: Date
- accessToken?: string

### デプロイメント関連

#### DeploymentStatus
- type: "pending" | "building" | "deploying" | "deployed" | "failed" | "cancelled"
- message?: string
- progress?: number
- startedAt?: Date
- completedAt?: Date

#### DeploymentUrl
- url: string
- subdomain: string
- customDomain?: string
- protocol: "http" | "https"

#### DeploymentEnvironment
- name: string
- type: "production" | "staging" | "development" | "preview"
- variables: EnvironmentVariable[]

#### DeploymentConfiguration
- buildCommand: string
- outputDirectory: string
- nodeVersion?: string
- environmentVariables: EnvironmentVariable[]
- buildSettings: BuildSettings

#### DeploymentMetadata
- buildTime: number
- deployTime: number
- assetCount: number
- totalSize: number
- compressionRatio: number
- lastDeployedBy: UserId

#### RollbackTarget
- deploymentId: DeploymentId
- version: string
- timestamp: Date
- reason?: string

### ビルド関連

#### BuildStatus
- type: "pending" | "running" | "success" | "failed" | "cancelled"
- phase?: "setup" | "build" | "test" | "deploy"
- startedAt?: Date
- completedAt?: Date

#### BuildTrigger
- type: "manual" | "auto" | "webhook" | "schedule" | "api"
- userId?: UserId
- source: string
- branch?: string
- commit?: string

#### BuildArtifact
- type: "html" | "css" | "js" | "image" | "font" | "manifest" | "other"
- path: string
- size: number
- hash: string
- compressed: boolean
- optimized: boolean

#### BuildLog
- timestamp: Date
- level: LogLevel
- message: string
- component?: string
- phase?: string

#### LogLevel
- type: "debug" | "info" | "warn" | "error"

#### BuildMetrics
- duration: number
- memoryUsage: number
- cpuUsage: number
- artifactCount: number
- outputSize: number
- cacheHitRatio: number

#### BuildError
- code: string
- message: string
- file?: string
- line?: number
- column?: number
- stack?: string
- severity: "error" | "warning"

#### BuildWarning
- code: string
- message: string
- file?: string
- line?: number
- column?: number

#### BuildEnvironment
- nodeVersion: string
- buildTool: string
- buildToolVersion: string
- operatingSystem: string
- architecture: string

#### BuildConfiguration
- command: string
- outputDir: string
- cacheEnabled: boolean
- parallelBuilds: boolean
- maxMemory?: number

#### BuildOptimization
- minification: boolean
- compression: boolean
- treeshaking: boolean
- bundleAnalysis: boolean
- imageOptimization: boolean

#### BuildDependency
- name: string
- version: string
- type: "production" | "development"
- resolved: boolean

#### BundleAnalysis
- totalSize: number
- gzippedSize: number
- moduleCount: number
- chunks: BundleChunk[]
- duplicates: string[]
- unusedExports: string[]

#### BundleChunk
- name: string
- size: number
- modules: string[]
- async: boolean

### SSL・ドメイン関連

#### CertificateStatus
- type: "pending" | "issued" | "valid" | "expired" | "revoked" | "failed"
- issuedAt?: Date
- expiresAt?: Date
- validationStatus?: string

#### CertificateType
- type: "dv" | "ov" | "ev" | "wildcard" | "multi-domain"
- description: string

#### CustomDomain
- domain: DomainName
- verified: boolean
- dnsRecords: DnsRecord[]
- verificationToken: string
- verifiedAt?: Date
- sslEnabled: boolean

#### DomainName
- value: string
- subdomain?: string
- tld: string
- validate(): boolean

#### DnsRecord
- type: "A" | "AAAA" | "CNAME" | "TXT" | "MX" | "NS"
- name: string
- value: string
- ttl: number
- priority?: number

#### ValidationMethod
- type: "dns" | "http" | "email"
- description: string

#### ValidationRecord
- type: string
- name: string
- value: string
- status: "pending" | "valid" | "invalid"

#### DomainVerification
- method: ValidationMethod
- token: string
- verified: boolean
- verifiedAt?: Date
- attempts: number

### アセット・静的サイト関連

#### DeployedAsset
- path: string
- url: string
- size: number
- mimeType: string
- etag: string
- lastModified: Date
- cached: boolean
- compressed: boolean

#### StaticSite
- pages: StaticPage[]
- assets: StaticAsset[]
- manifest: SiteManifest
- buildInfo: BuildInfo

#### StaticPage
- path: string
- html: string
- metadata: PageMetadata
- seoData: SeoData
- lastModified: Date

#### StaticAsset
- path: string
- content: Buffer | string
- mimeType: string
- optimized: boolean
- size: number

#### SiteManifest
- version: string
- pages: PageEntry[]
- assets: AssetEntry[]
- routes: RouteEntry[]
- buildId: BuildId

#### PageEntry
- path: string
- title: string
- lastModified: Date
- size: number

#### AssetEntry
- path: string
- hash: string
- size: number
- type: string

#### RouteEntry
- pattern: string
- page: string
- redirect?: string
- statusCode?: number

### エッジ・CDN関連

#### EdgeDeploymentStatus
- type: "pending" | "deploying" | "deployed" | "failed" | "updating"
- regions: string[]
- progress?: number

#### EdgeRegion
- code: string
- name: string
- location: string
- active: boolean

#### CDNConfig
- enabled: boolean
- regions: string[]
- cachePolicy: CachePolicy
- compressionEnabled: boolean
- minificationEnabled: boolean

#### CacheConfig
- enabled: boolean
- defaultTtl: number
- maxTtl: number
- rules: CacheRule[]

#### CachePolicy
- defaultTtl: number
- maxTtl: number
- rules: CacheRule[]
- bypassPatterns: string[]

#### CacheRule
- pattern: string
- ttl: number
- headers: string[]
- conditions: CacheCondition[]

#### CacheCondition
- type: "header" | "query" | "path"
- key: string
- value: string
- operator: "equals" | "contains" | "starts_with"

#### CompressionConfig
- enabled: boolean
- types: string[]
- level: number
- algorithms: string[]

#### EdgeFunction
- id: string
- name: string
- code: string
- triggers: EdgeTrigger[]
- runtime: string
- timeout: number

#### EdgeTrigger
- event: "request" | "response" | "error"
- pattern: string
- methods?: string[]

#### EdgeMetrics
- requestCount: number
- cacheHitRatio: number
- averageResponseTime: number
- errorRate: number
- bandwidth: number

### パフォーマンス・モニタリング関連

#### HealthCheck
- url: string
- expectedStatus: number
- timeout: number
- interval: number
- retries: number
- enabled: boolean

#### EdgeHealthCheck
- region: string
- url: string
- status: "healthy" | "unhealthy" | "unknown"
- lastCheck: Date
- responseTime: number

#### PerformanceMetrics
- loadTime: number
- firstContentfulPaint: number
- timeToInteractive: number
- cumulativeLayoutShift: number
- firstInputDelay: number
- largestContentfulPaint: number

#### HealthStatus
- status: "healthy" | "degraded" | "unhealthy"
- checks: HealthCheckResult[]
- lastUpdated: Date

#### HealthCheckResult
- name: string
- status: "pass" | "fail"
- responseTime: number
- message?: string

### フック・設定関連

#### DeploymentHook
- id: string
- name: string
- url: string
- events: string[]
- secret?: string
- active: boolean

#### Redirect
- source: string
- destination: string
- statusCode: number
- permanent: boolean

#### ResponseHeader
- name: string
- value: string
- paths: string[]
- secure: boolean

#### RateLimit
- path: string
- limit: number
- window: number
- identifier: "ip" | "user" | "api_key"

#### EnvironmentVariable
- key: string
- value: string
- encrypted: boolean
- scope: "build" | "runtime" | "both"

#### BuildSettings
- nodeVersion?: string
- npmVersion?: string
- yarnVersion?: string
- buildTimeout?: number
- cacheEnabled?: boolean

#### BuildInfo
- buildId: BuildId
- version: string
- timestamp: Date
- branch: string
- commit: string

## ユースケース

### createBuild
新規ビルドを作成する

- 入力: projectId, trigger, branch?, commit?
- 出力: Build
- 事前条件: プロジェクトが存在
- 事後条件: ビルドが作成され、ビルドキューに追加される

### startBuild
ビルドを開始する

- 入力: buildId
- 出力: void
- 事前条件: ビルドが存在、ビルドが待機中
- 事後条件: ビルドが開始される

### cancelBuild
ビルドをキャンセルする

- 入力: buildId
- 出力: void
- 事前条件: ビルドが実行中または待機中
- 事後条件: ビルドがキャンセルされる

### getBuild
ビルド詳細を取得する

- 入力: buildId
- 出力: Build
- 事前条件: ビルドが存在
- 事後条件: なし（副作用なし）

### getBuildLogs
ビルドログを取得する

- 入力: buildId, offset?, limit?
- 出力: BuildLog[]
- 事前条件: ビルドが存在
- 事後条件: なし（副作用なし）

### getBuildArtifacts
ビルド成果物を取得する

- 入力: buildId
- 出力: BuildArtifact[]
- 事前条件: ビルドが完了
- 事後条件: なし（副作用なし）

### analyzeBuild
ビルドを分析する

- 入力: buildId
- 出力: BundleAnalysis
- 事前条件: ビルドが完了、分析が有効
- 事後条件: 分析結果が生成される

### optimizeBuild
ビルドを最適化する

- 入力: projectId, optimizations
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: ビルド最適化設定が更新される

### buildStaticSite
静的サイトをビルドする

- 入力: projectId, configuration?
- 出力: StaticSite
- 事前条件: プロジェクトが存在、ビルド設定が有効
- 事後条件: 静的サイトが生成される

### createDeployment
新規デプロイメントを作成する

- 入力: projectId, buildId, environment?
- 出力: Deployment
- 事前条件: プロジェクトが存在、ビルドが完了
- 事後条件: デプロイメントが作成される

### startDeployment
デプロイメントを開始する

- 入力: deploymentId
- 出力: void
- 事前条件: デプロイメントが存在、デプロイメントが待機中
- 事後条件: デプロイメントが開始される

### cancelDeployment
デプロイメントをキャンセルする

- 入力: deploymentId
- 出力: void
- 事前条件: デプロイメントが実行中または待機中
- 事後条件: デプロイメントがキャンセルされる

### getDeployment
デプロイメント詳細を取得する

- 入力: deploymentId
- 出力: Deployment
- 事前条件: デプロイメントが存在
- 事後条件: なし（副作用なし）

### listDeployments
デプロイメント一覧を取得する

- 入力: projectId, limit?, offset?
- 出力: Deployment[]
- 事前条件: プロジェクトが存在
- 事後条件: なし（副作用なし）

### publishProject
プロジェクトを公開する

- 入力: projectId, deploymentId?
- 出力: Deployment
- 事前条件: プロジェクトが存在、デプロイメントが完了
- 事後条件: プロジェクトが公開される

### unpublishProject
プロジェクトを非公開にする

- 入力: projectId
- 出力: void
- 事前条件: プロジェクトが公開中
- 事後条件: プロジェクトが非公開になる

### rollbackDeployment
デプロイメントをロールバックする

- 入力: projectId, targetDeploymentId
- 出力: Deployment
- 事前条件: ターゲットデプロイメントが存在、ロールバック可能
- 事後条件: 前のデプロイメントにロールバックされる

### createPreviewDeployment
プレビューデプロイメントを作成する

- 入力: projectId, buildId, branch?
- 出力: Deployment
- 事前条件: プロジェクトが存在、ビルドが完了
- 事後条件: プレビューデプロイメントが作成される

### deployToEdge
エッジにデプロイする

- 入力: deploymentId, regions
- 出力: EdgeDeployment
- 事前条件: デプロイメントが完了、エッジ機能が有効
- 事後条件: 指定リージョンにエッジデプロイされる

### updateEdgeDeployment
エッジデプロイメントを更新する

- 入力: edgeDeploymentId, configuration
- 出力: void
- 事前条件: エッジデプロイメントが存在
- 事後条件: エッジデプロイメントが更新される

### configureCustomDomain
カスタムドメインを設定する

- 入力: projectId, domain
- 出力: CustomDomain
- 事前条件: プロジェクトが存在、ドメインが有効
- 事後条件: カスタムドメインが設定される

### verifyDomainOwnership
ドメイン所有権を検証する

- 入力: customDomainId, method
- 出力: DomainVerification
- 事前条件: カスタムドメインが設定済み
- 事後条件: ドメイン検証が実行される

### removeDomain
カスタムドメインを削除する

- 入力: customDomainId
- 出力: void
- 事前条件: カスタムドメインが存在
- 事後条件: カスタムドメインが削除される

### provisionSSLCertificate
SSL証明書をプロビジョニングする

- 入力: customDomainId, certificateType?
- 出力: SSLCertificate
- 事前条件: カスタムドメインが検証済み
- 事後条件: SSL証明書が発行される

### renewSSLCertificate
SSL証明書を更新する

- 入力: certificateId
- 出力: SSLCertificate
- 事前条件: 証明書が存在、更新可能
- 事後条件: SSL証明書が更新される

### revokeSSLCertificate
SSL証明書を失効する

- 入力: certificateId, reason?
- 出力: void
- 事前条件: 証明書が存在、有効
- 事後条件: SSL証明書が失効される

### manageSSLCertificate
SSL証明書を管理する

- 入力: certificateId, action, options?
- 出力: void
- 事前条件: 証明書が存在
- 事後条件: 指定されたアクションが実行される

### configureCDN
CDNを設定する

- 入力: projectId, cdnConfig
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: CDN設定が更新される

### updateCachePolicy
キャッシュポリシーを更新する

- 入力: projectId, cachePolicy
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: キャッシュポリシーが更新される

### invalidateCache
キャッシュを無効化する

- 入力: projectId, paths?, tags?
- 出力: void
- 事前条件: プロジェクトが公開中
- 事後条件: 指定されたキャッシュが無効化される

### optimizeAssets
アセットを最適化する

- 入力: buildId, optimizations
- 出力: BuildArtifact[]
- 事前条件: ビルドが完了
- 事後条件: アセットが最適化される

### compressAssets
アセットを圧縮する

- 入力: assets, compressionConfig
- 出力: BuildArtifact[]
- 事前条件: アセットが存在
- 事後条件: アセットが圧縮される

### generateSitemap
サイトマップを生成する

- 入力: projectId, options?
- 出力: string
- 事前条件: プロジェクトが公開中
- 事後条件: サイトマップが生成される

### createDeploymentHook
デプロイメントフックを作成する

- 入力: projectId, hookConfig
- 出力: DeploymentHook
- 事前条件: プロジェクトが存在
- 事後条件: デプロイメントフックが作成される

### updateDeploymentHook
デプロイメントフックを更新する

- 入力: hookId, hookConfig
- 出力: void
- 事前条件: フックが存在
- 事後条件: デプロイメントフックが更新される

### deleteDeploymentHook
デプロイメントフックを削除する

- 入力: hookId
- 出力: void
- 事前条件: フックが存在
- 事後条件: デプロイメントフックが削除される

### triggerDeploymentHook
デプロイメントフックをトリガーする

- 入力: hookId, event, payload
- 出力: void
- 事前条件: フックが存在、有効
- 事後条件: フックが実行される

### setupEdgeFunction
エッジファンクションを設定する

- 入力: projectId, edgeFunction
- 出力: void
- 事前条件: プロジェクトが存在、エッジ機能が有効
- 事後条件: エッジファンクションが設定される

### updateEdgeFunction
エッジファンクションを更新する

- 入力: functionId, edgeFunction
- 出力: void
- 事前条件: エッジファンクションが存在
- 事後条件: エッジファンクションが更新される

### deleteEdgeFunction
エッジファンクションを削除する

- 入力: functionId
- 出力: void
- 事前条件: エッジファンクションが存在
- 事後条件: エッジファンクションが削除される

### configureRedirects
リダイレクトを設定する

- 入力: projectId, redirects
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: リダイレクト設定が更新される

### configureHeaders
レスポンスヘッダーを設定する

- 入力: projectId, headers
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: レスポンスヘッダー設定が更新される

### configureRateLimiting
レート制限を設定する

- 入力: projectId, rateLimits
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: レート制限設定が更新される

### setupEnvironmentVariables
環境変数を設定する

- 入力: projectId, variables, scope?
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: 環境変数が設定される

### updateBuildSettings
ビルド設定を更新する

- 入力: projectId, buildSettings
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: ビルド設定が更新される

### configureCompressionSettings
圧縮設定を更新する

- 入力: projectId, compressionConfig
- 出力: void
- 事前条件: プロジェクトが存在
- 事後条件: 圧縮設定が更新される

### createHealthCheck
ヘルスチェックを作成する

- 入力: deploymentId, healthCheck
- 出力: void
- 事前条件: デプロイメントが存在
- 事後条件: ヘルスチェックが作成される

### updateHealthCheck
ヘルスチェックを更新する

- 入力: healthCheckId, healthCheck
- 出力: void
- 事前条件: ヘルスチェックが存在
- 事後条件: ヘルスチェック設定が更新される

### executeHealthCheck
ヘルスチェックを実行する

- 入力: deploymentId
- 出力: HealthStatus
- 事前条件: デプロイメントが存在
- 事後条件: ヘルスチェックが実行される

### getDeploymentHealth
デプロイメントのヘルス状態を取得する

- 入力: deploymentId
- 出力: HealthStatus
- 事前条件: デプロイメントが存在
- 事後条件: なし（副作用なし）

### measurePerformance
パフォーマンスを測定する

- 入力: deploymentId, urls?
- 出力: PerformanceMetrics[]
- 事前条件: デプロイメントが公開中
- 事後条件: パフォーマンス測定が実行される

### getDeploymentMetrics
デプロイメントメトリクスを取得する

- 入力: deploymentId, timeRange?
- 出力: EdgeMetrics
- 事前条件: デプロイメントが存在
- 事後条件: なし（副作用なし）

### monitorDeployment
デプロイメントを監視する

- 入力: deploymentId, duration?
- 出力: DeploymentStatus
- 事前条件: デプロイメントが存在
- 事後条件: 監視が開始される

### getDeploymentLogs
デプロイメントログを取得する

- 入力: deploymentId, level?, component?, limit?
- 出力: BuildLog[]
- 事前条件: デプロイメントが存在
- 事後条件: なし（副作用なし）

### exportDeploymentData
デプロイメントデータをエクスポートする

- 入力: deploymentId, format
- 出力: string
- 事前条件: デプロイメントが存在
- 事後条件: なし（副作用なし）

### cloneDeployment
デプロイメントを複製する

- 入力: deploymentId, targetEnvironment?
- 出力: Deployment
- 事前条件: デプロイメントが存在
- 事後条件: 新しいデプロイメントが作成される

### compareDeployments
デプロイメントを比較する

- 入力: deploymentId1, deploymentId2
- 出力: DeploymentDiff
- 事前条件: 両方のデプロイメントが存在
- 事後条件: なし（副作用なし）

### scheduleBuild
ビルドをスケジュールする

- 入力: projectId, schedule, configuration?
- 出力: ScheduledBuild
- 事前条件: プロジェクトが存在
- 事後条件: ビルドスケジュールが作成される

### cancelScheduledBuild
スケジュールされたビルドをキャンセルする

- 入力: scheduledBuildId
- 出力: void
- 事前条件: スケジュールされたビルドが存在
- 事後条件: ビルドスケジュールがキャンセルされる