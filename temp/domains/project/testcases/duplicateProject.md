# duplicateProject テストケース

## 概要
既存プロジェクトを複製するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的なプロジェクト複製
**テスト内容**: 単一ページのプロジェクトを複製する

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": "Duplicated Project"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "new-project-xyz",
    "userId": "owner-456",
    "name": "Duplicated Project",
    "description": "Copy of Original Project Description",
    "templateId": null,
    "createdAt": "2024-01-05T12:30:00Z",
    "updatedAt": "2024-01-05T12:30:00Z",
    "status": "active"
  }
}
```

**前提条件**:
- 元プロジェクト "source-project-123" が存在する
- ユーザー "owner-456" がアクセス権限を持つ
- "Duplicated Project" という名前が重複していない

**事後条件**:
- 新しいプロジェクトが作成される
- すべてのページとコンテンツが複製される
- 設定が複製される（公開設定は除く）
- 複製ログが記録される

### テスト2: 複数ページプロジェクトの複製
**テスト内容**: 複数のページを持つプロジェクトを複製する

**入力データ**:
```json
{
  "sourceProjectId": "multi-page-project-123",
  "userId": "owner-456",
  "newName": "Multi Page Copy"
}
```

**期待する出力**:
新しいプロジェクトがすべてのページと共に作成される

**前提条件**:
- 元プロジェクトが5つのページを持つ

**事後条件**:
- 5つのページすべてが複製される
- ページ間のリンクが正しく更新される
- ナビゲーション構造が保持される

### テスト3: 画像付きプロジェクトの複製
**テスト内容**: 画像やファイルを含むプロジェクトを複製する

**入力データ**:
```json
{
  "sourceProjectId": "media-rich-project-123",
  "userId": "owner-456",
  "newName": "Media Rich Copy"
}
```

**期待結果**:
- すべての画像ファイルが複製される
- 画像への参照が正しく更新される

### テスト4: 他のユーザーの公開プロジェクト複製
**テスト内容**: 他のユーザーが作成した公開プロジェクトを複製する

**入力データ**:
```json
{
  "sourceProjectId": "public-project-789",
  "userId": "different-user-123",
  "newName": "Inspired By Public Project"
}
```

**前提条件**:
- 元プロジェクトが公開されている
- 複製が許可されている設定になっている

## 異常系テスト

### テスト5: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトの複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "nonexistent-project",
  "userId": "user-123",
  "newName": "Cannot Duplicate"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Source project not found"
  }
}
```

### テスト6: アクセス権限なし
**テスト内容**: アクセス権限のないプロジェクトの複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "private-project-123",
  "userId": "unauthorized-user",
  "newName": "Unauthorized Copy"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "No permission to access source project"
  }
}
```

### テスト7: 重複プロジェクト名
**テスト内容**: 既存のプロジェクト名と同じ名前で複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": "Existing Project Name"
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

### テスト8: 削除済みプロジェクト
**テスト内容**: 削除済みプロジェクトの複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "deleted-project-123",
  "userId": "owner-456",
  "newName": "Copy of Deleted"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Source project not found"
  }
}
```

### テスト9: 複製禁止プロジェクト
**テスト内容**: 複製が禁止されているプロジェクトの複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "no-duplicate-project-123",
  "userId": "user-456",
  "newName": "Forbidden Copy"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "DUPLICATION_FORBIDDEN",
    "message": "This project cannot be duplicated"
  }
}
```

## 境界値テスト

### テスト10: 空の新プロジェクト名
**テスト内容**: 空文字列の新プロジェクト名で複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": ""
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "New project name is required"
  }
}
```

### テスト11: 最大長の新プロジェクト名
**テスト内容**: 最大文字数の新プロジェクト名で複製する

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": "A".repeat(255)
}
```

**期待結果**:
複製が正常に完了する

### テスト12: 最大長超過の新プロジェクト名
**テスト内容**: 最大文字数を超える新プロジェクト名で複製を試行する

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": "A".repeat(256)
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "New project name is too long"
  }
}
```

## パフォーマンステスト

### テスト13: 大容量プロジェクトの複製
**テスト内容**: 大量のページと画像を持つプロジェクトの複製

**前提条件**:
- 元プロジェクトが1000ページと500MBの画像を含む

**期待結果**:
- 複製が10分以内に完了する
- すべてのコンテンツが正確に複製される

### テスト14: 同時複製リクエスト
**テスト内容**: 同じプロジェクトに対する複数の同時複製リクエスト

**入力データ**:
5つの同時複製リクエスト

**期待結果**:
- すべてのリクエストが正常に処理される
- 各複製が独立して作成される

## セキュリティテスト

### テスト15: SQLインジェクション対策
**テスト内容**: SQLインジェクションを試行する

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": "'; DROP TABLE projects; --"
}
```

**期待結果**:
プロジェクトが正常に複製される（SQLインジェクションは実行されない）

### テスト16: XSS対策
**テスト内容**: XSSスクリプトを新プロジェクト名に含める

**入力データ**:
```json
{
  "sourceProjectId": "source-project-123",
  "userId": "owner-456",
  "newName": "<script>alert('xss')</script>"
}
```

**期待結果**:
プロジェクトが作成され、名前がエスケープまたはサニタイズされる

## 統合テスト

### テスト17: 複製後の編集
**テスト内容**: プロジェクト複製後に編集を行う

**手順**:
1. プロジェクトを複製する
2. 複製されたプロジェクトを編集する
3. 元プロジェクトが変更されていないことを確認

**期待結果**:
- 複製されたプロジェクトのみが変更される
- 元プロジェクトは影響を受けない