# getRecentProjects テストケース

## 概要
最近アクセスしたプロジェクトを取得するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な最近のプロジェクト取得
**テスト内容**: 最近アクセスしたプロジェクトを取得する

**入力データ**:
```json
{
  "userId": "user-123"
}
```

**期待する出力**:
```json
{
  "projects": [
    {
      "id": "project-recent-1",
      "name": "Recently Accessed Project",
      "lastAccessedAt": "2024-01-05T12:30:00Z"
    }
  ]
}
```

**前提条件**: ユーザーが認証済みで、最近アクセスしたプロジェクトが存在する

### テスト2: 件数制限付き取得
**テスト内容**: 取得件数を制限して最近のプロジェクトを取得する

**入力データ**:
```json
{
  "userId": "user-123",
  "limit": 5
}
```

**期待する出力**: 最近アクセスした5件のプロジェクトが返される

### テスト3: アクセス日時順ソート確認
**テスト内容**: 最新のアクセス順でソートされることを確認する

**期待結果**: 結果が最新のアクセス日時順でソートされている

## 異常系テスト

### テスト4: 未認証ユーザー
**期待する出力**:
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "User is not authenticated"
  }
}
```

### テスト5: 無効な件数制限
**入力データ**:
```json
{
  "userId": "user-123",
  "limit": -1
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_LIMIT",
    "message": "Limit must be positive"
  }
}
```

## 境界値テスト

### テスト6: アクセス履歴なし
**期待する出力**:
```json
{
  "projects": []
}
```

### テスト7: 最大件数制限
**入力データ**:
```json
{
  "userId": "user-123",
  "limit": 100
}
```

**期待結果**: 最大100件まで取得される

### テスト8: 制限超過
**入力データ**:
```json
{
  "userId": "user-123",
  "limit": 1000
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "LIMIT_EXCEEDED",
    "message": "Limit exceeds maximum allowed"
  }
}
```