# アプリケーションサービスのテストを実装する

## 背景

- `spec/requirements.md` に要件を定義した
- `spec/domains/index.md` にドメインを定義した
- `spec/domains/${domain}/usecases.md` にユースケースを定義した
- `spec/domains/${domain}/testcases/${usecase}.tsv` にユースケースごとのテストケースを定義した
- `docs/backend.md` にバックエンドの実装例を記載した
- `docs/test.md` にテストの実装例を記載した

## タスク

- アプリケーションサービスのテストを実装する

## ワークフロー

2. `spec/${domain}/testcases/${usecase}.tsv` で未実装のテストを確認する
3. テストを実装する
4. 型チェックとリンターを実行し、問題がなくなるまで修正を続ける
5. `spec/${domain}/testcases/${usecase}.tsv` を更新して進捗を記録する

## 条件

- 作業対象のユースケースを決めた上で作業を進める
- 実装に合わせず、仕様に合わせたテストを作成する
- やむを得ずリンタールールに違反する場合は、直前の行に `// biome-ignore lint/${rule}: ${reason}` コメントを追加する
- テストは実行しない
