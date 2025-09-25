# publishProject テストケース

## 概要
プロジェクトを公開するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な公開
**テスト内容**: プロジェクトを基本設定で公開する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "publishedUrl": "https://example.stak.app/project-123",
  "status": "published"
}
```

**前提条件**:
- プロジェクト "project-123" が存在する
- ユーザー "owner-456" が公開権限を持つ
- プロジェクトに少なくとも1つのページが存在する

**事後条件**:
- プロジェクトのステータスが "published" になる
- 公開URLが生成される
- プロジェクトが外部からアクセス可能になる

### テスト2: カスタム設定での公開
**テスト内容**: カスタム公開設定でプロジェクトを公開する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "publishSettings": {
    "customDomain": "my-site.com",
    "enableSEO": true,
    "enableAnalytics": true,
    "password": "secret123"
  }
}
```

**期待する出力**:
```json
{
  "publishedUrl": "https://my-site.com",
  "status": "published"
}
```

**前提条件**:
- カスタムドメイン "my-site.com" が利用可能である
- ドメインの所有権が確認されている

### テスト3: 再公開
**テスト内容**: 既に公開されているプロジェクトを再公開する

**入力データ**:
```json
{
  "projectId": "published-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "publishedUrl": "https://example.stak.app/published-project-123",
  "status": "published"
}
```

**前提条件**:
- プロジェクトが既に公開されている

**事後条件**:
- プロジェクトが最新の状態で再公開される

## 異常系テスト

### テスト4: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトの公開を試行する

**入力データ**:
```json
{
  "projectId": "nonexistent-project",
  "userId": "user-123"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Project not found"
  }
}
```

### テスト5: 公開権限なし
**テスト内容**: 公開権限のないユーザーが公開を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "unauthorized-user"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to publish this project"
  }
}
```

### テスト6: 空のプロジェクト
**テスト内容**: ページが存在しないプロジェクトの公開を試行する

**入力データ**:
```json
{
  "projectId": "empty-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "EMPTY_PROJECT",
    "message": "Cannot publish project with no pages"
  }
}
```

### テスト7: 利用できないカスタムドメイン
**テスト内容**: 利用できないカスタムドメインで公開を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "publishSettings": {
    "customDomain": "unavailable-domain.com"
  }
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "DOMAIN_UNAVAILABLE",
    "message": "Custom domain is not available"
  }
}
```

### テスト8: 無効なドメイン形式
**テスト内容**: 無効な形式のカスタムドメインで公開を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "publishSettings": {
    "customDomain": "invalid..domain"
  }
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_DOMAIN",
    "message": "Invalid domain format"
  }
}
```

## 境界値テスト

### テスト9: 最大ファイルサイズプロジェクト
**テスト内容**: 最大ファイルサイズ制限に近いプロジェクトの公開

**入力データ**:
```json
{
  "projectId": "large-project-123",
  "userId": "owner-456"
}
```

**前提条件**:
- プロジェクトサイズが制限に近い（例：90MB）

**期待結果**:
- 公開が正常に完了する

### テスト10: ファイルサイズ超過プロジェクト
**テスト内容**: ファイルサイズ制限を超えるプロジェクトの公開

**入力データ**:
```json
{
  "projectId": "oversized-project-123",
  "userId": "owner-456"
}
```

**前提条件**:
- プロジェクトサイズが制限を超える（例：110MB）

**期待する出力**:
```json
{
  "error": {
    "code": "SIZE_LIMIT_EXCEEDED",
    "message": "Project size exceeds publishing limit"
  }
}
```

## パフォーマンステスト

### テスト11: 大量ページプロジェクトの公開
**テスト内容**: 大量のページを含むプロジェクトの公開

**前提条件**:
- プロジェクトが1000ページを含む

**期待結果**:
- 公開が2分以内に完了する

## セキュリティテスト

### テスト12: パスワード保護
**テスト内容**: パスワード保護を有効にして公開

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "publishSettings": {
    "password": "strongpassword123"
  }
}
```

**期待結果**:
- 公開URLにアクセスするとパスワード入力が求められる
- 正しいパスワードでのみアクセス可能

### テスト13: 弱いパスワード
**テスト内容**: 弱いパスワードでの公開を試行

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "publishSettings": {
    "password": "123"
  }
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "WEAK_PASSWORD",
    "message": "Password does not meet security requirements"
  }
}
```