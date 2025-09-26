# Editor Domain

ビジュアルエディタのビジネスロジックを担当するドメイン。

## エンティティ

### EditSession
編集セッション

```typescript
interface EditSession {
  id: SessionId
  userId: UserId
  pageId: PageId
  startedAt: DateTime
  lastActivityAt: DateTime
  changes: EditChange[]
  autosaveEnabled: boolean
}
```

### EditHistory
編集履歴

```typescript
interface EditHistory {
  id: HistoryId
  pageId: PageId
  userId: UserId
  action: EditAction
  before?: PageContent
  after?: PageContent
  timestamp: DateTime
}
```

### EditChange
編集変更

```typescript
interface EditChange {
  id: ChangeId
  type: ChangeType
  target: ChangeTarget
  oldValue?: any
  newValue?: any
  timestamp: DateTime
}
```

## 値オブジェクト

### EditAction
```typescript
enum EditAction {
  ADD_COMPONENT = 'add_component'
  REMOVE_COMPONENT = 'remove_component'
  UPDATE_COMPONENT = 'update_component'
  MOVE_COMPONENT = 'move_component'
  UPDATE_STYLES = 'update_styles'
  UPDATE_CONTENT = 'update_content'
}
```

### ChangeType
```typescript
enum ChangeType {
  ADD = 'add'
  UPDATE = 'update'
  DELETE = 'delete'
  MOVE = 'move'
}
```

### ChangeTarget
```typescript
interface ChangeTarget {
  nodeId: string
  componentId?: ComponentId
  property?: string
}
```

### DragDropContext
```typescript
interface DragDropContext {
  sourceNodeId: string
  targetParentId?: string
  targetIndex: number
  dropPosition: 'before' | 'after' | 'inside'
}
```

### DevicePreview
```typescript
enum DevicePreview {
  DESKTOP = 'desktop'
  TABLET = 'tablet'
  MOBILE = 'mobile'
}
```

## ポート（インターフェース）

### EditSessionRepository
```typescript
interface EditSessionRepository {
  findByPageId(pageId: PageId): Promise<EditSession | null>
  save(session: EditSession): Promise<void>
  delete(id: SessionId): Promise<void>
}
```

### EditHistoryRepository
```typescript
interface EditHistoryRepository {
  findByPageId(pageId: PageId, limit?: number): Promise<EditHistory[]>
  save(history: EditHistory): Promise<void>
  deleteOldHistory(pageId: PageId, keepDays: number): Promise<void>
}
```

### PreviewGenerator
```typescript
interface PreviewGenerator {
  generatePreview(page: Page, device: DevicePreview): string
  generateShareableLink(pageId: PageId): Promise<ShareableLink>
}
```

## ユースケース

#### addComponent
コンポーネント追加
```typescript
interface AddComponentInput {
  pageId: PageId
  componentId: ComponentId
  parentNodeId?: string
  index?: number
  props?: ComponentProps
  userId: UserId
}

interface AddComponentOutput {
  nodeId: string
  content: PageContent
}
```

#### updateComponentProperties
コンポーネントプロパティ更新
```typescript
interface UpdateComponentPropertiesInput {
  pageId: PageId
  nodeId: string
  props: ComponentProps
  userId: UserId
}

interface UpdateComponentPropertiesOutput {
  content: PageContent
}
```

#### moveComponent
コンポーネント移動
```typescript
interface MoveComponentInput {
  pageId: PageId
  context: DragDropContext
  userId: UserId
}

interface MoveComponentOutput {
  content: PageContent
}
```

#### undoEdit
編集取り消し
```typescript
interface UndoEditInput {
  pageId: PageId
  userId: UserId
}

interface UndoEditOutput {
  content: PageContent
  action: EditAction
}
```

#### redoEdit
編集やり直し
```typescript
interface RedoEditInput {
  pageId: PageId
  userId: UserId
}

interface RedoEditOutput {
  content: PageContent
  action: EditAction
}
```

#### generatePreviewHTML
プレビューHTML生成
```typescript
interface GeneratePreviewHTMLInput {
  pageId: PageId
  device: DevicePreview
}

interface GeneratePreviewHTMLOutput {
  html: string
  css: string
}
```

#### createShareableLink
共有リンク作成
```typescript
interface CreateShareableLinkInput {
  pageId: PageId
  expiresIn?: number // 時間（hours）
}

interface CreateShareableLinkOutput {
  url: Url
  token: string
  expiresAt: DateTime
}
```

## ドメインイベント

```typescript
interface ComponentAdded {
  pageId: PageId
  componentId: ComponentId
  nodeId: string
  userId: UserId
  timestamp: DateTime
}

interface ComponentUpdated {
  pageId: PageId
  nodeId: string
  changes: string[]
  userId: UserId
  timestamp: DateTime
}

interface ComponentMoved {
  pageId: PageId
  nodeId: string
  fromParent: string
  toParent: string
  userId: UserId
  timestamp: DateTime
}

interface EditSessionStarted {
  sessionId: SessionId
  pageId: PageId
  userId: UserId
  timestamp: DateTime
}
```

## ビジネスルール

1. **履歴保持**: 直近50操作まで保持（Undo/Redo用）
2. **自動保存**: 5秒ごとに自動保存
3. **セッションタイムアウト**: 30分無操作でセッション終了
4. **同時編集**: 同一ページの同時編集は警告表示
5. **プレビューキャッシュ**: 5分間有効