# Pageドメイン

## 概要

プロジェクト内のページ構造と管理に関するドメイン。ページの作成・更新・削除、ページ階層構造の管理、ページルーティングの管理、ページSEO設定の管理、ページテンプレートの適用、ページバージョン管理を担う。

## エンティティ

### Page

Webサイトの個別ページを表現するルートエンティティ。

#### 属性

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | PageId | ページの一意識別子 |
| projectId | ProjectId | 所属プロジェクトID |
| name | PageName | ページ名 |
| path | PagePath | ページパス（URL） |
| parentId | PageId? | 親ページID（任意） |
| template | PageTemplate? | 適用テンプレート（任意） |
| content | PageContent | ページコンテンツ |
| seoMetadata | SeoMetadata | SEOメタデータ |
| order | number | 表示順序 |
| isHomePage | boolean | ホームページフラグ |
| status | PageStatus | ページステータス |
| createdAt | Date | ページ作成日時 |
| updatedAt | Date | 最終更新日時 |
| publishedAt | Date? | 公開日時（任意） |

#### 振る舞い

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withUpdatedContent | コンテンツ更新後の新しいPageインスタンスを作成 |
| 状態変更 | withAppliedTemplate | テンプレート適用後の新しいPageインスタンスを作成 |
| 状態変更 | withUpdatedSEO | SEO更新後の新しいPageインスタンスを作成 |
| 状態変更 | publish | 公開状態の新しいPageインスタンスを作成 |
| 状態変更 | unpublish | 非公開状態の新しいPageインスタンスを作成 |
| 状態変更 | duplicate | 複製された新しいPageインスタンスを作成 |
| 状態変更 | moveToParent | 親変更後の新しいPageインスタンスを作成 |
| 状態変更 | withUpdatedName | 名前更新後の新しいPageインスタンスを作成 |
| 状態変更 | withUpdatedPath | パス更新後の新しいPageインスタンスを作成 |
| 状態変更 | withUpdatedOrder | 順序更新後の新しいPageインスタンスを作成 |
| 状態変更 | setAsHomePage | ホームページに設定した新しいPageインスタンスを作成 |
| 問い合わせ | isPublished | 公開済みかどうか |
| 問い合わせ | isDraft | 下書き状態かどうか |
| 問い合わせ | isHomePage | ホームページかどうか |
| 問い合わせ | canPublish | 公開可能かどうか |
| 問い合わせ | hasContent | コンテンツがあるかどうか |
| 問い合わせ | getContentSize | コンテンツサイズを取得 |
| 問い合わせ | isChildOf | 指定ページの子かどうか |
| 問い合わせ | hasParent | 親ページがあるかどうか |
| 問い合わせ | getHierarchyLevel | 階層レベルを取得 |
| 問い合わせ | canBeMovedTo | 指定親に移動可能かどうか |
| 問い合わせ | getFullPath | 完全パスを取得 |
| 問い合わせ | isValidPath | パスの妥当性を判定 |
| 問い合わせ | hasUnsavedChanges | 未保存の変更があるかどうか |
| ファクトリー | create | 新規ページ作成（静的メソッド） |
| ファクトリー | fromTemplate | テンプレートからページ作成（静的メソッド） |

### PageVersion

ページのバージョン管理を表現するエンティティ。

#### 属性

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | PageVersionId | バージョンの一意識別子 |
| pageId | PageId | 対象ページID |
| versionNumber | number | バージョン番号 |
| content | PageContent | バージョン時点のページコンテンツ |
| metadata | VersionMetadata | バージョンメタデータ |
| createdBy | UserId | 作成者ユーザーID |
| createdAt | Date | バージョン作成日時 |

#### 振る舞い

| 種別 | 関数名 | 説明 |
|------|--------|------|
| 状態変更 | withUpdatedMessage | メッセージ更新後の新しいPageVersionインスタンスを作成 |
| 問い合わせ | compare | 他のバージョンとの比較結果を取得 |
| 問い合わせ | isNewerThan | 指定バージョンより新しいかどうか |
| 問い合わせ | isOlderThan | 指定バージョンより古いかどうか |
| 問い合わせ | isSameVersion | 同じバージョンかどうか |
| 問い合わせ | getDifferenceFrom | 差分を取得 |
| 問い合わせ | getSize | バージョンのサイズを取得 |
| 問い合わせ | canRestore | 復元可能かどうか |
| 問い合わせ | getTimeSinceCreation | 作成からの経過時間を取得 |
| 問い合わせ | isAuthoredBy | 指定ユーザーが作成者かどうか |
| ファクトリー | create | 新規バージョン作成（静的メソッド） |

## 値オブジェクト

