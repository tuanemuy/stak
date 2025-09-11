# ページ構成

## 共通レイアウト

### 1. パブリックレイアウト（未認証ユーザー向け）

- **ヘッダー**
  - ロゴ
  - メインナビゲーション（ホーム、機能、料金、マーケットプレイス、ブログ）
  - ログイン/サインアップボタン
- **フッター**
  - 会社情報
  - リンク集（利用規約、プライバシーポリシー、ヘルプ）
  - ソーシャルリンク

### 2. アプリケーションレイアウト（認証済みユーザー向け）

- **サイドバーナビゲーション**
  - プロジェクト一覧へのクイックアクセス
  - メインメニュー（ダッシュボード、プロジェクト、コンポーネント、テンプレート、マーケットプレイス）
  - アカウントメニュー
- **トップバー**
  - 現在のプロジェクト/ページ情報
  - 通知アイコン
  - ユーザープロフィールメニュー

### 3. エディターレイアウト（ページ編集専用）

- **最小限のUI**
  - 編集ツールバー
  - プロパティパネル
  - プレビュー切り替え
  - 保存/公開ボタン

## ページ一覧

### 認証・アカウント管理

#### 1. ログインページ (`/login`)

- **概要**: ユーザー認証のためのログインフォーム
- **バックエンドユースケース**:
  - `AuthenticateUser`: メールアドレスとパスワードによる認証処理
  - `CreateSession`: セッショントークン（JWT）の生成と管理
  - `ValidateCredentials`: 入力資格情報の検証
  - `RecordLoginAttempt`: ログイン試行の記録（セキュリティ監査）
  - `CheckAccountStatus`: アカウントの有効性確認（BAN/停止チェック）
- **コンポーネント**:
  - ログインフォーム
  - エラーメッセージ表示
  - ソーシャルログインボタン
  - リンクコンポーネント
- **共通レイアウト**: パブリックレイアウト

#### 2. サインアップページ (`/signup`)

- **概要**: 新規ユーザー登録フォーム
- **バックエンドユースケース**:
  - `RegisterUser`: 新規ユーザーアカウントの作成
  - `HashPassword`: パスワードのセキュアなハッシュ化
  - `SendVerificationEmail`: メール認証トークンの生成と送信
  - `ValidateRegistrationData`: 登録データの検証（重複チェック含む）
  - `CreateInitialProfile`: 初期プロフィールの作成
  - `RecordUserCreation`: ユーザー作成の監査ログ記録
- **コンポーネント**:
  - 登録フォーム
  - パスワード強度インジケーター
  - 利用規約チェックボックス
  - エラー/成功メッセージ
- **共通レイアウト**: パブリックレイアウト

#### 3. パスワードリセットページ (`/reset-password`)

- **概要**: パスワード再設定フロー
- **バックエンドユースケース**:
  - `RequestPasswordReset`: パスワードリセットトークンの生成
  - `SendPasswordResetEmail`: リセットリンク付きメール送信
  - `ValidateResetToken`: リセットトークンの有効性検証
  - `UpdatePassword`: 新しいパスワードへの更新
  - `InvalidateResetToken`: 使用済みトークンの無効化
  - `NotifyPasswordChange`: パスワード変更通知の送信
- **コンポーネント**:
  - メール送信フォーム
  - パスワード再設定フォーム
  - 成功/エラーメッセージ
- **共通レイアウト**: パブリックレイアウト

#### 4. ユーザー設定ページ (`/settings`)

