# Template Domain

プロジェクトテンプレートの管理を担当するドメイン。

## エンティティ

### Template
テンプレートの集約ルート

```typescript
interface Template {
  id: TemplateId
  name: TemplateName
  description?: string
  category: TemplateCategory
  thumbnail?: Url
  screenshots?: Url[]
  projectStructure: ProjectStructure
  author: UserId
  visibility: TemplateVisibility
  tags: string[]
  createdAt: DateTime
  updatedAt: DateTime
}
```

### ProjectStructure
テンプレートのプロジェクト構造

```typescript
interface ProjectStructure {
  pages: PageTemplate[]
  components: ComponentId[]
  settings: ProjectSettings
  assets: AssetReference[]
}

interface PageTemplate {
  name: string
  path: string
  content: PageContent
  seo?: PageSeo
}

interface AssetReference {
  type: AssetType
  url: Url
  placeholder?: boolean
}
```

## 値オブジェクト

### TemplateId
```typescript
type TemplateId = string // UUID形式
```

### TemplateName
```typescript
interface TemplateName {
  value: string
  validate(): boolean // 1-100文字
}
```

### TemplateCategory
```typescript
enum TemplateCategory {
  BUSINESS = 'business'
  PORTFOLIO = 'portfolio'
  BLOG = 'blog'
  ECOMMERCE = 'ecommerce'
  LANDING = 'landing'
  PERSONAL = 'personal'
  NONPROFIT = 'nonprofit'
  EVENT = 'event'
  OTHER = 'other'
}
```

### TemplateVisibility
```typescript
enum TemplateVisibility {
  PRIVATE = 'private'
  PUBLIC = 'public'
  MARKETPLACE = 'marketplace'
}
```

## ポート（インターフェース）

### TemplateRepository
```typescript
interface TemplateRepository {
  findById(id: TemplateId): Promise<Template | null>
  findByAuthor(userId: UserId): Promise<Template[]>
  search(criteria: SearchCriteria): Promise<Template[]>
  save(template: Template): Promise<void>
  delete(id: TemplateId): Promise<void>
}
```

### TemplateGenerator
```typescript
interface TemplateGenerator {
  generateFromProject(projectId: ProjectId): Promise<Template>
  applyTemplate(templateId: TemplateId, projectId: ProjectId): Promise<void>
  validateTemplate(template: Template): ValidationResult
}
```

## ユースケース

#### createTemplateFromProject
プロジェクトからテンプレート作成
```typescript
interface CreateTemplateFromProjectInput {
  projectId: ProjectId
  name: string
  description?: string
  category: TemplateCategory
  tags?: string[]
  userId: UserId
}

interface CreateTemplateFromProjectOutput {
  template: Template
}
```

#### initializeProjectFromTemplate
テンプレートからプロジェクト初期化
```typescript
interface InitializeProjectFromTemplateInput {
  templateId: TemplateId
  projectName: string
  userId: UserId
}

interface InitializeProjectFromTemplateOutput {
  projectId: ProjectId
}
```

#### getTemplateDetails
テンプレート詳細取得
```typescript
interface GetTemplateDetailsInput {
  templateId: TemplateId
}

interface GetTemplateDetailsOutput {
  template: Template
  previewPages: PageTemplate[]
  usedCount: number
}
```

#### searchTemplates
テンプレート検索
```typescript
interface SearchTemplatesInput {
  query?: string
  category?: TemplateCategory
  tags?: string[]
  author?: UserId
  visibility?: TemplateVisibility
}

interface SearchTemplatesOutput {
  templates: Template[]
  facets: SearchFacets
}
```

## ドメインイベント

```typescript
interface TemplateCreated {
  templateId: TemplateId
  author: UserId
  fromProjectId?: ProjectId
  timestamp: DateTime
}

interface TemplateUsed {
  templateId: TemplateId
  projectId: ProjectId
  userId: UserId
  timestamp: DateTime
}
```

## ビジネスルール

1. **名前の一意性**: ユーザー内でテンプレート名は一意
2. **コンテンツ制限**: テンプレートは最大50ページまで
3. **アセットサイズ**: テンプレート全体で100MBまで
4. **削除制限**: マーケットプレイスで使用中は削除不可
5. **公開条件**: 最低3ページが必要