# テストのタスク化

## 背景

- `docs/usecase/${domain}.md` にドメインごとのユースケース一覧を記載した

## タスク

- `pnpm task add test <jsonArray>` で各ユースケースのテストの実行をタスク化する

## 方法

```
pnpm task add test '[{
  "customId": "test_${ユースケース名（camelCase）}",
  "name": "${ユースケース名（日本語）}のテスト",
  "description": "${テストの説明}"
}, {
  "customId": "test_${ユースケース名2（camelCase）}",
  "name": "${ユースケース名2（日本語）}のテスト",
  "description": "${テスト2の説明}"
}]'
```

### タスクの確認

```
pnpm task list test
```
