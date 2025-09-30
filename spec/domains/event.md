# Event ドメイン設計

## 概要

ドメインイベントの永続化と非同期処理を担うドメイン。システム全体のイベント駆動アーキテクチャを支える共通インフラストラクチャ。

**実装パターン**: Outboxパターン

---

## Outboxパターンとは

Outboxパターンは、データベーストランザクションとメッセージング（イベント発行）の一貫性を保証するためのデザインパターンです。

### 基本的な仕組み

1. **イベントの永続化**: ビジネスデータの更新と同一トランザクション内で、ドメインイベントを`event_outbox`テーブルに保存
2. **非同期処理**: 別プロセス（イベントプロセッサ）が定期的に未処理のイベントを取得し、イベントハンドラーを実行
3. **処理済みマーク**: イベント処理完了後、`processed_at`フィールドを更新して処理済みとしてマーク
4. **クリーンアップ**: 一定期間経過した処理済みイベントを削除

### メリット

- **トランザクション一貫性**: ビジネスデータの更新とイベントの永続化が同一トランザクションで行われるため、データの不整合が発生しない
- **最低1回配信保証**: イベントは必ず永続化され、処理されるまで残り続けるため、イベントの喪失がない
- **疎結合**: イベント発行者とイベントハンドラーが疎結合になり、システムの柔軟性が向上
- **障害耐性**: イベントハンドラーの障害時も、イベントは永続化されているため再処理が可能

---

## エンティティ

### EventOutbox

ドメインイベントを永続化するエンティティ。

**属性**:
- `id: EventOutboxId` - レコードID（UUID）
- `eventName: EventName` - イベント名（例: "UserRegistered", "UserEmailUpdated"）
- `aggregateId: AggregateId` - 集約ルートのID（イベントの発生源）
- `payload: EventPayload` - イベントペイロード（JSON形式）
- `occurredOn: DateTime` - イベント発生日時
- `processedAt: DateTime | null` - 処理完了日時（未処理の場合はnull）
- `createdAt: DateTime` - レコード作成日時

**不変条件**:
- eventNameは空文字列不可
- aggregateIdは空文字列不可
- payloadは有効なJSON形式
- occurredOnは未来の日時不可

---

## 値オブジェクト

### EventOutboxId

**型**: 文字列（ブランド型）

EventOutboxレコードを一意に識別するID。

**推奨形式**: UUID v7

**検証ルール**:
- 空文字列は不可

### EventName

**型**: 文字列

イベントの種類を表す名前。

**検証ルール**:
- 1文字以上100文字以下
- 英字とアンダースコアのみ（例: "UserRegistered", "Component_Published"）

### AggregateId

**型**: 文字列

イベントが発生した集約ルートのID。

**検証ルール**:
- 空文字列は不可

### EventPayload

**型**: JSONオブジェクト

イベントに関連するデータを含むペイロード。

**検証ルール**:
- 有効なJSON形式
- 最大サイズ: 1MB（実装時に設定）

---

## ポート（インターフェース）

### OutboxRepository

イベントの永続化を担うリポジトリ。

**メソッド**:

- **saveEvents**: イベントを保存
  - 入力: DomainEvent[]
  - 出力: 成功、またはRepositoryError
  - 注意: トランザクション内で呼び出される必要がある

- **getPendingEvents**: 未処理のイベントを取得
  - 入力: limit（取得件数の上限）
  - 出力: OutboxRecord[]、またはRepositoryError
  - 注意: 発生日時の昇順で取得

- **markAsProcessed**: イベントを処理済みとしてマーク
  - 入力: EventOutboxId[]
  - 出力: 成功、またはRepositoryError

- **cleanupProcessedEvents**: 処理済みイベントをクリーンアップ
  - 入力: olderThan（この日時より古いイベントを削除）
  - 出力: 成功、またはRepositoryError

---

## ドメインイベント

このドメイン自体はイベントを発行しません。他のドメインから発行されるイベントを永続化します。

