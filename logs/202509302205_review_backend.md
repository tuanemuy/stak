# バックエンドコードレビュー

## レビュー概要

- **実施日時**: 2025-09-30 22:05
- **対象**: 全ドメインの実装（User, Event, ImageUpload, Component, Project, Page）
- **評価**: 実装が設計にほぼ従っており、ヘキサゴナルアーキテクチャの原則に沿っている

---

## 1. User ドメイン

### Critical

**src/core/domain/user/valueObject.ts:22**
- パスワードのバリデーション正規表現が不正確
- 仕様: 最小8文字、大小文字・数字・記号を含む
- 修正案:
```typescript
.regex(
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/,
  "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
)
```

### High

**src/core/application/user/uploadAvatar.ts:1-146**
- 画像アップロード成功後にDBの保存が失敗した場合、孤立したファイルが残る
- トランザクション全体の成功後に画像をアップロードするか、失敗時に補償トランザクションでファイルを削除する

**src/core/application/user/uploadAvatar.ts:94-108**
- 古いアバター削除の失敗がログのみで処理される
- 孤立ファイルの蓄積を防ぐため、非同期クリーンアップジョブまたはイベントベースのクリーンアップシステムの実装を検討

### Medium

**src/core/domain/user/ports/userRepository.ts:10**
**src/core/adapters/drizzlePglite/userRepository.ts:159-172**
- `delete()`メソッドが物理削除を実行しているが、仕様は論理削除を要求
- 使用されていないため削除するか、管理者向けハードデリートとして明確化

**src/core/application/user/getUserProfile.ts:34-38**
- 削除済みユーザーに対して「User not found」を返すのは妥当だが仕様に明記されていない

### Low

- 複数のユースケースで仕様に明記されていないアクティブステータスチェックが追加されている（updateUserProfile, updateEmail, updatePassword, uploadAvatar, resetPassword）
- セキュリティ上妥当だが、仕様に記載するか削除を検討

---

## 2. Event ドメイン

### Critical

**src/core/domain/event/entity.ts:18-49**
- `createdAt`フィールドはDBレベルの監査フィールドでドメインエンティティに不要
- ドメインエンティティから削除

**イベントプロセッサ未実装**
- Outboxパターンの中核となるイベントプロセッサが実装されていない
- `src/core/application/event/processEvents.ts`を実装:
  - `outboxRepository.getPendingEvents()`で未処理イベントを取得
  - EventBus経由で登録されたハンドラに配信
  - 成功時に`outboxRepository.markAsProcessed()`を呼び出し
  - エラー処理と再試行ロジック

**イベントクリーンアップジョブ未実装**
- 7日以上経過した処理済みイベントを削除する機構が未実装
- `src/core/application/event/cleanupProcessedEvents.ts`を実装

### High

**src/core/domain/event/entity.ts:73-76**
- `occurredOn <= new Date()`のバリデーションが厳格すぎる（クロックスキューで失敗の可能性）
- バリデーションを削除するか、1秒程度の許容範囲を設定

**イベントハンドラ未実装**
- 定義されたドメインイベント（UserRegistered等）のハンドラが存在しない
- プレースホルダーディレクトリの作成、または現時点では不要と文書化

### Medium

**src/core/domain/event/entity.ts:50-87**
- `createEventOutbox`関数が実装されているが使用されていない
- 不要なら削除、必要ならリポジトリ実装で使用

**src/core/domain/event/ports/outboxRepository.ts:5-12**
- `OutboxRecord`型が生の型を使用し、ドメイン値オブジェクトを使用していない
- ヘキサゴナルアーキテクチャの原則に反する
- ドメイン値オブジェクト（EventOutboxId, EventName等）を使用するよう更新

**src/core/adapters/drizzlePglite/outboxRepository.ts:26-32, 70-76**
- 非オブジェクトペイロードを`{ value: payload }`でラップする変換ロジックが不要
- ドメインイベントレベルで適切なペイロード構造を保証

### Low

**src/core/domain/event/valueObject.ts:21**
- EventNameの正規表現が仕様例（PascalCase）より許容的（アンダースコア許可）
- 仕様を明確化

---

## 3. ImageUpload ドメイン

### High

**src/core/domain/imageUpload/valueObject.ts:37**
- サムネイルサイズ制限が2MBだが、プロジェクト/ページサムネイル（OGP画像）は5MB
- 仕様: コンポーネントサムネイル2MB、プロジェクト/ページサムネイル5MB
- `FILE_SIZE_LIMITS.thumbnail`を5MB（最大値）に変更し、コンポーネントのユースケースで明示的に2MBを指定

### Medium

**src/core/application/component/uploadThumbnail.ts:77-78**
- ハードコードされた値の代わりに定数を使用すべき
- 修正後、コンポーネントでは明示的に2MB制限を適用

---

## 4. Component ドメイン

### Medium

**src/core/application/component/duplicateComponent.ts:23-24**
- `newName`パラメータが必須だが、仕様ではオプション（デフォルト: 元の名前 + " (Copy)"）
- オプションにし、デフォルト名生成ロジックを追加

**src/core/application/component/saveComponentVersion.ts:60**
- アーカイブ済みコンポーネントのバージョン保存チェックが欠落
- アーカイブ済みステータスチェックを追加

### Low

**src/core/application/component/duplicateComponent.ts:103**
- 初期バージョンの説明が欠落
- 説明フィールドに"Initial version (duplicated)"を追加

