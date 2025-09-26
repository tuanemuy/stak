# Component Domain

再利用可能なUIコンポーネントの定義と管理を担当するドメイン。

## エンティティ

### Component
コンポーネントの集約ルート

```typescript
interface Component {
  id: ComponentId
  name: ComponentName
  description?: string
  category: ComponentCategory
  schema: ComponentSchema
  defaultProps: ComponentProps
  thumbnail?: Url
  author: UserId
  version: ComponentVersion
  visibility: ComponentVisibility
  tags: string[]
  createdAt: DateTime
  updatedAt: DateTime
}
```

### ComponentVersion
コンポーネントのバージョン管理

```typescript
interface ComponentVersion {
  id: VersionId
  componentId: ComponentId
  version: SemanticVersion
  schema: ComponentSchema
  changelog?: string
  createdAt: DateTime
}
```

## 値オブジェクト

### ComponentId
```typescript
type ComponentId = string // UUID形式
```

### ComponentName
```typescript
interface ComponentName {
  value: string
  validate(): boolean // 1-50文字、英数字とハイフン
}
```

### ComponentCategory
```typescript
enum ComponentCategory {
  LAYOUT = 'layout'
  NAVIGATION = 'navigation'
  CONTENT = 'content'
  FORM = 'form'
  MEDIA = 'media'
  ECOMMERCE = 'ecommerce'
  SOCIAL = 'social'
  CUSTOM = 'custom'
}
```

### ComponentSchema
コンポーネント定義スキーマ
```typescript
interface ComponentSchema {
  type: 'basic' | 'composite'
  structure: ComponentStructure
  properties: PropertyDefinition[]
  styles: StyleDefinition[]
  events?: EventDefinition[]
  slots?: SlotDefinition[]
}

interface ComponentStructure {
  tagName: string
  children?: ComponentStructure[]
  attributes?: Record<string, any>
}

interface PropertyDefinition {
  name: string
  type: PropertyType
  default?: any
  required?: boolean
  validation?: PropertyValidation
  label?: string
  description?: string
  group?: string
}

type PropertyType = 'string' | 'number' | 'boolean' | 'color' | 'url' | 'select' | 'array' | 'object'

interface PropertyValidation {
  min?: number
  max?: number
  pattern?: string
  options?: any[]
}

interface StyleDefinition {
  name: string
  cssProperties: string[]
  responsive?: boolean
}

interface EventDefinition {
  name: string
  description?: string
}

interface SlotDefinition {
  name: string
  accepts?: ComponentCategory[]
  multiple?: boolean
}
```

### ComponentVisibility
```typescript
enum ComponentVisibility {
  PRIVATE = 'private'
  PUBLIC = 'public'
  MARKETPLACE = 'marketplace'
}
```

### SemanticVersion
```typescript
interface SemanticVersion {
  major: number
  minor: number
  patch: number
  toString(): string // "1.2.3"
  isCompatible(other: SemanticVersion): boolean
}
```

## ポート（インターフェース）

### ComponentRepository
```typescript
interface ComponentRepository {
  findById(id: ComponentId): Promise<Component | null>
  findByAuthor(userId: UserId): Promise<Component[]>
  search(criteria: SearchCriteria): Promise<Component[]>
  save(component: Component): Promise<void>
  delete(id: ComponentId): Promise<void>
}
```

### ComponentVersionRepository
```typescript
interface ComponentVersionRepository {
  findByComponentId(componentId: ComponentId): Promise<ComponentVersion[]>
  findByVersion(componentId: ComponentId, version: SemanticVersion): Promise<ComponentVersion | null>
  save(version: ComponentVersion): Promise<void>
}
```

### ComponentValidator
```typescript
interface ComponentValidator {
  validateSchema(schema: ComponentSchema): ValidationResult
  validateProps(schema: ComponentSchema, props: ComponentProps): ValidationResult
  testComponent(component: Component): TestResult
}

interface ValidationResult {
  valid: boolean
  errors?: ValidationError[]
}

interface ValidationError {
  path: string
  message: string
}
```

### ComponentRenderer
```typescript
interface ComponentRenderer {
  render(component: Component, props: ComponentProps): string
  preview(component: Component): string
  generateThumbnail(component: Component): Promise<Url>
}
```

## ユースケース

### コンポーネント管理

