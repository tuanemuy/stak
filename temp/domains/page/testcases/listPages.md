# listPages テストケース

## テスト内容
プロジェクト内のページ一覧を取得する機能のテスト

## 正常系テスト

### ページ一覧取得 - 複数ページ存在
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "pages": [
    {
      "id": "page-001",
      "name": "Home",
      "path": "/",
      "projectId": "project-001"
    },
    {
      "id": "page-002",
      "name": "About",
      "path": "/about",
      "projectId": "project-001"
    }
  ],
  "pageTree": [
    {
      "id": "page-001",
      "name": "Home",
      "path": "/",
      "children": []
    },
    {
      "id": "page-002",
      "name": "About",
      "path": "/about",
      "children": []
    }
  ]
}
```
**前提条件**:
- プロジェクト "project-001" が存在する
- ユーザー "user-001" がプロジェクトへのアクセス権限を持つ
- プロジェクトに複数のページが存在する
**テストタイプ**: 正常系

### ページ一覧取得 - 階層構造あり
**入力データ**:
```json
{
  "projectId": "project-002",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "pages": [
    {
      "id": "page-001",
      "name": "Home",
      "path": "/",
      "projectId": "project-002"
    },
    {
      "id": "page-002",
      "name": "Products",
      "path": "/products",
      "projectId": "project-002"
    },
    {
      "id": "page-003",
      "name": "Product A",
      "path": "/products/a",
      "projectId": "project-002",
      "parentId": "page-002"
    }
  ],
  "pageTree": [
    {
      "id": "page-001",
      "name": "Home",
      "path": "/",
      "children": []
    },
    {
      "id": "page-002",
      "name": "Products",
      "path": "/products",
      "children": [
        {
          "id": "page-003",
          "name": "Product A",
          "path": "/products/a",
          "children": []
        }
      ]
    }
  ]
}
```
**前提条件**:
- プロジェクト "project-002" が存在する
- ユーザー "user-001" がプロジェクトへのアクセス権限を持つ
- プロジェクトにページ階層が存在する
**テストタイプ**: 正常系

### ページ一覧取得 - 空のプロジェクト
**入力データ**:
```json
{
  "projectId": "project-empty",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "pages": [],
  "pageTree": []
}
```
**前提条件**:
- プロジェクト "project-empty" が存在する
- ユーザー "user-001" がプロジェクトへのアクセス権限を持つ
- プロジェクトにページが存在しない
**テストタイプ**: 境界値

## 異常系テスト

### プロジェクト不存在
**入力データ**:
```json
{
  "projectId": "non-existent-project",
  "userId": "user-001"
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

### ユーザーアクセス権限なし
**入力データ**:
```json
{
  "projectId": "project-003",
  "userId": "unauthorized-user"
}
```
**期待する出力**:
```json
{
  "error": "ACCESS_DENIED",
  "message": "プロジェクトへのアクセス権限がありません"
}
```
**前提条件**:
- プロジェクト "project-003" が存在する
- ユーザー "unauthorized-user" がプロジェクトへのアクセス権限を持たない
**テストタイプ**: 異常系

### 無効なプロジェクトID
**入力データ**:
```json
{
  "projectId": "",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "error": "INVALID_INPUT",
  "message": "プロジェクトIDが無効です"
}
```
**前提条件**:
- 無効な（空の）プロジェクトIDが指定される
**テストタイプ**: 異常系

### 無効なユーザーID
**入力データ**:
```json
{
  "projectId": "project-001",
  "userId": ""
}
```
**期待する出力**:
```json
{
  "error": "INVALID_INPUT",
  "message": "ユーザーIDが無効です"
}
```
**前提条件**:
- 無効な（空の）ユーザーIDが指定される
**テストタイプ**: 異常系

## 境界値テスト

### 最大文字数のプロジェクトID
**入力データ**:
```json
{
  "projectId": "a".repeat(100),
  "userId": "user-001"
}
```
**期待する出力**:
- プロジェクトが存在する場合: 正常にページ一覧を返す
- プロジェクトが存在しない場合: PROJECT_NOT_FOUNDエラー
**前提条件**:
- 100文字のプロジェクトIDが指定される
**テストタイプ**: 境界値

### 大量ページが存在するプロジェクト
**入力データ**:
```json
{
  "projectId": "project-large",
  "userId": "user-001"
}
```
**期待する出力**:
- パフォーマンス許容範囲内で全ページを返す
- ページ階層も正しく構築される
**前提条件**:
- プロジェクト "project-large" に1000ページが存在する
- ユーザー "user-001" がプロジェクトへのアクセス権限を持つ
**テストタイプ**: 境界値

## パフォーマンステスト

### 大量ページでの応答時間
**入力データ**:
```json
{
  "projectId": "project-performance",
  "userId": "user-001"
}
```
**期待する出力**:
- 応答時間が2秒以内
- メモリ使用量が適切な範囲内
**前提条件**:
- プロジェクト "project-performance" に10000ページが存在する
- 複雑な階層構造を持つ
**テストタイプ**: パフォーマンス