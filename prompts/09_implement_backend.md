# バックエンドの実装を行う

## 背景

- `spec/requirements.md` に要件を定義した
- `spec/domains/index.md` にドメインを定義した
- `spec/domains/${domain}/usecases.md` にユースケースを定義した
- `spec/domains/${domain}/usecases.list.tsv` に実装すべきユースケースをリスト化した
- `docs/backend.md` にバックエンドの実装例を記載した

## タスク

- 設計に従ってバックエンドの実装を続ける

## ワークフロー

1. `spec/domains/${domain}/usecases.list.tsv` で未実装のユースケースを確認する
2. `spec/domains/${domain}/usecases.md` でユースケースの詳細を確認する
3. `src/core/domain/${domain}/` 以下のドメインモデルを確認する
4. ユースケースを実装する
5. 型チェックとリンターを実行し、問題がなくなるまで修正を続ける
6. `spec/domains/${domain}/usecases.list.tsv` を更新して進捗を記録する

## 条件

- 作業対象のドメインを決めた上で作業を進める