### 識別子

#### PageId

| 属性名 | 型 | 説明 |
|--------|-----|------|
| value | string | UUID形式のページ識別子 |

#### PageVersionId

| 属性名 | 型 | 説明 |
|--------|-----|------|
| value | string | UUID形式のバージョン識別子 |

### ページ情報

#### PageName

| 属性名/メソッド名 | 型/戻り値 | 説明 |
|------------------|----------|------|
| value | string | ページ名文字列 |
| validate | boolean | ページ名の妥当性検証 |
| normalize | PageName | 正規化されたページ名 |

#### PagePath

| 属性名/メソッド名 | 型/戻り値 | 説明 |
|------------------|----------|------|
| value | string | ページパス文字列 |
| segments | string[] | パスセグメントの配列 |
| isValid | boolean | パス形式の妥当性検証 |
| normalize | PagePath | 正規化されたパス |
| toUrl | string | URL形式に変換 |
| getDepth | number | パスの階層深度を取得 |

### コンテンツ

#### PageContent

| 属性名 | 型 | 説明 |
|--------|-----|------|
| components | ComponentInstance[] | ページ内のコンポーネント一覧 |
| layout | LayoutSettings | レイアウト設定 |
| scripts | ScriptTag[] | スクリプトタグ一覧 |
| styles | StyleSheet[] | スタイルシート一覧 |

#### ComponentInstance

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | string | コンポーネントインスタンスID |
| componentId | ComponentId | コンポーネント定義ID |
| props | ComponentProps | コンポーネントプロパティ |
| children | ComponentInstance[] | 子コンポーネント |
| position | Position | 配置情報 |
| visibility | VisibilitySettings | 表示設定 |

#### ComponentProps

| 属性名 | 型 | 説明 |
|--------|-----|------|
| [key: string] | any | 動的プロパティ |

### レイアウト・位置

#### Position

| 属性名 | 型 | 説明 |
|--------|-----|------|
| x | number | X座標 |
| y | number | Y座標 |
| width | number | 幅 |
| height | number | 高さ |
| zIndex | number | Z軸順序 |

#### LayoutSettings

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "fixed" \| "fluid" \| "responsive" | レイアウト種別 |
| maxWidth | number? | 最大幅（任意） |
| padding | Spacing | パディング |
| margin | Spacing | マージン |
| background | BackgroundSettings | 背景設定 |

#### Spacing

| 属性名 | 型 | 説明 |
|--------|-----|------|
| top | number | 上側スペース |
| right | number | 右側スペース |
| bottom | number | 下側スペース |
| left | number | 左側スペース |

#### BackgroundSettings

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "color" \| "gradient" \| "image" \| "video" | 背景種別 |
| value | string | 背景値 |
| opacity | number? | 透明度（任意） |
| blur | number? | ぼかし効果（任意） |

### 表示制御

#### VisibilitySettings

| 属性名 | 型 | 説明 |
|--------|-----|------|
| desktop | boolean | デスクトップ表示フラグ |
| tablet | boolean | タブレット表示フラグ |
| mobile | boolean | モバイル表示フラグ |
| conditions | VisibilityCondition[] | 表示条件一覧 |

#### VisibilityCondition

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "screen_size" \| "user_role" \| "date_range" | 条件種別 |
| operator | string | 演算子 |
| value | any | 条件値 |

### リソース

#### ScriptTag

| 属性名 | 型 | 説明 |
|--------|-----|------|
| src | string? | スクリプトURL（任意） |
| inline | string? | インラインスクリプト（任意） |
| async | boolean | 非同期読み込みフラグ |
| defer | boolean | 遅延読み込みフラグ |
| position | "head" \| "body_start" \| "body_end" | 配置位置 |

#### StyleSheet

| 属性名 | 型 | 説明 |
|--------|-----|------|
| href | string? | スタイルシートURL（任意） |
| inline | string? | インラインスタイル（任意） |
| media | string? | メディアクエリ（任意） |

### SEO・メタデータ

#### SeoMetadata

| 属性名 | 型 | 説明 |
|--------|-----|------|
| title | string | ページタイトル |
| description | string | ページ説明 |
| keywords | string[] | キーワード一覧 |
| canonicalUrl | string? | カノニカルURL（任意） |
| ogTitle | string? | OGタイトル（任意） |
| ogDescription | string? | OG説明（任意） |
| ogImage | string? | OG画像URL（任意） |
| ogType | string? | OGタイプ（任意） |
| twitterCard | string? | Twitterカード（任意） |
| twitterTitle | string? | Twitterタイトル（任意） |
| twitterDescription | string? | Twitter説明（任意） |
| twitterImage | string? | Twitter画像URL（任意） |
| robots | string? | robots設定（任意） |
| structuredData | StructuredData[]? | 構造化データ（任意） |

