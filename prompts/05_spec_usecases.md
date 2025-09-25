# ユースケースを定義する

## 背景

- `spec/requirements.md` に要件を定義した
- `spec/pages.md` にページ構成とその詳細を記載した
- `spec/domains/index.md` にドメインを定義した

## タスク

- `spec/pages.md` からユースケースを抽出し、 `spec/domains/${domain}/usecases.md` に記載する

## 条件

- 対象ファイルは `spec/domains/${domain}/usecases.md`
- 以下の内容を含める
    - ユースケース名
    - 説明
    - 入力
    - 出力
    - 事前条件
    - 事後条件
