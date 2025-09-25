# バックエンドの進捗を更新する

## 背景

- `spec/requirements.md` に要件を定義した
- `spec/domains/index.md` にドメインを定義した
- `spec/domains/${domain}/usecases.md` にユースケースを定義した
- `spec/domains/${domain}/usecases.list.tsv` に実装すべきユースケースをリスト化した
- `docs/backend.md` にバックエンドの実装例を記載した

## タスク

- `spec/domains/${domain}/usecases.list.tsv` でユースケースの実装状況を確認する
- 各ユースケースについて、以下の作業を繰り返す
    - `spec/domains/${domain}/usecases.md` の設計と実装を比較し、正しく実装されているか確認する
    - 必要に応じて、 `spec/domains/${domain}/usecases.list.tsv` のステータスカラムを更新する

## 備考

- ファイルが存在しても、実装が完了していない場合がある
- 仮の実装になっている場合がある
- レイヤー、ドメインごとに細かく調査する
