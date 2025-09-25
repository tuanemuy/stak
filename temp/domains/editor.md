# Editorドメイン

## 概要

ビジュアルエディタとコンテンツ編集に関するドメイン。ページコンテンツの編集と保存、コンポーネントの配置と設定、リアルタイムプレビューの生成、編集履歴とundo/redo機能、レスポンシブデザインの管理、ドラッグ&ドロップ操作の処理を担う。

## エンティティ

### EditorSession

エディタのセッション管理を表現するルートエンティティ。

#### 属性

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | SessionId | セッションの一意識別子 |
| userId | UserId | セッション所有者のユーザーID |
| pageId | PageId | 編集対象ページID |
| startedAt | Date | セッション開始日時 |
| lastActivityAt | Date | 最終アクティビティ日時 |
| canvas | Canvas | キャンバス状態 |
| history | EditHistory | 編集履歴 |
| autoSaveEnabled | boolean | 自動保存有効フラグ |
| collaborators | Collaborator[] | コラボレーター一覧 |

#### 振る舞い

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withAddedComponent | コンポーネント追加後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withRemovedComponent | コンポーネント削除後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withUpdatedComponent | コンポーネント更新後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withUndo | Undo実行後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withRedo | Redo実行後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withSavedState | 保存状態の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withLastActivity | 最終活動時刻更新後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | withUpdatedCanvas | キャンバス更新後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | addCollaborator | コラボレーター追加後の新しいEditorSessionインスタンスを作成 |
| 状態変更 | removeCollaborator | コラボレーター削除後の新しいEditorSessionインスタンスを作成 |
| 問い合わせ | canUndo | Undo可能かどうか |
| 問い合わせ | canRedo | Redo可能かどうか |
| 問い合わせ | hasUnsavedChanges | 未保存の変更があるかどうか |
| 問い合わせ | getSessionDuration | セッション継続時間を取得 |
| 問い合わせ | isActive | アクティブかどうか |
| 問い合わせ | getCollaboratorCount | コラボレーター数を取得 |
| 問い合わせ | hasCollaborator | 指定ユーザーがコラボレーターかどうか |
| 問い合わせ | isOwner | 指定ユーザーがセッション所有者かどうか |
| 問い合わせ | canSave | 保存可能かどうか |
| ファクトリー | create | 新規エディターセッション作成（静的メソッド） |

### Canvas

エディタのキャンバス状態を表現するエンティティ。

#### 属性

| 属性名 | 型 | 説明 |
|--------|-----|------|
| pageContent | PageContent | 編集中のページコンテンツ |
| selectedComponents | string[] | 選択中のコンポーネントID一覧 |
| viewport | Viewport | ビューポート設定 |
| gridSettings | GridSettings | グリッド設定 |
| guides | Guide[] | ガイド線一覧 |
| zoom | number | ズームレベル |

#### 振る舞い

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withSelectedComponent | コンポーネント選択後の新しいCanvasインスタンスを作成 |
| 状態変更 | withDeselectedComponent | コンポーネント選択解除後の新しいCanvasインスタンスを作成 |
| 状態変更 | withMovedComponent | コンポーネント移動後の新しいCanvasインスタンスを作成 |
| 状態変更 | withResizedComponent | コンポーネントサイズ変更後の新しいCanvasインスタンスを作成 |
| 状態変更 | withAlignedComponents | コンポーネント整列後の新しいCanvasインスタンスを作成 |
| 状態変更 | withUpdatedViewport | ビューポート更新後の新しいCanvasインスタンスを作成 |
| 状態変更 | withUpdatedZoom | ズーム更新後の新しいCanvasインスタンスを作成 |
| 状態変更 | withUpdatedContent | コンテンツ更新後の新しいCanvasインスタンスを作成 |
| 状態変更 | clearSelection | 選択クリア後の新しいCanvasインスタンスを作成 |
| 状態変更 | selectAll | 全選択後の新しいCanvasインスタンスを作成 |
| 問い合わせ | hasSelectedComponents | 選択中のコンポーネントがあるかどうか |
| 問い合わせ | getSelectedComponentCount | 選択中のコンポーネント数を取得 |
| 問い合わせ | isComponentSelected | 指定コンポーネントが選択中かどうか |
| 問い合わせ | canAlignComponents | コンポーネントを整列できるかどうか |
| 問い合わせ | getComponentBounds | コンポーネントの境界を取得 |
| 問い合わせ | getVisibleComponents | 表示中のコンポーネントIDリストを取得 |
| 問い合わせ | isComponentVisible | コンポーネントが表示中かどうか |
| 問い合わせ | canZoomIn | ズームイン可能かどうか |
| 問い合わせ | canZoomOut | ズームアウト可能かどうか |
| ファクトリー | create | 新規キャンバス作成（静的メソッド） |

