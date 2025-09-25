# revokeAPIKey テストケース

## 概要
プロジェクトのAPIキーを無効化するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的なAPIキー無効化
**テスト内容**: 有効なAPIキーを無効化する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "key-abc123"
}
```

**期待する出力**:
```json
{
  "success": true
}
```

**前提条件**:
- プロジェクト "project-123" が存在する
- APIキー "key-abc123" が存在し、有効である
- ユーザー "owner-456" がAPIキー管理権限を持つ

**事後条件**:
- APIキーが無効化される
- 既存のAPIリクエストが認証に失敗する
- 無効化ログが記録される

### テスト2: 複数APIキーの無効化
**テスト内容**: 複数のAPIキーを個別に無効化する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "key-xyz789"
}
```

**期待する出力**:
```json
{
  "success": true
}
```

**前提条件**:
- プロジェクトに複数のAPIキーが存在する

**事後条件**:
- 指定されたAPIキーのみが無効化される
- 他のAPIキーは有効のまま

## 異常系テスト

### テスト3: 存在しないAPIキー
**テスト内容**: 存在しないAPIキーの無効化を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "nonexistent-key"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "API_KEY_NOT_FOUND",
    "message": "API key not found"
  }
}
```

### テスト4: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトのAPIキー無効化を試行する

**入力データ**:
```json
{
  "projectId": "nonexistent-project",
  "userId": "user-123",
  "keyId": "key-abc123"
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
**テスト内容**: APIキー管理権限のないユーザーが無効化を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "unauthorized-user",
  "keyId": "key-abc123"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to manage API keys for this project"
  }
}
```

### テスト6: 既に無効化されたAPIキー
**テスト内容**: 既に無効化されたAPIキーの無効化を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "revoked-key-123"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "API_KEY_ALREADY_REVOKED",
    "message": "API key is already revoked"
  }
}
```

### テスト7: 他のプロジェクトのAPIキー
**テスト内容**: 異なるプロジェクトのAPIキーを無効化しようと試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "other-project-key-456"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "API_KEY_NOT_FOUND",
    "message": "API key not found"
  }
}
```

## 境界値テスト

### テスト8: 空のキーID
**テスト内容**: 空文字列のキーIDで無効化を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": ""
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Key ID is required"
  }
}
```

### テスト9: 無効なキーID形式
**テスト内容**: 無効な形式のキーIDで無効化を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "invalid-format!@#"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "API_KEY_NOT_FOUND",
    "message": "API key not found"
  }
}
```

## セキュリティテスト

### テスト10: SQLインジェクション対策
**テスト内容**: SQLインジェクションを試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "keyId": "'; DROP TABLE api_keys; --"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "API_KEY_NOT_FOUND",
    "message": "API key not found"
  }
}
```

## 統合テスト

### テスト11: APIキー生成→使用→無効化のフロー
**テスト内容**: APIキーの完全なライフサイクルをテスト

**手順**:
1. APIキーを生成する
2. 生成されたAPIキーでAPIアクセスを試行し、成功することを確認
3. APIキーを無効化する
4. 無効化されたAPIキーでAPIアクセスを試行し、失敗することを確認

**期待結果**:
- 各段階で期待される結果が得られる
- 無効化後はAPIアクセスが確実に拒否される

### テスト12: 複数APIキー管理
**テスト内容**: 複数のAPIキーが存在する環境での無効化

**前提条件**:
- プロジェクトに5個のAPIキーが存在する

**手順**:
1. そのうち2個のAPIキーを無効化する
2. 残り3個のAPIキーが正常に動作することを確認

**期待結果**:
- 指定されたAPIキーのみが無効化される
- 他のAPIキーは影響を受けない