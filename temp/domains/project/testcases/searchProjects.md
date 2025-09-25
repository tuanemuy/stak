# searchProjects テストケース

## 概要
プロジェクトを検索するユースケースのテストケース

## 正常系テスト

### テスト1: プロジェクト名での検索
**テスト内容**: プロジェクト名で検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "My Project"
}
```

**期待する出力**:
```json
{
  "projects": [
    {
      "id": "project-1",
      "name": "My Project 1",
      "description": "Description 1"
    },
    {
      "id": "project-2",
      "name": "My Project 2",
      "description": "Description 2"
    }
  ]
}
```

**前提条件**:
- ユーザーが認証済みである
- "My Project"を含む名前のプロジェクトが存在する

### テスト2: 部分一致検索
**テスト内容**: 部分文字列で検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "web"
}
```

**期待結果**:
"web"を含む名前や説明のプロジェクトが返される

### テスト3: 説明での検索
**テスト内容**: プロジェクトの説明文で検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "e-commerce"
}
```

**期待結果**:
説明文に"e-commerce"を含むプロジェクトが返される

### テスト4: 大文字小文字を区別しない検索
**テスト内容**: 大文字小文字を区別せずに検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "PROJECT"
}
```

**期待結果**:
"project", "Project", "PROJECT"を含むプロジェクトが返される

## 異常系テスト

### テスト5: 未認証ユーザー
**テスト内容**: 未認証のユーザーが検索を試行する

**入力データ**:
```json
{
  "userId": "unauthenticated-user",
  "searchQuery": "test"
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

### テスト6: 空の検索クエリ
**テスト内容**: 空文字列で検索を試行する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": ""
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Search query is required"
  }
}
```

## 境界値テスト

### テスト7: 最小文字数での検索
**テスト内容**: 最小文字数（1文字）で検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "a"
}
```

**期待結果**:
"a"を含むプロジェクトが返される

### テスト8: 最大文字数での検索
**テスト内容**: 最大文字数で検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "A".repeat(100)
}
```

**期待結果**:
検索が正常に実行される（結果は空の可能性）

### テスト9: 検索結果なし
**テスト内容**: マッチするプロジェクトがない検索

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "nonexistent-project-name"
}
```

**期待する出力**:
```json
{
  "projects": []
}
```

## パフォーマンステスト

### テスト10: 大量プロジェクト環境での検索
**テスト内容**: 大量のプロジェクトが存在する環境での検索

**前提条件**:
- ユーザーが10,000個のプロジェクトを持つ

**期待結果**:
- 検索が5秒以内に完了する
- 正確な結果が返される

### テスト11: 頻出検索語での検索
**テスト内容**: よく使われる単語で検索する

**入力データ**:
```json
{
  "userId": "user-123",
  "searchQuery": "project"
}
```

**期待結果**:
- 大量の結果があっても適切にページネーションされる
- レスポンス時間が許容範囲内