# ユースケースを定義する

## 背景

- `docs/requirements.tsv` に要件を定義した
- `docs/pages.md` にページ構成を定義した
- `docs/domains.md` にドメインを定義した

## タスク

- ページ構成からユースケースを抽出して `docs/usecase/${domain}.md` に記載する

## 条件

- 対象ファイルは `docs/usecase/${domain}.md`
- 各ユースケースに以下の内容を含める
    - ユースケース名（camelCase）
    - ユースケース名（日本語）
    - 入力
    - 出力
    - 対象パス（複数可・共通レイアウト内の場合はワイルドカードを使う）
    - 説明
