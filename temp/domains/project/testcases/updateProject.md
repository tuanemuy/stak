# updateProject テストケース

## 概要
プロジェクト情報を更新するユースケースのテストケース

## 正常系テスト

### テスト1: プロジェクト名のみ更新
**テスト内容**: プロジェクト名のみを更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "name": "Updated Project Name"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "project-123",
    "userId": "owner-456",
    "name": "Updated Project Name",
    "description": "Original description",
    "updatedAt": "2024-01-05T12:30:00Z"
  }
}
```

**前提条件**:
- プロジェクト "project-123" が存在する
- ユーザー "owner-456" が編集権限を持つ

**事後条件**:
- プロジェクト名が更新される
- updatedAt が現在時刻に更新される

### テスト2: 全項目更新
**テスト内容**: プロジェクトのすべての項目を更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "name": "Completely Updated Project",
  "description": "This is an updated description",
  "settings": {
    "visibility": "public",
    "allowComments": true,
    "customDomain": "example.com"
  }
}
```

**期待する出力**:
更新されたプロジェクト詳細

**前提条件**:
- プロジェクト "project-123" が存在する
- ユーザーが編集権限を持つ

## 異常系テスト

### テスト3: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトの更新を試行する

**入力データ**:
```json
{
  "projectId": "nonexistent-project",
  "userId": "user-123",
  "name": "New Name"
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

### テスト4: 編集権限なし
**テスト内容**: 編集権限のないユーザーがプロジェクトを更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "unauthorized-user",
  "name": "Unauthorized Update"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to edit this project"
  }
}
```

### テスト5: 重複プロジェクト名
**テスト内容**: 既存の他のプロジェクト名と重複する名前に更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
  "name": "Existing Project Name"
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

## 境界値テスト

### テスト6: 空のプロジェクト名
**テスト内容**: プロジェクト名を空文字列に更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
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

### テスト7: 最大長超過のプロジェクト名
**テスト内容**: 最大文字数を超えるプロジェクト名に更新する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "owner-456",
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