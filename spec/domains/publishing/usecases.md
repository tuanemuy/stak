# Publishingドメインのユースケース

## buildStaticSite
**説明**: プロジェクトから静的サイトをビルドする
**入力**:
- projectId: string
- buildConfig?: BuildConfig
**出力**:
- buildId: string
- outputPath: string
- artifacts: BuildArtifact[]
**事前条件**:
- プロジェクトが存在する
- プロジェクトがビルド可能な状態である
**事後条件**:
- 静的ファイルが生成される

## deployWebsite
**説明**: ビルドしたWebサイトをデプロイする
**入力**:
- projectId: string
- buildId: string
- environment: 'production' | 'staging'
**出力**:
- deploymentId: string
- url: string
- status: DeploymentStatus
**事前条件**:
- ビルドが成功している
**事後条件**:
- Webサイトがデプロイされる
- URLが有効になる

## deployToEdge
**説明**: エッジロケーションにデプロイする
**入力**:
- deploymentId: string
- regions: string[]
**出力**:
- edgeDeployments: EdgeDeployment[]
**事前条件**:
- デプロイメントが存在する
**事後条件**:
- 指定リージョンにデプロイされる

## configureCDN
**説明**: CDN設定を構成する
**入力**:
- projectId: string
- cdnSettings: CDNSettings
**出力**:
- cdnEndpoint: string
- distributionId: string
**事前条件**:
- プロジェクトが公開済みである
**事後条件**:
- CDNが設定される
- キャッシュルールが適用される

## configureCustomDomain
**説明**: カスタムドメインを設定する
**入力**:
- projectId: string
- domain: string
- subdomains?: string[]
**出力**:
- dnsRecords: DNSRecord[]
- verificationCode: string
**事前条件**:
- ドメインが有効な形式である
**事後条件**:
- ドメイン設定が保存される
- DNS検証が開始される

## verifyDomainOwnership
**説明**: ドメインの所有権を確認する
**入力**:
- projectId: string
- domain: string
- verificationMethod: 'dns' | 'file'
**出力**:
- isVerified: boolean
- verificationDetails: VerificationDetails
**事前条件**:
- ドメイン設定が存在する
**事後条件**:
- 所有権が確認される

## provisionSSLCertificate
**説明**: SSL証明書をプロビジョニングする
**入力**:
- projectId: string
- domain: string
**出力**:
- certificateId: string
- status: CertificateStatus
- expiryDate: Date
**事前条件**:
- ドメイン所有権が確認済みである
**事後条件**:
- SSL証明書が発行される
- HTTPSが有効になる

## manageSSL
**説明**: SSL証明書を管理する
**入力**:
- certificateId: string
- action: 'renew' | 'revoke' | 'download'
**出力**:
- result: SSLManagementResult
**事前条件**:
- 証明書が存在する
**事後条件**:
- 指定されたアクションが実行される

## monitorDeployment
**説明**: デプロイメントの状態を監視する
**入力**:
- deploymentId: string
**出力**:
- status: DeploymentStatus
- metrics: DeploymentMetrics
- logs: DeploymentLog[]
**事前条件**:
- デプロイメントが存在する
**事後条件**:
- なし

## rollbackDeployment
**説明**: デプロイメントを以前のバージョンにロールバックする
**入力**:
- projectId: string
- targetDeploymentId: string
**出力**:
- rollbackId: string
- status: RollbackStatus
**事前条件**:
- ターゲットデプロイメントが存在する
**事後条件**:
- 以前のバージョンが復元される

## generateSitemap
**説明**: サイトマップを生成する
**入力**:
- projectId: string
- baseUrl: string
- options?: SitemapOptions
**出力**:
- sitemapUrl: string
- pageCount: number
**事前条件**:
- プロジェクトが公開済みである
**事後条件**:
- サイトマップが生成される

## optimizeAssets
**説明**: アセットを最適化する
**入力**:
- deploymentId: string
- optimizationLevel: 'basic' | 'advanced'
**出力**:
- optimizedAssets: Asset[]
- savedBytes: number
**事前条件**:
- デプロイメントが存在する
**事後条件**:
- アセットが最適化される

## unpublishProject
**説明**: プロジェクトの公開を停止する
**入力**:
- projectId: string
- keepDNS?: boolean
**出力**:
- success: boolean
**事前条件**:
- プロジェクトが公開中である
**事後条件**:
- プロジェクトが非公開になる
- （オプション）DNS設定が保持される

## publishProject
**説明**: プロジェクトを公開する
**入力**:
- projectId: string
- publishSettings: PublishSettings
**出力**:
- publishedUrl: string
- deploymentId: string
**事前条件**:
- プロジェクトが存在する
- ビルドが成功している
**事後条件**:
- プロジェクトが公開される

## linkAnalytics
**説明**: アナリティクスサービスとリンクする
**入力**:
- projectId: string
- analyticsProvider: 'google' | 'custom'
- trackingId: string
**出力**:
- success: boolean
**事前条件**:
- プロジェクトが公開済みである
**事後条件**:
- アナリティクストラッキングが有効になる

## updateSEOSettings
**説明**: SEO設定を更新する
**入力**:
- projectId: string
- seoSettings: SEOSettings
**出力**:
- success: boolean
**事前条件**:
- プロジェクトが存在する
**事後条件**:
- SEO設定が更新される

## getActivityFeed
**説明**: デプロイメントアクティビティフィードを取得する
**入力**:
- projectId: string
- limit?: number
**出力**:
- activities: DeploymentActivity[]
**事前条件**:
- プロジェクトが存在する
**事後条件**:
- なし

## getSystemNotifications
**説明**: システム通知（メンテナンスなど）を取得する
**入力**:
- projectId: string
**出力**:
- notifications: SystemNotification[]
**事前条件**:
- なし
**事後条件**:
- なし

## getUserStatistics
**説明**: 公開プロジェクトの統計を取得する
**入力**:
- projectId: string
- dateRange?: DateRange
**出力**:
- statistics: PublishingStatistics
**事前条件**:
- プロジェクトが公開済みである
**事後条件**:
- なし