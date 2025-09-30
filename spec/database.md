# データベース設計

本ドキュメントは、ノーコードWebサイト構築サービスのデータベース設計を記述します。各ドメインのエンティティに基づいてテーブル構造を定義します。

---

## テーブル一覧

1. [users](#users) - ユーザーアカウント
2. [password_reset_tokens](#password_reset_tokens) - パスワードリセットトークン
3. [event_outbox](#event_outbox) - ドメインイベントの永続化（Outboxパターン）
4. [components](#components) - 再利用可能なコンポーネント
5. [component_versions](#component_versions) - コンポーネントバージョン履歴
6. [projects](#projects) - Webサイトプロジェクト
7. [pages](#pages) - プロジェクト内のページ
8. [page_versions](#page_versions) - ページバージョン履歴

---

## スキーマ定義

### users

ユーザーアカウント情報を管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | ユーザーID (UUID v7) |
| email | VARCHAR(254) | NOT NULL, UNIQUE | メールアドレス (最大254文字、RFC5322準拠) |
| password_hash | VARCHAR(255) | NOT NULL | bcryptでハッシュ化されたパスワード |
| name | VARCHAR(100) | NOT NULL | ユーザー名 (1-100文字) |
| avatar_url | TEXT | NULL | プロフィール画像URL (https://スキーム) |
| status | VARCHAR(20) | NOT NULL | ステータス ('active', 'suspended', 'deleted') |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |
| updated_at | TIMESTAMP | NOT NULL | 更新日時 (UTC) |

**インデックス**:
- `idx_users_email` (email) - メールアドレスによる検索
- `idx_users_status` (status) - ステータスによるフィルタリング

**バリデーション**:
- email: RFC5322準拠、最大254文字、一意性
- password_hash: bcryptハッシュ形式
- name: 1-100文字
- avatar_url: 有効なURL形式、https://スキーム
- status: 'active' | 'suspended' | 'deleted'

---

### password_reset_tokens

パスワードリセット用トークンを管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | レコードID (UUID v7) |
| user_id | UUID | NOT NULL | ユーザーID (外部キー: users.id) |
| token | VARCHAR(64) | NOT NULL, UNIQUE | リセットトークン (32バイトhex) |
| expires_at | TIMESTAMP | NOT NULL | 有効期限 (UTC) |
| used | BOOLEAN | NOT NULL, DEFAULT false | 使用済みフラグ |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |

**インデックス**:
- `idx_password_reset_tokens_token` (token) - トークンによる検索
- `idx_password_reset_tokens_user_id` (user_id) - ユーザーIDによる検索
- `idx_password_reset_tokens_expires_at` (expires_at) - 期限切れトークンのクリーンアップ

**外部キー制約**:
- `user_id` REFERENCES `users(id)` ON DELETE CASCADE

**バリデーション**:
- token: 32バイトhex形式、一意性
- expires_at: 現在時刻 + 1時間
- used: false (未使用) | true (使用済み)

---

### event_outbox

ドメインイベントを永続化するテーブル（Outboxパターン）。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | レコードID (UUID v7) |
| event_name | VARCHAR(100) | NOT NULL | イベント名（例: 'UserRegistered', 'UserEmailUpdated'） |
| aggregate_id | TEXT | NOT NULL | 集約ルートのID（イベントの発生源） |
| payload | JSONB | NOT NULL | イベントペイロード（JSON形式） |
| occurred_on | TIMESTAMP | NOT NULL | イベント発生日時 (UTC) |
| processed_at | TIMESTAMP | NULL | 処理完了日時 (UTC、未処理の場合はnull) |
| created_at | TIMESTAMP | NOT NULL | レコード作成日時 (UTC) |

**インデックス**:
- `idx_event_outbox_processed_at` (processed_at) - 未処理イベントの検索（WHERE processed_at IS NULL）
- `idx_event_outbox_occurred_on` (occurred_on) - イベント発生順でのソート

**バリデーション**:
- event_name: 1-100文字、英字とアンダースコアのみ
- aggregate_id: 空文字列不可
- payload: 有効なJSON形式、最大1MB
- occurred_on: 未来の日時不可
- processed_at: occurred_on以降の日時

**ビジネスルール**:
- イベントは発生日時（occurred_on）の昇順で処理される
- 処理済みイベント（processed_at IS NOT NULL）は、7日以上経過したものを定期的に削除
- 未処理イベント（processed_at IS NULL）は、イベントプロセッサによって自動的に処理される
- イベント処理は最低1回配信が保証される（At-least-once delivery）

**実装パターン**: Outboxパターン
- ビジネスデータの更新と同一トランザクション内でイベントを保存
- 別プロセス（イベントプロセッサ）が定期的に未処理イベントを取得・処理
- 処理完了後、processed_atフィールドを更新

---

### components

再利用可能なUIコンポーネントを管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | コンポーネントID (UUID v7) |
| owner_id | UUID | NOT NULL | 所有者のユーザーID (外部キー: users.id) |
| name | VARCHAR(100) | NOT NULL | コンポーネント名 (1-100文字) |
| description | VARCHAR(500) | NOT NULL, DEFAULT '' | 説明 (最大500文字) |
| category | VARCHAR(20) | NOT NULL | カテゴリ ('layout', 'navigation', 'content', 'form', 'media', 'other') |
| tags | JSONB | NOT NULL, DEFAULT '[]' | タグ一覧 (JSON配列、最大10個、各タグ1-50文字) |
| content | JSONB | NOT NULL | コンテンツ構造 (JSON形式、フロントエンドで定義) |
| status | VARCHAR(20) | NOT NULL | 公開ステータス ('draft', 'public', 'archived') |
| thumbnail_url | TEXT | NULL | サムネイル画像URL (https://スキーム) |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |
| updated_at | TIMESTAMP | NOT NULL | 更新日時 (UTC) |

**インデックス**:
- `idx_components_owner_id` (owner_id) - 所有者によるフィルタリング
- `idx_components_status` (status) - ステータスによるフィルタリング
- `idx_components_category` (category) - カテゴリによるフィルタリング
- `idx_components_created_at` (created_at) - 作成日時によるソート
- `idx_components_updated_at` (updated_at) - 更新日時によるソート

**外部キー制約**:
- `owner_id` REFERENCES `users(id)` ON DELETE CASCADE

**バリデーション**:
- name: 1-100文字
- description: 最大500文字
- category: 'layout' | 'navigation' | 'content' | 'form' | 'media' | 'other'
- tags: JSON配列、最大10個、各タグ1-50文字（小文字英数字とハイフン）
- content: 最小限のJSON構造検証（必須フィールド、データ型）
- status: 'draft' | 'public' | 'archived'
- thumbnail_url: 有効なURL形式、https://スキーム

**ビジネスルール**:
- statusが'public'の場合、thumbnail_urlは必須

---

### component_versions

コンポーネントの編集履歴を記録するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | バージョンID (UUID v7) |
| component_id | UUID | NOT NULL | コンポーネントID (外部キー: components.id) |
| version_number | INTEGER | NOT NULL | バージョン番号 (1から始まる連番) |
| content | JSONB | NOT NULL | コンテンツ構造 (JSON形式、フロントエンドで定義) |
| save_type | VARCHAR(10) | NOT NULL | 保存タイプ ('auto', 'manual') |
| description | TEXT | NULL | バージョンの説明 (手動保存時のみ) |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |

**インデックス**:
- `idx_component_versions_component_id` (component_id, version_number DESC) - バージョン履歴取得
- `idx_component_versions_save_type` (component_id, save_type, created_at DESC) - 自動保存バージョンのクリーンアップ

**外部キー制約**:
- `component_id` REFERENCES `components(id)` ON DELETE CASCADE

**ユニーク制約**:
- UNIQUE(component_id, version_number) - コンポーネント内でバージョン番号は一意

**バリデーション**:
- version_number: 1以上の整数
- content: 最小限のJSON構造検証（必須フィールド、データ型）
- save_type: 'auto' | 'manual'

**ビジネスルール**:
- 自動保存バージョン (save_type='auto') は最新50件のみ保持（閾値: 60件）
- 手動保存バージョン (save_type='manual') はすべて保持

---

### projects

Webサイトプロジェクトを管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | プロジェクトID (UUID v7) |
| owner_id | UUID | NOT NULL | 所有者のユーザーID (外部キー: users.id) |
| name | VARCHAR(100) | NOT NULL | プロジェクト名 (1-100文字) |
| description | VARCHAR(500) | NOT NULL, DEFAULT '' | 説明 (最大500文字) |
| status | VARCHAR(20) | NOT NULL | 公開ステータス ('draft', 'published', 'archived') |
| title | VARCHAR(100) | NOT NULL, DEFAULT '' | タイトル (最大100文字、HTML titleタグ、OG titleに使用) |
| thumbnail | TEXT | NULL | サムネイル画像URL (https://スキーム、サムネイルおよびOG imageに使用) |
| favicon | TEXT | NULL | ファビコンURL (https://スキーム) |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |
| updated_at | TIMESTAMP | NOT NULL | 更新日時 (UTC) |

**インデックス**:
- `idx_projects_owner_id` (owner_id) - 所有者によるフィルタリング
- `idx_projects_status` (status) - ステータスによるフィルタリング
- `idx_projects_created_at` (created_at) - 作成日時によるソート
- `idx_projects_updated_at` (updated_at) - 更新日時によるソート

**外部キー制約**:
- `owner_id` REFERENCES `users(id)` ON DELETE CASCADE

**バリデーション**:
- name: 1-100文字
- description: 最大500文字
- status: 'draft' | 'published' | 'archived'
- title: 最大100文字
- thumbnail: 有効なURL形式、https://スキーム、画像形式（.jpg, .jpeg, .png, .webp）
- favicon: 有効なURL形式、https://スキーム、画像形式（.ico, .png, .svg）

**ビジネスルール**:
- statusが'published'の場合、title、descriptionは必須
- statusが'published'の場合、thumbnailの設定を推奨（警告）

**メタデータの使用用途**:
- title: HTML titleタグ、OG titleに使用
- description: metaタグのdescription、OG descriptionに使用
- thumbnail: OG imageに使用
- favicon: faviconとして使用

---

### pages

プロジェクト内の個別ページを管理するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | ページID (UUID v7) |
| project_id | UUID | NOT NULL | プロジェクトID (外部キー: projects.id) |
| name | VARCHAR(100) | NOT NULL | ページ名 (1-100文字) |
| path | VARCHAR(200) | NOT NULL | ページパス (1-200文字、/で始まる) |
| content | JSONB | NOT NULL | コンテンツ構造 (JSON形式、フロントエンドで定義) |
| title | VARCHAR(100) | NULL | ページタイトル (最大100文字、nullの場合はプロジェクトのtitleを使用) |
| description | VARCHAR(500) | NULL | ページ説明文 (最大500文字、nullの場合はプロジェクトのdescriptionを使用) |
| thumbnail | TEXT | NULL | ページサムネイル画像URL (https://スキーム、サムネイルおよびOG imageに使用、nullの場合はプロジェクトのthumbnailを使用) |
| parent_page_id | UUID | NULL | 親ページID (外部キー: pages.id) |
| order | INTEGER | NOT NULL, DEFAULT 0 | 表示順序 (0から始まる) |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |
| updated_at | TIMESTAMP | NOT NULL | 更新日時 (UTC) |

**インデックス**:
- `idx_pages_project_id` (project_id, order) - プロジェクト内のページ一覧（順序付き）
- `idx_pages_path` (project_id, path) - パスによる検索（プロジェクト内一意性）
- `idx_pages_parent_page_id` (parent_page_id) - 親ページによる子ページ検索
- `idx_pages_created_at` (created_at) - 作成日時によるソート
- `idx_pages_updated_at` (updated_at) - 更新日時によるソート

**外部キー制約**:
- `project_id` REFERENCES `projects(id)` ON DELETE CASCADE
- `parent_page_id` REFERENCES `pages(id)` ON DELETE SET NULL

**ユニーク制約**:
- UNIQUE(project_id, path) - プロジェクト内でパスは一意

**バリデーション**:
- name: 1-100文字
- path: 1-200文字、/で始まる、英数字・ハイフン・スラッシュのみ、正規表現: `^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$`
- content: 最小限のJSON構造検証（必須フィールド、データ型）
- title: 最大100文字
- description: 最大500文字
- thumbnail: 有効なURL形式、https://スキーム、画像形式（.jpg, .jpeg, .png, .webp）
- order: 0以上の整数

**ビジネスルール**:
- プロジェクト内でpathは一意
- parent_page_idによる循環参照は禁止
- メタデータ（title、description、thumbnail）がnullの場合、プロジェクトのメタデータを使用

---

### page_versions

ページの編集履歴を記録するテーブル。

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | バージョンID (UUID v7) |
| page_id | UUID | NOT NULL | ページID (外部キー: pages.id) |
| version_number | INTEGER | NOT NULL | バージョン番号 (1から始まる連番) |
| content | JSONB | NOT NULL | コンテンツ構造 (JSON形式、フロントエンドで定義) |
| save_type | VARCHAR(10) | NOT NULL | 保存タイプ ('auto', 'manual') |
| description | TEXT | NULL | バージョンの説明 (手動保存時のみ) |
| created_at | TIMESTAMP | NOT NULL | 作成日時 (UTC) |

**インデックス**:
- `idx_page_versions_page_id` (page_id, version_number DESC) - バージョン履歴取得
- `idx_page_versions_save_type` (page_id, save_type, created_at DESC) - 自動保存バージョンのクリーンアップ

**外部キー制約**:
- `page_id` REFERENCES `pages(id)` ON DELETE CASCADE

**ユニーク制約**:
- UNIQUE(page_id, version_number) - ページ内でバージョン番号は一意

**バリデーション**:
- version_number: 1以上の整数
- content: 最小限のJSON構造検証（必須フィールド、データ型）
- save_type: 'auto' | 'manual'

**ビジネスルール**:
- 自動保存バージョン (save_type='auto') は最新50件のみ保持（閾値: 60件）
- 手動保存バージョン (save_type='manual') はすべて保持

---

## データ型マッピング

PostgreSQLのデータ型とアプリケーション層の型のマッピング。

| アプリケーション層の型 | PostgreSQL型 | 備考 |
|---------------------|---------|------|
| UserId, ComponentId, ProjectId, PageId等 (UUID) | UUID | UUID v7形式 |
| Email, UserName等 (短い文字列) | VARCHAR(n) | 最大長を指定 |
| PasswordHash | VARCHAR(255) | bcryptハッシュ文字列 (固定長) |
| URL系 (AvatarUrl, ThumbnailUrl等) | TEXT | 長さ制限なし |
| Description等 (長い文字列) | TEXT または VARCHAR(n) | 最大長を指定する場合はVARCHAR |
| 列挙型 (UserStatus, ComponentStatus等) | VARCHAR(20) | リテラル文字列 |
| JSON配列・オブジェクト (tags, content) | JSONB | ネイティブJSON型（インデックス・検索可能） |
| 日時 (DateTime) | TIMESTAMP | UTC推奨 |
| 整数 (VersionNumber, PageOrder等) | INTEGER | 整数値 |
| 真偽値 (used) | BOOLEAN | true / false |

---

## インデックス戦略

### 検索・フィルタリング用インデックス

- **users.email**: ログイン時のメールアドレス検索
- **users.status**: アクティブユーザーのフィルタリング
- **components.owner_id**: 所有者によるコンポーネント一覧取得
- **components.status**: 公開コンポーネントの検索
- **projects.owner_id**: 所有者によるプロジェクト一覧取得
- **pages.project_id, pages.path**: プロジェクト内のパス検索

### ソート用インデックス

- **components.created_at, components.updated_at**: 作成日・更新日によるソート
- **projects.created_at, projects.updated_at**: 作成日・更新日によるソート
- **pages.order**: ページの表示順序

### バージョン管理用インデックス

- **component_versions.component_id, version_number**: バージョン履歴の降順取得
- **page_versions.page_id, version_number**: バージョン履歴の降順取得
- **component_versions.save_type**: 自動保存バージョンのクリーンアップ

---

## 外部キー制約

### CASCADE削除

- **users -> components**: ユーザー削除時、所有コンポーネントも削除
- **users -> projects**: ユーザー削除時、所有プロジェクトも削除
- **components -> component_versions**: コンポーネント削除時、バージョン履歴も削除
- **projects -> pages**: プロジェクト削除時、所属ページも削除
- **pages -> page_versions**: ページ削除時、バージョン履歴も削除

### SET NULL

- **pages.parent_page_id -> pages**: 親ページ削除時、子ページのparent_page_idをnullに設定（孤立化）
