# テスト実装の進捗を更新する

## 背景

- `spec/requirements.md` に要件を定義した
- `spec/domains/index.md` にドメインを定義した
- `spec/domains/${domain}/usecases.md` にユースケースを定義した
- `spec/domains/${domain}/testcases/${usecase}.tsv` にユースケースごとのテストケースを定義した
- `docs/backend.md` にバックエンドの実装例を記載した
- `docs/test.md` にテストの実装例を記載した

## タスク

- `spec/domains/${domain}/testcases/${usecase}.tsv` でテストの実装状況を確認する
- 各テストケースについて、以下の作業を繰り返す
    - 設計と実装を比較し、正しく実装されているか確認する
    - 必要に応じて、 `spec/domains/${domain}/testcases/${usecase}.tsv` のステータスカラムを更新する

## 備考

- 作業対象のドメインを決めた上で作業を進める
- 実装に合わせたテストではなく、仕様を表現するテストであることを確認する
- テストは実行しない