### EditHistory

編集履歴管理を表現するエンティティ。

#### 属性

| 属性名 | 型 | 説明 |
|--------|-----|------|
| entries | HistoryEntry[] | 履歴エントリ一覧 |
| currentIndex | number | 現在の履歴位置インデックス |
| maxEntries | number | 最大履歴保持数 |

#### 振る舞い

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | push | エントリー追加後の新しいEditHistoryインスタンスを作成 |
| 状態変更 | withUndo | Undo実行後の新しいEditHistoryインスタンスと取り消されたエントリーを返す |
| 状態変更 | withRedo | Redo実行後の新しいEditHistoryインスタンスと復元されたエントリーを返す |
| 状態変更 | clear | 履歴クリア後の新しいEditHistoryインスタンスを作成 |
| 状態変更 | limitSize | サイズ制限後の新しいEditHistoryインスタンスを作成 |
| 問い合わせ | canUndo | Undo可能かどうか |
| 問い合わせ | canRedo | Redo可能かどうか |
| 問い合わせ | getCurrentIndex | 現在のインデックスを取得 |
| 問い合わせ | getEntryCount | エントリー数を取得 |
| 問い合わせ | isEmpty | 履歴が空かどうか |
| 問い合わせ | isFull | 履歴が満杯かどうか |
| 問い合わせ | getUndoEntry | Undo対象のエントリーを取得 |
| 問い合わせ | getRedoEntry | Redo対象のエントリーを取得 |
| 問い合わせ | hasUnsavedChanges | 未保存の変更があるかどうか |
| ファクトリー | create | 新規編集履歴作成（静的メソッド） |

## 値オブジェクト

### 識別子

#### SessionId

| 属性名 | 型 | 説明 |
|--------|-----|------|
| value | string | UUID形式のセッション識別子 |

### ビューポート・表示

#### Viewport

| 属性名 | 型 | 説明 |
|--------|-----|------|
| width | number | ビューポート幅 |
| height | number | ビューポート高さ |
| deviceType | "desktop" \| "tablet" \| "mobile" \| "custom" | デバイス種別 |
| orientation | "portrait" \| "landscape" | 画面向き |

#### GridSettings

| 属性名 | 型 | 説明 |
|--------|-----|------|
| enabled | boolean | グリッド有効フラグ |
| size | number | グリッドサイズ |
| snap | boolean | スナップ有効フラグ |
| visible | boolean | グリッド表示フラグ |
| color | string | グリッド色 |

#### Guide

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | ガイドID |
| type | "horizontal" \| "vertical" | ガイド方向 |
| position | number | ガイド位置 |
| locked | boolean | ロック状態 |

#### Size

| 属性名 | 型 | 説明 |
|--------|-----|------|
| width | number | 幅 |
| height | number | 高さ |

#### Alignment

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "left" \| "center" \| "right" \| "top" \| "middle" \| "bottom" \| "distribute_horizontal" \| "distribute_vertical" | 整列種別 |

### 編集履歴