#### StructuredData

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | string | データ型 |
| content | object | データ内容 |

### ステータス・状態

#### PageStatus

| 属性名 | 型 | 説明 |
|--------|-----|------|
| type | "draft" \| "published" \| "scheduled" | ステータス種別 |
| scheduledAt | Date? | スケジュール日時（任意） |

### テンプレート・階層

#### PageTemplate

| 属性名 | 型 | 説明 |
|--------|-----|------|
| id | TemplateId | テンプレートID |
| name | string | テンプレート名 |
| structure | PageContent | テンプレート構造 |
| category | string | カテゴリ |
| thumbnail | string? | サムネイル画像URL（任意） |

#### PageHierarchy

| 属性名 | 型 | 説明 |
|--------|-----|------|
| pageId | PageId | ページID |
| parentId | PageId? | 親ページID（任意） |
| children | PageHierarchy[] | 子階層一覧 |
| level | number | 階層レベル |
| path | PagePath | ページパス |

#### NavigationItem

| 属性名 | 型 | 説明 |
|--------|-----|------|
| label | string | 表示ラベル |
| pageId | PageId | ページID |
| url | string | URL |
| target | "_self" \| "_blank" | リンクターゲット |
| children | NavigationItem[] | 子ナビゲーション項目 |
| icon | string? | アイコン（任意） |
| isExternal | boolean | 外部リンクフラグ |

### バージョン管理

#### VersionMetadata

| 属性名 | 型 | 説明 |
|--------|-----|------|
| message | string | バージョンメッセージ |
| changes | string[] | 変更内容一覧 |
| size | number | データサイズ |

#### ContentDiff

| 属性名 | 型 | 説明 |
|--------|-----|------|
| added | DiffItem[] | 追加項目一覧 |
| modified | DiffItem[] | 変更項目一覧 |
| deleted | DiffItem[] | 削除項目一覧 |

#### DiffItem

| 属性名 | 型 | 説明 |
|--------|-----|------|
| path | string | 変更パス |
| type | string | 変更種別 |
| before | any? | 変更前の値（任意） |
| after | any? | 変更後の値（任意） |

### 検証・バリデーション

#### PageValidation

| 属性名 | 型 | 説明 |
|--------|-----|------|
| isValid | boolean | 検証結果 |
| errors | ValidationError[] | エラー一覧 |
| warnings | ValidationWarning[] | 警告一覧 |

#### ValidationError

| 属性名 | 型 | 説明 |
|--------|-----|------|
| field | string | エラー対象フィールド |
| message | string | エラーメッセージ |
| severity | "error" | エラー重要度 |

#### ValidationWarning

| 属性名 | 型 | 説明 |
|--------|-----|------|
| field | string | 警告対象フィールド |
| message | string | 警告メッセージ |
| severity | "warning" | 警告重要度 |

## ユースケース

### ページ管理

#### createPage

新規ページを作成する。

| 項目 | 内容 |
|------|------|
| 入力 | プロジェクトID、ページ名、ページパス、親ページID（任意） |
| 出力 | ページまたはページ作成エラー |
| 事前条件 | プロジェクトが存在、パスがプロジェクト内で一意 |
| 事後条件 | 新しいページが作成され、プロジェクトに関連付けられる |

#### deletePage

ページを削除する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID |
| 出力 | 成功またはページ削除エラー |
| 事前条件 | ページが存在、ホームページでない、子ページが存在しない |
| 事後条件 | ページが削除され、関連するデータが削除される |

#### duplicatePage

ページを複製する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、新しいページ名、新しいパス |
| 出力 | 複製されたページまたはページ複製エラー |
| 事前条件 | ページが存在、新しいパスが一意 |
| 事後条件 | 新しいページが元のページの内容で作成される |

#### listPages

ページ一覧を取得する。

| 項目 | 内容 |
|------|------|
| 入力 | プロジェクトID、フィルター条件（任意） |
| 出力 | ページ一覧またはリポジトリエラー |
| 事前条件 | プロジェクトが存在 |
| 事後条件 | なし（副作用なし） |

### ページ階層管理

#### updatePageHierarchy

ページ階層を更新する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、新しい親ページID |
| 出力 | 成功またはページ階層エラー |
| 事前条件 | ページが存在、循環参照が発生しない |
| 事後条件 | ページの親子関係が更新される |

#### reorderPages

ページを並び替える。