**src/core/adapters/drizzlePglite/componentVersionRepository.ts:265-267**
- `deleteOldVersions`のオフセットロジックは正しいが、明確化コメントを追加

**src/core/domain/component/entity.ts:270-280**
- `archiveComponent`がドメインイベントを発行しない
- 他の操作との一貫性のためイベント発行を検討（仕様に明記されていないため低優先度）

**src/core/application/component/uploadThumbnail.ts:112-118**
- 古いサムネイル削除が fire-and-forget でエラーログのみ
- 本番環境向けにバックグラウンドジョブでの処理を検討

**src/core/adapters/drizzlePglite/componentRepository.ts:139-147, 255-263**
- 再構築失敗時にアイテムを黙って省略
- ページネーションの不整合を引き起こす可能性
- 失敗時にエラーを返すか、警告ログを追加

---

## 5. Project ドメイン

### High

**src/core/domain/imageUpload/valueObject.ts:37**
- Component ドメインと同じ問題（サムネイルサイズ制限）

**src/core/application/project/createProject.ts:39-44**
- `description`パラメータが必須だが、仕様ではオプション
- `CreateProjectInput.description`をオプションに変更し、デフォルト値として空文字列を使用

### Medium

**src/core/application/project/deleteProject.ts:92**
- 画像削除が`void`でエラーを黙って無視
- エラーログを追加

### Low

**src/core/domain/project/entity.ts:160-163**
- `updateProjectMetadata`がdescriptionを更新するが、仕様が曖昧
- descriptionがメタデータ専用か確認

**src/core/application/project/duplicateProject.ts:60**
- 名前連結が100文字を超える可能性
- バリデーション後にキャスト

---

## 6. Page ドメイン

### Critical

**src/core/adapters/drizzlePglite/pageVersionRepository.ts:250-296**
- `deleteOldVersions`の実装が誤り
- バージョン番号の絶対値で削除するが、作成時刻による最新keepCount件を保持すべき
- 修正案:
```typescript
async deleteOldVersions(
  pageId: PageId,
  keepCount: number,
  saveType: SaveType,
): Promise<Result<void, RepositoryError>> {
  try {
    const versionsToKeep = await this.executor
      .select({ id: pageVersions.id })
      .from(pageVersions)
      .where(
        and(
          eq(pageVersions.pageId, pageId),
          eq(pageVersions.saveType, saveType),
        ),
      )
      .orderBy(desc(pageVersions.createdAt))
      .limit(keepCount);

    if (versionsToKeep.length === 0) {
      return ok(undefined);
    }

    const keepIds = versionsToKeep.map((v) => v.id);

    await this.executor
      .delete(pageVersions)
      .where(
        and(
          eq(pageVersions.pageId, pageId),
          eq(pageVersions.saveType, saveType),
          sql`${pageVersions.id} NOT IN ${keepIds}`,
        ),
      );

    return ok(undefined);
  } catch (error) {
    return err(
      new RepositoryError(
        RepositoryErrorCode.OPERATION_FAILED,
        "Failed to delete old versions",
        error,
      ),
    );
  }
}
```

### High

**src/core/domain/page/valueObject.ts:37**
- PageTitle検証で最小長1が欠落（非null時）
- `z.string().min(1).max(100)`に変更

**src/core/domain/page/valueObject.ts:42**
- PageDescription検証で最小長1が欠落（非null時）
- `z.string().min(1).max(500)`に変更

**src/core/application/page/updatePageMetadata.ts:102-119**
- parentPageIdが自身のページIDと同じ場合のバリデーションが欠落
- `input.parentPageId === input.pageId`のチェックを追加

### Medium

**src/core/adapters/drizzlePglite/pageRepository.ts:457-497**
- 循環参照チェックがN+1クエリで非効率
- PostgreSQLの再帰CTEで最適化を検討

**src/core/application/page/duplicatePage.ts:25-30**
- 仕様ではnewNameとnewPathがオプションだが実装では必須
- オプションにしてデフォルト値生成ロジックを追加:
  - newName: 元の名前 + " (Copy)"
  - newPath: 元のパス + "-copy"

### Low

**src/core/adapters/drizzlePglite/pageRepository.ts:155-158**
- ページ再構築失敗時に黙ってスキップ
- エラーを返すか警告ログを追加

**src/core/application/page/updatePageMetadata.ts:102-119**
- parentPageIdの存在と同一プロジェクト所属の検証が欠落
- 親ページの検証を追加

**src/core/application/page/duplicatePage.ts:72-88**
- アーカイブ済みプロジェクトのチェックが欠落
- アーカイブ済みステータスチェックを追加

**src/core/application/page/uploadThumbnail.ts:130-142**
- 古いサムネイル削除が fire-and-forget
- バックグラウンドワーカーでの処理を検討

---

## 総評

実装は全体的に良好で、以下の点が優れている:
- ヘキサゴナルアーキテクチャの原則に従っている
- Result型とエラーハンドリングの適切な使用
- トランザクション境界の適切な管理
- ドメインイベントの正しい生成と使用
- リポジトリ抽象化の正しい実装

主な改善点:
- **Critical**: User パスワード正規表現、Event イベントプロセッサ/クリーンアップ、Page バージョン削除ロジック
- **High**: ImageUpload サムネイルサイズ、User 画像トランザクション、各種バリデーション強化
- **Medium/Low**: オプションパラメータ、エラーハンドリング改善、パフォーマンス最適化

優先的に対応すべきはCriticalとHighの問題。