#### HistoryEntry

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | エントリID |
| type | EditAction | 編集アクション種別 |
| timestamp | Date | 実行日時 |
| before | any | 変更前の状態 |
| after | any | 変更後の状態 |
| description | string | アクション説明 |

#### EditAction

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "add" \| "remove" \| "update" \| "move" \| "resize" \| "reorder" | アクション種別 |

### コラボレーション

#### Collaborator

| 属性名 | 型 | 説明 |
|--------|-----|------|
| userId | UserId | ユーザーID |
| name | string | ユーザー名 |
| avatar | string? | アバター画像URL（任意） |
| cursor | CursorPosition | カーソル位置 |
| selection | string[] | 選択中のコンポーネントID一覧 |
| color | string | 識別色 |

#### CursorPosition

| 属性名 | 型 | 説明 |
|--------|-----|------|
| x | number | X座標 |
| y | number | Y座標 |
| visible | boolean | 表示フラグ |

### コンポーネントライブラリ

#### ComponentLibrary

| 属性名 | 型 | 説明 |
|--------|-----|------|
| categories | ComponentCategory[] | カテゴリ一覧 |
| searchQuery | string | 検索クエリ |
| favorites | ComponentId[] | お気に入りコンポーネント一覧 |

#### ComponentCategory

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | カテゴリID |
| name | string | カテゴリ名 |
| components | ComponentDefinition[] | コンポーネント定義一覧 |
| icon | string | カテゴリアイコン |

#### ComponentDefinition

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | ComponentId | コンポーネントID |
| name | string | コンポーネント名 |
| description | string | 説明 |
| thumbnail | string? | サムネイル画像URL（任意） |
| category | string | カテゴリ |
| props | PropDefinition[] | プロパティ定義一覧 |
| defaultProps | ComponentProps | デフォルトプロパティ |
| allowedChildren | string[]? | 許可する子コンポーネント（任意） |

### プロパティ定義

#### PropDefinition

| 属性名 | 型 | 説明 |
|--------|-----|------|
| name | string | プロパティ名 |
| type | PropType | プロパティ型 |
| defaultValue | any? | デフォルト値（任意） |
| required | boolean | 必須フラグ |
| description | string? | 説明（任意） |
| options | any[]? | 選択肢（任意） |
| validation | PropValidation? | バリデーション（任意） |

#### PropType

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "string" \| "number" \| "boolean" \| "color" \| "select" \| "object" \| "array" \| "image" \| "icon" | プロパティ型種別 |

#### PropValidation

| 属性名/メソッド名 | 型/戻り値 | 説明 |
|------------------|----------|------|
| min | number? | 最小値（任意） |
| max | number? | 最大値（任意） |
| pattern | string? | 正規表現パターン（任意） |
| custom | function? | カスタムバリデーション関数（任意） |

### ドラッグ&ドロップ

#### DragDropState

| 属性名 | 型 | 説明 |
|--------|-----|------|
| isDragging | boolean | ドラッグ中フラグ |
| draggedComponent | ComponentInstance? | ドラッグ中のコンポーネント（任意） |
| dropTarget | DropTarget? | ドロップ対象（任意） |
| ghostElement | GhostElement? | ゴーストエレメント（任意） |

#### DropTarget

| 属性名 | 型 | 説明 |
|--------|-----|------|
| componentId | string? | 対象コンポーネントID（任意） |
| position | "before" \| "after" \| "inside" | ドロップ位置 |
| index | number? | インデックス（任意） |

#### GhostElement

| 属性名 | 型 | 説明 |
|--------|-----|------|
| position | Position | 位置 |
| size | Size | サイズ |
| opacity | number | 透明度 |

### UIパネル・エディタ

#### PropertyPanel

| 属性名 | 型 | 説明 |
|--------|-----|------|
| selectedComponentId | string? | 選択中のコンポーネントID（任意） |
| activeTab | "properties" \| "styles" \| "advanced" | アクティブタブ |
| expandedSections | string[] | 展開中セクション一覧 |

