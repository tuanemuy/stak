# Pageドメインのユースケース

## listPages
**説明**: プロジェクト内のページ一覧を取得する
**入力**:
- projectId: string
- userId: string
**出力**:
- pages: Page[]
- pageTree: PageNode[]
**事前条件**:
- プロジェクトが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## createPage
**説明**: プロジェクト内に新しいページを作成する
**入力**:
- projectId: string
- userId: string
- name: string
- path: string
- parentId?: string
**出力**:
- page: Page
**事前条件**:
- プロジェクトが存在する
- ユーザーが編集権限を持つ
- パスが一意である
**事後条件**:
- ページが作成される
- ページ階層が更新される

## deletePage
**説明**: ページを削除する
**入力**:
- pageId: string
- projectId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- ページが存在する
- ユーザーが削除権限を持つ
**事後条件**:
- ページが削除される
- 子ページも削除される（またはルートに移動）

## duplicatePage
**説明**: 既存ページを複製する
**入力**:
- sourcePageId: string
- projectId: string
- userId: string
- newName: string
- newPath: string
**出力**:
- page: Page
**事前条件**:
- 元ページが存在する
- ユーザーが編集権限を持つ
- 新しいパスが一意である
**事後条件**:
- ページが複製される
- コンテンツも複製される

## updatePageHierarchy
**説明**: ページの階層構造を更新する
**入力**:
- pageId: string
- projectId: string
- userId: string
- parentId?: string
- order?: number
**出力**:
- pageTree: PageNode[]
**事前条件**:
- ページが存在する
- ユーザーが編集権限を持つ
- 循環参照にならない
**事後条件**:
- ページ階層が更新される

## updatePageRoute
**説明**: ページのルーティング設定を更新する
**入力**:
- pageId: string
- projectId: string
- userId: string
- path: string
- redirects?: string[]
**出力**:
- page: Page
**事前条件**:
- ページが存在する
- ユーザーが編集権限を持つ
- パスが有効な形式である
**事後条件**:
- ルーティングが更新される
- リダイレクトが設定される

## updatePageSEO
**説明**: ページのSEO設定を更新する
**入力**:
- pageId: string
- projectId: string
- userId: string
- title?: string
- description?: string
- keywords?: string[]
- ogImage?: string
**出力**:
- page: Page
**事前条件**:
- ページが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- SEO設定が更新される

## applyPageTemplate
**説明**: ページにテンプレートを適用する
**入力**:
- pageId: string
- projectId: string
- userId: string
- templateId: string
**出力**:
- page: Page
**事前条件**:
- ページが存在する
- テンプレートが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- テンプレートが適用される
- ページコンテンツが更新される

## reorderPages
**説明**: ページの並び順を変更する
**入力**:
- projectId: string
- userId: string
- pageOrders: { pageId: string, order: number }[]
**出力**:
- pages: Page[]
**事前条件**:
- プロジェクトが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- ページの並び順が更新される

## validatePagePath
**説明**: ページパスの妥当性を検証する
**入力**:
- path: string
- projectId: string
- excludePageId?: string
**出力**:
- isValid: boolean
- errors: string[]
**事前条件**:
- なし
**事後条件**:
- なし

## bulkUpdatePages
**説明**: 複数ページを一括更新する
**入力**:
- pageIds: string[]
- projectId: string
- userId: string
- updates: Partial<Page>
**出力**:
- updatedCount: number
**事前条件**:
- ページが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- 指定されたページが更新される

## getPageVersions
**説明**: ページのバージョン履歴を取得する
**入力**:
- pageId: string
- projectId: string
- userId: string
**出力**:
- versions: PageVersion[]
**事前条件**:
- ページが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## createPageVersion
**説明**: ページの新しいバージョンを作成する
**入力**:
- pageId: string
- projectId: string
- userId: string
- content: any
**出力**:
- version: PageVersion
**事前条件**:
- ページが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- 新しいバージョンが作成される

## restorePageVersion
**説明**: ページを以前のバージョンに復元する
**入力**:
- pageId: string
- projectId: string
- userId: string
- versionId: string
**出力**:
- page: Page
**事前条件**:
- ページが存在する
- バージョンが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- ページが指定バージョンに復元される
- 新しいバージョンとして記録される

## publishPage
**説明**: 個別ページを公開する
**入力**:
- pageId: string
- projectId: string
- userId: string
**出力**:
- publishedUrl: string
**事前条件**:
- ページが存在する
- プロジェクトが公開済みである
- ユーザーが公開権限を持つ
**事後条件**:
- ページが公開される