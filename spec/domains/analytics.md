# Analytics Domain

アクセス解析、利用統計を担当するドメイン。

## エンティティ

### PageView
ページビュー

```typescript
interface PageView {
  id: PageViewId
  projectId: ProjectId
  pageId?: PageId
  sessionId: SessionId
  path: string
  referrer?: string
  duration: number // seconds
  deviceInfo: DeviceInfo
  location?: GeoLocation
  timestamp: DateTime
}
```

### Session
セッション

```typescript
interface Session {
  id: SessionId
  visitorId: VisitorId
  projectId: ProjectId
  startTime: DateTime
  endTime?: DateTime
  pageViews: number
  bounced: boolean
  source?: TrafficSource
  deviceInfo: DeviceInfo
  location?: GeoLocation
}
```

### Visitor
訪問者

```typescript
interface Visitor {
  id: VisitorId
  projectId: ProjectId
  firstSeen: DateTime
  lastSeen: DateTime
  totalSessions: number
  totalPageViews: number
  attributes?: VisitorAttributes
}
```

### Event
イベント

```typescript
interface Event {
  id: EventId
  projectId: ProjectId
  sessionId: SessionId
  name: string
  category: EventCategory
  properties?: EventProperties
  timestamp: DateTime
}
```

### Report
レポート

```typescript
interface Report {
  id: ReportId
  projectId: ProjectId
  type: ReportType
  period: ReportPeriod
  data: ReportData
  generatedAt: DateTime
}
```

## 値オブジェクト

### DeviceInfo
```typescript
interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet'
  os: string
  browser: string
  screenResolution?: string
}
```

### GeoLocation
```typescript
interface GeoLocation {
  country: string
  city?: string
  region?: string
  latitude?: number
  longitude?: number
}
```

### TrafficSource
```typescript
interface TrafficSource {
  type: 'direct' | 'organic' | 'social' | 'referral' | 'paid'
  source?: string // google, facebook, etc.
  medium?: string // cpc, email, etc.
  campaign?: string
}
```

### VisitorAttributes
```typescript
interface VisitorAttributes {
  userId?: UserId
  email?: string
  customAttributes?: Record<string, any>
}
```

### EventCategory
```typescript
enum EventCategory {
  CLICK = 'click'
  SCROLL = 'scroll'
  FORM = 'form'
  VIDEO = 'video'
  DOWNLOAD = 'download'
  CUSTOM = 'custom'
}
```

### ReportType
```typescript
enum ReportType {
  TRAFFIC = 'traffic'
  ENGAGEMENT = 'engagement'
  CONVERSION = 'conversion'
  PERFORMANCE = 'performance'
  CUSTOM = 'custom'
}
```

### ReportPeriod
```typescript
interface ReportPeriod {
  start: DateTime
  end: DateTime
  granularity: 'hour' | 'day' | 'week' | 'month'
}
```

### ReportData
```typescript
interface ReportData {
  metrics: Metric[]
  dimensions: Dimension[]
  rows: any[][]
}

interface Metric {
  name: string
  value: number
  change?: number // percentage
}

interface Dimension {
  name: string
  values: string[]
}
```

## ポート（インターフェース）

### AnalyticsRepository
```typescript
interface AnalyticsRepository {
  savePageView(pageView: PageView): Promise<void>
  saveEvent(event: Event): Promise<void>
  getPageViews(projectId: ProjectId, period: ReportPeriod): Promise<PageView[]>
  getSessions(projectId: ProjectId, period: ReportPeriod): Promise<Session[]>
}
```

### ReportGenerator
```typescript
interface ReportGenerator {
  generateTrafficReport(projectId: ProjectId, period: ReportPeriod): Promise<Report>
  generateEngagementReport(projectId: ProjectId, period: ReportPeriod): Promise<Report>
  generateCustomReport(query: ReportQuery): Promise<Report>
}
```

### RealTimeAnalytics
```typescript
interface RealTimeAnalytics {
  getActiveSessions(projectId: ProjectId): Promise<number>
  getCurrentPageViews(projectId: ProjectId): Promise<PageView[]>
  getLiveEvents(projectId: ProjectId): AsyncIterable<Event>
}
```

## ユースケース

#### trackPageView
ページビュー追跡
```typescript
interface TrackPageViewInput {
  projectId: ProjectId
  pageId?: PageId
  path: string
  sessionId: string
  referrer?: string
  deviceInfo: DeviceInfo
}

interface TrackPageViewOutput {
  pageViewId: PageViewId
}
```

#### trackEvent
イベント追跡
```typescript
interface TrackEventInput {
  projectId: ProjectId
  sessionId: string
  eventName: string
  category: EventCategory
  properties?: Record<string, any>
}

interface TrackEventOutput {
  eventId: EventId
}
```

#### getTrafficReport
トラフィックレポート取得
```typescript
interface GetTrafficReportInput {
  projectId: ProjectId
  period: ReportPeriod
  dimensions?: string[]
}

interface GetTrafficReportOutput {
  report: Report
  summary: TrafficSummary
}

interface TrafficSummary {
  totalVisitors: number
  totalPageViews: number
  avgSessionDuration: number
  bounceRate: number
}
```

#### generateSEOReport
SEOレポート生成
```typescript
interface GenerateSEOReportInput {
  projectId: ProjectId
  period: ReportPeriod
}

interface GenerateSEOReportOutput {
  organicTraffic: number
  topKeywords: string[]
  topPages: PageRanking[]
  crawlErrors: CrawlError[]
}
```

#### analyzeUserBehavior
ユーザー行動分析
```typescript
interface AnalyzeUserBehaviorInput {
  projectId: ProjectId
  visitorId?: VisitorId
  period: ReportPeriod
}

interface AnalyzeUserBehaviorOutput {
  userFlow: UserFlow[]
  heatmaps: Heatmap[]
  conversionFunnel: ConversionFunnel
}
```

## ドメインイベント

```typescript
interface PageViewed {
  projectId: ProjectId
  pageId?: PageId
  visitorId: VisitorId
  timestamp: DateTime
}

interface EventTracked {
  projectId: ProjectId
  eventName: string
  category: EventCategory
  timestamp: DateTime
}

interface ReportGenerated {
  reportId: ReportId
  projectId: ProjectId
  type: ReportType
  timestamp: DateTime
}
```

## ビジネスルール

1. **データ保持期間**: 無料プラン30日、有料プラン1年
2. **サンプリング**: 月間100万PV以上は10%サンプリング
3. **リアルタイム**: 直近5分間のデータ
4. **レポート頻度**: 日次レポートは毎日午前2時に生成
5. **イベント制限**: 1セッション最大500イベント
6. **カスタムディメンション**: 最大20個まで定義可能
7. **データ匿名化**: IPアドレスは最後のオクテットを匿名化
8. **ボット除外**: 既知のボットトラフィックを自動除外