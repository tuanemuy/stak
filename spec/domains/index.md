# ドメイン設計

ノーコードWebサイトビルダーシステムのDDD(Domain-Driven Design)に基づくドメイン設計です。

## ドメインマップ

```mermaid
graph TB
    subgraph "Core Domains"
        User[User<br/>ユーザー管理]
        Project[Project<br/>プロジェクト管理]
        Page[Page<br/>ページ管理]
        Component[Component<br/>コンポーネント]
        Template[Template<br/>テンプレート]
        Editor[Editor<br/>エディタ]
    end

    subgraph "Supporting Domains"
        Marketplace[Marketplace<br/>マーケットプレイス]
        Commerce[Commerce<br/>決済・請求]
        Publishing[Publishing<br/>公開・配信]
        Analytics[Analytics<br/>分析・統計]
    end

    subgraph "Generic Domains"
        Notification[Notification<br/>通知]
        Admin[Admin<br/>システム管理]
    end

    User --> Project
    Project --> Page
    Page --> Component
    Project --> Template
    Page --> Editor
    Component --> Marketplace
    Template --> Marketplace
    Marketplace --> Commerce
    Project --> Publishing
    Page --> Publishing
    Publishing --> Analytics
    User --> Commerce
    User --> Notification
```

## ドメイン一覧

### コアドメイン (Core Domains)

ビジネスの中核となる、最も重要なドメインです。

#### 1. User (ユーザー)
- **責務**: ユーザーアカウント、認証、プロフィール管理
- **主要エンティティ**: User, Session
- **依存関係**: なし（最も基礎的なドメイン）

#### 2. Project (プロジェクト)
- **責務**: Webサイトプロジェクトのライフサイクル管理
- **主要エンティティ**: Project, ProjectSettings
- **依存関係**: User

#### 3. Page (ページ)
- **責務**: プロジェクト内のページ構造と内容の管理
- **主要エンティティ**: Page, PageContent, PageRoute
- **依存関係**: Project, Component

#### 4. Component (コンポーネント)
- **責務**: 再利用可能なUIコンポーネントの定義と管理
- **主要エンティティ**: Component, ComponentSchema, ComponentProperty
- **依存関係**: なし

#### 5. Template (テンプレート)
- **責務**: プロジェクトテンプレートの管理
- **主要エンティティ**: Template, TemplateContent
- **依存関係**: Project, Page, Component

#### 6. Editor (エディタ)
- **責務**: ビジュアルエディタのビジネスロジック
- **主要エンティティ**: EditSession, EditHistory
- **依存関係**: Page, Component

### サポートドメイン (Supporting Domains)

コアドメインを支援する重要なドメインです。

#### 7. Marketplace (マーケットプレイス)
- **責務**: コンポーネント・テンプレートの売買
- **主要エンティティ**: Listing, Review, Purchase
- **依存関係**: Component, Template, User, Commerce

#### 8. Commerce (コマース)
- **責務**: 決済処理、サブスクリプション、請求管理
- **主要エンティティ**: Payment, Subscription, Invoice
- **依存関係**: User

#### 9. Publishing (パブリッシング)
- **責務**: Webサイトの公開、配信、ドメイン管理
- **主要エンティティ**: Deployment, Domain, SSL
- **依存関係**: Project, Page

#### 10. Analytics (分析)
- **責務**: アクセス解析、利用統計
- **主要エンティティ**: Traffic, PageView, Visitor
- **依存関係**: Project, Page

### 汎用ドメイン (Generic Domains)

システム全体で使用される汎用的なドメインです。

#### 11. Notification (通知)
- **責務**: メール送信、アプリ内通知
- **主要エンティティ**: Notification, EmailTemplate
- **依存関係**: User

#### 12. Admin (管理)
- **責務**: システム管理、モデレーション、サポート
- **主要エンティティ**: AdminAction, SupportTicket, SystemConfig
- **依存関係**: すべてのドメイン

## ドメイン間の関係

### 集約ルートの参照関係

- `Project` は `userId` を保持（User集約への参照）
- `Page` は `projectId` を保持（Project集約への参照）
- `Listing` は `componentId` または `templateId` を保持
- `Payment` は `userId` と `listingId` を保持
- `Deployment` は `projectId` を保持

### イベント駆動の連携

ドメイン間の結合を最小限にするため、以下のドメインイベントを使用：

- `UserRegistered` → NotificationドメインがWelcomeメール送信
- `ProjectPublished` → Publishingドメインがデプロイ実行
- `PaymentCompleted` → Marketplaceドメインがライセンス付与
- `ComponentPurchased` → UserのライブラリにComponent追加

### 共有カーネル

すべてのドメインで共有される基本的な値オブジェクト：

- `UserId`: ユーザー識別子
- `Email`: メールアドレス
- `Money`: 金額
- `DateTime`: 日時
- `Url`: URL

## アーキテクチャ方針

### ヘキサゴナルアーキテクチャ

各ドメインは以下の層で構成：

1. **Domain Layer**
   - エンティティ、値オブジェクト
   - ドメインサービス
   - ポート（インターフェース）

2. **Application Layer**
   - ユースケース
   - アプリケーションサービス

3. **Adapter Layer**
   - リポジトリ実装
   - 外部サービス連携
   - API/UIアダプター

### 設計原則

1. **単一責任の原則**: 各ドメインは明確な責務を持つ
2. **依存関係逆転の原則**: ドメイン層は外部に依存しない
3. **インターフェース分離の原則**: 必要最小限のインターフェース
4. **開放閉鎖の原則**: 拡張に対して開き、変更に対して閉じる