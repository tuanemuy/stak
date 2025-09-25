# bulkDeleteProjects テストケース

## 概要
複数のプロジェクトを一括削除するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な一括削除
**テスト内容**: 複数のプロジェクトを一括で削除する

**入力データ**:
```json
{
  "projectIds": ["project-1", "project-2", "project-3"],
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "deletedCount": 3
}
```

**前提条件**: 指定されたプロジェクトが存在し、ユーザーが削除権限を持つ

**事後条件**:
- 指定されたプロジェクトがデータベースから削除される
- 関連リソースがクリーンアップされる
- 削除ログが記録される

### テスト2: 部分成功ケース
**テスト内容**: 一部のプロジェクトが削除できない場合

**入力データ**:
```json
{
  "projectIds": ["project-1", "nonexistent-project", "project-3"],
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "deletedCount": 2,
  "errors": [
    {
      "projectId": "nonexistent-project",
      "error": "Project not found"
    }
  ]
}
```

### テスト3: 公開中プロジェクトを含む一括削除
**テスト内容**: 公開中のプロジェクトも含めて一括削除する

**前提条件**: 一部のプロジェクトが公開中である

**事後条件**:
- プロジェクトが削除される
- 公開も自動的に停止される

## 異常系テスト

### テスト4: 空のプロジェクトID配列
**入力データ**:
```json
{
  "projectIds": [],
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "At least one project ID is required"
  }
}
```

### テスト5: 削除権限なしプロジェクトを含む
**入力データ**:
```json
{
  "projectIds": ["owned-project", "unauthorized-project"],
  "userId": "owner-456"
}
```

**期待結果**: 削除権限があるプロジェクトのみが削除される

### テスト6: プロジェクト数制限超過
**入力データ**:
```json
{
  "projectIds": ["project-1", ...], // 1000個のID
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "TOO_MANY_PROJECTS",
    "message": "Too many projects specified for bulk deletion"
  }
}
```

### テスト7: 既に削除済みプロジェクト
**入力データ**:
```json
{
  "projectIds": ["project-1", "deleted-project"],
  "userId": "owner-456"
}
```

**期待結果**: 存在するプロジェクトのみが削除され、削除済みプロジェクトはエラーとして報告される

## 境界値テスト

### テスト8: 最大プロジェクト数
**入力データ**: 最大許可数（50個）のプロジェクトID

**期待結果**: すべてのプロジェクトが正常に削除される

### テスト9: 重複プロジェクトID
**入力データ**:
```json
{
  "projectIds": ["project-1", "project-1", "project-2"],
  "userId": "owner-456"
}
```

**期待結果**: 重複は除去され、各プロジェクトが一度だけ削除される

## パフォーマンステスト

### テスト10: 大量プロジェクトの一括削除
**前提条件**: 50個の大容量プロジェクトを一括削除

**期待結果**: 削除が5分以内に完了する

### テスト11: 関連リソースが多いプロジェクトの削除
**前提条件**: 各プロジェクトに大量のページや画像が存在する

**期待結果**: すべてのリソースが適切にクリーンアップされる

## セキュリティテスト

### テスト12: SQLインジェクション対策
**入力データ**:
```json
{
  "projectIds": ["'; DROP TABLE projects; --"],
  "userId": "owner-456"
}
```

**期待結果**: SQLインジェクションは実行されず、該当プロジェクトが見つからない

### テスト13: 他ユーザーのプロジェクト削除試行
**入力データ**:
```json
{
  "projectIds": ["admin-secret-project"],
  "userId": "malicious-user"
}
```

**期待する出力**:
```json
{
  "deletedCount": 0,
  "errors": [
    {
      "projectId": "admin-secret-project",
      "error": "Access denied"
    }
  ]
}
```

## 統合テスト

### テスト14: 削除後の整合性確認
**手順**:
1. プロジェクトリストを取得し、対象プロジェクトが含まれることを確認
2. 一括削除を実行
3. プロジェクトリストを再取得し、対象プロジェクトが含まれないことを確認
4. 削除されたプロジェクトの公開URLがアクセス不可であることを確認

**期待結果**: すべての確認が成功する