#### createComponent
コンポーネント作成
```typescript
interface CreateComponentInput {
  name: string
  description?: string
  category: ComponentCategory
  schema: ComponentSchema
  defaultProps?: ComponentProps
  tags?: string[]
  userId: UserId
}

interface CreateComponentOutput {
  component: Component
}
```

#### getComponent
コンポーネント詳細取得
```typescript
interface GetComponentInput {
  componentId: ComponentId
}

interface GetComponentOutput {
  component: Component
  versions: ComponentVersion[]
}
```

#### listComponents
コンポーネント一覧取得
```typescript
interface ListComponentsInput {
  userId?: UserId
  category?: ComponentCategory
  visibility?: ComponentVisibility
  tags?: string[]
  sortBy?: 'name' | 'createdAt' | 'popularity'
  limit?: number
  offset?: number
}

interface ListComponentsOutput {
  components: Component[]
  total: number
}
```

#### updateComponent
コンポーネント更新
```typescript
interface UpdateComponentInput {
  componentId: ComponentId
  userId: UserId
  name?: string
  description?: string
  schema?: ComponentSchema
  defaultProps?: ComponentProps
  tags?: string[]
  createVersion?: boolean
}

interface UpdateComponentOutput {
  component: Component
  version?: ComponentVersion
}
```

#### deleteComponent
コンポーネント削除
```typescript
interface DeleteComponentInput {
  componentId: ComponentId
  userId: UserId
}

interface DeleteComponentOutput {
  success: boolean
}
```

#### searchComponents
コンポーネント検索
```typescript
interface SearchComponentsInput {
  query: string
  category?: ComponentCategory
  author?: UserId
  tags?: string[]
}

interface SearchComponentsOutput {
  components: Component[]
  facets: SearchFacets
}
```

### スキーマ管理

#### validateComponentSchema
スキーマ検証
```typescript
interface ValidateComponentSchemaInput {
  schema: ComponentSchema
}

interface ValidateComponentSchemaOutput {
  valid: boolean
  errors?: ValidationError[]
}
```

#### testComponent
コンポーネントテスト
```typescript
interface TestComponentInput {
  componentId: ComponentId
  testCases?: TestCase[]
}

interface TestComponentOutput {
  passed: boolean
  results: TestResult[]
}

interface TestCase {
  name: string
  props: ComponentProps
  expectedOutput?: string
}
```

### インポート/エクスポート

#### exportComponent
コンポーネントエクスポート
```typescript
interface ExportComponentInput {
  componentId: ComponentId
  format: 'json' | 'react' | 'vue' | 'webcomponent'
}

interface ExportComponentOutput {
  data: string
  filename: string
}
```

#### importComponent
コンポーネントインポート
```typescript
interface ImportComponentInput {
  data: string
  format: 'json' | 'react' | 'vue' | 'webcomponent'
  userId: UserId
}

interface ImportComponentOutput {
  component: Component
}
```

### ドキュメント生成

#### generateComponentDocumentation
ドキュメント生成
```typescript
interface GenerateComponentDocumentationInput {
  componentId: ComponentId
  format: 'markdown' | 'html'
}

interface GenerateComponentDocumentationOutput {
  documentation: string
}
```

## ドメインイベント

```typescript
interface ComponentCreated {
  componentId: ComponentId
  author: UserId
  category: ComponentCategory
  timestamp: DateTime
}

interface ComponentUpdated {
  componentId: ComponentId
  version: SemanticVersion
  changes: string[]
  timestamp: DateTime
}

interface ComponentDeleted {
  componentId: ComponentId
  timestamp: DateTime
}

interface ComponentPublished {
  componentId: ComponentId
  visibility: ComponentVisibility
  timestamp: DateTime
}
```

## ビジネスルール

1. **名前の一意性**: ユーザー内でコンポーネント名は一意
2. **バージョニング**: セマンティックバージョニングに従う
3. **互換性**: メジャーバージョン変更は破壊的変更を含む
4. **プロパティ検証**: 必須プロパティは必ず定義が必要
5. **削除制限**: マーケットプレイスで販売中は削除不可
6. **更新権限**: 作成者のみ更新可能
7. **公開制限**: スキーマ検証とテストに合格が必要
8. **タグ制限**: 最大10個まで
9. **スロット制限**: 最大5個まで定義可能
10. **プロパティ制限**: 最大50個まで定義可能