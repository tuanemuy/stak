# restoreProject テストケース

## 概要
アーカイブされたプロジェクトを復元するユースケースのテストケース

## 正常系テスト

### テスト1: 基本的な復元
**テスト内容**: アーカイブされたプロジェクトを復元する

**入力データ**:
```json
{
  "projectId": "archived-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "project": {
    "id": "archived-project-123",
    "userId": "owner-456",
    "name": "Restored Project",
    "status": "active",
    "archivedAt": null,
    "restoredAt": "2024-01-05T12:30:00Z"
  }
}
```

**前提条件**:
- プロジェクト "archived-project-123" がアーカイブされている
- ユーザー "owner-456" がプロジェクトの所有者である

**事後条件**:
- プロジェクトのステータスが "active" になる
- プロジェクトが一覧に表示される
- アーカイブ日時がクリアされる
- 復元日時が記録される
- 復元ログが記録される

### テスト2: 長期間アーカイブされたプロジェクトの復元
**テスト内容**: 長期間（1年以上）アーカイブされていたプロジェクトを復元する

**入力データ**:
```json
{
  "projectId": "old-archived-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
プロジェクトが正常に復元される

**前提条件**:
- プロジェクトが1年以上アーカイブされている

**事後条件**:
- すべてのデータが完全に復元される
- 関連リソースが利用可能になる

## 異常系テスト

### テスト3: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトの復元を試行する

**入力データ**:
```json
{
  "projectId": "nonexistent-project",
  "userId": "user-123"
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

### テスト4: 所有者以外のユーザー
**テスト内容**: プロジェクトの所有者でないユーザーが復元を試行する

**入力データ**:
```json
{
  "projectId": "archived-project-123",
  "userId": "not-owner-789"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "Only project owner can restore this project"
  }
}
```

### テスト5: アーカイブされていないプロジェクト
**テスト内容**: アーカイブされていないプロジェクトの復元を試行する

**入力データ**:
```json
{
  "projectId": "active-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "NOT_ARCHIVED",
    "message": "Project is not archived"
  }
}
```

### テスト6: 削除済みプロジェクト
**テスト内容**: 削除済みプロジェクトの復元を試行する

**入力データ**:
```json
{
  "projectId": "deleted-project-123",
  "userId": "owner-456"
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

## 境界値テスト

### テスト7: 空のプロジェクトID
**テスト内容**: 空文字列のプロジェクトIDで復元を試行する

**入力データ**:
```json
{
  "projectId": "",
  "userId": "user-123"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Project ID is required"
  }
}
```

## 統合テスト

### テスト8: アーカイブ→復元サイクル
**テスト内容**: プロジェクトのアーカイブと復元の完全なサイクルをテスト

**手順**:
1. アクティブなプロジェクトをアーカイブする
2. プロジェクトが一覧から非表示になることを確認
3. アーカイブされたプロジェクトを復元する
4. プロジェクトが一覧に再表示されることを確認

**期待結果**:
- 各段階で期待される状態になる
- データの整合性が維持される

### テスト9: 復元後の機能確認
**テスト内容**: プロジェクト復元後にすべての機能が正常に動作することを確認

**手順**:
1. アーカイブされたプロジェクトを復元する
2. プロジェクトの編集を試行する
3. プロジェクトの公開を試行する
4. プロジェクトの削除を試行する

**期待結果**:
- すべての操作が正常に実行される
- 復元前の状態が完全に復旧される