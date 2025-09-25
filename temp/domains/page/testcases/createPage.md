# createPage テストケース

## テスト内容
プロジェクト内に新しいページを作成する機能のテスト

## 正常系テスト

### ルートページ作成
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "新しいページ",
  "path": "/new-page"
}
```
**期待する出力**:
```json
{
  "page": {
    "id": "generated-page-id",
    "name": "新しいページ",
    "path": "/new-page",
    "projectId": "project-001",
    "parentId": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```
**前提条件**:
- プロジェクト "project-001" が存在する
- ユーザー "user-001" がプロジェクトの編集権限を持つ
- パス "/new-page" が一意である
**テストタイプ**: 正常系

### 子ページ作成
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "子ページ",
  "path": "/parent/child",
  "parentId": "page-parent"
}
```
**期待する出力**:
```json
{
  "page": {
    "id": "generated-page-id",
    "name": "子ページ",
    "path": "/parent/child",
    "projectId": "project-001",
    "parentId": "page-parent",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```
**前提条件**:
- プロジェクト "project-001" が存在する
- 親ページ "page-parent" が存在する
- ユーザー "user-001" がプロジェクトの編集権限を持つ
- パス "/parent/child" が一意である
**テストタイプ**: 正常系

### ホームページ作成
**入力データ**:
```json
{
  "projectId": "project-new",
  "userId": "user-001",
  "name": "Home",
  "path": "/"
}
```
**期待する出力**:
```json
{
  "page": {
    "id": "generated-page-id",
    "name": "Home",
    "path": "/",
    "projectId": "project-new",
    "parentId": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```
**前提条件**:
- プロジェクト "project-new" が存在する
- プロジェクトにまだページが存在しない
- ユーザー "user-001" がプロジェクトの編集権限を持つ
**テストタイプ**: 正常系

## 異常系テスト

### プロジェクト不存在
**入力データ**:
```json
{
  "projectId": "non-existent-project",
  "userId": "user-001",
  "name": "テストページ",
  "path": "/test"
}
```
**期待する出力**:
```json
{
  "error": "PROJECT_NOT_FOUND",
  "message": "指定されたプロジェクトが見つかりません"
}
```
**前提条件**:
- プロジェクト "non-existent-project" が存在しない
**テストタイプ**: 異常系

### 編集権限なし
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "readonly-user",
  "name": "テストページ",
  "path": "/test"
}
```
**期待する出力**:
```json
{
  "error": "PERMISSION_DENIED",
  "message": "プロジェクトの編集権限がありません"
}
```
**前提条件**:
- プロジェクト "project-001" が存在する
- ユーザー "readonly-user" がプロジェクトの編集権限を持たない
**テストタイプ**: 異常系

### 重複パス
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "重複ページ",
  "path": "/existing-path"
}
```
**期待する出力**:
```json
{
  "error": "PATH_ALREADY_EXISTS",
  "message": "指定されたパスは既に存在します"
}
```
**前提条件**:
- プロジェクト "project-001" が存在する
- パス "/existing-path" が既に存在する
- ユーザー "user-001" がプロジェクトの編集権限を持つ
**テストタイプ**: 異常系

### 無効なページ名
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "",
  "path": "/test"
}
```
**期待する出力**:
```json
{
  "error": "INVALID_INPUT",
  "message": "ページ名は必須です"
}
```
**前提条件**:
- 空のページ名が指定される
**テストタイプ**: 異常系

### 無効なパス形式
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "テストページ",
  "path": "invalid-path"
}
```
**期待する出力**:
```json
{
  "error": "INVALID_PATH_FORMAT",
  "message": "パスは'/'で始まる必要があります"
}
```
**前提条件**:
- 無効な形式のパスが指定される
**テストタイプ**: 異常系

### 存在しない親ページ
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "子ページ",
  "path": "/parent/child",
  "parentId": "non-existent-parent"
}
```
**期待する出力**:
```json
{
  "error": "PARENT_PAGE_NOT_FOUND",
  "message": "指定された親ページが見つかりません"
}
```
**前提条件**:
- 存在しない親ページIDが指定される
**テストタイプ**: 異常系

## 境界値テスト

### 最大文字数のページ名
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "a".repeat(255),
  "path": "/long-name-page"
}
```
**期待する出力**:
- 正常にページが作成される
**前提条件**:
- 255文字のページ名が指定される
- プロジェクトが存在し、ユーザーが編集権限を持つ
**テストタイプ**: 境界値

### 最大文字数を超えるページ名
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "a".repeat(256),
  "path": "/too-long-name"
}
```
**期待する出力**:
```json
{
  "error": "INVALID_INPUT",
  "message": "ページ名は255文字以内である必要があります"
}
```
**前提条件**:
- 256文字のページ名が指定される
**テストタイプ**: 境界値

### 最大文字数のパス
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "長いパスのページ",
  "path": "/" + "a".repeat(499)
}
```
**期待する出力**:
- 正常にページが作成される
**前提条件**:
- 500文字のパスが指定される
**テストタイプ**: 境界値

### 深いネストレベル
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "深い子ページ",
  "path": "/level1/level2/level3/level4/level5",
  "parentId": "level4-page"
}
```
**期待する出力**:
- 正常にページが作成される
- ページ階層が更新される
**前提条件**:
- 5レベルの深い階層での子ページ作成
- 親ページまでの階層が存在する
**テストタイプ**: 境界値

## セキュリティテスト

### SQLインジェクション対策
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "'; DROP TABLE pages; --",
  "path": "/malicious"
}
```
**期待する出力**:
- SQLインジェクション攻撃が防がれる
- ページ名がエスケープされて正常に保存される
**前提条件**:
- 悪意のあるSQL文字列が入力される
**テストタイプ**: セキュリティ

### XSS対策
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001",
  "name": "<script>alert('xss')</script>",
  "path": "/xss-test"
}
```
**期待する出力**:
- XSS攻撃が防がれる
- HTMLタグがエスケープされて保存される
**前提条件**:
- 悪意のあるHTMLスクリプトが入力される
**テストタイプ**: セキュリティ