#### StyleEditor

| 属性名 | 型 | 説明 |
|--------|-----|------|
| styles | CSSProperties | CSSスタイル |
| responsive | ResponsiveStyles | レスポンシブスタイル |
| animations | Animation[] | アニメーション一覧 |
| customCSS | string? | カスタムCSS（任意） |

#### CSSProperties

| 属性名 | 型 | 説明 |
|--------|-----|------|
| [key: string] | string \| number | 動的CSSプロパティ |

#### ResponsiveStyles

| 属性名 | 型 | 説明 |
|--------|-----|------|
| desktop | CSSProperties | デスクトップスタイル |
| tablet | CSSProperties? | タブレットスタイル（任意） |
| mobile | CSSProperties? | モバイルスタイル（任意） |

#### Animation

| 属性名 | 型 | 説明 |
|--------|-----|------|
| trigger | "onLoad" \| "onScroll" \| "onHover" \| "onClick" | トリガーイベント |
| type | string | アニメーション種別 |
| duration | number | 継続時間 |
| delay | number? | 遅延時間（任意） |
| easing | string? | イージング関数（任意） |

### レイヤーパネル

#### LayerPanel

| 属性名 | 型 | 説明 |
|--------|-----|------|
| layers | Layer[] | レイヤー一覧 |
| expandedLayers | string[] | 展開中レイヤーID一覧 |
| lockedLayers | string[] | ロック中レイヤーID一覧 |

#### Layer

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | レイヤーID |
| componentId | string | コンポーネントID |
| name | string | レイヤー名 |
| visible | boolean | 表示フラグ |
| locked | boolean | ロックフラグ |
| children | Layer[] | 子レイヤー一覧 |

### ツールバー・ツール

#### Toolbar

| 属性名 | 型 | 説明 |
|--------|-----|------|
| tools | Tool[] | ツール一覧 |
| activeTool | string? | アクティブツールID（任意） |
| customActions | ToolbarAction[] | カスタムアクション一覧 |

#### Tool

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | ツールID |
| name | string | ツール名 |
| icon | string | アイコン |
| shortcut | string? | キーボードショートカット（任意） |
| action | function | 実行関数 |

#### ToolbarAction

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | アクションID |
| label | string | ラベル |
| icon | string? | アイコン（任意） |
| action | function | 実行関数 |
| enabled | boolean | 有効フラグ |

### プレビュー・表示モード

#### PreviewMode

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "edit" \| "preview" \| "responsive" | プレビューモード種別 |
| device | DevicePreset? | デバイスプリセット（任意） |
| customSize | Size? | カスタムサイズ（任意） |

#### DevicePreset

| 属性名 | 型 | 説明 |
|--------|-----|------|
| name | string | プリセット名 |
| width | number | 幅 |
| height | number | 高さ |
| userAgent | string? | ユーザーエージェント（任意） |

### 自動保存・設定

#### AutoSaveState

| 属性名 | 型 | 説明 |
|--------|-----|------|
| enabled | boolean | 自動保存有効フラグ |
| interval | number | 保存間隔（秒） |
| lastSaved | Date? | 最終保存日時（任意） |
| pending | boolean | 保存待機中フラグ |

#### KeyboardShortcut

| 属性名 | 型 | 説明 |
|--------|-----|------|
| key | string | キー |
| modifiers | ("ctrl" \| "shift" \| "alt" \| "meta")[] | 修飾キー一覧 |
| action | string | アクション名 |
| description | string | 説明 |

### 幾何学・計算

#### Rectangle

| 属性名/メソッド名 | 型/戻り値 | 説明 |
|------------------|----------|------|
| x | number | X座標 |
| y | number | Y座標 |
| width | number | 幅 |
| height | number | 高さ |
| getArea | number | 面積を取得 |
| contains | boolean | 指定点を含むかどうか |
| intersects | boolean | 他の矩形と交差するかどうか |

