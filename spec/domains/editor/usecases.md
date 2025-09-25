# Editorドメインのユースケース

## getPageContent
**説明**: エディタ用のページコンテンツを取得する
**入力**:
- pageId: string
- projectId: string
- userId: string
**出力**:
- content: EditorContent
- components: Component[]
**事前条件**:
- ページが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## savePageContent
**説明**: エディタで編集したページコンテンツを保存する
**入力**:
- pageId: string
- projectId: string
- userId: string
- content: EditorContent
- autoSave?: boolean
**出力**:
- savedAt: Date
- version?: string
**事前条件**:
- ページが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- コンテンツが保存される
- 自動保存の場合は一時保存される

## getAvailableComponents
**説明**: エディタで使用可能なコンポーネント一覧を取得する
**入力**:
- projectId: string
- userId: string
**出力**:
- systemComponents: Component[]
- customComponents: Component[]
- marketplaceComponents: Component[]
**事前条件**:
- プロジェクトが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## addComponent
**説明**: ページにコンポーネントを追加する
**入力**:
- pageId: string
- componentId: string
- position: Position
- properties?: ComponentProperties
**出力**:
- componentInstance: ComponentInstance
**事前条件**:
- ページが存在する
- コンポーネントが利用可能である
**事後条件**:
- コンポーネントがページに追加される

## updateComponentProperties
**説明**: コンポーネントのプロパティを更新する
**入力**:
- instanceId: string
- properties: ComponentProperties
**出力**:
- componentInstance: ComponentInstance
**事前条件**:
- コンポーネントインスタンスが存在する
**事後条件**:
- プロパティが更新される

## removeComponent
**説明**: ページからコンポーネントを削除する
**入力**:
- instanceId: string
- pageId: string
**出力**:
- success: boolean
**事前条件**:
- コンポーネントインスタンスが存在する
**事後条件**:
- コンポーネントが削除される

## moveComponent
**説明**: コンポーネントの位置を移動する
**入力**:
- instanceId: string
- newPosition: Position
**出力**:
- componentInstance: ComponentInstance
**事前条件**:
- コンポーネントインスタンスが存在する
**事後条件**:
- コンポーネントの位置が更新される

## duplicateComponent
**説明**: ページ内でコンポーネントを複製する
**入力**:
- instanceId: string
- targetPosition?: Position
**出力**:
- newInstance: ComponentInstance
**事前条件**:
- コンポーネントインスタンスが存在する
**事後条件**:
- コンポーネントが複製される

## generatePreviewHTML
**説明**: プレビュー用のHTMLを生成する
**入力**:
- pageId: string
- deviceType: 'desktop' | 'tablet' | 'mobile'
**出力**:
- html: string
- css: string
- js: string
**事前条件**:
- ページが存在する
**事後条件**:
- なし

## undoEdit
**説明**: 編集操作を元に戻す
**入力**:
- pageId: string
- userId: string
**出力**:
- content: EditorContent
**事前条件**:
- Undo履歴が存在する
**事後条件**:
- 直前の操作が取り消される

## redoEdit
**説明**: 取り消した編集操作をやり直す
**入力**:
- pageId: string
- userId: string
**出力**:
- content: EditorContent
**事前条件**:
- Redo履歴が存在する
**事後条件**:
- 取り消した操作が再適用される

## validatePageStructure
**説明**: ページ構造の妥当性を検証する
**入力**:
- content: EditorContent
**出力**:
- isValid: boolean
- errors: ValidationError[]
**事前条件**:
- なし
**事後条件**:
- なし

## optimizeAsset
**説明**: アセット（画像、動画など）を最適化する
**入力**:
- assetUrl: string
- optimizationOptions: OptimizationOptions
**出力**:
- optimizedUrl: string
- savedBytes: number
**事前条件**:
- アセットが存在する
**事後条件**:
- 最適化されたアセットが保存される

## uploadAsset
**説明**: エディタで使用するアセットをアップロードする
**入力**:
- file: File
- projectId: string
- userId: string
**出力**:
- assetUrl: string
- assetId: string
**事前条件**:
- ファイルが有効な形式である
- ストレージ容量が十分である
**事後条件**:
- アセットがアップロードされる

## applyTemplate
**説明**: ページにテンプレートを適用する
**入力**:
- pageId: string
- templateId: string
- preserveContent?: boolean
**出力**:
- content: EditorContent
**事前条件**:
- ページが存在する
- テンプレートが存在する
**事後条件**:
- テンプレートが適用される

## exportComponent
**説明**: ページ内のコンポーネントをエクスポートする
**入力**:
- instanceId: string
- format: 'json' | 'html'
**出力**:
- exportData: string
**事前条件**:
- コンポーネントインスタンスが存在する
**事後条件**:
- なし

## importComponent
**説明**: エクスポートしたコンポーネントをインポートする
**入力**:
- pageId: string
- componentData: string
- position: Position
**出力**:
- componentInstance: ComponentInstance
**事前条件**:
- ページが存在する
- インポートデータが有効である
**事後条件**:
- コンポーネントがインポートされる

## createShareableLink
**説明**: ページの共有可能なプレビューリンクを作成する
**入力**:
- pageId: string
- expiresIn?: number
- password?: string
**出力**:
- shareUrl: string
- shareId: string
**事前条件**:
- ページが存在する
**事後条件**:
- 共有リンクが生成される

## validatePreviewAccess
**説明**: プレビューリンクへのアクセス権限を検証する
**入力**:
- shareId: string
- password?: string
**出力**:
- isValid: boolean
- pageContent?: EditorContent
**事前条件**:
- 共有リンクが存在する
**事後条件**:
- なし

## trackPreviewViews
**説明**: プレビューの閲覧数を記録する
**入力**:
- shareId: string
- viewerInfo: ViewerInfo
**出力**:
- success: boolean
**事前条件**:
- 共有リンクが存在する
**事後条件**:
- 閲覧記録が保存される