| 項目 | 内容 |
|------|------|
| 入力 | プロジェクトID、ページ順序一覧 |
| 出力 | 成功またはページ順序エラー |
| 事前条件 | すべてのページが存在、同一親を持つ |
| 事後条件 | ページの表示順序が更新される |

### ページコンテンツ管理

#### getPageContent

ページコンテンツを取得する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID |
| 出力 | ページコンテンツまたはリポジトリエラー |
| 事前条件 | ページが存在 |
| 事後条件 | なし（副作用なし） |

#### savePageContent

ページコンテンツを保存する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、コンテンツ |
| 出力 | 成功またはページ保存エラー |
| 事前条件 | ページが存在、コンテンツが有効 |
| 事後条件 | ページコンテンツが更新され、更新日時が記録される |

#### generatePreviewHTML

プレビューHTMLを生成する。

| 項目 | 内容 |
|------|------|
| 入力 | ページコンテンツ、プレビュー設定（任意） |
| 出力 | HTML文字列またはプレビュー生成エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |

### ページルーティング

#### updatePageRoute

ルーティングを更新する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、新しいパス |
| 出力 | 成功またはルーティングエラー |
| 事前条件 | ページが存在、新しいパスが一意 |
| 事後条件 | ページパスが更新され、ルーティングが再構築される |

#### validatePagePath

ページパスを検証する。

| 項目 | 内容 |
|------|------|
| 入力 | プロジェクトID、パス |
| 出力 | 検証結果または検証エラー |
| 事前条件 | プロジェクトが存在 |
| 事後条件 | なし（副作用なし） |

### SEO管理

#### updatePageSEO

SEO設定を更新する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、SEOメタデータ |
| 出力 | 成功またはSEO更新エラー |
| 事前条件 | ページが存在 |
| 事後条件 | ページのSEOメタデータが更新される |

#### generateSitemap

サイトマップを生成する。

| 項目 | 内容 |
|------|------|
| 入力 | プロジェクトID |
| 出力 | XML形式のサイトマップまたは生成エラー |
| 事前条件 | プロジェクトが存在、公開ページが存在 |
| 事後条件 | なし（副作用なし） |

### テンプレート管理

#### applyPageTemplate

テンプレートを適用する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、テンプレートID、カスタマイズ設定（任意） |
| 出力 | 成功またはテンプレート適用エラー |
| 事前条件 | ページとテンプレートが存在 |
| 事後条件 | ページコンテンツがテンプレート構造で更新される |

#### getRelatedTemplates

関連テンプレートを取得する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、関連度閾値（任意） |
| 出力 | テンプレート一覧またはリポジトリエラー |
| 事前条件 | ページが存在 |
| 事後条件 | なし（副作用なし） |

### バージョン管理

#### createPageVersion

ページバージョンを作成する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、バージョンメッセージ |
| 出力 | ページバージョンまたはバージョン作成エラー |
| 事前条件 | ページが存在 |
| 事後条件 | 新しいバージョンが作成され、履歴に追加される |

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

### ページ公開

#### publishPage

ページを公開する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID |
| 出力 | 成功またはページ公開エラー |
| 事前条件 | ページが下書き状態、コンテンツが有効 |
| 事後条件 | ページが公開され、公開日時が記録される |

#### createShareableLink

共有可能なリンクを作成する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID、有効期限（任意） |
| 出力 | 共有URLまたはリンク作成エラー |
| 事前条件 | ページが存在 |
| 事後条件 | 一時的な共有リンクが生成される |

### アセット管理

#### uploadAsset

アセットをアップロードする。

| 項目 | 内容 |
|------|------|
| 入力 | ファイル、アップロード設定 |
| 出力 | アセットURLまたはアップロードエラー |
| 事前条件 | ファイルが有効、容量制限内 |
| 事後条件 | アセットがストレージに保存される |

#### optimizeAsset

アセットを最適化する。

| 項目 | 内容 |
|------|------|
| 入力 | アセット、最適化設定 |
| 出力 | 最適化されたアセットまたは最適化エラー |
| 事前条件 | アセットが存在 |
| 事後条件 | なし（副作用なし） |

### 一括操作

#### bulkUpdatePages

複数ページを一括更新する。

| 項目 | 内容 |
|------|------|
| 入力 | ページID一覧、更新データ |
| 出力 | 成功またはページ一括更新エラー |
| 事前条件 | すべてのページが存在、更新権限がある |
| 事後条件 | 指定されたページがすべて更新される |

### 検証・構造チェック

#### validatePageStructure

ページ構造を検証する。

| 項目 | 内容 |
|------|------|
| 入力 | ページコンテンツ |
| 出力 | 検証結果またはページ検証エラー |
| 事前条件 | なし |
| 事後条件 | なし（副作用なし） |