# ページ構成

## 共通レイアウト構成

### 1. パブリックレイアウト（認証不要）

#### 対象ページ

- ランディングページ
- 認証ページ
- マーケットプレイス（公開部分）

#### コンポーネント

- ヘッダー
    - ロゴ
    - ナビゲーションメニュー（マーケットプレイス、価格、ログイン）
- フッター
    - 利用規約
    - プライバシーポリシー
    - 運営会社情報
    - SNSリンク

### 2. ダッシュボードレイアウト（認証必須）

#### 対象ページ

- プロジェクト管理
- ライブラリ
- マーケットプレイス（認証部分）
- アカウント設定

#### コンポーネント

- サイドバー
    - ナビゲーションメニュー（プロジェクト、ライブラリ、マーケットプレイス、設定）
    - ユーザープロフィール
- トップバー
    - 検索バー
    - 通知アイコン
    - ヘルプ
    - ユーザーメニュー
- メインコンテンツエリア

### 3. エディタレイアウト（認証必須）

#### 対象ページ

- ページエディタ

#### コンポーネント

- トップツールバー
    - プロジェクト名
    - 保存状態
    - プレビューボタン
    - 公開ボタン
    - デバイス切り替え
- 左サイドパネル
    - コンポーネントライブラリ
    - ページツリー
- 右サイドパネル
    - プロパティエディタ
    - スタイル設定
- キャンバスエリア
    - ページプレビュー

### 4. 管理者レイアウト（管理者権限必須）

#### 対象ページ

- 管理者ダッシュボード
- 各種管理画面

#### コンポーネント

- 管理者サイドバー
    - 管理メニュー（ユーザー、コンテンツ、マーケットプレイス、システム）
- トップバー
    - 検索
    - タスク通知
    - 管理者メニュー
- メインコンテンツエリア

## ページ一覧

### 公開ページ（認証不要）

#### 1. ランディングページ

##### パス

`/`

##### 概要

サービスの紹介とユーザー登録への誘導

##### ユースケース

- なし（静的コンテンツ）

##### コンポーネント

- HeroSection
    - メインビジュアル
    - キャッチコピー
    - CTAボタン
- FeaturesSection
    - 主要機能の説明
- TemplateShowcase
    - 人気テンプレートの紹介
- PricingSection
    - 料金プランの比較表
- TestimonialSection
    - ユーザーレビュー
- CTASection
    - アカウント作成への誘導

#### 2. ユーザー登録

##### パス

`/signup`

##### 概要

新規アカウント作成

##### ユースケース

- registerUser - ユーザー登録処理
- authenticateWithOAuth - SNS認証

##### コンポーネント

- SignupForm
    - メールアドレス入力フォーム
    - パスワード入力フォーム
- OAuthButtons
    - Google認証ボタン
    - GitHub認証ボタン
- TermsCheckbox
    - 利用規約同意チェックボックス

#### 3. ログイン

##### パス

`/login`

##### 概要

アカウント認証

##### ユースケース

- authenticateUser - ユーザー認証
- authenticateWithOAuth - SNS認証
- requestPasswordReset - パスワードリセット

##### コンポーネント

- LoginForm
    - メールアドレス入力フォーム
    - パスワード入力フォーム
- OAuthButtons
    - Google認証ボタン
    - GitHub認証ボタン
- PasswordResetLink
    - パスワード忘れリンク

#### 4. パスワードリセット

##### パス

`/reset-password`

##### 概要

パスワード再設定

##### ユースケース

- requestPasswordReset - リセットメール送信
- resetPassword - パスワード更新

##### コンポーネント

- EmailForm
    - メールアドレス入力フォーム
- NewPasswordForm
    - 新パスワード設定フォーム

#### 5. マーケットプレイストップ

##### パス

`/marketplace`

##### 概要

コンポーネント・テンプレートの探索

##### ユースケース

- searchAssets - アセット検索
- getAssetCategories - カテゴリ一覧取得
- getFeaturedAssets - 注目アセット取得
- getPopularAssets - 人気アセット取得

##### コンポーネント

- SearchBar
    - 検索バー
- CategoryFilter
    - カテゴリフィルター
- AssetTypeToggle
    - コンポーネント/テンプレート切り替え
- AssetGrid
    - アセット一覧グリッド
- AssetCard
    - サムネイル
    - タイトル
    - 価格
    - 評価

#### 6. アセット詳細

##### パス

`/marketplace/assets/:id`

##### 概要

コンポーネント・テンプレートの詳細情報

##### ユースケース

- getAssetDetail - アセット詳細取得
- getAssetReviews - レビュー取得
- getRelatedAssets - 関連アセット取得
- previewAsset - プレビュー表示

##### コンポーネント

- AssetHeader
    - タイトル
    - 作者
    - 価格
    - 評価
