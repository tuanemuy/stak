# generateAPIKey テストケース

## 概要
プロジェクト用のAPIキーを生成するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的なAPIキー生成
**テスト内容**: プロジェクト用の基本的なAPIキーを生成する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "Main API Key",
  "permissions": ["read", "write"]
}
```

**期待する出力**:
```json
{
  "apiKey": "sk_live_1234567890abcdef",
  "keyId": "key-abc123"
}
```

**前提条件**:
- プロジェクト "project-123" が存在する
- ユーザー "owner-456" がAPIキー生成権限を持つ

**事後条件**:
- APIキーが生成され、データベースに保存される
- APIキーが有効化される
- 生成ログが記録される

### テスト2: 読み取り専用APIキー生成
**テスト内容**: 読み取り専用権限のAPIキーを生成する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "Read Only Key",
  "permissions": ["read"]
}
```

**期待する出力**:
読み取り専用APIキーが生成される

### テスト3: 複数権限APIキー生成
**テスト内容**: 複数の権限を持つAPIキーを生成する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "Full Access Key",
  "permissions": ["read", "write", "delete", "publish"]
}
```

**期待する出力**:
すべての権限を持つAPIキーが生成される

## 異常系テスト

### テスト4: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクト用のAPIキー生成を試行する

**入力データ**:
```json
{
  "projectId": "nonexistent-project",
  "userId": "user-123",
  "keyName": "Invalid Key",
  "permissions": ["read"]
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

### テスト5: 権限なし
**テスト内容**: APIキー生成権限のないユーザーが生成を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "unauthorized-user",
  "keyName": "Unauthorized Key",
  "permissions": ["read"]
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to generate API key for this project"
  }
}
```

### テスト6: 無効な権限
**テスト内容**: 存在しない権限でAPIキー生成を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "Invalid Permission Key",
  "permissions": ["read", "invalid_permission"]
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_PERMISSION",
    "message": "Invalid permission specified"
  }
}
```

### テスト7: APIキー制限超過
**テスト内容**: プロジェクトのAPIキー数制限を超えて生成を試行する

**入力データ**:
```json
{
  "projectId": "project-with-max-keys",
  "userId": "owner-456",
  "keyName": "Over Limit Key",
  "permissions": ["read"]
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "API_KEY_LIMIT_EXCEEDED",
    "message": "Maximum number of API keys reached for this project"
  }
}
```

## 境界値テスト

### テスト8: 空のキー名
**テスト内容**: 空文字列のキー名でAPIキー生成を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "",
  "permissions": ["read"]
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Key name is required"
  }
}
```

### テスト9: 最大長のキー名
**テスト内容**: 最大文字数のキー名でAPIキーを生成する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "A".repeat(100),
  "permissions": ["read"]
}
```

**期待結果**:
APIキーが正常に生成される

### テスト10: 空の権限配列
**テスト内容**: 権限が空の配列でAPIキー生成を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyName": "No Permission Key",
  "permissions": []
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "At least one permission is required"
  }
}
```

## セキュリティテスト

### テスト11: APIキーの一意性
**テスト内容**: 生成されるAPIキーが一意であることを確認

**手順**:
1. 複数のAPIキーを生成する
2. すべてのAPIキーが異なることを確認

**期待結果**:
各APIキーが一意である

### テスト12: APIキーの複雑性
**テスト内容**: 生成されるAPIキーが十分に複雑であることを確認

**期待結果**:
- APIキーが十分な長さを持つ
- 推測困難な形式である