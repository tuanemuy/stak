# Templateドメインのユースケース

## listTemplates
**説明**: 利用可能なテンプレート一覧を取得する
**入力**:
- userId: string
- filter?: TemplateFilter
- includeMarketplace?: boolean
**出力**:
- templates: Template[]
- categories: Category[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## createTemplateFromProject
**説明**: 既存プロジェクトからテンプレートを作成する
**入力**:
- projectId: string
- userId: string
- templateName: string
- description: string
- category: string
**出力**:
- template: Template
**事前条件**:
- プロジェクトが存在する
- ユーザーが所有者である
**事後条件**:
- テンプレートが作成される

## createCustomTemplate
**説明**: カスタムテンプレートを新規作成する
**入力**:
- userId: string
- name: string
- description: string
- pages: PageTemplate[]
- settings: TemplateSettings
**出力**:
- template: Template
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- テンプレートが作成される

## updateTemplate
**説明**: テンプレート情報を更新する
**入力**:
- templateId: string
- userId: string
- name?: string
- description?: string
- thumbnail?: string
**出力**:
- template: Template
**事前条件**:
- テンプレートが存在する
- ユーザーが所有者である
**事後条件**:
- テンプレート情報が更新される

## deleteTemplate
**説明**: テンプレートを削除する
**入力**:
- templateId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- テンプレートが存在する
- ユーザーが所有者である
**事後条件**:
- テンプレートが削除される

## publishTemplateToMarketplace
**説明**: テンプレートをマーケットプレイスに公開する
**入力**:
- templateId: string
- userId: string
- price?: number
- license: LicenseType
- tags: string[]
**出力**:
- marketplaceId: string
- status: PublishStatus
**事前条件**:
- テンプレートが存在する
- ユーザーが所有者である
**事後条件**:
- マーケットプレイスに公開される

## generateTemplatePreview
**説明**: テンプレートのプレビューを生成する
**入力**:
- templateId: string
- previewOptions?: PreviewOptions
**出力**:
- previewUrl: string
- screenshots: string[]
**事前条件**:
- テンプレートが存在する
**事後条件**:
- プレビューが生成される

## getTemplateDetails
**説明**: テンプレートの詳細情報を取得する
**入力**:
- templateId: string
- userId?: string
**出力**:
- template: Template
- pages: PageTemplate[]
- components: Component[]
**事前条件**:
- テンプレートが存在する
**事後条件**:
- なし

## createProjectFromTemplate
**説明**: テンプレートから新しいプロジェクトを作成する
**入力**:
- templateId: string
- userId: string
- projectName: string
**出力**:
- project: Project
**事前条件**:
- テンプレートが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- プロジェクトが作成される
- テンプレート内容が適用される

## searchTemplates
**説明**: テンプレートを検索する
**入力**:
- query: string
- filters?: TemplateFilter
**出力**:
- templates: Template[]
**事前条件**:
- なし
**事後条件**:
- なし

## filterTemplatesByCategory
**説明**: カテゴリでテンプレートをフィルタリングする
**入力**:
- category: string
- userId?: string
**出力**:
- templates: Template[]
**事前条件**:
- カテゴリが存在する
**事後条件**:
- なし

## getTemplatePreview
**説明**: テンプレートのプレビュー情報を取得する
**入力**:
- templateId: string
**出力**:
- preview: TemplatePreview
**事前条件**:
- テンプレートが存在する
**事後条件**:
- なし

## saveUserFavoriteTemplate
**説明**: ユーザーのお気に入りテンプレートを保存する
**入力**:
- userId: string
- templateId: string
**出力**:
- success: boolean
**事前条件**:
- テンプレートが存在する
- ユーザーが認証済みである
**事後条件**:
- お気に入りに追加される

## getRelatedTemplates
**説明**: 関連するテンプレートを取得する
**入力**:
- templateId: string
- limit?: number
**出力**:
- templates: Template[]
**事前条件**:
- テンプレートが存在する
**事後条件**:
- なし

## generateTemplateLivePreview
**説明**: テンプレートのライブプレビューを生成する
**入力**:
- templateId: string
- customizations?: TemplateCustomizations
**出力**:
- livePreviewUrl: string
**事前条件**:
- テンプレートが存在する
**事後条件**:
- ライブプレビューが生成される

## getTemplatePages
**説明**: テンプレートに含まれるページ一覧を取得する
**入力**:
- templateId: string
**出力**:
- pages: PageTemplate[]
**事前条件**:
- テンプレートが存在する
**事後条件**:
- なし

## submitTemplateReview
**説明**: テンプレートのレビューを投稿する
**入力**:
- templateId: string
- userId: string
- rating: number
- comment?: string
**出力**:
- review: Review
**事前条件**:
- テンプレートが存在する
- ユーザーがテンプレートを使用済みである
**事後条件**:
- レビューが投稿される

## getTemplateReviews
**説明**: テンプレートのレビュー一覧を取得する
**入力**:
- templateId: string
- pagination?: Pagination
**出力**:
- reviews: Review[]
- averageRating: number
**事前条件**:
- テンプレートが存在する
**事後条件**:
- なし

## initializeProjectFromTemplate
**説明**: テンプレートからプロジェクトを初期化する
**入力**:
- templateId: string
- projectId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- テンプレートが存在する
- プロジェクトが空である
**事後条件**:
- プロジェクトにテンプレート内容が適用される