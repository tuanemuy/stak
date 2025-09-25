# Componentドメインのユースケース

## listComponents
**説明**: 利用可能なコンポーネント一覧を取得する
**入力**:
- userId: string
- filter?: ComponentFilter
- includeMarketplace?: boolean
**出力**:
- components: Component[]
- categories: Category[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## createComponent
**説明**: 新しいカスタムコンポーネントを作成する
**入力**:
- userId: string
- name: string
- type: ComponentType
- schema: ComponentSchema
- defaultProperties: ComponentProperties
**出力**:
- component: Component
**事前条件**:
- ユーザーが認証済みである
- スキーマが有効である
**事後条件**:
- コンポーネントが作成される

## updateComponent
**説明**: 既存のコンポーネントを更新する
**入力**:
- componentId: string
- userId: string
- name?: string
- schema?: ComponentSchema
- defaultProperties?: ComponentProperties
**出力**:
- component: Component
**事前条件**:
- コンポーネントが存在する
- ユーザーが所有者である
**事後条件**:
- コンポーネントが更新される

## deleteComponent
**説明**: コンポーネントを削除する
**入力**:
- componentId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- コンポーネントが存在する
- ユーザーが所有者である
- コンポーネントが使用されていない
**事後条件**:
- コンポーネントが削除される

## publishComponentToMarketplace
**説明**: コンポーネントをマーケットプレイスに公開する
**入力**:
- componentId: string
- userId: string
- price?: number
- license: LicenseType
- description: string
- tags: string[]
**出力**:
- marketplaceId: string
- status: PublishStatus
**事前条件**:
- コンポーネントが存在する
- ユーザーが所有者である
- コンポーネントが検証済みである
**事後条件**:
- マーケットプレイスに公開される

## exportComponent
**説明**: コンポーネントをエクスポートする
**入力**:
- componentId: string
- userId: string
- format: 'json' | 'package'
**出力**:
- exportData: string
- filename: string
**事前条件**:
- コンポーネントが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## importComponent
**説明**: エクスポートされたコンポーネントをインポートする
**入力**:
- userId: string
- importData: string
- overwrite?: boolean
**出力**:
- component: Component
**事前条件**:
- インポートデータが有効である
- 名前が重複していない（またはoverwrite=true）
**事後条件**:
- コンポーネントがインポートされる

## validateComponentSchema
**説明**: コンポーネントのスキーマを検証する
**入力**:
- schema: ComponentSchema
**出力**:
- isValid: boolean
- errors: ValidationError[]
**事前条件**:
- なし
**事後条件**:
- なし

## getComponent
**説明**: 特定のコンポーネントの詳細を取得する
**入力**:
- componentId: string
- userId: string
**出力**:
- component: Component
**事前条件**:
- コンポーネントが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## searchComponents
**説明**: コンポーネントを検索する
**入力**:
- query: string
- filters?: ComponentFilter
**出力**:
- components: Component[]
**事前条件**:
- なし
**事後条件**:
- なし

## filterComponentsByCategory
**説明**: カテゴリでコンポーネントをフィルタリングする
**入力**:
- category: string
- userId: string
**出力**:
- components: Component[]
**事前条件**:
- カテゴリが存在する
**事後条件**:
- なし

## testComponent
**説明**: コンポーネントをテスト環境で実行する
**入力**:
- componentId: string
- testProperties: ComponentProperties
**出力**:
- renderOutput: string
- errors: Error[]
**事前条件**:
- コンポーネントが存在する
**事後条件**:
- なし

## saveComponentVersion
**説明**: コンポーネントの新しいバージョンを保存する
**入力**:
- componentId: string
- userId: string
- versionTag: string
- changelog?: string
**出力**:
- version: ComponentVersion
**事前条件**:
- コンポーネントが存在する
- ユーザーが所有者である
**事後条件**:
- 新しいバージョンが保存される

## checkComponentUsage
**説明**: コンポーネントの使用状況を確認する
**入力**:
- componentId: string
- userId: string
**出力**:
- usageCount: number
- usedInProjects: Project[]
**事前条件**:
- コンポーネントが存在する
**事後条件**:
- なし

## validateComponentProperties
**説明**: コンポーネントプロパティの妥当性を検証する
**入力**:
- componentId: string
- properties: ComponentProperties
**出力**:
- isValid: boolean
- errors: ValidationError[]
**事前条件**:
- コンポーネントが存在する
**事後条件**:
- なし

## generateComponentDocumentation
**説明**: コンポーネントのドキュメントを自動生成する
**入力**:
- componentId: string
**出力**:
- documentation: ComponentDoc
**事前条件**:
- コンポーネントが存在する
**事後条件**:
- なし