- **概要**: ユーザーアカウント関連の総合設定（タブ形式統合）
- **バックエンドユースケース**:
  - **プロフィールタブ**:
    - `GetUserProfile`: ユーザープロフィール情報の取得
    - `UpdateUserProfile`: プロフィール情報の更新
    - `UploadProfileImage`: プロフィール画像のアップロード処理
    - `ResizeProfileImage`: 画像のリサイズと最適化
  - **セキュリティタブ**:
    - `ChangePassword`: パスワード変更処理
    - `Enable2FA`: 二要素認証の有効化（TOTPセットアップ）
    - `Disable2FA`: 二要素認証の無効化
    - `GetLoginHistory`: ログイン履歴の取得
    - `GetActiveSessions`: アクティブセッション一覧の取得
    - `TerminateSession`: 特定セッションの終了
  - **通知設定タブ**:
    - `GetNotificationPreferences`: 通知設定の取得
    - `UpdateNotificationPreferences`: 通知設定の更新
    - `TestNotification`: テスト通知の送信
  - **請求・支払いタブ**:
    - `GetSubscriptionStatus`: 現在のサブスクリプション状態取得
    - `GetBillingHistory`: 請求履歴の取得
    - `GetPaymentMethods`: 支払い方法一覧の取得
    - `AddPaymentMethod`: 支払い方法の追加（Stripe/PayPal連携）
    - `UpdateSubscription`: プラン変更処理
    - `CancelSubscription`: サブスクリプションのキャンセル
    - `DeleteAccount`: アカウント削除処理（データのアーカイブ含む）
- **コンポーネント**:
  - タブナビゲーション
  - **プロフィールタブ**:
    - プロフィール編集フォーム
    - 画像アップローダー
    - プレビューパネル
  - **セキュリティタブ**:
    - パスワード変更フォーム
    - 2FA設定パネル（QRコード生成含む）
    - ログイン履歴テーブル
    - セッション一覧・終了機能
  - **通知設定タブ**:
    - 通知設定フォーム（カテゴリ別）
    - テスト通知送信ボタン
  - **請求・支払いタブ**:
    - プラン情報カード
    - 請求履歴テーブル
    - 支払い方法管理フォーム
    - プラン変更セクション
    - 危険ゾーン（アカウント削除）
- **共通レイアウト**: アプリケーションレイアウト

### プロジェクト管理

#### 5. ダッシュボードページ (`/dashboard`)

- **概要**: ユーザーのメインダッシュボード
- **バックエンドユースケース**:
  - `GetRecentProjects`: 最近更新されたプロジェクト一覧の取得
  - `GetUserStatistics`: ユーザー統計情報の集計（プロジェクト数、ページ数等）
  - `GetSystemNotifications`: システム通知の取得
  - `GetActivityFeed`: 最近のアクティビティフィードの取得
  - `CheckQuotaUsage`: リソース使用状況の確認（プラン制限チェック）
- **コンポーネント**:
  - プロジェクトグリッド/リスト
  - 統計カード
  - アクティビティフィード
  - クイックアクションボタン
- **共通レイアウト**: アプリケーションレイアウト

#### 6. プロジェクト一覧ページ (`/projects`)

- **概要**: 全プロジェクトの管理画面
- **バックエンドユースケース**:
  - `ListProjects`: ページネーション付きプロジェクト一覧の取得
  - `SearchProjects`: キーワードによるプロジェクト検索
  - `FilterProjects`: 条件によるプロジェクトフィルタリング
  - `SortProjects`: 指定条件でのプロジェクトソート
  - `CreateProject`: 新規プロジェクトの作成
  - `BulkUpdateProjects`: 複数プロジェクトの一括更新
  - `BulkDeleteProjects`: 複数プロジェクトの一括削除
  - `ExportProjectList`: プロジェクト一覧のエクスポート
- **コンポーネント**:
  - プロジェクトカード/テーブル
  - 検索バー
  - フィルターパネル
  - ソートドロップダウン
  - 新規作成モーダル
  - ページネーション
- **共通レイアウト**: アプリケーションレイアウト

#### 7. プロジェクト詳細ページ (`/projects/:id`)

