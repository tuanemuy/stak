# deletePage テストケース

## テスト内容
ページを削除する機能のテスト

## 正常系テスト

### 単一ページ削除
**入力データ**:
```json
{
  "pageId": "page-001",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "success": true
}
```
**前提条件**:
- ページ "page-001" が存在する
- ユーザー "user-001" がプロジェクトの削除権限を持つ
- ページに子ページが存在しない
**テストタイプ**: 正常系

### 子ページを持つページ削除 - 子ページを削除
**入力データ**:
```json
{
  "pageId": "page-parent",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "success": true
}
```
**前提条件**:
- 親ページ "page-parent" が存在する
- 子ページが複数存在する
- ユーザー "user-001" がプロジェクトの削除権限を持つ
- 子ページ削除ポリシーが "cascade" である
**テストタイプ**: 正常系

### 子ページを持つページ削除 - 子ページをルートに移動
**入力データ**:
```json
{
  "pageId": "page-parent",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "success": true
}
```
**前提条件**:
- 親ページ "page-parent" が存在する
- 子ページが複数存在する
- ユーザー "user-001" がプロジェクトの削除権限を持つ
- 子ページ削除ポリシーが "move_to_root" である
**テストタイプ**: 正常系

### 深い階層の子ページ削除
**入力データ**:
```json
{
  "pageId": "page-deep-child",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "success": true
}
```
**前提条件**:
- 5階層目の子ページ "page-deep-child" が存在する
- ユーザー "user-001" がプロジェクトの削除権限を持つ
**テストタイプ**: 正常系

## 異常系テスト

### ページ不存在
**入力データ**:
```json
{
  "pageId": "non-existent-page",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "error": "PAGE_NOT_FOUND",
  "message": "指定されたページが見つかりません"
}
```
**前提条件**:
- ページ "non-existent-page" が存在しない
**テストタイプ**: 異常系

### プロジェクト不存在
**入力データ**:
```json
{
  "pageId": "page-001",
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

### 削除権限なし
**入力データ**:
```json
{
  "pageId": "page-001",
  "projectId": "project-001",
  "userId": "readonly-user"
}
```
**期待する出力**:
```json
{
  "error": "PERMISSION_DENIED",
  "message": "ページの削除権限がありません"
}
```
**前提条件**:
- ページ "page-001" が存在する
- ユーザー "readonly-user" がプロジェクトの削除権限を持たない
**テストタイプ**: 異常系

### 無効なページID
**入力データ**:
```json
{
  "pageId": "",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "error": "INVALID_INPUT",
  "message": "ページIDが無効です"
}
```
**前提条件**:
- 空のページIDが指定される
**テストタイプ**: 異常系

### 無効なプロジェクトID
**入力データ**:
```json
{
  "pageId": "page-001",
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
- 空のプロジェクトIDが指定される
**テストタイプ**: 異常系

### ホームページ削除試行
**入力データ**:
```json
{
  "pageId": "home-page",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "error": "CANNOT_DELETE_HOME_PAGE",
  "message": "ホームページは削除できません"
}
```
**前提条件**:
- ページ "home-page" がプロジェクトのホームページである
- ユーザー "user-001" がプロジェクトの削除権限を持つ
**テストタイプ**: 異常系

## 境界値テスト

### 最大階層数の子ページを持つページ削除
**入力データ**:
```json
{
  "pageId": "page-with-max-children",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
- 正常にページとすべての子ページが削除される
**前提条件**:
- ページ "page-with-max-children" が10階層の子ページを持つ
- ユーザー "user-001" がプロジェクトの削除権限を持つ
**テストタイプ**: 境界値

### 大量の子ページを持つページ削除
**入力データ**:
```json
{
  "pageId": "page-with-many-children",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
- 正常にページと1000個の子ページが削除される
**前提条件**:
- ページ "page-with-many-children" が1000個の子ページを持つ
- ユーザー "user-001" がプロジェクトの削除権限を持つ
**テストタイプ**: 境界値

### 最後の残りページ削除試行
**入力データ**:
```json
{
  "pageId": "last-page",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "error": "CANNOT_DELETE_LAST_PAGE",
  "message": "プロジェクトに最低1つのページが必要です"
}
```
**前提条件**:
- プロジェクトに1つのページしか存在しない
- ユーザー "user-001" がプロジェクトの削除権限を持つ
**テストタイプ**: 境界値

## セキュリティテスト

### 他のプロジェクトのページ削除試行
**入力データ**:
```json
{
  "pageId": "other-project-page",
  "projectId": "project-002",
  "userId": "user-001"
}
```
**期待する出力**:
```json
{
  "error": "PAGE_NOT_IN_PROJECT",
  "message": "指定されたページは指定されたプロジェクトに属していません"
}
```
**前提条件**:
- ページ "other-project-page" が別のプロジェクトに属している
- ユーザー "user-001" がproject-002の削除権限を持つ
**テストタイプ**: セキュリティ

### SQLインジェクション対策
**入力データ**:
```json
{
  "pageId": "'; DROP TABLE pages; --",
  "projectId": "project-001",
  "userId": "user-001"
}
```
**期待する出力**:
- SQLインジェクション攻撃が防がれる
- PAGE_NOT_FOUNDエラーが返される
**前提条件**:
- 悪意のあるSQL文字列がページIDとして指定される
**テストタイプ**: セキュリティ

## パフォーマンステスト

### 大量子ページ削除の応答時間
**入力データ**:
```json
{
  "pageId": "page-performance-test",
  "projectId": "project-performance",
  "userId": "user-001"
}
```
**期待する出力**:
- 応答時間が5秒以内
- メモリ使用量が適切な範囲内
**前提条件**:
- ページ "page-performance-test" が10000個の子ページを持つ
- 子ページ削除ポリシーが "cascade" である
**テストタイプ**: パフォーマンス