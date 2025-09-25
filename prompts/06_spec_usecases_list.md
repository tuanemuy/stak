# ユースケース実装のリスト化

## 背景

- `spec/requirements.md` に要件を定義した
- `spec/pages.md` にページ構成とその詳細を記載した
- `spec/domains/index.md` にドメインを定義した
- `spec/domains/${domain}/usecases.md` にユースケースを定義した

## タスク

- 実装すべきユースケースを `spec/domains/${domain}/usecases.list.tsv` にリスト化する

## 条件

- 対象ファイルは `spec/domains/${domain}/usecases.list.tsv`
- カラム構成は以下の通り
    - ユースケース名
    - 実装ステータス