- **概要**: 個別プロジェクトの詳細と管理（タブ形式統合）
- **バックエンドユースケース**:
  - **概要タブ**:
    - `GetProject`: プロジェクト詳細情報の取得
    - `UpdateProject`: プロジェクト基本情報の更新
    - `PublishProject`: プロジェクトの公開処理（静的サイト生成）
    - `UnpublishProject`: プロジェクトの非公開化
    - `GetProjectHistory`: プロジェクト更新履歴の取得
    - `DeleteProject`: プロジェクトの論理削除（アーカイブ）
    - `RestoreProject`: 削除済みプロジェクトの復元
  - **ページタブ**:
    - `ListPages`: プロジェクト内ページ一覧の取得（階層構造）
    - `CreatePage`: 新規ページの作成
    - `ReorderPages`: ページ順序の変更
    - `DuplicatePage`: ページの複製
    - `BulkUpdatePages`: 複数ページの一括更新
    - `DeletePage`: ページの削除（依存関係チェック含む）
    - `ValidatePagePath`: ページパスの一意性検証
  - **設定タブ**:
    - `UpdateProjectSettings`: プロジェクト設定の更新
    - `ConfigureCustomDomain`: カスタムドメインの設定
    - `VerifyDomainOwnership`: ドメイン所有権の検証
    - `ProvisionSSLCertificate`: SSL証明書の自動プロビジョニング
    - `UpdateSEOSettings`: SEOメタデータの更新
    - `ConfigureCDN`: CDN設定の更新（CloudFlare API連携）
    - `LinkAnalytics`: Google Analytics等の連携設定
    - `GenerateAPIKey`: プロジェクトAPIキーの生成
    - `RevokeAPIKey`: APIキーの無効化
- **コンポーネント**:
  - タブナビゲーション
  - **概要タブ**:
    - プロジェクト情報パネル
    - 公開ステータストグル
    - 更新履歴リスト
    - 削除確認ダイアログ
  - **ページタブ**:
    - ページツリービュー
    - 新規ページボタン
    - ドラッグ&ドロップハンドル
    - アクションメニュー
    - 一括選択チェックボックス
  - **設定タブ**:
    - 設定フォーム（セクション形式）
    - ドメイン管理パネル
    - SEOメタデータエディター
    - SSL証明書ステータス
    - CDN設定フォーム
    - アナリティクスダッシュボード
    - APIキー生成・管理
- **共通レイアウト**: アプリケーションレイアウト

### ページビルダー

#### 8. ページエディター (`/projects/:id/pages/:pageId/edit`)

- **概要**: ノーコードビジュアルエディター
- **バックエンドユースケース**:
  - `GetPageContent`: ページコンテンツ（JSON構造）の取得
  - `SavePageContent`: ページコンテンツの保存
  - `CreatePageVersion`: ページバージョンの作成
  - `GetPageVersions`: バージョン履歴の取得
  - `RestorePageVersion`: 特定バージョンへの復元
  - `ApplyTemplate`: テンプレートの適用
  - `ValidatePageStructure`: ページ構造の検証
  - `GetAvailableComponents`: 利用可能コンポーネント一覧の取得
  - `UploadAsset`: 画像等アセットのアップロード
  - `OptimizeAsset`: アセットの最適化（画像圧縮等）
- **コンポーネント**:
  - キャンバス（編集エリア）
  - コンポーネントパレット
  - プロパティインスペクター
  - レイヤーパネル
  - ツールバー
  - デバイスプレビュー切替
  - 保存/公開ボタン
  - バージョン履歴パネル
- **共通レイアウト**: エディターレイアウト

#### 9. ページプレビュー (`/projects/:id/pages/:pageId/preview`)

- **概要**: ページの実際の表示確認
- **バックエンドユースケース**:
  - `GeneratePreviewHTML`: プレビュー用HTMLの生成
  - `CreateShareableLink`: 共有可能な一時URLの生成
  - `ValidatePreviewAccess`: プレビューアクセス権限の検証
  - `TrackPreviewViews`: プレビュー閲覧数の記録
- **コンポーネント**:
  - プレビューフレーム
  - デバイス切替バー
  - 共有ボタン
  - エディターへ戻るボタン
- **共通レイアウト**: 最小限のUI

### コンポーネント管理

#### 10. コンポーネントライブラリ (`/components`)

- **概要**: 再利用可能なコンポーネントの管理
- **バックエンドユースケース**:
  - `ListComponents`: コンポーネント一覧の取得
  - `SearchComponents`: コンポーネント検索
  - `FilterComponentsByCategory`: カテゴリによるフィルタリング
  - `CreateComponent`: 新規コンポーネントの作成
  - `ImportComponent`: 外部コンポーネントのインポート
  - `ExportComponent`: コンポーネントのエクスポート
  - `ValidateComponentSchema`: コンポーネントスキーマの検証
  - `CheckComponentUsage`: コンポーネント使用状況の確認
