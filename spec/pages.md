# ページ構成仕様書

## 共通レイアウト

### PublicLayout

未認証ユーザー向けの共通レイアウト

- ヘッダー: ロゴ、ナビゲーション、ログイン/登録ボタン
- フッター: 会社情報、リンク、SNS
- 特徴: マーケティング向けデザイン、CTAボタンの配置

### AuthLayout

認証画面専用のミニマルなレイアウト

- 中央配置のフォーム
- ロゴ
- 背景デザイン
- 特徴: 集中しやすいシンプルなデザイン

### AppLayout

認証済みユーザー向けのアプリケーションレイアウト

- サイドバー: ナビゲーション、プロジェクトリスト
- ヘッダー: 検索、通知、ユーザーメニュー
- メインエリア: コンテンツ表示
- 特徴: 効率的な作業を支援する機能的デザイン

### EditorLayout

エディタ専用のフルスクリーンレイアウト

- トップバー: ツール、プレビュー、保存、公開ボタン
- 左サイドバー: コンポーネントライブラリ
- 右サイドバー: プロパティエディタ
- 中央: キャンバス
- 特徴: 最大限の作業領域、ツールへの素早いアクセス

### AdminLayout

管理者向けのレイアウト

- サイドバー: 管理メニュー
- ヘッダー: システム情報、管理者メニュー
- メインエリア: 管理コンテンツ
- 特徴: データ密度の高い表示、管理機能への素早いアクセス

## ページ一覧

### 1. 公開エリア（未認証）

#### 1.1 ランディングページ

- **パス**: `/`
- **概要**: サービスの紹介、主要機能の説明、価格プラン
- **ユースケース**（バックエンドアプリケーションサービス）:
    - なし（静的コンテンツのため）
- **コンポーネント**:
    - ヒーローセクション
    - 特徴紹介カード
    - 価格表
    - お客様の声
    - FAQ
    - CTAボタン
- **レイアウト**: PublicLayout

#### 1.2 ログインページ

- **パス**: `/auth/login`
- **概要**: ユーザーログイン
- **ユースケース**（バックエンドアプリケーションサービス）:
    - authenticateUser: ユーザー認証
    - createSession: セッション作成
    - validateCredentials: 認証情報検証
    - recordLoginAttempt: ログイン試行の記録
- **コンポーネント**:
    - ログインフォーム
    - パスワードリセットリンク
    - 新規登録リンク
    - エラーメッセージ表示
- **レイアウト**: AuthLayout

#### 1.3 新規登録ページ

- **パス**: `/auth/register`
- **概要**: 新規アカウント作成
- **ユースケース**（バックエンドアプリケーションサービス）:
    - registerUser: ユーザー登録
    - validateRegistrationData: 登録データ検証
    - sendVerificationEmail: 認証メール送信
    - hashPassword: パスワードのハッシュ化
    - recordUserCreation: ユーザー作成記録
- **コンポーネント**:
    - 登録フォーム
    - 利用規約チェックボックス
    - プライバシーポリシーリンク
    - バリデーションメッセージ
- **レイアウト**: AuthLayout

#### 1.4 パスワードリセットページ

- **パス**: `/auth/reset-password`
- **概要**: パスワードの再設定
- **ユースケース**（バックエンドアプリケーションサービス）:
    - requestPasswordReset: パスワードリセット要求
    - sendPasswordResetEmail: リセットメール送信
    - validateResetToken: リセットトークン検証
    - updatePassword: パスワード更新
    - invalidateResetToken: リセットトークン無効化
- **コンポーネント**:
    - メールアドレス入力フォーム
    - パスワード再設定フォーム
    - 成功/エラーメッセージ
- **レイアウト**: AuthLayout

#### 1.5 マーケットプレイス（公開）

- **パス**: `/marketplace`
- **概要**: テンプレートとコンポーネントの探索
- **ユースケース**（バックエンドアプリケーションサービス）:
    - searchMarketplaceItems: マーケットプレイス検索
    - getMarketplaceCategories: カテゴリ取得
    - getFeaturedItems: おすすめアイテム取得
    - getPopularItems: 人気アイテム取得
    - getNewItems: 新着アイテム取得
    - applySearchFilters: 検索フィルター適用
- **コンポーネント**:
    - 検索バー
    - カテゴリフィルター
    - アイテムグリッド/リスト
    - ソート機能
    - ページネーション
- **レイアウト**: PublicLayout

#### 1.6 マーケットプレイス詳細

