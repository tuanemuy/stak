# getProjectHistory テストケース

## 概要
プロジェクトの変更履歴を取得するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な履歴取得
**テスト内容**: プロジェクトの変更履歴を取得する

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
  "history": [
    {
      "id": "history-1",
      "action": "project_created",
      "timestamp": "2024-01-01T00:00:00Z",
      "userId": "owner-456",
      "details": {}
    },
    {
      "id": "history-2",
      "action": "project_updated",
      "timestamp": "2024-01-02T12:00:00Z",
      "userId": "owner-456",
      "details": {
        "changes": ["name", "description"]
      }
    }
  ]
}
```

**前提条件**: プロジェクトが存在し、ユーザーがアクセス権限を持つ

### テスト2: 件数制限付き履歴取得
**テスト内容**: 取得件数を制限して履歴を取得する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "limit": 10
}
```

**期待結果**: 最新の10件の履歴が返される

### テスト3: 時系列順ソート確認
**テスト内容**: 履歴が時系列順でソートされることを確認する

**期待結果**: 最新の履歴が最初に表示される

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

### テスト5: アクセス権限なし
**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to access project history"
  }
}
```

### テスト6: 無効な件数制限
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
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

### テスト7: 履歴なし
**期待する出力**:
```json
{
  "history": []
}
```

### テスト8: 最大件数制限
**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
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

## パフォーマンステスト

### テスト9: 大量履歴の取得
**前提条件**: プロジェクトに10,000件の履歴が存在する

**期待結果**: 指定された件数の履歴が10秒以内に取得される