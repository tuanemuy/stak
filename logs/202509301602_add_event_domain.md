# Eventドメイン追加と設計ドキュメント更新

**日時**: 2025-09-30 16:02
**対象**: Event ドメイン、データベース設計
**変更理由**: Outboxパターンの実装に伴い、Eventドメインのドメインモデルとデータベース設計をドキュメントに追記

---

## 変更内容

### 1. ドメイン一覧の更新

**ファイル**: `spec/domains/index.md`

**追加内容**:
- Eventドメインを新規追加（2番目のドメイン）
- ドメイン間の依存関係図を更新し、Eventドメインを共通インフラストラクチャとして追加
- Component、Project、PageドメインがEventドメインに依存することを明記

**Eventドメインの責務**:
- ドメインイベントの永続化（Outboxパターン）
- イベントの非同期処理とディスパッチ
- イベント処理の信頼性と一貫性の保証
- 処理済みイベントのクリーンアップ

---

### 2. Eventドメイン詳細設計の作成

**ファイル**: `spec/domains/event.md` (新規作成)

**主な内容**:

#### Outboxパターンの説明
- 基本的な仕組み（イベントの永続化、非同期処理、処理済みマーク、クリーンアップ）
- メリット（トランザクション一貫性、最低1回配信保証、疎結合、障害耐性）

#### エンティティ: EventOutbox
- `id`: レコードID（UUID）
- `eventName`: イベント名
- `aggregateId`: 集約ルートのID
- `payload`: イベントペイロード（JSON）
- `occurredOn`: イベント発生日時
- `processedAt`: 処理完了日時（未処理の場合はnull）
- `createdAt`: レコード作成日時

#### ポート: OutboxRepository
- `saveEvents`: イベントを保存
- `getPendingEvents`: 未処理のイベントを取得
- `markAsProcessed`: イベントを処理済みとしてマーク
- `cleanupProcessedEvents`: 処理済みイベントをクリーンアップ

#### イベント処理フロー
1. イベントの永続化（ユースケース実行時）
2. イベントの非同期処理（イベントプロセッサ）
3. 処理済みイベントのクリーンアップ

#### ビジネスルール
- トランザクション一貫性: イベントの永続化は、必ずビジネスデータの更新と同一トランザクション内で行う
- 最低1回配信: イベントは処理済みとしてマークされるまで、何度でも再処理される
- イベントハンドラーの冪等性: 同じイベントを複数回受け取っても安全に処理できること
- 処理順序: イベントは発生日時の昇順で処理される
- クリーンアップ期間: 処理済みイベントは7日間保持

---

### 3. データベース設計の更新

**ファイル**: `spec/database.md`

**追加テーブル**: `event_outbox`

#### テーブル構造

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PRIMARY KEY | レコードID (UUID v7) |
| event_name | VARCHAR(100) | NOT NULL | イベント名 |
| aggregate_id | TEXT | NOT NULL | 集約ルートのID |
| payload | JSONB | NOT NULL | イベントペイロード |
| occurred_on | TIMESTAMP | NOT NULL | イベント発生日時 (UTC) |
| processed_at | TIMESTAMP | NULL | 処理完了日時 (UTC) |
| created_at | TIMESTAMP | NOT NULL | レコード作成日時 (UTC) |

#### インデックス
- `idx_event_outbox_processed_at` (processed_at) - 未処理イベントの検索
- `idx_event_outbox_occurred_on` (occurred_on) - イベント発生順でのソート

#### バリデーション
- event_name: 1-100文字、英字とアンダースコアのみ
- aggregate_id: 空文字列不可
- payload: 有効なJSON形式、最大1MB
- occurred_on: 未来の日時不可
- processed_at: occurred_on以降の日時

#### ビジネスルール
- イベントは発生日時（occurred_on）の昇順で処理される
- 処理済みイベント（processed_at IS NOT NULL）は、7日以上経過したものを定期的に削除
- 未処理イベント（processed_at IS NULL）は、イベントプロセッサによって自動的に処理される
- イベント処理は最低1回配信が保証される（At-least-once delivery）

---

## 実装状況

### 実装済み

1. **ドメイン層**
   - `src/core/domain/event/ports/outboxRepository.ts`: OutboxRepositoryインターフェース定義
   - `src/core/types.ts`: AggregateOperationResult型の`data`フィールドを必須化、AggregateDeleteResult型を追加

2. **アダプター層**
   - `src/core/adapters/drizzlePglite/schema.ts`: event_outboxテーブルのスキーマ定義
   - `src/core/adapters/drizzlePglite/outboxRepository.ts`: DrizzlePgliteOutboxRepository実装

3. **アプリケーション層**
   - `src/core/application/context.ts`: ContextにoutboxRepositoryを追加
   - 全ユースケース（registerUser、updateEmail、updatePassword、resetPassword、deleteAccount）でイベントをOutboxに保存するよう修正

4. **エラー処理**
   - `src/core/error/application.ts`: ApplicationErrorCodeにCONFLICTを追加
   - registerUser、updateEmailでメールアドレス重複エラーをCONFLICTに変更

### 未実装（将来的な拡張）

- イベントプロセッサ（定期的に未処理イベントを取得・処理するバックグラウンドプロセス）
- クリーンアップジョブ（古い処理済みイベントを削除するバッチ処理）
- イベント再試行戦略（指数バックオフ）
- Dead Letter Queue（一定回数失敗したイベントの別管理）
- 分散トレーシング

---

## 設計上の決定事項

### Outboxパターンの採用理由

1. **トランザクション一貫性**: ビジネスデータの更新とイベントの永続化が同一トランザクションで行われるため、データの不整合が発生しない
2. **最低1回配信保証**: イベントは必ず永持化され、処理されるまで残り続けるため、イベントの喪失がない
3. **疎結合**: イベント発行者とイベントハンドラーが疎結合になり、システムの柔軟性が向上
4. **障害耐性**: イベントハンドラーの障害時も、イベントは永続化されているため再処理が可能

### トランザクション設計の変更

- **変更前**: ユースケース内でイベントハンドラーを同期実行（`void Promise.all(...)`）
- **変更後**: イベントをOutboxに保存し、別プロセスで非同期実行
- **理由**: トランザクション内でイベントハンドラーを実行すると、ハンドラーの失敗時にビジネスロジック全体がロールバックされる問題があった

### イベント処理の保証レベル

- **採用**: 最低1回配信（At-least-once delivery）
- **理由**:
  - 厳密に1回配信（Exactly-once）は実装が複雑
  - イベントハンドラーの冪等性を保証することで、最低1回配信でも問題なく動作する
  - システムの信頼性とシンプルさのバランスを考慮

---

## 今後の課題

1. **イベントプロセッサの実装**: 定期的に未処理イベントを処理するバックグラウンドプロセスの実装
2. **クリーンアップジョブの実装**: 古い処理済みイベントを削除するバッチ処理の実装
3. **監視とアラート**: 未処理イベント数、処理遅延、エラー率の監視
4. **パフォーマンスチューニング**: バッチ処理、並列処理の最適化
5. **イベントハンドラーの実装**: 各ドメインイベントに対応するイベントハンドラーの実装（例: UserRegisteredEventに対するウェルカムメール送信）

---

## 関連する変更

- [Userドメインバックエンドコードレビュー対応](./202509301522_review_user_backend.md)
  - トークン有効期限の修正
  - uploadAvatarの再実装
  - エラーコードの修正
  - PasswordResetTokenの検証追加
  - nullアサーションの削除