- **パス**: `/marketplace/[type]/[id]`
- **概要**: テンプレート/コンポーネントの詳細表示
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getMarketplaceItem: アイテム詳細取得
    - getItemReviews: レビュー取得
    - getItemQA: Q&A取得
    - processPayment: 決済処理
    - createOrder: 注文作成
    - submitQuestion: 質問投稿
    - submitItemReview: レビュー投稿
- **コンポーネント**:
    - プレビューエリア
    - 情報タブ（概要、機能、更新履歴）
    - レビューセクション
    - Q&Aセクション
    - 購入ボタン
    - 関連アイテム
- **レイアウト**: PublicLayout

### 2. メンバーエリア（認証済み）

#### 2.1 ダッシュボード

- **パス**: `/dashboard`
- **概要**: ユーザーの活動概要とクイックアクセス
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getRecentProjects: 最近のプロジェクト取得
    - getActivityFeed: アクティビティフィード取得
    - getUserStatistics: ユーザー統計取得
    - getSystemNotifications: システム通知取得
- **コンポーネント**:
    - プロジェクトカード（最近/お気に入り）
    - 統計ウィジェット
    - アクティビティフィード
    - お知らせバナー
    - クイックアクションボタン
- **レイアウト**: AppLayout

#### 2.2 プロジェクト一覧

- **パス**: `/projects`
- **概要**: すべてのプロジェクトの管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - listProjects: プロジェクト一覧取得
    - createProject: プロジェクト作成
    - deleteProject: プロジェクト削除
    - duplicateProject: プロジェクト複製
    - createProjectFromTemplate: テンプレートからプロジェクト作成
    - searchProjects: プロジェクト検索
    - filterProjects: プロジェクトフィルタリング
- **コンポーネント**:
    - プロジェクトグリッド/リスト
    - 新規作成ボタン/ダイアログ
    - 検索/フィルター
    - ソート機能
    - 一括操作ツール
    - 空状態の表示
- **レイアウト**: AppLayout

#### 2.3 プロジェクト詳細

- **パス**: `/projects/[id]`
- **概要**: プロジェクトの詳細管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getProject: プロジェクト詳細取得
    - updateProject: プロジェクト更新
    - listPages: ページ一覧取得
    - publishProject: プロジェクト公開
    - unpublishProject: プロジェクト非公開
    - getProjectAnalytics: アナリティクス取得
- **コンポーネント**:
    - プロジェクト情報カード
    - ページリスト
    - アクションツールバー
    - 統計ダッシュボード
    - タブナビゲーション（ページ、設定、アナリティクス）
- **レイアウト**: AppLayout

#### 2.4 エディタ

- **パス**: `/projects/[id]/editor/[pageId]`
- **概要**: ビジュアルページエディタ
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getPageContent: ページコンテンツ取得
    - savePageContent: ページコンテンツ保存
    - createPageVersion: ページバージョン作成
    - getPageVersions: ページバージョン履歴取得
    - restorePageVersion: ページバージョン復元
    - publishPage: ページ公開
    - getAvailableComponents: 利用可能コンポーネント取得
- **コンポーネント**:
    - キャンバス
    - コンポーネントライブラリパネル
    - プロパティパネル
    - レイヤーパネル
    - ツールバー
    - デバイスプレビュー切り替え
    - 保存/公開ボタン
    - バージョン履歴
- **レイアウト**: EditorLayout

#### 2.5 ページ管理

- **パス**: `/projects/[id]/pages`
- **概要**: プロジェクト内のページ管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - createPage: ページ作成
    - deletePage: ページ削除
    - duplicatePage: ページ複製
    - updatePageHierarchy: ページ階層更新
    - updatePageRoute: ルーティング更新
    - updatePageSEO: SEO設定更新
    - applyPageTemplate: テンプレート適用
- **コンポーネント**:
    - ページツリービュー
    - ページカード/リスト
    - 新規ページダイアログ
    - ページ設定フォーム
    - ドラッグ&ドロップ並び替え
- **レイアウト**: AppLayout

#### 2.6 プロジェクト設定

- **パス**: `/projects/[id]/settings`
- **概要**: プロジェクトの詳細設定
- **ユースケース**（バックエンドアプリケーションサービス）:
    - updateProjectSettings: プロジェクト設定更新
    - configureCustomDomain: カスタムドメイン設定
    - updateSEOSettings: SEO設定更新
    - archiveProject: プロジェクトアーカイブ
    - generateAPIKey: APIキー生成
    - revokeAPIKey: APIキー無効化
    - verifyDomainOwnership: ドメイン所有権確認