- AssetGallery
    - スクリーンショットギャラリー
- AssetDescription
    - 説明文
    - 特徴リスト
- PurchaseButton
    - 購入/カートに追加ボタン
- ReviewSection
    - レビュー一覧
    - 評価投稿フォーム
- AuthorProfile
    - 作者プロフィール
- RelatedAssets
    - 関連アセット

#### 7. 価格プラン

##### パス

`/pricing`

##### 概要

サービスプランの比較と選択

##### ユースケース

- getPlans - プラン一覧取得

##### コンポーネント

- PlanComparison
    - プラン比較表
- FeatureMatrix
    - 機能比較マトリックス
- FAQSection
    - よくある質問

### 認証必須ページ

#### 8. ダッシュボード

##### パス

`/dashboard`

##### 概要

ユーザーのホーム画面

##### ユースケース

- getRecentProjects - 最近のプロジェクト取得
- getUserStatistics - 利用統計取得
- getNotifications - 通知取得

##### コンポーネント

- WelcomeHeader
    - ユーザー名
    - 現在のプラン表示
- QuickActions
    - 新規プロジェクト作成ボタン
    - テンプレート選択ボタン
- RecentProjects
    - 最近のプロジェクト一覧
- Statistics
    - 訪問者数
    - ページビュー統計
- Notifications
    - 重要な通知リスト

#### 9. プロジェクト一覧

##### パス

`/projects`

##### 概要

全プロジェクトの管理

##### ユースケース

- listProjects - プロジェクト一覧取得
- searchProjects - プロジェクト検索
- createProject - プロジェクト作成（ダイアログ）
- duplicateProject - プロジェクト複製
- deleteProject - プロジェクト削除
- archiveProject - プロジェクトアーカイブ

##### コンポーネント

- ProjectToolbar
    - 新規作成ボタン
    - 検索バー
    - 表示切り替え（グリッド/リスト）
- ProjectGrid/List
    - プロジェクト一覧
- ProjectCard
    - サムネイル
    - 名前
    - 更新日時
    - 公開状態
- CreateProjectDialog
    - プロジェクト作成ダイアログ
- EmptyState
    - プロジェクトがない場合の表示

##### UX判断

新規作成はダイアログで実装（シンプルな入力のため）

#### 10. プロジェクト詳細

##### パス

`/projects/:id`

##### 概要

個別プロジェクトの設定と管理

##### ユースケース

- getProject - プロジェクト詳細取得
- updateProject - プロジェクト設定更新
- publishProject - プロジェクト公開
- unpublishProject - 公開停止
- configureCustomDomain - カスタムドメイン設定
- getProjectAnalytics - アクセス解析取得

##### コンポーネント

- ProjectHeader
    - プロジェクト名
    - 公開状態
    - エディタへのリンク
- TabNavigation
    - タブ切り替え（概要、ページ、設定、公開、分析）
- OverviewTab
    - ProjectInfo - 基本情報編集フォーム
    - QuickStats - 簡易統計
- PagesTab
    - PageList - ページ一覧、追加、削除、並び替え
    - PageSettings - ページごとのSEO設定
- SettingsTab
    - GeneralSettings - 基本設定
    - SEOSettings - デフォルトSEO設定
    - AdvancedSettings - 詳細設定
- PublishTab
    - PublishStatus - 公開状態
    - DomainSettings - ドメイン設定
    - DeployHistory - デプロイ履歴
- AnalyticsTab
    - TrafficChart - 訪問者グラフ
    - PageViews - ページビュー統計
    - TopPages - 人気ページ

##### UX判断

タブ構成で関連設定をまとめる（プロジェクトに関する全情報を一箇所で管理）

#### 11. ページエディタ

##### パス

`/projects/:projectId/editor/:pageId`

##### 概要

ビジュアルページ編集

##### ユースケース

- getPageContent - ページコンテンツ取得
- savePageContent - コンテンツ保存
- addComponent - コンポーネント追加
- updateComponent - コンポーネント更新
- deleteComponent - コンポーネント削除
- reorderComponents - コンポーネント並び替え
- undoChange - 変更取り消し
- redoChange - 変更やり直し
- previewPage - プレビュー表示

##### コンポーネント

- EditorToolbar
    - 保存ボタン
    - プレビューボタン
    - 公開ボタン
    - デバイス切り替え
- ComponentLibrary
    - コンポーネントパレット
- PageTreePanel
    - ページ構造ツリー
- Canvas
    - ドラッグ&ドロップ対応のビジュアルエディタ
- PropertyPanel
    - 選択中コンポーネントのプロパティエディタ
- StylePanel
    - スタイル設定パネル
- HistoryPanel
    - 編集履歴

#### 12. ライブラリ

##### パス

`/library`

##### 概要

保有アセットの管理

