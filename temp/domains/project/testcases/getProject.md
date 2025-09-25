# getProject テストケース

## 概要
プロジェクトの詳細情報を取得するユースケースのテストケース

## 正常系テスト

### テスト1: プロジェクト所有者による取得
**テスト内容**: プロジェクトの所有者がプロジェクト詳細を取得する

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
  "project": {
    "id": "project-123",
    "userId": "owner-456",
    "name": "My Project",
    "description": "This is my project",
    "templateId": "template-789",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-05T12:30:00Z",
    "status": "active",
    "settings": {
      "visibility": "private",
      "allowComments": true
    }
  }
}
```

**前提条件**:
- プロジェクト "project-123" が存在する
- ユーザー "owner-456" がプロジェクトの所有者である
- ユーザーが認証済みである

**事後条件**:
- プロジェクトアクセスログが記録される

### テスト2: 公開プロジェクトの取得
**テスト内容**: 他のユーザーが公開プロジェクトを取得する

**入力データ**:
```json
{
  "projectId": "public-project-123",
  "userId": "viewer-789"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "public-project-123",
    "userId": "owner-456",
    "name": "Public Project",
    "description": "This is a public project",
    "templateId": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-05T12:30:00Z",
    "status": "published",
    "settings": {
      "visibility": "public",
      "allowComments": false
    }
  }
}
```

**前提条件**:
- プロジェクト "public-project-123" が存在し、公開されている
- ユーザー "viewer-789" が認証済みである

### テスト3: 協力者による取得
**テスト内容**: プロジェクトの協力者がプロジェクト詳細を取得する

**入力データ**:
```json
{
  "projectId": "shared-project-123",
  "userId": "collaborator-456"
}
```

**期待する出力**:
プロジェクト詳細が返される

**前提条件**:
- プロジェクト "shared-project-123" が存在する
- ユーザー "collaborator-456" がプロジェクトの協力者として登録されている

## 異常系テスト

### テスト4: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトIDで取得を試行する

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

**前提条件**:
- プロジェクト "nonexistent-project" が存在しない
- ユーザーが認証済みである

### テスト5: アクセス権限なし
**テスト内容**: アクセス権限のないプロジェクトの取得を試行する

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
    "message": "Access denied to this project"
  }
}
```

**前提条件**:
- プロジェクト "private-project-123" が存在し、非公開である
- ユーザー "unauthorized-user" にアクセス権限がない

### テスト6: 削除済みプロジェクト
**テスト内容**: 削除済みプロジェクトの取得を試行する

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

**前提条件**:
- プロジェクト "deleted-project-123" が削除済みである
- ユーザー "owner-456" が元の所有者である

### テスト7: アーカイブ済みプロジェクト
**テスト内容**: アーカイブされたプロジェクトの取得を試行する

**入力データ**:
```json
{
  "projectId": "archived-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "archived-project-123",
    "userId": "owner-456",
    "name": "Archived Project",
    "description": "This project is archived",
    "status": "archived",
    "archivedAt": "2024-01-10T00:00:00Z"
  }
}
```

**前提条件**:
- プロジェクト "archived-project-123" がアーカイブされている
- ユーザー "owner-456" が所有者である

### テスト8: 未認証ユーザー
**テスト内容**: 未認証のユーザーがプロジェクトの取得を試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "unauthenticated-user"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "User is not authenticated"
  }
}
```

**前提条件**:
- ユーザー "unauthenticated-user" が認証されていない

## 境界値テスト

### テスト9: 空のプロジェクトID
**テスト内容**: 空文字列のプロジェクトIDで取得を試行する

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

### テスト10: 非常に長いプロジェクトID
**テスト内容**: 非常に長いプロジェクトIDで取得を試行する

**入力データ**:
```json
{
  "projectId": "x".repeat(1000),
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

### テスト11: 特殊文字を含むプロジェクトID
**テスト内容**: 特殊文字を含むプロジェクトIDで取得を試行する

**入力データ**:
```json
{
  "projectId": "project-123!@#$%",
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

### テスト12: 大容量プロジェクトの取得
**テスト内容**: 大量のページを含むプロジェクトの取得

**入力データ**:
```json
{
  "projectId": "large-project-123",
  "userId": "owner-456"
}
```

**前提条件**:
- プロジェクト "large-project-123" が1000ページを含む

**期待結果**:
- プロジェクト詳細が5秒以内に返される

### テスト13: 同時大量アクセス
**テスト内容**: 同じプロジェクトに対する大量の同時アクセス

**入力データ**:
100個の同時リクエスト

**期待結果**:
- すべてのリクエストが正常に処理される
- レスポンス時間が10秒以内

## セキュリティテスト

### テスト14: SQLインジェクション対策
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

### テスト15: 権限昇格の試行
**テスト内容**: 他のユーザーのプロジェクトIDを推測して取得を試行する

**入力データ**:
```json
{
  "projectId": "admin-project-secret",
  "userId": "regular-user"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "Access denied to this project"
  }
}
```

## 統合テスト

### テスト16: プロジェクト作成後すぐの取得
**テスト内容**: プロジェクト作成直後にそのプロジェクトを取得する

**入力データ**:
1. createProject で新しいプロジェクトを作成
2. 作成されたプロジェクトIDで getProject を実行

**期待結果**:
- 作成されたプロジェクトが正常に取得される
- すべてのフィールドが正しく設定されている