- **コンポーネント**:
    - 設定フォーム（セクション別）
    - ドメイン設定パネル
    - SEO設定フォーム
    - 危険ゾーン（削除等）
    - 保存ボタン
- **レイアウト**: AppLayout

#### 2.7 コンポーネント管理

- **パス**: `/components`
- **概要**: カスタムコンポーネントの管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - listComponents: コンポーネント一覧取得
    - createComponent: コンポーネント作成
    - updateComponent: コンポーネント更新
    - publishComponentToMarketplace: マーケットプレイス公開
    - exportComponent: コンポーネントエクスポート
    - importComponent: コンポーネントインポート
    - validateComponentSchema: コンポーネントスキーマ検証
- **コンポーネント**:
    - コンポーネントギャラリー
    - 新規作成ボタン
    - コンポーネントエディタ
    - プレビューパネル
    - 公開設定ダイアログ
- **レイアウト**: AppLayout

#### 2.8 テンプレート管理

- **パス**: `/templates`
- **概要**: テンプレートの管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - listTemplates: テンプレート一覧取得
    - createTemplateFromProject: プロジェクトからテンプレート作成
    - updateTemplate: テンプレート更新
    - publishTemplateToMarketplace: マーケットプレイス公開
    - generateTemplatePreview: テンプレートプレビュー生成
    - getTemplateDetails: テンプレート詳細取得
- **コンポーネント**:
    - テンプレートギャラリー
    - 新規作成ダイアログ
    - テンプレート設定フォーム
    - プレビューモーダル
    - 公開設定パネル
- **レイアウト**: AppLayout

#### 2.9 アカウント設定

- **パス**: `/account`
- **概要**: ユーザーアカウントの設定
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getUserProfile: プロフィール取得
    - updateUserProfile: プロフィール更新
    - changePassword: パスワード変更
    - updateNotificationPreferences: 通知設定更新
    - addPaymentMethod: 支払い方法追加
    - removePaymentMethod: 支払い方法削除
    - deleteAccount: アカウント削除
    - uploadProfileImage: プロフィール画像アップロード
- **コンポーネント**:
    - プロフィールフォーム
    - アバターアップローダー
    - セキュリティ設定
    - 通知設定トグル
    - 支払い方法リスト
    - 危険ゾーン
- **レイアウト**: AppLayout

#### 2.10 購入履歴

- **パス**: `/purchases`
- **概要**: マーケットプレイスでの購入履歴
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getUserPurchaseHistory: 購入履歴取得
    - generateInvoice: 請求書生成
    - downloadPurchasedItem: 購入アイテムダウンロード
    - submitPurchaseReview: レビュー投稿
    - createSupportTicket: サポートチケット作成
- **コンポーネント**:
    - 購入履歴テーブル
    - 領収書ダウンロードボタン
    - フィルター（期間、タイプ）
    - レビュー投稿ダイアログ
- **レイアウト**: AppLayout

#### 2.11 収益管理（販売者向け）

- **パス**: `/revenue`
- **概要**: マーケットプレイス販売の収益管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getRevenueReport: 収益レポート取得
    - getSellerStatistics: 販売統計取得
    - requestPayout: 振込申請
    - getPayoutHistory: 振込履歴取得
    - getSellerItems: 販売アイテム取得
    - handleSellerSupport: 販売者サポート対応
- **コンポーネント**:
    - 収益ダッシュボード
    - 売上グラフ
    - 取引履歴テーブル
    - 振込申請フォーム
    - アイテム別統計
- **レイアウト**: AppLayout

### 3. 管理者エリア

#### 3.1 管理者ダッシュボード

- **パス**: `/admin`
- **概要**: システム全体の監視と管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getSystemMetrics: システムメトリクス取得
    - getAdminNotifications: 管理者通知取得
    - getPendingReviewItems: 承認待ちアイテム取得
    - monitorSystemHealth: システムヘルスチェック
    - getAuditLogs: 監査ログ取得
- **コンポーネント**:
    - KPIカード
    - システムメトリクス
    - アクティビティログ
    - 承認待ちキュー
    - アラート表示
- **レイアウト**: AdminLayout

#### 3.2 ユーザー管理

