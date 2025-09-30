# ImageUpload ドメイン設計

## 概要

画像リソースのアップロード・管理を担う共有サービスドメイン。アバター画像、ファビコン、OGP画像などのアップロード、削除、バリデーションを行い、外部ストレージサービスと連携する。

---

## 値オブジェクト

### ImageUrl

**型**: 文字列（URL）

アップロードされた画像のURL。

**検証ルール**:
- 有効なURL形式
- httpsスキーム（本番環境）

**例**:
- `https://cdn.example.com/images/avatar/abc123.png`
- `https://cdn.example.com/images/favicon/def456.ico`

### ImageType

**型**: リテラル型のユニオン

画像の用途を示すタイプ。

**取りうる値**:
- `avatar`: ユーザーのプロフィール画像
- `favicon`: プロジェクトのファビコン
- `thumbnail`: コンポーネント・プロジェクト・ページのサムネイル画像（OGP画像としても使用）

### UploadFile

**型**: 複合型

アップロード対象のファイル情報。

**属性**:
- `buffer: Buffer` - ファイルのバイナリデータ
- `mimetype: string` - MIMEタイプ（例: `image/png`）
- `size: number` - ファイルサイズ（バイト）
- `originalName: string` - 元のファイル名

### UploadOptions

**型**: 複合型

画像アップロード時のオプション設定。

**属性**:
- `type: ImageType` - 画像タイプ
- `maxSize: number` - 最大ファイルサイズ（バイト）
- `allowedFormats: string[]` - 許可されるMIMEタイプのリスト
- `userId?: UserId` - 関連ユーザーID（オプション）
- `projectId?: ProjectId` - 関連プロジェクトID（オプション）

---

## バリデーションルール

### ファイルサイズ制限

| ImageType | 最大サイズ | 用途 |
|-----------|-----------|------|
| avatar | 5MB (5,242,880 bytes) | ユーザープロフィール画像 |
| favicon | 512KB (524,288 bytes) | プロジェクトファビコン |
| thumbnail | 5MB (5,242,880 bytes) | コンポーネント(2MB)・プロジェクト・ページのサムネイル（OGP画像） |

### 許可フォーマット

**すべての画像タイプ**:
- `image/png`
- `image/jpeg`
- `image/webp`

**faviconのみ追加で許可**:
- `image/x-icon`
- `image/vnd.microsoft.icon`

### セキュリティ検証

1. **MIMEタイプ検証**: ファイル拡張子だけでなく、マジックナンバーによるMIMEタイプ検証
2. **ファイル名サニタイゼーション**: ユーザー提供のファイル名を使用せず、ランダムIDを生成
3. **ファイルサイズ制限**: DoS攻撃防止のための厳格なサイズ制限

---

## ポート（インターフェース）

### ImageUploadService

画像のアップロード・削除を担うサービス。実装はアダプター層で行われる。

**メソッド**:

- **upload**: 画像をアップロード
  - 入力: UploadFile、UploadOptions
  - 出力: ImageUrl、またはImageUploadError
  - 処理内容:
    - ファイルサイズとフォーマットのバリデーション
    - ランダムなファイル名の生成
    - 外部ストレージへのアップロード
    - 画像URLの返却

- **delete**: 画像を削除
  - 入力: ImageUrl
  - 出力: 成功、またはImageUploadError
  - 処理内容:
    - URLから削除対象を特定
    - 外部ストレージから削除

- **deleteByProject**: プロジェクトに関連する全画像を一括削除
  - 入力: ProjectId
  - 出力: 成功、またはImageUploadError
  - 処理内容:
    - プロジェクトIDに関連する全画像を検索
    - 外部ストレージから一括削除

**エラー型（ImageUploadError）**:
- FILE_TOO_LARGE: ファイルサイズが上限を超過
- INVALID_FORMAT: 許可されていないフォーマット
- UPLOAD_FAILED: アップロード処理の失敗
- DELETE_FAILED: 削除処理の失敗

