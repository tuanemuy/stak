# createProject テストケース

## 概要
新しいプロジェクトを作成するユースケースのテストケース

## 正常系テスト

### テスト1: 必須項目のみでプロジェクト作成
**テスト内容**: 必須項目（userId, name）のみでプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "My First Project"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "project-xxx",
    "userId": "user-123",
    "name": "My First Project",
    "description": null,
    "templateId": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z",
    "status": "active",
    "settings": {}
  }
}
```

**前提条件**:
- ユーザー "user-123" が認証済みである
- ユーザーがプロジェクト作成制限内である
- プロジェクト名 "My First Project" が重複していない

**事後条件**:
- プロジェクトがデータベースに作成される
- デフォルトページが作成される
- プロジェクト作成ログが記録される

### テスト2: 全項目指定でプロジェクト作成
**テスト内容**: すべての項目を指定してプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "Complete Project",
  "description": "This is a complete project with all fields",
  "templateId": "template-456"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "project-xxx",
    "userId": "user-123",
    "name": "Complete Project",
    "description": "This is a complete project with all fields",
    "templateId": "template-456",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z",
    "status": "active",
    "settings": {}
  }
}
```

**前提条件**:
- ユーザー "user-123" が認証済みである
- ユーザーがプロジェクト作成制限内である
- テンプレート "template-456" が存在する
- プロジェクト名 "Complete Project" が重複していない

**事後条件**:
- プロジェクトがデータベースに作成される
- テンプレートの内容が適用される
- デフォルトページが作成される

### テスト3: 空の説明でプロジェクト作成
**テスト内容**: 説明を空文字列で指定してプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "Project with Empty Description",
  "description": ""
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "project-xxx",
    "userId": "user-123",
    "name": "Project with Empty Description",
    "description": "",
    "templateId": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z",
    "status": "active",
    "settings": {}
  }
}
```

## 異常系テスト

### テスト4: 未認証ユーザー
**テスト内容**: 未認証のユーザーでプロジェクト作成を試行する

**入力データ**:
```json
{
  "userId": "invalid-user",
  "name": "Unauthorized Project"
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
- ユーザー "invalid-user" が認証されていない

### テスト5: 作成制限超過
**テスト内容**: プロジェクト作成制限を超過したユーザーでプロジェクト作成を試行する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "Over Limit Project"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "Project creation limit exceeded"
  }
}
```

**前提条件**:
- ユーザー "user-123" が認証済みである
- ユーザーがプロジェクト作成制限を超過している

### テスト6: 重複プロジェクト名
**テスト内容**: 既存のプロジェクト名と同じ名前でプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "Existing Project"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "DUPLICATE_NAME",
    "message": "Project name already exists for this user"
  }
}
```

**前提条件**:
- ユーザー "user-123" が認証済みである
- "Existing Project" という名前のプロジェクトが既に存在する

### テスト7: 存在しないテンプレート
**テスト内容**: 存在しないテンプレートを指定してプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "Template Project",
  "templateId": "nonexistent-template"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "TEMPLATE_NOT_FOUND",
    "message": "Template not found"
  }
}
```

**前提条件**:
- ユーザー "user-123" が認証済みである
- テンプレート "nonexistent-template" が存在しない

## 境界値テスト

### テスト8: 最大長プロジェクト名
**テスト内容**: 最大文字数のプロジェクト名でプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "A".repeat(255)
}
```

**期待する出力**:
プロジェクトが正常に作成される

**前提条件**:
- プロジェクト名の最大長が255文字である

### テスト9: 最大長+1プロジェクト名
**テスト内容**: 最大文字数を超えるプロジェクト名でプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "A".repeat(256)
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Project name is too long"
  }
}
```

### テスト10: 空のプロジェクト名
**テスト内容**: 空文字列のプロジェクト名でプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": ""
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Project name is required"
  }
}
```

### テスト11: 最大長説明
**テスト内容**: 最大文字数の説明でプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "Project with Long Description",
  "description": "A".repeat(1000)
}
```

**期待する出力**:
プロジェクトが正常に作成される

**前提条件**:
- プロジェクト説明の最大長が1000文字である

## パフォーマンステスト

### テスト12: 大量プロジェクト存在下での作成
**テスト内容**: ユーザーが多数のプロジェクトを持つ状態でプロジェクトを作成する

**入力データ**:
```json
{
  "userId": "user-with-many-projects",
  "name": "Additional Project"
}
```

**前提条件**:
- ユーザーが既に1000個のプロジェクトを持つ

**期待結果**:
- プロジェクトが10秒以内に作成される

## セキュリティテスト

### テスト13: SQLインジェクション対策
**テスト内容**: SQLインジェクションを試行する

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "'; DROP TABLE projects; --"
}
```

**期待する出力**:
プロジェクトが正常に作成される（SQLインジェクションは実行されない）

### テスト14: XSS対策
**テスト内容**: XSSスクリプトをプロジェクト名に含める

**入力データ**:
```json
{
  "userId": "user-123",
  "name": "<script>alert('xss')</script>"
}
```

**期待する出力**:
プロジェクトが作成され、名前がエスケープまたはサニタイズされる