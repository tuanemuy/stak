# ユースケースを定義する

## 背景

- `docs/requirements.tsv` に要件を定義した
- `docs/domains.md` にドメインを定義した
- `docs/page_detailss.md` にページ構成を定義した

## タスク

- ページ構成からユースケースを抽出して `docs/usecase/${domain}.tsv` にTSV形式で記載する

## 条件

- 対象ファイルは `docs/usecase/${domain}.tsv`
- カラム構成は以下の通り
    - ユースケース名（camelCase）
    - 入力
    - 出力
    - 対象パス（複数可・共通レイアウト内の場合はワイルドカードを使う）
    - 説明
    - 実装ステータス