---

## イベント処理フロー

### 1. イベントの永続化（ユースケース実行時）

```typescript
// ユースケース内でのイベント永続化例
async function registerUser(context: Context, input: RegisterUserInput) {
  const { data: user, events } = createUser(input);

  // トランザクション内でユーザーとイベントを保存
  await context.db.transaction(async (tx) => {
    const txContext = context.withTransaction(tx);

    // ビジネスデータを保存
    await txContext.userRepository.save(user);

    // イベントをOutboxに保存（同一トランザクション）
    await txContext.outboxRepository.saveEvents(events);
  });

  // トランザクション成功後、イベントは永続化されている
  // イベントハンドラーは別プロセスで非同期に実行される
}
```

### 2. イベントの非同期処理（イベントプロセッサ）

イベントプロセッサは、定期的に未処理のイベントを取得し、対応するイベントハンドラーを実行します。

```typescript
// イベントプロセッサの疑似コード
async function processEvents(context: Context) {
  while (true) {
    // 未処理イベントを取得（例: 最大10件）
    const events = await context.outboxRepository.getPendingEvents(10);

    for (const event of events) {
      try {
        // イベントハンドラーを実行
        const handlers = context.eventBus.handlers[event.eventName] || [];
        await Promise.all(handlers.map(handler => handler(event)));

        // 処理成功時、処理済みとしてマーク
        await context.outboxRepository.markAsProcessed([event.id]);
      } catch (error) {
        // エラーログを記録し、次回再処理
        console.error(`Failed to process event ${event.id}:`, error);
      }
    }

    // 待機（例: 1秒）
    await sleep(1000);
  }
}
```

### 3. 処理済みイベントのクリーンアップ

定期的に古い処理済みイベントを削除します。

```typescript
// クリーンアップジョブの疑似コード
async function cleanupOldEvents(context: Context) {
  // 7日以上前の処理済みイベントを削除
  const olderThan = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  await context.outboxRepository.cleanupProcessedEvents(olderThan);
}
```

---

## ビジネスルール

1. **トランザクション一貫性**: イベントの永続化は、必ずビジネスデータの更新と同一トランザクション内で行う
2. **最低1回配信**: イベントは処理済みとしてマークされるまで、何度でも再処理される（冪等性が重要）
3. **イベントハンドラーの冪等性**: イベントハンドラーは同じイベントを複数回受け取っても安全に処理できるよう実装する
4. **処理順序**: イベントは発生日時の昇順で処理されることが保証される（同一集約内）
5. **クリーンアップ期間**: 処理済みイベントは7日間保持し、それ以降は削除する

---

## 実装上の注意点

### イベントハンドラーの実装

- **冪等性**: 同じイベントを複数回受け取っても安全に処理できること
- **エラーハンドリング**: エラー発生時はログを記録し、イベントは未処理のまま残す（自動再試行）
- **トランザクション**: イベントハンドラー内で独自のトランザクションを使用する場合は注意が必要

### パフォーマンス

- **バッチ処理**: 未処理イベントは一定件数ずつバッチで取得・処理する
- **並列処理**: 異なる集約のイベントは並列処理可能（実装は将来的に検討）
- **インデックス**: `processed_at`と`occurred_on`にインデックスを作成

### 監視とアラート

- **未処理イベント数**: 未処理イベントが閾値を超えた場合にアラート
- **処理遅延**: イベント発生から処理完了までの時間を監視
- **エラー率**: イベント処理のエラー率を監視

---

## 将来的な拡張

- **イベント再試行戦略**: 指数バックオフによる再試行
- **Dead Letter Queue**: 一定回数失敗したイベントを別テーブルに移動
- **イベント順序保証**: 同一集約内でのイベント順序を厳密に保証
- **イベントアーカイブ**: 古いイベントを別のストレージにアーカイブ
- **分散トレーシング**: イベント処理の追跡とデバッグ