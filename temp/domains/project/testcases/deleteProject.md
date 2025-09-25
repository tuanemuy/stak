# deleteProject テストケース

## 概要
プロジェクトを削除するユースケースのテストケース

## 正常系テスト

### テスト1: プロジェクト所有者による削除
**テスト内容**: プロジェクトの所有者がプロジェクトを削除する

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
  "success": true
}
```

**前提条件**:
- プロジェクト "project-123" が存在する
- ユーザー "owner-456" がプロジェクトの所有者である

**事後条件**:
- プロジェクトがデータベースから削除される
- 関連するページがすべて削除される
- 関連するリソースがクリーンアップされる
- 削除ログが記録される

### テスト2: 空プロジェクトの削除
**テスト内容**: ページが存在しないプロジェクトを削除する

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
  "success": true
}
```

**前提条件**:
- プロジェクト "empty-project-123" が存在し、ページが存在しない
- ユーザーが所有者である

## 異常系テスト

### テスト3: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトの削除を試行する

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

### テスト4: 削除権限なし
**テスト内容**: プロジェクトの所有者でないユーザーが削除を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "not-owner-789"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "Only project owner can delete this project"
  }
}
```

### テスト5: 既に削除されたプロジェクト
**テスト内容**: 既に削除済みのプロジェクトの削除を試行する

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

### テスト6: 公開中プロジェクトの削除
**テスト内容**: 公開中のプロジェクトの削除を試行する

**入力データ**:
```json
{
  "projectId": "published-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
削除が成功し、公開も自動的に停止される

**事後条件**:
- プロジェクトが削除される
- 公開URLがアクセス不可になる

## 境界値テスト

### テスト7: 空のプロジェクトID
**テスト内容**: 空文字列のプロジェクトIDで削除を試行する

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

## セキュリティテスト

### テスト8: SQLインジェクション対策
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

## 統合テスト

### テスト9: 大量データプロジェクトの削除
**テスト内容**: 大量のページとリソースを持つプロジェクトの削除

**入力データ**:
```json
{
  "projectId": "large-project-123",
  "userId": "owner-456"
}
```

**前提条件**:
- プロジェクトが1000ページと大量の画像を含む

**期待結果**:
- 削除が30秒以内に完了する
- すべてのリソースが完全に削除される