# sortProjects テストケース

## 概要
プロジェクトを指定条件でソートするユースケースのテストケース

## 正常系テスト

### テスト1: 名前で昇順ソート
**テスト内容**: プロジェクト名でアルファベット順にソートする

**入力データ**:
```json
{
  "projects": [
    {"id": "p1", "name": "Zebra Project", "createdAt": "2024-01-01"},
    {"id": "p2", "name": "Alpha Project", "createdAt": "2024-01-02"}
  ],
  "sortBy": "name",
  "order": "asc"
}
```

**期待する出力**:
```json
{
  "sortedProjects": [
    {"id": "p2", "name": "Alpha Project", "createdAt": "2024-01-02"},
    {"id": "p1", "name": "Zebra Project", "createdAt": "2024-01-01"}
  ]
}
```

### テスト2: 作成日で降順ソート
**テスト内容**: 作成日で新しい順にソートする

**入力データ**:
```json
{
  "projects": [
    {"id": "p1", "name": "Project 1", "createdAt": "2024-01-01"},
    {"id": "p2", "name": "Project 2", "createdAt": "2024-01-03"},
    {"id": "p3", "name": "Project 3", "createdAt": "2024-01-02"}
  ],
  "sortBy": "createdAt",
  "order": "desc"
}
```

**期待結果**: Project 2 → Project 3 → Project 1 の順でソートされる

### テスト3: 更新日でソート
**テスト内容**: 更新日でソートする

**入力データ**:
```json
{
  "projects": [...],
  "sortBy": "updatedAt",
  "order": "asc"
}
```

**期待結果**: 更新日の古い順でソートされる

## 異常系テスト

### テスト4: 無効なソートフィールド
**テスト内容**: 存在しないフィールドでソートを試行する

**入力データ**:
```json
{
  "projects": [...],
  "sortBy": "invalidField",
  "order": "asc"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_SORT_FIELD",
    "message": "Invalid sort field"
  }
}
```

### テスト5: 無効なソート順
**テスト内容**: 無効なソート順を指定する

**入力データ**:
```json
{
  "projects": [...],
  "sortBy": "name",
  "order": "invalid"
}
```

**期待する出力**:
```json
{
  "error": {
    "code": "INVALID_SORT_ORDER",
    "message": "Sort order must be 'asc' or 'desc'"
  }
}
```

## 境界値テスト

### テスト6: 空のプロジェクトリスト
**テスト内容**: 空の配列をソートする

**入力データ**:
```json
{
  "projects": [],
  "sortBy": "name",
  "order": "asc"
}
```

**期待する出力**:
```json
{
  "sortedProjects": []
}
```

### テスト7: 単一プロジェクト
**テスト内容**: 1つのプロジェクトのみをソートする

**期待結果**: そのプロジェクトがそのまま返される

### テスト8: 同じ値を持つプロジェクト
**テスト内容**: 同じ名前を持つプロジェクトをソートする

**期待結果**: 安定ソートされる（元の順序が保持される）

## パフォーマンステスト

### テスト9: 大量プロジェクトのソート
**前提条件**: 10,000個のプロジェクトをソート

**期待結果**: ソートが10秒以内に完了する

### テスト10: 複数フィールドでの複雑なソート
**テスト内容**: 名前で1次ソート、作成日で2次ソート

**期待結果**: 適切な優先順位でソートされる