##### ユースケース

- getMyComponents - 自作コンポーネント取得
- getPurchasedComponents - 購入済みコンポーネント取得
- getMyTemplates - 自作テンプレート取得
- getPurchasedTemplates - 購入済みテンプレート取得
- createComponent - コンポーネント作成
- importComponent - コンポーネントインポート
- exportComponent - コンポーネントエクスポート
- deleteComponent - コンポーネント削除

##### コンポーネント

- LibraryTabs
    - タブ切り替え（コンポーネント、テンプレート）
- AssetFilter
    - フィルター（自作、購入済み、カテゴリ）
- AssetGrid
    - アセット一覧
- AssetActions
    - 作成ボタン
    - インポートボタン
    - エクスポートボタン
- ComponentEditor
    - コンポーネント編集ダイアログ

#### 13. マーケットプレイス出品管理

##### パス

`/marketplace/seller`

##### 概要

出品者ダッシュボード

##### ユースケース

- getMyListings - 出品一覧取得
- createListing - 新規出品
- updateListing - 出品情報更新
- deleteListing - 出品削除
- getSalesReport - 売上レポート取得
- getReviewsForSeller - レビュー取得
- respondToReview - レビュー返信

##### コンポーネント

- SellerStats
    - 売上統計
    - 評価サマリー
- ListingTabs
    - タブ切り替え（出品中、下書き、レビュー待ち）
- ListingTable
    - 出品一覧テーブル
- CreateListingButton
    - 新規出品ボタン
- SalesChart
    - 売上グラフ
- ReviewManagement
    - レビュー管理パネル

#### 14. 新規出品

##### パス

`/marketplace/seller/new`

##### 概要

アセット出品フォーム

##### ユースケース

- createListing - 出品作成
- uploadAssetFiles - ファイルアップロード
- setPrice - 価格設定
- submitForReview - 審査申請

##### コンポーネント

- StepWizard
    - ステップ形式のフォーム
- AssetTypeSelector
    - アセットタイプ選択
- AssetUploader
    - ファイルアップロード
- MetadataForm
    - 基本情報入力
- PricingForm
    - 価格設定
- MediaUploader
    - スクリーンショットアップロード
    - デモ動画アップロード
- PreviewSection
    - 出品プレビュー
- SubmitButton
    - 審査申請ボタン

##### UX判断

複雑な出品プロセスのため専用ページとステップウィザードを採用

#### 15. 購入履歴

##### パス

`/purchases`

##### 概要

購入したアセットの管理

##### ユースケース

- getPurchaseHistory - 購入履歴取得
- downloadAsset - アセットダウンロード
- submitReview - レビュー投稿
- requestRefund - 返金リクエスト

##### コンポーネント

- PurchaseList
    - 購入履歴リスト
- PurchaseItem
    - アセット情報
    - 購入日
    - 価格
- DownloadButton
    - ダウンロードボタン
- ReviewButton
    - レビュー投稿ボタン
- InvoiceButton
    - 請求書ダウンロード

#### 16. アカウント設定

##### パス

`/settings`

##### 概要

ユーザー設定の管理

##### ユースケース

- getUserProfile - プロフィール取得
- updateProfile - プロフィール更新
- changePassword - パスワード変更
- updateEmailAddress - メールアドレス変更
- enableTwoFactor - 二要素認証設定
- updatePlan - プラン変更
- deleteAccount - アカウント削除

##### コンポーネント

- SettingsSidebar
    - 設定カテゴリメニュー
- ProfileSection
    - ProfileForm - プロフィール編集フォーム
    - AvatarUploader - アバター画像アップロード
- SecuritySection
    - PasswordChangeForm - パスワード変更フォーム
    - TwoFactorSetup - 二要素認証設定
    - SessionList - アクティブセッション一覧
- BillingSection
    - CurrentPlan - 現在のプラン表示
    - PlanUpgrade - プランアップグレード
    - PaymentMethods - 支払い方法管理
    - BillingHistory - 請求履歴
- NotificationSection
    - NotificationPreferences - 通知設定
- DangerZone
    - DeleteAccountButton - アカウント削除

### 管理者ページ

#### 17. 管理者ダッシュボード

##### パス

`/admin`

##### 概要

システム全体の概要

##### ユースケース

- getSystemMetrics - システム統計取得
- getPendingTasks - 承認待ちタスク取得
- getSystemAlerts - システムアラート取得

##### コンポーネント

- KPICards
    - 主要指標カード
    - ユーザー数
    - プロジェクト数
    - 売上など
- TaskQueue
    - 承認待ちタスクリスト
- SystemHealth
    - システム稼働状況
- RecentActivity
    - 最近のアクティビティ
- AlertBanner
    - 重要なシステムアラート

#### 18. ユーザー管理

##### パス