- **コンポーネント**:
  - コンポーネントギャラリー
  - カテゴリフィルター
  - 検索バー
  - 新規作成ボタン
  - インポート/エクスポートボタン
  - コンポーネントプレビューカード
- **共通レイアウト**: アプリケーションレイアウト

#### 11. コンポーネント編集ページ (`/components/:id/edit`)

- **概要**: カスタムコンポーネントの作成・編集
- **バックエンドユースケース**:
  - `GetComponent`: コンポーネント詳細の取得
  - `UpdateComponent`: コンポーネントの更新
  - `SaveComponentVersion`: コンポーネントバージョンの保存
  - `ValidateComponentProperties`: プロパティスキーマの検証
  - `TestComponent`: コンポーネントのテスト実行
  - `PublishComponentToMarketplace`: マーケットプレイスへの公開
  - `GenerateComponentDocumentation`: ドキュメントの自動生成
- **コンポーネント**:
  - コードエディター（構造定義）
  - プロパティスキーマエディター
  - スタイルエディター
  - プレビューパネル
  - テストデータ入力
  - 保存/公開ボタン
- **共通レイアウト**: アプリケーションレイアウト

### テンプレート管理

#### 12. テンプレートライブラリ (`/templates`)

- **概要**: プロジェクトテンプレートの管理
- **バックエンドユースケース**:
  - `ListTemplates`: テンプレート一覧の取得
  - `SearchTemplates`: テンプレート検索
  - `FilterTemplatesByCategory`: カテゴリによるフィルタリング
  - `GetTemplatePreview`: テンプレートプレビューデータの取得
  - `CreateProjectFromTemplate`: テンプレートからプロジェクト作成
  - `CreateCustomTemplate`: プロジェクトからテンプレート作成
  - `SaveUserFavoriteTemplate`: お気に入りテンプレートの保存
- **コンポーネント**:
  - テンプレートギャラリー
  - カテゴリタブ
  - 検索バー
  - プレビューモーダル
  - 使用開始ボタン
  - お気に入り機能
- **共通レイアウト**: アプリケーションレイアウト

#### 13. テンプレート詳細ページ (`/templates/:id`)

- **概要**: テンプレートの詳細情報とプレビュー
- **バックエンドユースケース**:
  - `GetTemplateDetails`: テンプレート詳細情報の取得
  - `GenerateTemplateLivePreview`: ライブプレビューの生成
  - `GetTemplatePages`: テンプレート内ページ一覧の取得
  - `InitializeProjectFromTemplate`: テンプレートからプロジェクト初期化
  - `SubmitTemplateReview`: レビューと評価の投稿
  - `GetTemplateReviews`: レビュー一覧の取得
  - `GetRelatedTemplates`: 類似テンプレートの推薦
- **コンポーネント**:
  - テンプレート情報パネル
  - プレビューフレーム
  - ページ一覧
  - アクションボタン
  - レビューセクション
  - 関連テンプレート
- **共通レイアウト**: アプリケーションレイアウト

### マーケットプレイス

#### 14. マーケットプレイストップ (`/marketplace`)

- **概要**: コンポーネントとテンプレートのマーケットプレイス
- **バックエンドユースケース**:
  - `GetFeaturedItems`: 注目アイテムの取得（アルゴリズムによる選定）
  - `GetMarketplaceCategories`: カテゴリ一覧とアイテム数の取得
  - `GetTrendingItems`: トレンドアイテムの取得
  - `GetNewItems`: 新着アイテムの取得
  - `GetPopularItems`: 人気アイテムの取得
  - `GetUserPurchaseHistory`: ユーザー購入履歴の取得
  - `GetPersonalizedRecommendations`: パーソナライズされた推薦
- **コンポーネント**:
  - ヒーローバナー
  - カテゴリグリッド
  - 注目アイテムカルーセル
  - 検索バー
  - トレンドセクション
- **共通レイアウト**: アプリケーションレイアウト

#### 15. マーケットプレイス検索結果 (`/marketplace/search`)

