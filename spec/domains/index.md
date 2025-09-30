# ドメイン設計概要

ノーコードWebサイト構築サービスのバックエンドにおけるドメイン駆動設計（DDD）に基づくドメイン区分。

## ドメイン区分

### 1. User（ユーザー）

**責務**: ユーザーアカウントと認証管理

- ユーザーのライフサイクル管理（登録、更新、削除）
- 認証・認可（パスワード、トークン）
- プロフィール情報管理

**他ドメインとの関係**:
- Component、Project、Pageの所有者として参照される
- 認証情報を他ドメインの操作権限チェックに提供

---

### 2. ImageUpload（画像アップロード）

**責務**: 画像リソースのアップロード・管理

- 画像のアップロード・削除
- 画像サイズ・フォーマットのバリデーション
- 外部ストレージサービスとの連携
- プロジェクト削除時の画像一括削除

**他ドメインとの関係**:
- User: アバター画像のアップロード
- Project: ファビコン、OGP画像のアップロード
- Component: サムネイル画像のアップロード
- Page: OGP画像のアップロード

---

### 3. Component（コンポーネント）

**責務**: 再利用可能なUIコンポーネントのライフサイクル管理

- コンポーネントのCRUD操作
- コンテンツ構造（JSON）の保存・取得
- メタデータ管理（名前、説明、カテゴリ、タグ）
- バージョン履歴管理
- 公開設定管理

**他ドメインとの関係**:
- User: 所有者・作成者として関連
- ImageUpload: サムネイル画像のアップロード
- Pageとの関係について: フロントエンドにおいて構造がコピーされるが、バックエンドレベルでは直接的な依存関係なし

---

### 4. Project（プロジェクト）

**責務**: Webサイトプロジェクトのライフサイクルとメタデータ管理

- プロジェクトのCRUD操作
- 所有権・アクセス権限管理
- 公開ステータス管理
- SEO・メタデータ設定（title, description, OGP, favicon等）
- サイト全体の設定管理

**他ドメインとの関係**:
- User: 所有者・メンバーとして関連
- ImageUpload: ファビコン、OGP画像のアップロード
- Page: 集約ルート。プロジェクトは複数のページを所有

---

### 5. Page（ページ）

**責務**: プロジェクト内の個別ページ管理

- ページのCRUD操作
- コンテンツ構造（JSON）の保存・取得
- ページ固有のメタデータ管理（パス、タイトル、SEO設定）
- ページ階層構造の管理
- バージョン履歴管理

**他ドメインとの関係**:
- Project: プロジェクトに所属（集約）
- User: 所有者として関連
- ImageUpload: OGP画像のアップロード
- Component: フロントエンドにおいてComponentの構造をコピーするが、バックエンドレベルでは直接的な依存関係なし

---

## ドメイン間の依存関係

```
User ← Component
User ← Project ← Page

ImageUpload ← User
ImageUpload ← Component
ImageUpload ← Project
ImageUpload ← Page
```

### 依存の方向性

- **User**: 他のドメインから参照されるが、他ドメインに依存しない
- **ImageUpload**: 共有サービスとして、User、Component、Project、Pageから利用される
- **Component**: User、ImageUploadに依存
- **Project**: User、ImageUploadに依存
- **Page**: Project、User、ImageUploadに依存

---

## アグリゲート設計

### User アグリゲート

- **ルート**: User
- **境界**: User単体

### Component アグリゲート

- **ルート**: Component
- **境界**: Component + ComponentVersion

### Project アグリゲート

- **ルート**: Project
- **境界**: Project単体（Pageは別アグリゲート）

### Page アグリゲート

- **ルート**: Page
- **境界**: Page + PageVersion
- **Note**: Pageは独立したアグリゲート。Projectへの参照はProject IDのみ

---

## コンテンツ構造の扱い

**コンテンツ構造は完全にフロントエンドの責務**として扱われます:

- **バックエンド**: コンテンツ構造をJSONB型として永続化するのみ。最小限のスキーマ検証（必須フィールドの存在、データ型の一致）を実施
- **フロントエンド**: コンテンツ構造の型定義、生成、編集、バリデーション、レンダリングのすべてを担当

---

## 次のステップ

各ドメインの詳細設計は以下のファイルに記載:

- [User ドメイン](./user.md)
- [ImageUpload ドメイン](./imageUpload.md)
- [Component ドメイン](./component.md)
- [Project ドメイン](./project.md)
- [Page ドメイン](./page.md)