`/admin/users`

##### 概要

全ユーザーの管理

##### ユースケース

- searchUsers - ユーザー検索
- getUserDetails - ユーザー詳細取得
- suspendUser - アカウント停止
- deleteUser - アカウント削除
- impersonateUser - 代理ログイン
- sendNotificationToUser - 個別通知送信

##### コンポーネント

- UserSearchBar
    - 詳細検索フォーム
- UserTable
    - ユーザー一覧テーブル
- UserActions
    - アクションボタン（詳細、停止、削除）
- UserDetailModal
    - ユーザー詳細モーダル
- BulkActions
    - 一括操作メニュー

#### 19. コンテンツ監視

##### パス

`/admin/content`

##### 概要

全コンテンツの監視

##### ユースケース

- searchProjects - プロジェクト検索
- getProjectDetails - プロジェクト詳細取得
- unpublishProject - 強制非公開
- deleteProject - プロジェクト削除
- getReportedContent - 通報コンテンツ取得

##### コンポーネント

- ContentSearchBar
    - コンテンツ検索
- ContentTable
    - コンテンツ一覧
- ContentPreview
    - コンテンツプレビュー
- ModerationActions
    - モデレーションアクション
- ReportedContentTab
    - 通報されたコンテンツタブ

#### 20. マーケットプレイス管理

##### パス

`/admin/marketplace`

##### 概要

マーケットプレイスの管理

##### ユースケース

- getPendingReviews - 審査待ちアセット取得
- approveAsset - アセット承認
- rejectAsset - アセット却下
- removeAsset - アセット削除
- getMarketplaceStats - マーケットプレイス統計取得
- setFeaturedAssets - 注目アセット設定

##### コンポーネント

- ReviewQueue
    - 審査待ちキュー
- AssetReviewPanel
    - アセット審査パネル
- MarketplaceStats
    - 売上統計
- FeaturedManager
    - 注目アセット管理
- SellerManagement
    - 出品者管理

#### 21. システム設定

##### パス

`/admin/system`

##### 概要

システム全体の設定

##### ユースケース

- updateSystemConfig - システム設定更新
- managePlans - 料金プラン管理
- sendSystemNotification - 全体通知送信
- updateStaticPages - 静的ページ更新
- manageMaintenanceMode - メンテナンスモード管理

##### コンポーネント

- ConfigTabs
    - 設定タブ（一般、プラン、通知、ページ）
- GeneralConfig
    - 一般設定フォーム
- PlanManager
    - プラン編集テーブル
- NotificationComposer
    - 通知作成フォーム
- StaticPageEditor
    - 利用規約等の編集
- MaintenanceToggle
    - メンテナンスモード切り替え

#### 22. サポートチケット

##### パス

`/admin/support`

##### 概要

ユーザーサポート管理

##### ユースケース

- getTickets - チケット一覧取得
- respondToTicket - チケット返信
- closeTicket - チケットクローズ
- manageFAQ - FAQ管理

##### コンポーネント

- TicketQueue
    - チケット一覧
- TicketDetail
    - チケット詳細
- ResponseForm
    - 返信フォーム
- FAQEditor
    - FAQ編集パネル
- TicketStats
    - サポート統計

## UX分析と改善点

### 1. ナビゲーション構造の最適化

- 3階層以内: すべてのページが最大3クリックでアクセス可能
- コンテキスト維持: エディタからプロジェクト設定へ簡単にアクセス可能
- ブレッドクラム: 階層の深いページには必須

### 2. モーダル vs 専用ページの判断基準

#### モーダル/ダイアログ使用

- プロジェクト作成（単純な入力）
- コンポーネント編集（コンテキストを維持）
- ユーザー詳細表示（一時的な参照）

#### 専用ページ使用

- マーケットプレイス出品（複雑なステップ）
- ページエディタ（専用UIが必要）
- プロジェクト詳細（多数の設定項目）

### 3. タブ構成の活用

- プロジェクト詳細: 関連設定をタブでグループ化
- ライブラリ: コンポーネント/テンプレートをタブで切り替え
- 管理者ページ: 機能別にタブで整理

### 4. 効率的な操作フロー

- クイックアクション: ダッシュボードから主要操作へ直接アクセス
- 一括操作: 管理者ページでの効率的な管理
- コンテキストメニュー: 右クリックやホバーアクションの活用

### 5. プログレッシブディスクロージャー

- 初心者向け: シンプルな選択肢を最初に表示
- 上級者向け: 詳細設定は折りたたみやタブ内に配置
- ウィザード形式: 複雑なプロセス（出品）はステップ分割

### 6. 状態の可視化

- 公開状態: プロジェクトカードに明確に表示
- 審査状態: マーケットプレイス出品の状態を色分け
- 保存状態: エディタでの自動保存インジケーター

