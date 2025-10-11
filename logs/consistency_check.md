# 設計一貫性チェックレポート

**実施日**: 2025-09-30
**対象**: spec/requirements.md, spec/pages.md, spec/domains/*, spec/database.md

---

## エグゼクティブサマリー

全体的に設計は高い一貫性を保っており、ドメイン駆動設計（DDD）の原則に従って適切に構造化されています。以下の領域で一貫性が確認されました:

✅ **一貫性が確認された領域**:
- ドメイン境界と責務の明確な分離
- エンティティと値オブジェクトの適切な定義
- ユースケースとビジネスルールの整合性
- データベーススキーマとドメインモデルの対応

⚠️ **検出された不整合・矛盾**:
- Project/Pageドメインの一部フィールド定義の齟齬（軽微）
- ImageUploadドメインの一部ユースケース名の不一致（軽微）
- バージョン管理のクリーンアップ戦略の詳細度の差（文書化レベル）

---

## 1. ドメイン構造の一貫性

### 1.1 ドメイン区分

**✅ 一貫性確認**: requirements.md、domains/index.md、database.mdの間でドメイン区分が一致しています。

| ドメイン | requirements.md | domains/index.md | database.md |
|---------|-----------------|------------------|-------------|
| User | ✅ | ✅ | ✅ (users, password_reset_tokens) |
| Content | ✅ | ✅ | ✅ (共有カーネル) |
| Component | ✅ | ✅ | ✅ (components, component_versions) |
| Project | ✅ | ✅ | ✅ (projects) |
| Page | ✅ | ✅ | ✅ (pages, page_versions) |
| ImageUpload | - | ✅ | - |

**所見**:
- ImageUploadドメインはrequirements.mdに明示的に記載されていませんが、各ドメイン（User、Component、Project、Page）の「UI/UX要件」セクションで画像アップロード機能が言及されています。domains/index.mdで共有サービスとして明確に定義されており、設計上適切です。
- database.mdには独立したテーブルはありませんが、これは外部ストレージサービスを使用するため正しい設計です。

### 1.2 ドメイン間依存関係

**✅ 一貫性確認**: 依存関係の方向性が一貫しています。

```
User ← Component
User ← Project ← Page
ImageUpload ← User, Component, Project, Page
Content ← Component, Page
```

**所見**: 循環依存がなく、依存関係が明確に一方向になっています。

---

## 2. エンティティと値オブジェクトの一貫性

### 2.1 User ドメイン

| 項目 | requirements.md | domains/user.md | database.md (users) |
|------|-----------------|-----------------|---------------------|
| id (UserId) | ✅ | ✅ UUID v7 | ✅ UUID PRIMARY KEY |
| email (Email) | ✅ | ✅ RFC5322, 最大254文字 | ✅ VARCHAR(254) UNIQUE |
| passwordHash | ✅ | ✅ bcrypt | ✅ VARCHAR(255) |
| name (UserName) | ✅ | ✅ 1-100文字 | ✅ VARCHAR(100) |
| avatarUrl | ✅ | ✅ https:// | ✅ TEXT NULL |
| status (UserStatus) | ✅ active/suspended/deleted | ✅ | ✅ VARCHAR(20) |
| createdAt | ✅ | ✅ | ✅ TIMESTAMP |
| updatedAt | ✅ | ✅ | ✅ TIMESTAMP |

**✅ 一貫性確認**: すべてのフィールドが3つの文書間で一致しています。

**バリデーションルール一貫性**:
- Email: RFC5322準拠、最大254文字 ✅
- Password: 最小8文字、大小文字・数字・記号含む ✅
- SessionToken: 有効期限24時間 ✅
- RefreshToken: 有効期限30日 ✅
- PasswordResetToken: 有効期限1時間、使い捨て ✅

### 2.2 Component ドメイン

| 項目 | requirements.md | domains/component.md | database.md (components) |
|------|-----------------|----------------------|--------------------------|
| id (ComponentId) | ✅ | ✅ UUID v7 | ✅ UUID PRIMARY KEY |
| ownerId (UserId) | ✅ | ✅ | ✅ UUID FK |
| name | ✅ 1-100文字 | ✅ ComponentName 1-100文字 | ✅ VARCHAR(100) |
| description | ✅ 最大500文字 | ✅ ComponentDescription 最大500文字 | ✅ VARCHAR(500) |
| category | ✅ | ✅ 6種類 | ✅ VARCHAR(20) |
| tags | ✅ | ✅ 最大10個、1-50文字 | ✅ JSONB |
| content (ContentStructure) | ✅ | ✅ | ✅ JSONB |
| status | ✅ | ✅ draft/public/archived | ✅ VARCHAR(20) |
| thumbnailUrl | ✅ | ✅ | ✅ TEXT NULL |
| createdAt | ✅ | ✅ | ✅ TIMESTAMP |
| updatedAt | ✅ | ✅ | ✅ TIMESTAMP |

**✅ 一貫性確認**: すべてのフィールドが一致しています。

**バージョン管理一貫性**:
- 自動保存バージョン: 最新50件保持、閾値60件 ✅
- 手動保存バージョン: すべて保持 ✅

### 2.3 Project ドメイン

| 項目 | requirements.md | domains/project.md | database.md (projects) |
|------|-----------------|--------------------|-----------------------|
| id (ProjectId) | ✅ | ✅ UUID v7 | ✅ UUID PRIMARY KEY |
| ownerId (UserId) | ✅ | ✅ | ✅ UUID FK |
| name | ✅ 1-100文字 | ✅ ProjectName 1-100文字 | ✅ VARCHAR(100) |
| description | ✅ 最大500文字 | ✅ ProjectDescription 最大500文字 | ✅ VARCHAR(500) |
| status | ✅ draft/published/archived | ✅ ProjectStatus | ✅ VARCHAR(20) |
| title | ✅ 最大100文字 | ✅ ProjectTitle 最大100文字 | ✅ VARCHAR(100) |
| thumbnail | ⚠️ サムネイル画像URL | ✅ ThumbnailUrl | ✅ TEXT NULL |
| favicon | ✅ | ✅ FaviconUrl | ✅ TEXT NULL |
| createdAt | ✅ | ✅ | ✅ TIMESTAMP |
| updatedAt | ✅ | ✅ | ✅ TIMESTAMP |

**⚠️ 軽微な不整合検出**:

1. **フィールド名の表記揺れ**:
   - requirements.md: 「サムネイル画像URL」
   - domains/project.md: `thumbnail: ThumbnailUrl | null`
   - database.md: `thumbnail TEXT NULL`

   **影響**: なし（概念は一致、実装時に統一可能）

   **推奨**: requirements.mdで明確に`thumbnail`というフィールド名を使用すると良い

2. **公開時の警告メッセージの整合性**:
   - requirements.md (104行目): 「URL・パスの安全性・一意性保証」
   - domains/project.md (273-286行目): 詳細な警告ロジックとSEOWarning型定義
   - pages.md (281-296行目): MetadataWarningDialog UIコンポーネント

   **✅ 一貫性確認**: 3つの文書で警告機能の意図が一致しています。domains/project.mdが最も詳細で、実装指針として適切です。

### 2.4 Page ドメイン

| 項目 | requirements.md | domains/page.md | database.md (pages) |
|------|-----------------|-----------------|---------------------|
| id (PageId) | ✅ | ✅ UUID v7 | ✅ UUID PRIMARY KEY |
| projectId (ProjectId) | ✅ | ✅ | ✅ UUID FK |
| name | ✅ 1-100文字 | ✅ PageName 1-100文字 | ✅ VARCHAR(100) |
| path | ✅ 英数字・ハイフン・スラッシュのみ | ✅ PagePath 1-200文字、正規表現 | ✅ VARCHAR(200) UNIQUE(project_id, path) |
| content (ContentStructure) | ✅ | ✅ | ✅ JSONB |
| title | ✅ 最大100文字 | ✅ PageTitle 最大100文字 | ✅ VARCHAR(100) NULL |
| description | ✅ 最大500文字 | ✅ PageDescription 最大500文字 | ✅ VARCHAR(500) NULL |
| thumbnail | ✅ | ✅ PageThumbnailUrl | ✅ TEXT NULL |
| parentPageId | ✅ | ✅ | ✅ UUID NULL FK |
| order | ✅ | ✅ PageOrder 0から始まる | ✅ INTEGER DEFAULT 0 |
| createdAt | ✅ | ✅ | ✅ TIMESTAMP |
| updatedAt | ✅ | ✅ | ✅ TIMESTAMP |

**✅ 一貫性確認**: すべてのフィールドが一致しています。

**パスバリデーション一貫性**:
- requirements.md (144行目): 「英数字、ハイフン、スラッシュのみ」
- domains/page.md (78-96行目): 詳細な正規表現 `^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$`
- database.md (235行目): 同一の正規表現
- **✅ 完全一致**

### 2.5 Content ドメイン（共有カーネル）

**✅ 一貫性確認**: ComponentとPageの両方でContentStructureが共有され、バリデーションロジックも統一されています。

| 検証項目 | requirements.md | domains/content.md |
|----------|-----------------|---------------------|
| エレメントタイプ | ✅ Text, Icon, Container | ✅ TextElement, IconElement, ContainerElement |
| ElementId一意性 | ✅ | ✅ コンテンツ構造内で一意 |
| ネスト深度制限 | ✅ | ✅ 最大10階層 |
| 子要素数制限 | ✅ | ✅ 最大100個 |
| テキスト長制限 | ✅ | ✅ 最大10,000文字 |

**重要な一貫性**:
- requirements.md (129行目): 「コンポーネントのインポートはフロントエンドで完結」
- domains/content.md (60行目): 「ElementId重複防止: コンポーネントインポート時は新しいElementIdを生成」
- pages.md (512-514行目): 同様の指示
- **✅ 完全一致**: バックエンドはコンポーネントインポートを関知しない設計が一貫しています。

---

## 3. ユースケースの一貫性

### 3.1 User ドメイン

| ユースケース | requirements.md | domains/user.md | pages.md |
|-------------|-----------------|-----------------|----------|
| registerUser | ✅ | ✅ | ✅ (1.2 ユーザー登録ページ) |
| authenticateUser | ✅ | ✅ | ✅ (1.1 ログインページ) |
| refreshSession | - | ✅ | - |
| getUserProfile | ✅ | ✅ | ✅ (1.4 プロフィール設定ページ) |
| updateUserProfile | ✅ | ✅ | ✅ |
| uploadAvatar | ✅ | ✅ | ✅ |
| updateEmail | ✅ | ✅ | ✅ |
| updatePassword | ✅ | ✅ | ✅ |
| requestPasswordReset | ✅ | ✅ | ✅ (1.3 パスワードリセットページ) |
| resetPassword | ✅ | ✅ | ✅ |
| deleteAccount | ✅ | ✅ | ✅ |

**✅ 一貫性確認**: すべてのユースケースがrequirements.md、domains/user.md、pages.mdで一致しています。

### 3.2 Component ドメイン

| ユースケース | requirements.md | domains/component.md | pages.md |
|-------------|-----------------|----------------------|----------|
| createComponent | ✅ | ✅ | ✅ (3.1 コンポーネントライブラリページ) |
| getComponent | ✅ | ✅ | ✅ |
| listComponents | ✅ | ✅ | ✅ |
| searchPublicComponents | ✅ | ✅ | ✅ |
| updateComponentContent | ✅ | ✅ | ✅ (3.2 コンポーネントエディタページ) |
| updateComponentMetadata | ✅ | ✅ | ✅ |
| uploadThumbnail | ✅ | ✅ | ✅ |
| publishComponent | ✅ | ✅ | ✅ |
| archiveComponent | ✅ | ✅ | - |
| duplicateComponent | ✅ | ✅ | ✅ |
| deleteComponent | ✅ | ✅ | ✅ |
| saveComponentVersion | ✅ | ✅ | ✅ |
| listComponentVersions | ✅ | ✅ | ✅ |
| restoreComponentVersion | ✅ | ✅ | ✅ |

**✅ 一貫性確認**: すべてのユースケースが一致しています。

### 3.3 Project ドメイン

| ユースケース | requirements.md | domains/project.md | pages.md |
|-------------|-----------------|--------------------| ---------|
| createProject | ✅ | ✅ | ✅ (2.1 ダッシュボード) |
| getProject | ✅ | ✅ | ✅ (2.2 プロジェクト詳細ページ) |
| listProjects | ✅ | ✅ | ✅ |
| updateProject | ✅ | ✅ | ✅ |
| updatePublishStatus | ✅ | ✅ | ✅ |
| updateMetadata | ✅ | ✅ | ✅ |
| uploadFavicon | ✅ | ✅ | ✅ |
| uploadOGPImage | ⚠️ | ⚠️ | ✅ |
| duplicateProject | ✅ | ✅ | ✅ |
| deleteProject | ✅ | ✅ | ✅ |

**⚠️ 軽微な不整合検出**:

1. **OGP画像アップロードのユースケース名**:
   - requirements.md: 明示的なユースケース名なし（「サムネイル画像アップロード機能」と記載）
   - domains/project.md (355-387行目): `uploadOGPImage`
   - domains/imageUpload.md (148-155行目): `uploadOgpImage`（小文字のg）

   **影響**: 軽微（実装時に統一すれば問題なし）

   **推奨**: `uploadThumbnail`に統一するか、`uploadOGPImage`で統一することを推奨

2. **thumbnailとOGP imageの関係**:
   - database.md (166行目): `thumbnail TEXT NULL` コメント「OG imageに使用」
   - domains/project.md (376行目): `seoMetadata.ogp.image`を更新

   **⚠️ 矛盾検出**:
   - database.mdでは`thumbnail`フィールドがOG imageとして使用される
   - domains/project.mdでは`seoMetadata.ogp.image`という別フィールドに更新

   **影響**: 中程度（データベーススキーマとドメインモデルの不一致）

   **推奨対応**:
   - database.mdの`thumbnail`を`thumbnail`（サムネイル）として使用
   - `seoMetadata.ogp.image`は削除し、`thumbnail`をOG imageとして使用
   - または、database.mdに`ogp_image`フィールドを追加

### 3.4 Page ドメイン

| ユースケース | requirements.md | domains/page.md | pages.md |
|-------------|-----------------|-----------------|----------|
| createPage | ✅ | ✅ | ✅ (2.2 プロジェクト詳細ページ - ページタブ) |
| getPage | ✅ | ✅ | ✅ (4.1 ページエディタページ) |
| listPages | ✅ | ✅ | ✅ |
| updatePageContent | ✅ | ✅ | ✅ |
| updatePageMetadata | ✅ | ✅ | ✅ |
| updatePageOrder | ✅ | ✅ | ✅ |
| duplicatePage | ✅ | ✅ | ✅ |
| deletePage | ✅ | ✅ | ✅ |
| savePageVersion | ✅ | ✅ | ✅ |
| listPageVersions | ✅ | ✅ | ✅ |
| restorePageVersion | ✅ | ✅ | ✅ |

**✅ 一貫性確認**: すべてのユースケースが一致しています。

**ページ削除の一貫性**:
- requirements.mdには明示的な記載なし
- domains/page.md (514-543行目): 個別ページ削除時の子ページ処理（parentPageIdをnullに設定）を詳述
- domains/project.md (426-484行目): プロジェクト削除時のページ一括削除を詳述
- **✅ 一貫性確認**: 2つの削除シナリオが明確に区別され、それぞれ適切に設計されています。

---

## 4. ImageUploadドメインの一貫性

### 4.1 ユースケースとの連携

| 関連ドメイン | ユースケース | domains/imageUpload.md | domains/${domain}.md |
|-------------|-------------|------------------------|----------------------|
| User | uploadAvatar | ✅ 記載あり (136-144行目) | ✅ domains/user.md (347-374行目) |
| Project | uploadFavicon | ✅ 記載あり (148-155行目) | ✅ domains/project.md (320-352行目) |
| Project | uploadOgpImage | ✅ 記載あり (148-155行目) | ⚠️ uploadOGPImage (大文字) |
| Component | uploadThumbnail | ✅ 記載あり (166-174行目) | ✅ domains/component.md (407-440行目) |
| Page | uploadPageOgpImage | ✅ 記載あり (177-185行目) | ⚠️ domains/page.mdに該当ユースケースなし |

**⚠️ 不整合検出**:

1. **Pageドメインの画像アップロードユースケース**:
   - domains/imageUpload.md (177-185行目): `uploadPageOgpImage`ユースケースが記載されている
   - domains/page.md: このユースケースが存在しない
   - pages.md: ページ設定ダイアログ（526-532行目）でサムネイルアップロードが言及されているが、詳細なユースケースはない

   **影響**: 中程度（Pageドメインに画像アップロード機能が欠落）

   **推奨対応**:
   - domains/page.mdに`uploadPageThumbnail`ユースケースを追加
   - database.mdの`pages.thumbnail`フィールドと整合させる

2. **画像タイプの命名一貫性**:
   - domains/imageUpload.md (27-36行目): `avatar`, `favicon`, `ogp-image`, `thumbnail`
   - 各ドメインのユースケース: `uploadAvatar`, `uploadFavicon`, `uploadThumbnail`
   - **✅ 一貫性確認**: 命名規則が一致しています。

### 4.2 画像削除戦略の一貫性

**✅ 一貫性確認**: プロジェクト削除時の画像一括削除戦略が一致しています。

- domains/imageUpload.md (158-164行目): `deleteByProject`メソッド定義
- domains/project.md (449-478行目): `ProjectDeleted`イベントハンドラーでの非同期削除戦略を詳述
- **✅ 完全一致**: 実装方針が明確で一貫しています。

---

## 5. データベーススキーマの一貫性

### 5.1 テーブル構造

| テーブル | ドメインエンティティ | フィールド数一致 | 制約一致 |
|---------|---------------------|----------------|---------|
| users | User | ✅ | ✅ |
| password_reset_tokens | PasswordResetToken | ✅ | ✅ |
| components | Component | ✅ | ✅ |
| component_versions | ComponentVersion | ✅ | ✅ |
| projects | Project | ⚠️ | ✅ |
| pages | Page | ✅ | ✅ |
| page_versions | PageVersion | ✅ | ✅ |

**⚠️ 軽微な不整合（projects）**:
- domains/project.md (376行目): `seoMetadata.ogp.image`フィールドへの言及
- database.md: このフィールドが存在しない（`thumbnail`のみ）

**推奨**: database.mdの`thumbnail`コメントを明確化するか、ドメインモデルを修正

### 5.2 外部キー制約

**✅ 一貫性確認**: すべての外部キー制約が適切に定義されています。

| 外部キー | database.md | ドメイン設計 | 削除動作 |
|---------|-------------|-------------|---------|
| password_reset_tokens.user_id | ✅ CASCADE | ✅ | ✅ |
| components.owner_id | ✅ CASCADE | ✅ | ✅ |
| component_versions.component_id | ✅ CASCADE | ✅ | ✅ |
| projects.owner_id | ✅ CASCADE | ✅ | ✅ |
| pages.project_id | ✅ CASCADE | ✅ | ✅ |
| pages.parent_page_id | ✅ SET NULL | ✅ | ✅ |
| page_versions.page_id | ✅ CASCADE | ✅ | ✅ |

**所見**: 削除動作が適切に設計されており、データの整合性が保たれます。

### 5.3 インデックス戦略

**✅ 一貫性確認**: 検索・フィルタリング・ソート用のインデックスが適切に定義されています。

検証項目:
- ユーザーメールアドレス検索: `idx_users_email` ✅
- コンポーネント所有者フィルタリング: `idx_components_owner_id` ✅
- プロジェクト所有者フィルタリング: `idx_projects_owner_id` ✅
- ページパス検索: `idx_pages_path(project_id, path)` ✅
- バージョン履歴取得: `idx_component_versions_component_id`, `idx_page_versions_page_id` ✅

---

## 6. ビジネスルールの一貫性

### 6.1 バージョン管理ルール

**✅ 一貫性確認**: ComponentとPageで同一のバージョン管理戦略が適用されています。

| ルール | Component | Page | database.md |
|--------|----------|------|-------------|
| 自動保存バージョン保持数 | 最新50件 | 最新50件 | ✅ |
| 自動保存クリーンアップ閾値 | 60件 | 60件 | ✅ |
| 手動保存バージョン保持 | すべて保持 | すべて保持 | ✅ |

**詳細度の差**:
- domains/component.md (355-363行目): 詳細なクリーンアップ戦略（閾値ベース、パフォーマンス最適化）を記載
- domains/page.md (384-389行目): 同様の詳細を記載
- database.md (149-150行目、279-280行目): 保持数のみ記載
- **所見**: database.mdはスキーマ定義に集中しており、詳細なアプリケーションロジックはドメイン設計に委ねられているため適切です。

### 6.2 公開時の検証ルール

**✅ 一貫性確認**: Component、Projectの公開時検証が一致しています。

| エンティティ | 公開時の必須項目 | requirements.md | domains/*.md |
|-------------|----------------|----------------|-------------|
| Component | thumbnailUrl | ✅ (54行目) | ✅ (component.md 458行目) |
| Project | title, description | ✅ (102行目) | ✅ (project.md 273行目) |
| Project (推奨) | thumbnail | ✅ (190行目) | ✅ (project.md 278行目) |

### 6.3 パス・URL検証ルール

**✅ 一貫性確認**: パス検証ルールが完全に一致しています。

| 項目 | requirements.md | domains/page.md | database.md |
|------|-----------------|-----------------|-------------|
| パス形式 | 英数字・ハイフン・スラッシュのみ | ✅ 正規表現 `^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$` | ✅ 同一正規表現 |
| 長さ制限 | - | 1-200文字 | VARCHAR(200) ✅ |
| プロジェクト内一意性 | ✅ (104行目) | ✅ | ✅ UNIQUE(project_id, path) |

---

## 7. UI/UXとバックエンドの責務分離

### 7.1 コンポーネントインポート

**✅ 一貫性確認**: フロントエンド完結の設計が一貫しています。

- requirements.md (129行目): 「コンポーネントのインポート（ドラッグ&ドロップ）はフロントエンドのみで完結」
- domains/content.md (60行目): 「ElementId重複防止: コンポーネントインポート時は新しいElementIdを生成」
- domains/page.md (128-130行目、512-514行目): 同様の注意事項
- pages.md (512-514行目): 同様の指示

**所見**: バックエンドは「コンポーネントからのインポート」という概念を持たず、コンテンツ構造の検証と永続化のみを担当する明確な責務分離が実現されています。

### 7.2 パス自動生成

**✅ 一貫性確認**: パス生成責務がフロントエンドに明確に割り当てられています。

- pages.md (309-311行目): 「パス自動生成はフロントエンドの責務。バックエンドはパスの検証（形式・一意性）のみ実施」
- domains/page.md (277行目): `path: PagePath` - 作成時に必須パラメータ
- **所見**: バックエンドはバリデーションのみを担当し、生成ロジックはフロントエンドに委ねる適切な設計です。

---

## 8. ページ構成（pages.md）とドメイン設計の整合性

### 8.1 ページとユースケースのマッピング

**✅ 一貫性確認**: pages.mdで定義されたページが、適切なユースケースと対応しています。

| ページ | パス | 対応ユースケース | domains/*.md |
|--------|------|----------------|-------------|
| ログインページ | /login | authenticateUser, generateSessionToken | ✅ user.md |
| ユーザー登録ページ | /register | registerUser, validateEmail, validatePassword | ✅ user.md |
| パスワードリセットページ | /password-reset, /password-reset/[token] | requestPasswordReset, resetPassword | ✅ user.md |
| プロフィール設定ページ | /profile | getUserProfile, updateUserProfile, uploadAvatar, updateEmail, updatePassword, deleteAccount | ✅ user.md |
| ダッシュボード | /, /dashboard | listProjects, createProject, duplicateProject, deleteProject, searchProjects, filterProjects | ✅ project.md |
| プロジェクト詳細ページ | /projects/[projectId] | getProject, updateProject, updateMetadata, uploadThumbnail, uploadFavicon, updatePublishStatus, deleteProject | ✅ project.md |
| コンポーネントライブラリページ | /components | listComponents, createComponent, duplicateComponent, deleteComponent, searchComponents, filterComponents | ✅ component.md |
| コンポーネントエディタページ | /components/[componentId]/edit | getComponent, updateComponentContent, updateComponentMetadata, validateContentStructure, saveComponentVersion, listComponentVersions, restoreComponentVersion | ✅ component.md |
| ページエディタページ | /projects/[projectId]/pages/[pageId]/edit | getPage, updatePageContent, updatePageMetadata, validateContentStructure, validatePagePath, savePageVersion, listPageVersions, restorePageVersion | ✅ page.md |

**所見**: すべてのページが適切なユースケースと対応しており、漏れがありません。

### 8.2 共通コンポーネントの一貫性

**✅ 一貫性確認**: 共通レイアウトとコンポーネントが一貫して定義されています。

- 非認証レイアウト: ログイン、登録、パスワードリセット ✅
- 認証済みレイアウト: ダッシュボード、プロジェクト詳細、コンポーネントライブラリ、プロフィール設定 ✅
- エディタレイアウト: コンポーネントエディタ、ページエディタ ✅

---

## 9. 検出された矛盾・不整合の詳細

### 9.1 高優先度（実装前に修正推奨）

#### 9.1.1 Project.thumbnailとOGP imageの関係

**矛盾内容**:
- database.md (166行目): `thumbnail TEXT NULL` コメント「OG imageに使用」
- domains/project.md (356-387行目): `uploadOGPImage`ユースケースで`seoMetadata.ogp.image`を更新

**影響**: データベーススキーマとドメインモデルの不一致により、実装時に混乱が生じる可能性があります。

**推奨対応案**:

**案1: thumbnailをOGP imageとして使用（シンプル）**
- database.md: `thumbnail`フィールドを維持、コメントを明確化「サムネイル画像URL（OG imageとして使用）」
- domains/project.md: `uploadOGPImage`ユースケース名を`uploadThumbnail`に変更
- domains/project.md: `seoMetadata.ogp.image`への言及を削除し、`thumbnail`フィールドのみ使用

**案2: OGP imageを別フィールドとして分離（柔軟）**
- database.md: `ogp_image TEXT NULL`フィールドを追加
- domains/project.md: `thumbnail`と`ogpImage`を明確に区別
- 利点: サムネイルとOGP画像を別々に管理可能

**推奨**: 案1（シンプル）。ほとんどのケースでサムネイルとOGP imageは同一の画像を使用するため。

#### 9.1.2 Pageドメインの画像アップロードユースケース欠落

**矛盾内容**:
- domains/imageUpload.md (177-185行目): `uploadPageOgpImage`ユースケースが記載されている
- domains/page.md: このユースケースが存在しない
- database.md (212行目): `thumbnail TEXT NULL` フィールドは定義されている
- pages.md (526-532行目): ページ設定ダイアログでサムネイルアップロードが言及されている

**影響**: Pageドメインに画像アップロード機能の実装指針が欠落しています。

**推奨対応**:
- domains/page.mdに以下のユースケースを追加:
  - `uploadThumbnail`: ページサムネイル画像をアップロード
    - 入力: pageId, userId, file
    - 処理: ImageUploadService.upload(file, { type: 'ogp-image' })
    - 成功時: Page.thumbnailを更新

### 9.2 中優先度（文書の一貫性向上のため修正推奨）

#### 9.2.1 OGP画像アップロードユースケースの命名不一致

**矛盾内容**:
- domains/project.md: `uploadOGPImage` (大文字のOGP)
- domains/imageUpload.md: `uploadOgpImage` (小文字のg)

**推奨対応**: `uploadThumbnail`に統一（9.1.1の案1を採用する場合）、または`uploadOGPImage`で統一

#### 9.2.2 requirements.mdでのImageUploadドメインの明示

**現状**:
- domains/index.mdで共有サービスとして定義されている
- requirements.mdでは各ドメインのUI/UX要件で言及されているが、独立したドメインとしては記載されていない

**推奨対応**:
- requirements.mdにImageUploadドメインのセクションを追加（他ドメインと同様の形式で）
- または、既存の記載方法が意図的な場合は、domains/index.mdに理由を記載

### 9.3 低優先度（軽微な表記揺れ）

#### 9.3.1 Project.thumbnailの表記

**現状**:
- requirements.md: 「サムネイル画像URL」
- domains/project.md: `thumbnail: ThumbnailUrl | null`
- database.md: `thumbnail TEXT NULL`

**推奨対応**: requirements.mdで明確に`thumbnail`フィールド名を使用

---

## 10. 総合評価

### 10.1 設計品質スコア

| 評価項目 | スコア | 備考 |
|---------|--------|------|
| ドメイン境界の明確性 | ⭐⭐⭐⭐⭐ 5/5 | 完璧 |
| エンティティ・値オブジェクトの一貫性 | ⭐⭐⭐⭐⭐ 5/5 | 完璧 |
| ユースケースの完全性 | ⭐⭐⭐⭐ 4/5 | Pageドメインの画像アップロードユースケース欠落 |
| データベーススキーマとの整合性 | ⭐⭐⭐⭐ 4/5 | Project.thumbnailとOGP imageの関係に矛盾 |
| UI/UX設計との整合性 | ⭐⭐⭐⭐⭐ 5/5 | 完璧 |
| 責務分離の明確性 | ⭐⭐⭐⭐⭐ 5/5 | 完璧 |
| ビジネスルールの一貫性 | ⭐⭐⭐⭐⭐ 5/5 | 完璧 |
| **総合スコア** | **⭐⭐⭐⭐ 4.7/5** | **非常に高品質** |

### 10.2 設計の強み

1. **明確なドメイン分離**: 各ドメインの責務が明確に定義され、循環依存がない
2. **一貫したバリデーション**: エンティティと値オブジェクトのバリデーションルールが3つの文書間で一致
3. **適切な責務分離**: フロントエンドとバックエンドの責務が明確に分離されている
4. **詳細なユースケース設計**: すべてのユースケースが入力・出力・エラーまで詳細に定義されている
5. **データ整合性の保証**: 外部キー制約とインデックスが適切に設計されている
6. **共有カーネルの活用**: Contentドメインが適切に共有され、重複が排除されている

### 10.3 実装前の推奨アクション

#### 必須（高優先度）
1. ✅ **Project.thumbnailとOGP imageの関係を明確化** (9.1.1)
   - 推奨: 案1（thumbnailをOGP imageとして使用）を採用
   - 修正対象: domains/project.md, database.md, domains/imageUpload.md

2. ✅ **Pageドメインに画像アップロードユースケースを追加** (9.1.2)
   - 修正対象: domains/page.md

#### 推奨（中優先度）
3. ⚠️ **OGP画像アップロードユースケースの命名統一** (9.2.1)
   - 推奨: `uploadThumbnail`に統一（9.1.1の対応と連動）
   - 修正対象: domains/project.md, domains/imageUpload.md

4. ⚠️ **requirements.mdにImageUploadドメインを明示** (9.2.2)
   - 修正対象: requirements.md

#### オプション（低優先度）
5. 💡 **表記揺れの統一** (9.3.1)
   - 修正対象: requirements.md

---

## 11. 結論

全体として、本設計は**非常に高品質**であり、ドメイン駆動設計の原則に従って適切に構造化されています。検出された不整合は軽微なものが多く、実装前に修正することで完全に解消可能です。

**主要な成果**:
- ✅ ドメイン境界が明確で、循環依存がない
- ✅ エンティティと値オブジェクトが一貫して定義されている
- ✅ ユースケースが詳細かつ完全に設計されている
- ✅ データベーススキーマとドメインモデルがほぼ完全に一致している
- ✅ フロントエンドとバックエンドの責務が明確に分離されている

**修正推奨事項**:
1. Project.thumbnailとOGP imageの関係を明確化（高優先度）
2. Pageドメインに画像アップロードユースケースを追加（高優先度）
3. OGP画像アップロードユースケースの命名統一（中優先度）
4. requirements.mdにImageUploadドメインを明示（中優先度）

これらの修正を実施すれば、設計は完全な一貫性を持ち、実装フェーズにスムーズに移行できます。

---

**レポート作成日**: 2025-09-30
**レビュー担当**: Claude Code
**次回レビュー推奨タイミング**: 実装開始前、または設計変更時