#### Point

| 属性名/メソッド名 | 型/戻り値 | 説明 |
|------------------|----------|------|
| x | number | X座標 |
| y | number | Y座標 |
| distanceTo | number | 他の点との距離を取得 |

## ユースケース

### エディタセッション管理

#### startEditorSession

エディタセッションを開始する。

| 項目 | 内容 |
|------|------|
| 入力 | ユーザーID、ページID |
| 出力 | エディタセッションまたはセッション作成エラー |
| 事前条件 | ユーザーとページが存在、編集権限がある |
| 事後条件 | 新しいエディタセッションが作成される |

#### endEditorSession

エディタセッションを終了する。

| 項目 | 内容 |
|------|------|
| 入力 | セッションID |
| 出力 | 成功またはセッション終了エラー |
| 事前条件 | セッションが存在 |
| 事後条件 | セッションが終了し、未保存の変更があれば保存される |

#### saveSessionState

セッション状態を保存する。

| 項目 | 内容 |
|------|------|
| 入力 | セッションID、保存データ |
| 出力 | 成功またはセッション保存エラー |
| 事前条件 | セッションが存在 |
| 事後条件 | セッション状態が保存される |

### ページコンテンツ編集

#### savePageContent

ページコンテンツを保存する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、コンテンツ、セッションID |
| 出力 | 成功またはページ保存エラー |
| 事前条件 | ページとセッションが存在 |
| 事後条件 | ページコンテンツが保存される |

#### generatePreviewHTML

プレビューHTMLを生成する。

| 項目 | 内容 |
|------|------|
| 入力 | ページコンテンツ、プレビュー設定（任意） |
| 出力 | HTML文字列またはプレビュー生成エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

#### validatePageContent

ページコンテンツを検証する。

| 項目 | 内容 |
|------|------|
| 入力 | ページコンテンツ |
| 出力 | 検証結果または検証エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

### バージョン管理

#### createPageVersion

ページバージョンを作成する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、バージョン説明 |
| 出力 | ページバージョンまたはバージョン作成エラー |
| 事前条件 | ページが存在 |
| 事後条件 | 新しいバージョンが作成される |

#### getPageVersions

ページバージョン履歴を取得する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、件数制限（任意） |
| 出力 | バージョン一覧またはリポジトリエラー |
| 事前条件 | ページが存在 |
| 事後条件 | なし（副作用なし） |

#### restorePageVersion

ページバージョンを復元する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、バージョンID |
| 出力 | 成功またはバージョン復元エラー |
| 事前条件 | ページとバージョンが存在 |
| 事後条件 | ページが指定バージョンの状態に復元される |

### コンポーネント管理

#### getAvailableComponents

利用可能コンポーネントを取得する。

| 項目 | 内容 |
|------|------|
| 入力 | プロジェクトID、フィルター（任意） |
| 出力 | コンポーネント定義一覧またはリポジトリエラー |
| 事前条件 | プロジェクトが存在 |
| 事後条件 | なし（副作用なし） |

#### searchComponents

コンポーネントを検索する。

| 項目 | 内容 |
|------|------|
| 入力 | 検索クエリ、フィルター（任意） |
| 出力 | コンポーネント定義一覧または検索エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

#### filterComponentsByCategory

カテゴリ別にコンポーネントをフィルタリングする。

| 項目 | 内容 |
|------|------|
| 入力 | カテゴリ、プロジェクトID（任意） |
| 出力 | フィルタリングされたコンポーネント一覧またはフィルターエラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

#### validateComponentProperties

コンポーネントプロパティを検証する。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントID、プロパティ |
| 出力 | 検証結果または検証エラー |
| 事前条件 | コンポーネント定義が存在 |
| 事後条件 | なし（副作用なし） |

### コンポーネント開発

#### testComponent