- **概要**: 詳細検索と結果表示
- **バックエンドユースケース**:
  - `SearchMarketplaceItems`: 全文検索による商品検索
  - `ApplySearchFilters`: 複数条件によるフィルタリング
  - `SortSearchResults`: 検索結果のソート
  - `SaveSearchQuery`: 検索クエリの保存
  - `GetSavedSearches`: 保存済み検索の取得
  - `GenerateQuickPreview`: クイックプレビューデータの生成
  - `TrackSearchAnalytics`: 検索分析データの記録
- **コンポーネント**:
  - 検索フォーム
  - フィルターサイドバー
  - 結果グリッド/リスト
  - ソートドロップダウン
  - ページネーション
  - クイックビューモーダル
- **共通レイアウト**: アプリケーションレイアウト

#### 16. アイテム詳細ページ (`/marketplace/items/:id`)

- **概要**: マーケットプレイスアイテムの詳細
- **バックエンドユースケース**:
  - `GetMarketplaceItem`: アイテム詳細情報の取得
  - `GetItemMedia`: スクリーンショット・デモ動画の取得
  - `GetPricingOptions`: 価格オプションの取得（ライセンス別）
  - `AddToCart`: カートへのアイテム追加
  - `GetItemReviews`: アイテムレビューの取得
  - `SubmitItemReview`: レビューの投稿
  - `GetItemQA`: Q&Aスレッドの取得
  - `SubmitQuestion`: 質問の投稿
  - `SubmitAnswer`: 回答の投稿（販売者）
  - `GetRelatedItems`: 関連アイテムの推薦
  - `CheckLicenseCompatibility`: ライセンス互換性の確認
  - `TrackItemView`: アイテム閲覧の記録
- **コンポーネント**:
  - アイテム情報ヘッダー
  - メディアギャラリー
  - 購入ボタン/カート追加
  - タブコンテンツ（詳細、レビュー、Q&A）
  - 作者情報
  - 関連アイテムグリッド
- **共通レイアウト**: アプリケーションレイアウト

#### 17. 購入確認・決済ページ (`/marketplace/checkout`)

- **概要**: アイテム購入フロー
- **バックエンドユースケース**:
  - `GetCartItems`: カート内アイテムの取得
  - `CalculateTotal`: 合計金額の計算（税金・割引適用）
  - `ApplyPromoCode`: プロモーションコードの適用
  - `ProcessPayment`: 決済処理（Stripe/PayPal API）
  - `CreateOrder`: 注文レコードの作成
  - `GrantLicense`: ライセンスの付与
  - `GenerateInvoice`: 請求書の生成
  - `SendPurchaseConfirmation`: 購入確認メールの送信
  - `UpdateSellerRevenue`: 販売者収益の更新
  - `RecordTransaction`: 取引記録の保存
- **コンポーネント**:
  - カートサマリー
  - 支払いフォーム（Stripe/PayPal統合）
  - 請求先情報フォーム
  - 利用規約同意
  - 注文確認パネル
- **共通レイアウト**: アプリケーションレイアウト

### 販売者向けページ

#### 18. 販売者ダッシュボード (`/marketplace/seller/dashboard`)

- **概要**: マーケットプレイス販売者用管理画面
- **バックエンドユースケース**:
  - `GetSellerStatistics`: 売上統計の集計（期間別、アイテム別）
  - `GetSellerItems`: 販売アイテム一覧の取得
  - `UpdateMarketplaceItem`: 販売アイテムの更新
  - `RemoveMarketplaceItem`: アイテムの販売停止
  - `GetPendingReviews`: 未返信レビューの取得
  - `ReplyToReview`: レビューへの返信投稿
  - `GetPendingQuestions`: 未回答質問の取得
  - `AnswerQuestion`: 質問への回答投稿
  - `GetRevenueReport`: 収益レポートの生成
  - `RequestPayout`: 収益引き出しリクエスト
  - `GetPayoutHistory`: 支払い履歴の取得
  - `UpdateSellerProfile`: 販売者プロフィールの更新
- **コンポーネント**:
  - 売上グラフ
  - アイテムリスト
  - レビュー通知
  - メッセージセンター
  - 収益管理パネル
- **共通レイアウト**: アプリケーションレイアウト

