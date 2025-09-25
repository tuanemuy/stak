# archiveProject テストケース

## 概要
プロジェクトをアーカイブするユースケースのテストケース

## 正常系テスト

### テスト1: 基本的なアーカイブ
**テスト内容**: アクティブなプロジェクトをアーカイブする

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
  "success": true
}
```

**前提条件**:
- プロジェクト "active-project-123" が存在し、アクティブである
- ユーザー "owner-456" がプロジェクトの所有者である

**事後条件**:
- プロジェクトのステータスが "archived" になる
- プロジェクトがデフォルトの一覧から非表示になる
- アーカイブ日時が記録される
- アーカイブログが記録される

### テスト2: 公開中プロジェクトのアーカイブ
**テスト内容**: 公開中のプロジェクトをアーカイブする

**入力データ**:
```json
{
  "projectId": "published-project-123",
  "userId": "owner-456"
}
```

**期待する出力**:
```json
{
  "success": true
}
```

**前提条件**:
- プロジェクトが公開中である

**事後条件**:
- プロジェクトがアーカイブされる
- 公開も自動的に停止される
- 公開URLがアクセス不可になる

## 異常系テスト

### テスト3: 存在しないプロジェクト
**テスト内容**: 存在しないプロジェクトのアーカイブを試行する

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
**テスト内容**: プロジェクトの所有者でないユーザーがアーカイブを試行する

**入力データ**:
```json
{
  "projectId": "project-123",
  "userId": "not-owner-789"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "ACCESS_DENIED",
    "message": "Only project owner can archive this project"
  }
}
```

### テスト5: 既にアーカイブ済み
**テスト内容**: 既にアーカイブされているプロジェクトのアーカイブを試行する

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
  "error": {
    "code": "ALREADY_ARCHIVED",
    "message": "Project is already archived"
  }
}
```

### テスト6: 削除済みプロジェクト
**テスト内容**: 削除済みプロジェクトのアーカイブを試行する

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
**テスト内容**: 空文字列のプロジェクトIDでアーカイブを試行する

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

### テスト8: アーカイブ後の一覧非表示確認
**テスト内容**: プロジェクトアーカイブ後に一覧から非表示になることを確認

**手順**:
1. プロジェクト一覧を取得し、対象プロジェクトが含まれることを確認
2. プロジェクトをアーカイブする
3. プロジェクト一覧を再取得し、対象プロジェクトが含まれないことを確認

**期待結果**:
アーカイブ後の一覧に対象プロジェクトが含まれない