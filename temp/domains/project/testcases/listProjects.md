# listProjects テストケース

## 概要
ユーザーのプロジェクト一覧を取得するユースケースのテストケース

## 正常系テスト

### テスト1: フィルタなしの一覧取得
**テスト内容**: すべてのプロジェクトを取得する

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
      "id": "project-1",
      "name": "Project 1",
      "description": "First project",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-05T12:30:00Z",
      "status": "active"
    },
    {
      "id": "project-2",
      "name": "Project 2",
      "description": null,
      "createdAt": "2024-01-02T00:00:00Z",
      "updatedAt": "2024-01-02T00:00:00Z",
      "status": "published"
    }
  ],
  "totalCount": 2
}
```

**前提条件**:
- ユーザー "user-123" が認証済みである
- ユーザーが2つのプロジェクトを持つ

### テスト2: ページネーション付き取得
**テスト内容**: ページネーションを使用してプロジェクトを取得する

**入力データ**:
```json
{
  "userId": "user-123",
  "pagination": {
    "page": 1,
    "limit": 10
  }
}
```

**期待する出力**:
```json
{
  "projects": [...],
  "totalCount": 25,
  "currentPage": 1,
  "totalPages": 3
}
```

### テスト3: ステータスフィルタ付き取得
**テスト内容**: 特定のステータスのプロジェクトのみを取得する

**入力データ**:
```json
{
  "userId": "user-123",
  "filter": {
    "status": "published"
  }
}
```

**期待する出力**:
公開されたプロジェクトのみが返される

### テスト4: ソート付き取得
**テスト内容**: 作成日でソートしてプロジェクトを取得する

**入力データ**:
```json
{
  "userId": "user-123",
  "sort": {
    "field": "createdAt",
    "order": "desc"
  }
}
```

**期待する出力**:
最新作成順でソートされたプロジェクト一覧

## 異常系テスト

### テスト5: 未認証ユーザー
**テスト内容**: 未認証のユーザーがプロジェクト一覧を取得する

**入力データ**:
```json
{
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

### テスト6: 無効なページネーション
**テスト内容**: 無効なページネーションパラメータで取得を試行する

**入力データ**:
```json
{
  "userId": "user-123",
  "pagination": {
    "page": -1,
    "limit": 0
  }
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_PAGINATION",
    "message": "Invalid pagination parameters"
  }
}
```

## 境界値テスト

### テスト7: 空の結果
**テスト内容**: プロジェクトを持たないユーザーの一覧取得

**入力データ**:
```json
{
  "userId": "user-no-projects"
}
```

**期待する出力**:
```json
{
  "projects": [],
  "totalCount": 0
}
```

### テスト8: 最大リミット
**テスト内容**: 最大リミット値でページネーション

**入力データ**:
```json
{
  "userId": "user-123",
  "pagination": {
    "page": 1,
    "limit": 100
  }
}
```

**期待する出力**:
最大100件のプロジェクトが返される

### テスト9: リミット超過
**テスト内容**: 最大リミットを超える値で取得

**入力データ**:
```json
{
  "userId": "user-123",
  "pagination": {
    "page": 1,
    "limit": 1000
  }
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_LIMIT",
    "message": "Limit exceeds maximum allowed value"
  }
}
```

## パフォーマンステスト

### テスト10: 大量プロジェクトの一覧取得
**テスト内容**: 大量のプロジェクトを持つユーザーの一覧取得

**前提条件**:
- ユーザーが10,000個のプロジェクトを持つ

**期待結果**:
- 最初のページが5秒以内に返される
- totalCountが正確に計算される