- **パス**: `/admin/users`
- **概要**: ユーザーアカウントの管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - manageUsers: ユーザー管理
    - searchUsers: ユーザー検索
    - suspendUser: ユーザー停止
    - reactivateUser: ユーザー再有効化
    - updateUserRole: ロール更新
    - getUserActivity: ユーザーアクティビティ取得
    - banUser: ユーザーBAN
- **コンポーネント**:
    - ユーザーテーブル
    - 詳細検索フィルター
    - ユーザー詳細モーダル
    - アクションボタン
    - 一括操作ツール
- **レイアウト**: AdminLayout

#### 3.3 コンテンツ管理

- **パス**: `/admin/content`
- **概要**: 不適切なコンテンツの監視と管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - getContentModerationQueue: モデレーションキュー取得
    - moderateContent: コンテンツモデレーション
    - removeContent: コンテンツ削除
    - restoreContent: コンテンツ復元
    - handleViolationReports: 違反報告処理
    - setAutoModerationRules: 自動モデレーション設定
- **コンポーネント**:
    - コンテンツレビューキュー
    - プレビューパネル
    - モデレーションアクション
    - 報告詳細
    - フィルター/ソート
- **レイアウト**: AdminLayout

#### 3.4 マーケットプレイス承認

- **パス**: `/admin/marketplace`
- **概要**: マーケットプレイスアイテムの審査
- **ユースケース**（バックエンドアプリケーションサービス）:
    - reviewMarketplaceItem: マーケットプレイスアイテム審査
    - approveItem: アイテム承認
    - rejectItem: アイテム却下
    - sendReviewFeedback: レビューフィードバック送信
    - checkContentCompliance: コンテンツ準拠チェック
    - validateItemSubmission: アイテム提出検証
- **コンポーネント**:
    - 審査キュー
    - アイテムプレビュー
    - チェックリスト
    - 承認/却下フォーム
    - コメント機能
- **レイアウト**: AdminLayout

#### 3.5 システム設定

- **パス**: `/admin/settings`
- **概要**: システム全体の設定管理
- **ユースケース**（バックエンドアプリケーションサービス）:
    - updateSystemConfiguration: システム設定更新
    - toggleMaintenanceMode: メンテナンスモード切り替え
    - createBackup: バックアップ作成
    - restoreBackup: バックアップ復元
    - getSystemLogs: システムログ取得
    - manageEnvironmentVariables: 環境変数管理
- **コンポーネント**:
    - 設定カテゴリタブ
    - 設定フォーム
    - バックアップツール
    - ログビューア
    - システムステータス
- **レイアウト**: AdminLayout

## UX設計の考慮点

### モーダル vs 別ページの判断基準

**モーダル/ダイアログを使用する場合:**

- 新規プロジェクト作成（コンテキストを失わない）
- 新規ページ作成（プロジェクト内での操作）
- 簡単な確認や設定変更
- クイックプレビュー

**別ページを使用する場合:**

- 複雑な編集作業（エディタ）
- 詳細な設定（プロジェクト設定、アカウント設定）
- 大量のデータ表示（管理画面）
- 複数ステップのワークフロー

### ナビゲーション設計

**グローバルナビゲーション（AppLayout）:**

- ダッシュボード
- プロジェクト
- コンポーネント
- テンプレート
- マーケットプレイス

**コンテキストナビゲーション:**

- プロジェクト内: 概要、ページ、エディタ、設定、アナリティクス
- アカウント内: プロフィール、セキュリティ、通知、支払い

### レスポンシブ対応

**優先度の高いモバイル対応ページ:**

- ログイン/登録
- ダッシュボード
- プロジェクト一覧
- マーケットプレイス

**デスクトップ専用:**

- エディタ（タブレット以上を推奨）
- 管理画面（複雑な操作のため）

### パフォーマンス最適化

**遅延読み込みを適用:**

- エディタのコンポーネントライブラリ
- マーケットプレイスのアイテム
- 統計グラフやチャート

**キャッシュ戦略:**

- プロジェクトリスト
- マーケットプレイスのカテゴリ
- ユーザープロフィール

### アクセシビリティ

**必須要件:**

- キーボードナビゲーション対応
- スクリーンリーダー対応
- 適切なコントラスト比
- フォーカス状態の明確化
- エラーメッセージの適切な表示

### セキュリティ考慮

**認証が必要なページ:**

- `/dashboard` 以下すべて
- `/projects` 以下すべて
- `/account` 以下すべて
- `/admin` 以下すべて（追加でロール確認）

**レート制限を適用:**

- 認証系エンドポイント
- マーケットプレイス購入
- コンテンツ作成/更新