---

## 他ドメインとの連携

### User ドメイン

**ユースケース**: `uploadAvatar`

ユーザーのプロフィール画像をアップロード。

**処理フロー**:
1. ImageUploadService.upload を呼び出し（type: 'avatar'）
2. 成功時、User.avatarUrlを更新
3. 古いアバターがあればImageUploadService.deleteで削除

### Project ドメイン

**ユースケース**: `uploadFavicon`, `uploadThumbnail`

プロジェクトのファビコンやサムネイル画像（OGP画像）をアップロード。

**処理フロー**:
1. ImageUploadService.upload を呼び出し（type: 'favicon' または 'thumbnail'）
2. 成功時、Project.faviconまたはProject.thumbnailを更新
3. 古い画像があればImageUploadService.deleteで削除

**ユースケース**: `deleteProject`

プロジェクト削除時、関連画像を一括削除。

**処理フロー**:
1. ImageUploadService.deleteByProject を呼び出し
2. プロジェクトとページをデータベースから削除

### Component ドメイン

**ユースケース**: `uploadThumbnail`

コンポーネントのカスタムサムネイル画像をアップロード。

**処理フロー**:
1. ImageUploadService.upload を呼び出し（type: 'thumbnail'）
2. 成功時、Component.thumbnailUrlを更新
3. 古いサムネイルがあればImageUploadService.deleteで削除

### Page ドメイン

**ユースケース**: `uploadThumbnail`

ページ固有のサムネイル画像（OGP画像）をアップロード。

**処理フロー**:
1. ImageUploadService.upload を呼び出し（type: 'thumbnail'）
2. 成功時、Page.thumbnailを更新
3. 古い画像があればImageUploadService.deleteで削除

---

## ビジネスルール

1. **ファイルサイズ制限**: 各画像タイプごとに最大サイズを設定し、超過する場合は拒否
2. **フォーマット制限**: 許可されたMIMEタイプのみアップロード可能
3. **一意性**: 画像ファイル名はランダムIDを使用し、衝突を防止
4. **セキュリティ**: MIMEタイプはマジックナンバーで検証し、偽装を防止
5. **削除戦略**:
   - 個別削除: 古い画像を新しい画像に置き換える際に実行
   - 一括削除: プロジェクト削除時に関連画像を全て削除
6. **削除失敗の扱い**: 画像削除失敗はログに記録するが、主処理（プロジェクト削除など）は継続

---

## 実装ノート

### アダプター実装

ImageUploadServiceはポートインターフェースであり、実装はアダプター層で行われます。

**推奨アダプター**:
1. **AWS S3 + CloudFront**: 高い柔軟性、大規模向け
2. **Cloudinary**: 画像最適化機能が豊富、中規模向け
3. **Vercel Blob Storage**: Next.js統合が簡単、小規模向け

**アダプター実装例**:
```typescript
// src/core/adapters/aws/ImageUploadServiceAdapter.ts
export function createImageUploadService(
  s3Client: S3Client,
  bucketName: string,
  cdnBaseUrl: string
): ImageUploadService {
  return {
    upload: async (file, options) => {
      // バリデーション + アップロード処理
    },
    delete: async (imageUrl) => {
      // 削除処理
    },
    deleteByProject: async (projectId) => {
      // 一括削除処理
    },
  };
}
```

### 画像最適化（オプション）

外部サービスの機能を活用した最適化:
- **自動リサイズ**: アップロード時に複数サイズを生成
- **フォーマット変換**: WebPへの自動変換
- **圧縮**: 品質を保ちながらファイルサイズを削減
- **CDN配信**: エッジサーバーからの高速配信

### 代替実装: Base64エンコーディング（非推奨）

小規模プロトタイプ向けの簡易実装。

**メリット**: 外部依存なし、実装が簡単

**デメリット**: データベース肥大化、パフォーマンス低下、CDN配信不可

**推奨**: 本番環境では外部ストレージサービスを使用