# unpublishProject テストケース

## 概要
プロジェクトの公開を停止するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な公開停止
**テスト内容**: 公開中のプロジェクトを非公開にする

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
  "success": true
}
```

**前提条件**:
- プロジェクト "published-project-123" が公開中である
- ユーザー "owner-456" が公開権限を持つ

**事後条件**:
- プロジェクトのステータスが "active" になる
- 公開URLがアクセス不可になる
- CDNキャッシュがクリアされる

### テスト2: カスタムドメインプロジェクトの公開停止
**テスト内容**: カスタムドメインで公開されているプロジェクトを非公開にする

**入力データ**:
```json
{
  "projectId": "custom-domain-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "success": true
}
```

**前提条件**:
- プロジェクトがカスタムドメインで公開されている

**事後条件**:
- カスタムドメインでのアクセスが停止される
- DNS設定が無効化される

### テスト3: パスワード保護プロジェクトの公開停止
**テスト内容**: パスワード保護されているプロジェクトを非公開にする

**入力データ**:
```json
{
  "projectId": "password-protected-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "success": true
}
```

**前提条件**:
- プロジェクトがパスワード保護で公開されている

## 異常系テスト

### テスト4: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトの公開停止を試行する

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
**テスト内容**: 公開権限のないユーザーが公開停止を試行する

**入力データ**:
```json
{
  "projectId": "published-project-123",
  "userId": "unauthorized-user"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to unpublish this project"
  }
}
```

### テスト6: 既に非公開のプロジェクト
**テスト内容**: 既に非公開のプロジェクトの公開停止を試行する

**入力データ**:
```json
{
  "projectId": "unpublished-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "PROJECT_NOT_PUBLISHED",
    "message": "Project is not currently published"
  }
}
```

### テスト7: 削除済みプロジェクト
**テスト内容**: 削除済みプロジェクトの公開停止を試行する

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

### テスト8: 空のプロジェクトID
**テスト内容**: 空文字列のプロジェクトIDで公開停止を試行する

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

### テスト9: 無効なプロジェクトID形式
**テスト内容**: 無効な形式のプロジェクトIDで公開停止を試行する

**入力データ**:
```json
{
  "projectId": "invalid-id-format!@#",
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

## パフォーマンステスト

### テスト10: 大量アクセス中の公開停止
**テスト内容**: 大量のアクセスがある状態での公開停止

**前提条件**:
- プロジェクトが公開されており、大量のアクセスがある

**期待結果**:
- 公開停止が30秒以内に完了する
- すべてのアクセスが適切に停止される

### テスト11: CDNキャッシュクリア
**テスト内容**: CDNに大量にキャッシュされた状態での公開停止

**期待結果**:
- CDNキャッシュが5分以内にクリアされる
- 新しいアクセスが即座にブロックされる

## セキュリティテスト

### テスト12: SQLインジェクション対策
**テスト内容**: SQLインジェクションを試行する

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

### テスト13: 他のユーザーのプロジェクト推測攻撃
**テスト内容**: 他のユーザーのプロジェクトIDを推測して公開停止を試行

**入力データ**:
```json
{
  "projectId": "admin-secret-project",
  "userId": "malicious-user"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to unpublish this project"
  }
}
```

## 統合テスト

### テスト14: 公開→公開停止→再公開のフロー
**テスト内容**: 公開、公開停止、再公開の一連の流れをテストする

**手順**:
1. プロジェクトを公開する
2. 公開URLでアクセスできることを確認
3. 公開を停止する
4. 公開URLでアクセスできないことを確認
5. 再度公開する
6. 再び公開URLでアクセスできることを確認

**期待結果**:
- すべての操作が正常に実行される
- 各段階で期待される状態になる