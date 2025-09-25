# bulkUpdateProjects テストケース

## 概要
複数のプロジェクトを一括更新するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な一括更新
**テスト内容**: 複数のプロジェクトを一括で更新する

**入力データ**:
```json
{
  "projectIds": ["project-1", "project-2", "project-3"],
  "userId": "owner-456",
  "updates": {
    "description": "Updated description",
    "status": "active"
  }
}
```

**期待する出力**:
```json
{
  "updatedCount": 3
}
```

**前提条件**: 指定されたプロジェクトが存在し、ユーザーが編集権限を持つ

**事後条件**: 指定されたプロジェクトが更新される

### テスト2: 部分成功ケース
**テスト内容**: 一部のプロジェクトが更新できない場合

**入力データ**:
```json
{
  "projectIds": ["project-1", "nonexistent-project", "project-3"],
  "userId": "owner-456",
  "updates": {
    "description": "Updated description"
  }
}
```

**期待する出力**:
```json
{
  "updatedCount": 2,
  "errors": [
    {
      "projectId": "nonexistent-project",
      "error": "Project not found"
    }
  ]
}
```

### テスト3: 空の更新内容
**テスト内容**: 更新内容が空の場合

**入力データ**:
```json
{
  "projectIds": ["project-1"],
  "userId": "owner-456",
  "updates": {}
}
```

**期待する出力**:
```json
{
  "updatedCount": 0
}
```

## 異常系テスト

### テスト4: 空のプロジェクトID配列
**入力データ**:
```json
{
  "projectIds": [],
  "userId": "owner-456",
  "updates": {"description": "Updated"}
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

### テスト5: 権限なしプロジェクトを含む
**入力データ**:
```json
{
  "projectIds": ["owned-project", "unauthorized-project"],
  "userId": "owner-456",
  "updates": {"description": "Updated"}
}
```

**期待結果**: 権限があるプロジェクトのみが更新される

### テスト6: プロジェクト数制限超過
**入力データ**:
```json
{
  "projectIds": ["project-1", ...], // 1000個のID
  "userId": "owner-456",
  "updates": {"description": "Updated"}
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "TOO_MANY_PROJECTS",
    "message": "Too many projects specified for bulk update"
  }
}
```

## 境界値テスト

### テスト7: 最大プロジェクト数
**入力データ**: 最大許可数（100個）のプロジェクトID

**期待結果**: すべてのプロジェクトが正常に更新される

### テスト8: 重複プロジェクトID
**入力データ**:
```json
{
  "projectIds": ["project-1", "project-1", "project-2"],
  "userId": "owner-456",
  "updates": {"description": "Updated"}
}
```

**期待結果**: 重複は除去され、各プロジェクトが一度だけ更新される

## パフォーマンステスト

### テスト9: 大量プロジェクトの一括更新
**前提条件**: 100個のプロジェクトを一括更新

**期待結果**: 更新が60秒以内に完了する

## セキュリティテスト

### テスト10: SQLインジェクション対策
**入力データ**:
```json
{
  "projectIds": ["'; DROP TABLE projects; --"],
  "userId": "owner-456",
  "updates": {"description": "Updated"}
}
```

**期待結果**: SQLインジェクションは実行されず、該当プロジェクトが見つからない