コンポーネントをテストする。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントID、テストプロパティ |
| 出力 | テスト結果またはテスト実行エラー |
| 事前条件 | コンポーネントが存在 |
| 事後条件 | なし（副作用なし） |

#### generateComponentDocumentation

コンポーネントドキュメントを生成する。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントID |
| 出力 | Markdown形式のドキュメントまたは生成エラー |
| 事前条件 | コンポーネントが存在 |
| 事後条件 | なし（副作用なし） |

#### validateComponentSchema

コンポーネントスキーマを検証する。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントスキーマ |
| 出力 | 検証結果または検証エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

### インポート・エクスポート

#### exportComponent

コンポーネントをエクスポートする。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントID、エクスポート形式 |
| 出力 | エクスポートデータまたはエクスポートエラー |
| 事前条件 | コンポーネントが存在 |
| 事後条件 | なし（副作用なし） |

#### importComponent

コンポーネントをインポートする。

| 項目 | 内容 |
|------|------|
| 入力 | インポートデータ、プロジェクトID |
| 出力 | コンポーネントIDまたはインポートエラー |
| 事前条件 | インポートデータが有効 |
| 事後条件 | コンポーネントがプロジェクトに追加される |

### プレビュー生成

#### generateQuickPreview

クイックプレビューを生成する。

| 項目 | 内容 |
|------|------|
| 入力 | ページコンテンツ、プレビューオプション（任意） |
| 出力 | プレビューデータまたはプレビュー生成エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

#### generateTemplateLivePreview

テンプレートライブプレビューを生成する。

| 項目 | 内容 |
|------|------|
| 入力 | テンプレートID、カスタマイズ設定 |
| 出力 | プレビューデータまたはプレビュー生成エラー |
| 事前条件 | テンプレートが存在 |
| 事後条件 | なし（副作用なし） |

#### validatePreviewAccess

プレビューアクセスを検証する。

| 項目 | 内容 |
|------|------|
| 入力 | プレビュートークン |
| 出力 | アクセス可否または検証エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

### 統計・監視

#### trackPreviewViews

プレビュー表示を追跡する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、表示データ |
| 出力 | 成功または追跡エラー |
| 事前条件 | ページが存在 |
| 事後条件 | プレビュー統計が記録される |

#### checkComponentUsage

コンポーネント使用状況を確認する。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントID、期間（任意） |
| 出力 | 使用レポートまたはリポジトリエラー |
| 事前条件 | コンポーネントが存在 |
| 事後条件 | なし（副作用なし） |

### バージョン管理（コンポーネント）

#### saveComponentVersion

コンポーネントバージョンを保存する。

| 項目 | 内容 |
|------|------|
| 入力 | コンポーネントID、バージョンデータ |
| 出力 | 成功またはバージョン保存エラー |
| 事前条件 | コンポーネントが存在 |
| 事後条件 | 新しいバージョンが保存される |

### コラボレーション

#### addCollaborator

コラボレーターを追加する。

| 項目 | 内容 |
|------|------|
| 入力 | セッションID、ユーザーID |
| 出力 | 成功またはコラボレーター追加エラー |
| 事前条件 | セッションとユーザーが存在 |
| 事後条件 | コラボレーターがセッションに追加される |

#### removeCollaborator

コラボレーターを削除する。

| 項目 | 内容 |
|------|------|
| 入力 | セッションID、ユーザーID |
| 出力 | 成功またはコラボレーター削除エラー |
| 事前条件 | セッションとコラボレーターが存在 |
| 事後条件 | コラボレーターがセッションから削除される |

#### syncCollaboratorCursor

コラボレーターカーソル位置を同期する。

| 項目 | 内容 |
|------|------|
| 入力 | セッションID、ユーザーID、カーソル位置 |
| 出力 | 成功または同期エラー |
| 事前条件 | セッションとコラボレーターが存在 |
| 事後条件 | カーソル位置が他のコラボレーターに同期される |