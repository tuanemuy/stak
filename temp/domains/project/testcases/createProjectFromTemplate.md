# createProjectFromTemplate テストケース

## 概要
テンプレートから新しいプロジェクトを作成するユースケースのテストケース

## 正常系テスト

### テスト1: 公開テンプレートからプロジェクト作成
**テスト内容**: 公開されているテンプレートからプロジェクトを作成する

**入力データ**:
```json
{
  "templateId": "public-template-123",
  "userId": "user-456",
  "projectName": "Project from Template"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "project-xyz",
    "userId": "user-456",
    "name": "Project from Template",
    "description": "Created from template: Public Template",
    "templateId": "public-template-123",
    "createdAt": "2024-01-05T12:30:00Z",
    "updatedAt": "2024-01-05T12:30:00Z",
    "status": "active"
  }
}
```

**前提条件**:
- テンプレート "public-template-123" が存在し公開されている
- ユーザー "user-456" が認証済みである
- "Project from Template" という名前が重複していない

**事後条件**:
- プロジェクトが作成される
- テンプレートのすべてのページが複製される
- テンプレートの設定が適用される
- テンプレート使用ログが記録される

### テスト2: プレミアムテンプレートからプロジェクト作成
**テスト内容**: プレミアムテンプレートからプロジェクトを作成する

**入力データ**:
```json
{
  "templateId": "premium-template-456",
  "userId": "premium-user-789",
  "projectName": "Premium Project"
}
```

**期待する出力**:
プレミアム機能を含むプロジェクトが作成される

**前提条件**:
- テンプレートがプレミアムテンプレートである
- ユーザーがプレミアム会員である

### テスト3: 自分のテンプレートからプロジェクト作成
**テスト内容**: ユーザー自身が作成したテンプレートからプロジェクトを作成する

**入力データ**:
```json
{
  "templateId": "my-template-123",
  "userId": "template-creator-456",
  "projectName": "My Own Template Project"
}
```

**期待する出力**:
プロジェクトが正常に作成される

**前提条件**:
- テンプレートの作成者とプロジェクト作成者が同じユーザーである

### テスト4: 複雑なテンプレートからプロジェクト作成
**テスト内容**: 複数ページ、画像、コンポーネントを含む複雑なテンプレートからプロジェクトを作成する

**入力データ**:
```json
{
  "templateId": "complex-template-789",
  "userId": "user-456",
  "projectName": "Complex Project"
}
```

**前提条件**:
- テンプレートが10ページ、50個のコンポーネント、100個の画像を含む

**事後条件**:
- すべての要素が正しく複製される
- ページ間のリンクが正しく設定される
- コンポーネントの依存関係が維持される

## 異常系テスト

### テスト5: 存在しないテンプレート
**テスト内容**: 存在しないテンプレートからプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "nonexistent-template",
  "userId": "user-123",
  "projectName": "Cannot Create"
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

### テスト6: アクセス権限なし
**テスト内容**: アクセス権限のないプライベートテンプレートからプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "private-template-123",
  "userId": "unauthorized-user",
  "projectName": "Unauthorized Project"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to use this template"
  }
}
```

### テスト7: プレミアムテンプレート（非プレミアムユーザー）
**テスト内容**: 非プレミアムユーザーがプレミアムテンプレートからプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "premium-template-456",
  "userId": "free-user-789",
  "projectName": "Premium Attempt"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "PREMIUM_REQUIRED",
    "message": "Premium subscription required to use this template"
  }
}
```

### テスト8: 無効なテンプレート（破損）
**テスト内容**: 破損したテンプレートからプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "corrupted-template-123",
  "userId": "user-456",
  "projectName": "Corrupted Project"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "TEMPLATE_CORRUPTED",
    "message": "Template data is corrupted"
  }
}
```

### テスト9: 重複プロジェクト名
**テスト内容**: 既存のプロジェクト名と同じ名前でプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "template-123",
  "userId": "user-456",
  "projectName": "Existing Project Name"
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

### テスト10: 削除されたテンプレート
**テスト内容**: 削除されたテンプレートからプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "deleted-template-123",
  "userId": "user-456",
  "projectName": "Deleted Template Project"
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

## 境界値テスト

### テスト11: 空のプロジェクト名
**テスト内容**: 空文字列のプロジェクト名でプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "template-123",
  "userId": "user-456",
  "projectName": ""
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

### テスト12: 最大長のプロジェクト名
**テスト内容**: 最大文字数のプロジェクト名でプロジェクト作成する

**入力データ**:
```json
{
  "templateId": "template-123",
  "userId": "user-456",
  "projectName": "A".repeat(255)
}
```

**期待結果**:
プロジェクトが正常に作成される

### テスト13: 最大長超過のプロジェクト名
**テスト内容**: 最大文字数を超えるプロジェクト名でプロジェクト作成を試行する

**入力データ**:
```json
{
  "templateId": "template-123",
  "userId": "user-456",
  "projectName": "A".repeat(256)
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

## パフォーマンステスト

### テスト14: 大容量テンプレートからプロジェクト作成
**テスト内容**: 大容量テンプレートからプロジェクト作成

**前提条件**:
- テンプレートが500ページと1GBの画像を含む

**期待結果**:
- プロジェクト作成が15分以内に完了する
- すべてのコンテンツが正確に複製される

### テスト15: 同時大量作成
**テスト内容**: 同じテンプレートから複数のプロジェクトを同時作成

**入力データ**:
10個の同時プロジェクト作成リクエスト

**期待結果**:
- すべてのリクエストが正常に処理される
- 各プロジェクトが独立して作成される

## セキュリティテスト

### テスト16: SQLインジェクション対策
**テスト内容**: SQLインジェクションを試行する

**入力データ**:
```json
{
  "templateId": "template-123",
  "userId": "user-456",
  "projectName": "'; DROP TABLE projects; --"
}
```

**期待結果**:
プロジェクトが正常に作成される（SQLインジェクションは実行されない）

### テスト17: XSS対策
**テスト内容**: XSSスクリプトをプロジェクト名に含める

**入力データ**:
```json
{
  "templateId": "template-123",
  "userId": "user-456",
  "projectName": "<script>alert('xss')</script>"
}
```

**期待結果**:
プロジェクトが作成され、名前がエスケープまたはサニタイズされる

## 統合テスト

### テスト18: テンプレート作成→プロジェクト作成のフロー
**テスト内容**: テンプレート作成からプロジェクト作成までの一連の流れをテスト

**手順**:
1. 新しいテンプレートを作成する
2. そのテンプレートを公開する
3. 別のユーザーがそのテンプレートからプロジェクトを作成する

**期待結果**:
- すべての操作が正常に実行される
- テンプレートの内容がプロジェクトに正確に反映される

### テスト19: テンプレート更新後のプロジェクト作成
**テスト内容**: テンプレート更新後に古いテンプレートからプロジェクト作成

**前提条件**:
- テンプレートが更新されている

**期待結果**:
- 最新バージョンのテンプレートが使用される
- または、明示的にバージョンを指定できる