#### 19. アイテム公開ページ (`/marketplace/seller/publish`)

- **概要**: 新規アイテムの公開申請
- **バックエンドユースケース**:
  - `CreateMarketplaceItem`: 新規アイテムの作成
  - `UploadItemAssets`: アイテムファイルのアップロード
  - `UploadItemMedia`: スクリーンショット・動画のアップロード
  - `SetItemPricing`: 価格設定の保存
  - `SetItemLicense`: ライセンス条件の設定
  - `ValidateItemSubmission`: 提出内容の検証
  - `SubmitForReview`: レビュー申請の送信
  - `SaveDraftItem`: 下書き保存
  - `PreviewItemListing`: リスティングプレビューの生成
- **コンポーネント**:
  - アイテム情報フォーム
  - メディアアップローダー
  - 価格設定パネル
  - カテゴリ選択
  - ドキュメントエディター
  - プレビューと送信
- **共通レイアウト**: アプリケーションレイアウト

### 管理者向けページ

#### 20. 管理者ダッシュボード (`/admin`)

- **概要**: システム全体の管理画面
- **バックエンドユースケース**:
  - `GetSystemMetrics`: システムメトリクスの取得（CPU、メモリ、DB等）
  - `GetUserStatistics`: ユーザー統計の集計
  - `GetContentModerationQueue`: 審査待ちコンテンツの取得
  - `GetSystemConfiguration`: システム設定の取得
  - `UpdateSystemConfiguration`: システム設定の更新
  - `GetAuditLogs`: 監査ログの取得
  - `GetErrorLogs`: エラーログの取得
  - `MonitorHealthChecks`: ヘルスチェック状態の監視
  - `GenerateAdminReport`: 管理レポートの生成
- **コンポーネント**:
  - システムメトリクスダッシュボード
  - ユーザー統計
  - 審査キュー
  - システムステータス
  - アクティビティログ
- **共通レイアウト**: 管理者専用レイアウト

#### 21. ユーザー管理ページ (`/admin/users`)

- **概要**: 全ユーザーの管理
- **バックエンドユースケース**:
  - `SearchUsers`: ユーザー検索（メール、名前、ID）
  - `FilterUsers`: 条件によるユーザーフィルタリング
  - `GetUserDetails`: ユーザー詳細情報の取得
  - `SuspendUser`: ユーザーアカウントの一時停止
  - `BanUser`: ユーザーアカウントの永久停止
  - `ReactivateUser`: アカウントの再有効化
  - `UpdateUserRole`: ユーザー権限の変更
  - `GetUserActivity`: ユーザーアクティビティログの取得
  - `ImpersonateUser`: ユーザーとしてのログイン（サポート用）
  - `SendAdminNotification`: 管理者通知の送信
  - `ExportUserData`: GDPR対応データエクスポート
- **コンポーネント**:
  - ユーザーテーブル
  - 詳細検索フォーム
  - ユーザー詳細モーダル
  - アクション実行パネル
  - 監査ログビューア
- **共通レイアウト**: 管理者専用レイアウト

#### 22. コンテンツ審査ページ (`/admin/review`)

- **概要**: マーケットプレイスコンテンツの審査
- **バックエンドユースケース**:
  - `GetPendingReviewItems`: 審査待ちアイテムの取得
  - `ReviewMarketplaceItem`: アイテムの審査実行
  - `ApproveItem`: アイテムの承認処理
  - `RejectItem`: アイテムの却下処理
  - `SendReviewFeedback`: 審査フィードバックの送信
  - `ProcessViolationReport`: 違反報告の処理
  - `SetAutoModerationRules`: 自動審査ルールの設定
  - `RunContentScan`: コンテンツスキャンの実行（マルウェア、著作権）
  - `GetReviewHistory`: 審査履歴の取得
  - `EscalateReview`: 上位管理者への審査エスカレーション
- **コンポーネント**:
  - 審査キューリスト
  - アイテムプレビュー
  - 承認/却下ボタン
  - フィードバックフォーム
  - 審査履歴
- **共通レイアウト**: 管理者専用レイアウト

### その他のページ

#### 23. ヘルプセンター (`/help`)

