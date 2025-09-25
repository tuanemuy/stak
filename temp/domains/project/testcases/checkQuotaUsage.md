# checkQuotaUsage テストケース

## 概要
プロジェクトのリソース使用状況を確認するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的なクォータ使用状況確認
**テスト内容**: プロジェクトのリソース使用状況を取得する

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
  "usage": {
    "storage": {
      "used": 125000000,
      "limit": 1000000000,
      "percentage": 12.5
    },
    "pages": {
      "used": 15,
      "limit": 100,
      "percentage": 15
    },
    "apiCalls": {
      "used": 1250,
      "limit": 10000,
      "percentage": 12.5
    },
    "bandwidth": {
      "used": 5000000,
      "limit": 50000000,
      "percentage": 10
    }
  }
}
```

**前提条件**: プロジェクトが存在し、ユーザーがアクセス権限を持つ

### テスト2: 制限に近い使用状況
**テスト内容**: リソース使用量が制限に近い場合の確認

**期待結果**: 警告レベルも含まれた使用状況が返される

### テスト3: 制限超過の場合
**テスト内容**: リソース使用量が制限を超えている場合

**期待する出力**:
```json
{
  "usage": {
    "storage": {
      "used": 1100000000,
      "limit": 1000000000,
      "percentage": 110,
      "status": "exceeded"
    }
  }
}
```

## 異常系テスト

### テスト4: 存在しないプロジェクト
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

### テスト5: アクセス権限なし
**入力データ**:
```json
{
  "projectId": "private-project-123",
  "userId": "unauthorized-user"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to access project quota information"
  }
}
```

### テスト6: 削除済みプロジェクト
**入力データ**:
```json
{
  "projectId": "deleted-project-123",
  "userId": "owner-456"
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

## 境界値テスト

### テスト7: 使用量ゼロのプロジェクト
**テスト内容**: リソースを全く使用していないプロジェクト

**期待する出力**:
```json
{
  "usage": {
    "storage": {
      "used": 0,
      "limit": 1000000000,
      "percentage": 0
    }
  }
}
```

### テスト8: ちょうど制限値のプロジェクト
**テスト内容**: リソース使用量がちょうど制限値と同じ場合

**期待結果**: percentage が 100 として表示される

### テスト9: 空のプロジェクトID
**入力データ**:
```json
{
  "projectId": "",
  "userId": "user-123"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Project ID is required"
  }
}
```

## パフォーマンステスト

### テスト10: 大容量プロジェクトのクォータ確認
**前提条件**: プロジェクトが大量のリソースを使用している

**期待結果**: クォータ情報が10秒以内に取得される

### テスト11: 同時大量アクセス
**テスト内容**: 同じプロジェクトのクォータ情報に同時大量アクセス

**期待結果**: すべてのリクエストが正常に処理される

## セキュリティテスト

### テスト12: SQLインジェクション対策
**入力データ**:
```json
{
  "projectId": "'; DROP TABLE projects; --",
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

## 統合テスト

### テスト13: リソース使用後のクォータ変化確認
**手順**:
1. プロジェクトのクォータ状況を確認
2. プロジェクトに大きなファイルをアップロード
3. クォータ状況を再確認し、使用量が増加していることを確認

**期待結果**: リソース使用量が正確に反映される

### テスト14: 制限超過時の動作確認
**手順**:
1. プロジェクトのクォータ使用量を制限近くまで上げる
2. 制限を超える操作を実行
3. クォータ状況で超過が正しく表示されることを確認

**期待結果**: 超過状態が正確に表示される