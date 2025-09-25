# updateProjectSettings テストケース

## 概要
プロジェクトの詳細設定を更新するユースケースのテストケース

## 正常系テスト

### テスト1: 基本設定の更新
**テスト内容**: プロジェクトの基本設定を更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
    "visibility": "public",
    "allowComments": true,
    "enableAnalytics": false,
    "customDomain": "example.com"
  }
}
```

**期待する出力**: 更新されたプロジェクト情報が返される

**前提条件**: プロジェクトが存在し、ユーザーが設定変更権限を持つ

**事後条件**: プロジェクト設定が更新される

### テスト2: 部分設定の更新
**テスト内容**: 一部の設定項目のみを更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
    "allowComments": false
  }
}
```

**期待結果**: 指定された項目のみが更新され、他の設定は変更されない

### テスト3: SEO設定の更新
**テスト内容**: SEO関連の設定を更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
    "seoTitle": "Custom SEO Title",
    "seoDescription": "Custom SEO Description",
    "seoKeywords": ["keyword1", "keyword2"]
  }
}
```

**期待結果**: SEO設定が更新される

## 異常系テスト

### テスト4: 存在しないプロジェクト
**期待する出力**:
```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Project not found"
  }
}
```

### テスト5: 設定変更権限なし
**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to change project settings"
  }
}
```

### テスト6: 無効な設定値
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
    "visibility": "invalid_visibility"
  }
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_SETTING",
    "message": "Invalid visibility setting"
  }
}
```

### テスト7: 利用できないカスタムドメイン
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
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

## 境界値テスト

### テスト8: 空の設定オブジェクト
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {}
}
```

**期待結果**: 設定は変更されない

### テスト9: 最大長のカスタムドメイン
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
    "customDomain": "a".repeat(250) + ".com"
  }
}
```

**期待結果**: ドメイン名が有効な場合は更新される

## セキュリティテスト

### テスト10: XSS対策
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "settings": {
    "seoTitle": "<script>alert('xss')</script>"
  }
}
```

**期待結果**: 設定値がエスケープまたはサニタイズされる