- **概要**: ユーザーサポートとドキュメント
- **バックエンドユースケース**:
  - `SearchHelpArticles`: ヘルプ記事の全文検索
  - `GetHelpCategories`: ヘルプカテゴリ一覧の取得
  - `GetHelpArticle`: ヘルプ記事の取得
  - `GetTutorials`: チュートリアル一覧の取得
  - `GetAPIDocumentation`: APIドキュメントの取得
  - `CreateSupportTicket`: サポートチケットの作成
  - `GetTicketStatus`: チケットステータスの取得
  - `UpdateTicket`: チケットへの返信追加
  - `TrackArticleViews`: 記事閲覧数の記録
  - `SubmitArticleFeedback`: 記事フィードバックの送信
- **コンポーネント**:
  - 検索バー
  - カテゴリナビゲーション
  - 記事リスト
  - 記事ビューア
  - お問い合わせフォーム
- **共通レイアウト**: アプリケーションレイアウト

#### 24. 料金プランページ (`/pricing`)

- **概要**: サブスクリプションプランの表示と選択
- **バックエンドユースケース**:
  - `GetPricingPlans`: 料金プラン一覧の取得
  - `GetPlanFeatures`: プラン別機能比較データの取得
  - `CalculateProration`: プラン変更時の日割り計算
  - `ChangePlan`: プラン変更処理
  - `ProcessUpgrade`: アップグレード処理
  - `ProcessDowngrade`: ダウングレード処理（データ制限チェック）
  - `UpdatePaymentMethod`: 支払い方法の更新
  - `GetInvoices`: 請求書一覧の取得
  - `DownloadInvoice`: 請求書PDFのダウンロード
  - `ApplyDiscountCode`: 割引コードの適用
- **コンポーネント**:
  - プラン比較テーブル
  - プラン選択カード
  - 機能比較マトリックス
  - FAQ セクション
  - 決済フォーム
- **共通レイアウト**: アプリケーションレイアウト

#### 25. 404エラーページ (`/404`)

- **概要**: ページが見つからない場合のエラーページ
- **バックエンドユースケース**:
  - `Log404Error`: 404エラーのログ記録
  - `GetSuggestedPages`: 類似ページの提案
  - `TrackBrokenLinks`: 壊れたリンクの追跡
- **コンポーネント**:
  - エラーメッセージ
  - 検索バー
  - おすすめリンク
  - ホームボタン
- **共通レイアウト**: パブリックレイアウト

## 新規作成パターンの設計原則

### モーダル適用条件
以下の条件を満たす場合は、モーダルでの作成を推奨：

- **入力項目**: 5個以下の項目
- **ファイルアップロード**: 不要
- **入力タイプ**: 単純な文字入力・選択中心
- **完了性**: 一度に完了可能な作業
- **コンテキスト**: 元のページのコンテキスト保持が重要

**適用例**: プロジェクト作成、シンプルなページ作成

### 専用ページ適用条件
以下の条件に該当する場合は、専用ページでの作成を推奨：

- **入力項目**: 6個以上の項目
- **ファイルアップロード**: 必要
- **入力プロセス**: 段階的入力が必要
- **プレビュー機能**: リアルタイムプレビューが重要
- **集中作業**: 深い集中作業が必要

**適用例**: コンポーネント作成・編集、アイテム公開、テンプレート選択を伴うページ作成

### タブ vs 別ページの判断基準

#### タブ適用条件
以下の条件を満たす場合は、タブナビゲーションを推奨：

- **アクセス頻度**: 関連機能が頻繁にアクセスされる
- **情報参照**: 情報間の比較・参照が必要
- **親コンテキスト**: 親エンティティのコンテキストが重要
- **ナビゲーション**: 高速な切り替えが期待される

**適用例**: プロジェクト詳細（概要・ページ・設定）、ユーザー設定

#### 別ページ適用条件
以下の条件に該当する場合は、別ページでの実装を推奨：

- **ワークフロー**: 独立した複雑なワークフロー
- **専用レイアウト**: 専用レイアウトが必要
- **集中作業**: 深い集中作業が必要
- **独立性**: 他の機能から独立している

**適用例**: ページエディター、管理者機能、複雑なフォーム
