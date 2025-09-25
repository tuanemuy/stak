# exportProjectList テストケース

## 概要
プロジェクト一覧をエクスポートするユースケースのテストケース

## 正常系テスト

### テスト1: CSV形式でのエクスポート
**テスト内容**: プロジェクト一覧をCSV形式でエクスポートする

**入力データ**:
```json
{
  "userId": "user-123",
  "format": "csv"
}
```

**期待する出力**:
```json
{
  "exportData": "id,name,description,status,createdAt,updatedAt\nproject-1,Project 1,Description 1,active,2024-01-01T00:00:00Z,2024-01-02T00:00:00Z\nproject-2,Project 2,,published,2024-01-01T00:00:00Z,2024-01-02T00:00:00Z"
}
```

**前提条件**: ユーザーが認証済みで、プロジェクトを持つ

### テスト2: JSON形式でのエクスポート
**テスト内容**: プロジェクト一覧をJSON形式でエクスポートする

**入力データ**:
```json
{
  "userId": "user-123",
  "format": "json"
}
```

**期待する出力**:
```json
{
  "exportData": "[{\"id\":\"project-1\",\"name\":\"Project 1\",\"status\":\"active\"}]"
}
```

### テスト3: 空のプロジェクトリストのエクスポート
**テスト内容**: プロジェクトを持たないユーザーのエクスポート

**期待する出力**:
```json
{
  "exportData": "id,name,description,status,createdAt,updatedAt"
}
```

## 異常系テスト

### テスト4: 未認証ユーザー
**期待する出力**:
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "User is not authenticated"
  }
}
```

### テスト5: サポートされていない形式
**入力データ**:
```json
{
  "userId": "user-123",
  "format": "xml"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "UNSUPPORTED_FORMAT",
    "message": "Export format not supported"
  }
}
```

### テスト6: 空の形式指定
**入力データ**:
```json
{
  "userId": "user-123",
  "format": ""
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_FORMAT",
    "message": "Export format is required"
  }
}
```

## 境界値テスト

### テスト7: 形式指定なし（デフォルト）
**入力データ**:
```json
{
  "userId": "user-123"
}
```

**期待結果**: デフォルト形式（CSV）でエクスポートされる

## パフォーマンステスト

### テスト8: 大量プロジェクトのエクスポート
**前提条件**: ユーザーが10,000個のプロジェクトを持つ

**期待結果**: エクスポートが60秒以内に完了する

## セキュリティテスト

### テスト9: CSV インジェクション対策
**前提条件**: プロジェクト名に `=cmd|' /C calc'!A0` などの悪意のある文字列が含まれる

**期待結果**: 危険な文字列がエスケープまたは除去される