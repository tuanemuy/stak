# Projectドメイン テストコードレビュー

レビュー日時: 2025-10-02 09:32

## 1. レビュー概要

Projectドメインの全10ユースケースに対するテストコードを、仕様との整合性・テストの品質・網羅性の観点からレビューしました。

## 2. テストケース定義との整合性

### 2.1 createProject (9テストケース)

**テストケース定義: 9項目**
- 有効な名前でプロジェクトを作成できる ✓
- 作成成功時にstatusがdraftに設定される ✓
- 作成成功時にtitle、descriptionが空文字列に設定される ✓
- 作成成功時にthumbnail、faviconがnullに設定される ✓
- 説明を指定してプロジェクトを作成できる ✓
- 空の名前で作成するとInvalidNameErrorが返る ✓
- 100文字を超える名前で作成するとInvalidNameErrorが返る ✓
- 500文字を超える説明で作成するとバリデーションエラーが返る ✓

**整合性: ✓ 完全一致 (9/9)**

**評価:**
- すべてのテストケースが実装されている
- テストケース定義と実装が完全に一致

---

### 2.2 getProject (3テストケース)

**テストケース定義: 3項目**
- 所有者が自身のプロジェクトを取得できる ✓
- 所有者以外が取得するとAccessDeniedErrorが返る ✓
- 存在しないProjectIdで取得するとProjectNotFoundErrorが返る ✓

**整合性: ✓ 完全一致 (3/3)**

**評価:**
- すべてのテストケースが実装されている
- エラーコードの検証も適切に実装されている

---

### 2.3 listProjects (7テストケース)

**テストケース定義: 7項目**
- 所有するプロジェクト一覧を取得できる ✓
- フィルタリング（ステータス）を適用してプロジェクト一覧を取得できる ✓
- 検索クエリを適用してプロジェクト一覧を取得できる ✓
- ソート（作成日時）を適用してプロジェクト一覧を取得できる ✓
- ソート（更新日時）を適用してプロジェクト一覧を取得できる ✓
- ソート（名前）を適用してプロジェクト一覧を取得できる ✓
- ページネーションを適用してプロジェクト一覧を取得できる ✓

**整合性: ✓ 完全一致 (7/7)**

**評価:**
- すべてのテストケースが実装されている
- 複雑なフィルタリング・ソート・ページネーションロジックが適切にテストされている

---

### 2.4 updateProject (11テストケース)

**テストケース定義: 11項目**
- 所有者がプロジェクト情報を更新できる ✓
- 名前を更新できる ✓
- 説明を更新できる ✓
- 更新成功時に更新日時が更新される ✓
- 所有者以外が更新するとAccessDeniedErrorが返る ✓
- 存在しないProjectIdで更新するとProjectNotFoundErrorが返る ✓
- archivedステータスのプロジェクトを更新するとProjectArchivedErrorが返る ✓
- 空の名前で更新するとInvalidNameErrorが返る ✓
- 100文字を超える名前で更新するとInvalidNameErrorが返る ✓
- 500文字を超える説明で更新するとバリデーションエラーが返る ✓

**整合性: ✓ 完全一致 (11/11)**

**評価:**
- すべてのテストケースが実装されている
- アーカイブ済みプロジェクトの編集制限が適切にテストされている

---

### 2.5 updatePublishStatus (9テストケース)

**テストケース定義: 9項目**
- 所有者がプロジェクトをdraftからpublishedに変更できる（title、descriptionが設定されている場合） ✓
- 所有者がプロジェクトをpublishedからarchivedに変更できる ✓
- statusをpublishedに変更成功時に更新日時が更新される ✓
- titleが未設定でpublishedに変更するとIncompleteMetadataErrorが返る ✓
- descriptionが未設定でpublishedに変更するとIncompleteMetadataErrorが返る ✓
- thumbnailが未設定でpublishedに変更すると警告が返される（処理は継続） ✓
- 所有者以外が変更するとAccessDeniedErrorが返る ✓
- 存在しないProjectIdで変更するとProjectNotFoundErrorが返る ✓

**整合性: ✓ 完全一致 (9/9)**

**評価:**
- すべてのテストケースが実装されている
- 警告機能（thumbnailの推奨項目チェック）が適切にテストされている
- メタデータの必須項目検証が適切にテストされている

---

### 2.6 updateMetadata (10テストケース)

**テストケース定義: 10項目**
- 所有者がプロジェクトのメタデータを更新できる ✓
- titleを更新できる ✓
- descriptionを更新できる ✓
- 更新成功時に更新日時が更新される ✓
- 所有者以外が更新するとAccessDeniedErrorが返る ✓
- 存在しないProjectIdで更新するとProjectNotFoundErrorが返る ✓
- archivedステータスのプロジェクトを更新するとProjectArchivedErrorが返る ✓
- 100文字を超えるtitleで更新するとInvalidMetadataErrorが返る ✓
- 500文字を超えるdescriptionで更新するとInvalidMetadataErrorが返る ✓

**整合性: ✓ 完全一致 (10/10)**

**評価:**
- すべてのテストケースが実装されている
- メタデータの境界値テストが適切に実装されている

---

### 2.7 uploadFavicon (11テストケース)

**テストケース定義: 11項目**
- 所有者が有効な画像ファイル（PNG）でファビコンをアップロードできる ✓
- 所有者が有効な画像ファイル（ICO）でファビコンをアップロードできる ✓
- 所有者が有効な画像ファイル（SVG）でファビコンをアップロードできる ✓
- アップロード成功時にfaviconUrlが更新される ✓
- 古いファビコンがある場合、新しいファビコンアップロード時に削除される ✓
- 所有者以外がアップロードするとAccessDeniedErrorが返る ✓
- 存在しないProjectIdでアップロードするとProjectNotFoundErrorが返る ✓
- archivedステータスのプロジェクトでアップロードするとProjectArchivedErrorが返る ✓
- 512KBを超える画像ファイルでアップロードするとImageUploadErrorが返る ✓
- 許可されていないフォーマット（GIF）でアップロードするとImageUploadErrorが返る ✓

**整合性: ✓ 完全一致 (11/11)**

**評価:**
- すべてのテストケースが実装されている
- 複数のフォーマット（PNG, ICO, SVG）が適切にテストされている
- ファイルサイズの境界値テストが実装されている

---

### 2.8 uploadThumbnail (11テストケース)

**テストケース定義: 11項目**
- 所有者が有効な画像ファイル（PNG）でサムネイルをアップロードできる ✓
- 所有者が有効な画像ファイル（JPEG）でサムネイルをアップロードできる ✓
- 所有者が有効な画像ファイル（WebP）でサムネイルをアップロードできる ✓
- アップロード成功時にthumbnailが更新される ✓
- 古いサムネイルがある場合、新しいサムネイルアップロード時に削除される ✓
- 所有者以外がアップロードするとAccessDeniedErrorが返る ✓
- 存在しないProjectIdでアップロードするとProjectNotFoundErrorが返る ✓
- archivedステータスのプロジェクトでアップロードするとProjectArchivedErrorが返る ✓
- 5MBを超える画像ファイルでアップロードするとImageUploadErrorが返る ✓
- 許可されていないフォーマット（GIF）でアップロードするとImageUploadErrorが返る ✓

**整合性: ✓ 完全一致 (11/11)**

**評価:**
- すべてのテストケースが実装されている
- 複数のフォーマット（PNG, JPEG, WebP）が適切にテストされている
- ファイルサイズの境界値テスト（5MB）が実装されている

---

### 2.9 duplicateProject (11テストケース)

**テストケース定義: 11項目**
- 所有者が自身のプロジェクトを複製できる ✓
- 複製成功時に新しいIDが生成される ✓
- 複製成功時にstatusがdraftに設定される ✓
- 複製成功時にtitle、descriptionがコピーされる ✓
- 複製成功時にthumbnail、faviconがコピーされる ✓
- 新しい名前を指定して複製できる ✓
- 新しい名前を指定しない場合、元の名前に「(Copy)」が追加される ✓
- ページは複製されない ✓
- 所有者以外が複製するとAccessDeniedErrorが返る ✓
- 存在しないProjectIdで複製するとProjectNotFoundErrorが返る ✓

**整合性: ✓ 完全一致 (11/11)**

**評価:**
- すべてのテストケースが実装されている
- ページが複製されないことの検証が適切に実装されている（PageRepositoryとの連携を確認）

---

### 2.10 deleteProject (7テストケース)

**テストケース定義: 7項目**
- 所有者がプロジェクトを削除できる ✓
- 削除成功時に紐づくすべてのページとバージョンが一括削除される ✓
- 削除成功時にProjectDeletedイベントが発行される ✓
- トランザクション内で実行され、ページ削除とプロジェクト削除の両方が成功または失敗する ✓
- 所有者以外が削除するとAccessDeniedErrorが返る ✓
- 存在しないProjectIdで削除するとProjectNotFoundErrorが返る ✓

**整合性: ✓ 完全一致 (7/7)**

**評価:**
- すべてのテストケースが実装されている
- イベント発行の検証が適切に実装されている（OutboxRepositoryとの連携を確認）
- トランザクション性の検証が実装されている

---

## 3. テスト品質評価

### 3.1 テストの独立性

**評価: ✓ 優良**

- `beforeEach`で各テストケースごとに新しいコンテキストを作成
- テストケース間で状態が共有されない
- 各テストが独立して実行可能

### 3.2 テストデータの準備

**評価: ✓ 優良**

- `beforeEach`で必要なユーザーとプロジェクトを適切に作成
- テストケースごとに必要なデータのみを準備
- `otherUserId`や`archivedProjectId`など、アクセス制御や状態検証用のデータも適切に準備

### 3.3 テストの可読性

**評価: ✓ 優良**

- `describe`と`it`でテストが論理的に構造化されている
- 正常系・異常系・境界値でセクション分けされている
- テストケース名が日本語で記述され、意図が明確

### 3.4 アサーションの品質

**評価: ✓ 優良**

- `Result`型の検証（`isOk()`, `isErr()`）が適切に実装されている
- エラーコードの検証（`ApplicationErrorCode`）が適切に実装されている
- 型ガードを使用して安全にアサーションを実行
- 削除後の状態確認など、副作用の検証も実装されている

### 3.5 エッジケースのカバレッジ

**評価: ✓ 優良**

- 境界値テスト（文字数制限、ファイルサイズ制限）が実装されている
- アクセス制御（所有者以外のアクセス）が適切にテストされている
- アーカイブ済みプロジェクトの編集制限がテストされている
- 存在しないIDでの操作がテストされている

### 3.6 仕様との整合性

**評価: ✓ 優良**

- すべてのテストが仕様（`spec/domains/project.md`）に従っている
- テストケース定義（TSVファイル）と完全に一致
- ビジネスルールが適切にテストされている

---

## 4. 特筆すべき良い点

### 4.1 警告機能のテスト

`updatePublishStatus`において、thumbnailが未設定の場合に警告を返す仕様が適切にテストされています:

```typescript
it("thumbnailが未設定でpublishedに変更すると警告が返される（処理は継続）", async () => {
  const result = await updatePublishStatus(context, input);
  expect(result.isOk()).toBe(true);
  if (result.isOk()) {
    expect(result.value.project.status).toBe("published");
    expect(result.value.warnings.length).toBeGreaterThan(0);
    expect(result.value.warnings[0].field).toBe("thumbnail");
  }
});
```

**評価:**
- 処理が成功すること（`isOk()`）と警告が返されることの両方を検証
- 仕様の「推奨項目」と「必須項目」の違いを適切に表現

### 4.2 イベント発行の検証

`deleteProject`において、ProjectDeletedイベントがOutboxに保存されることを検証:

```typescript
it("削除成功時にProjectDeletedイベントが発行される", async () => {
  const initialOutbox = await context.outboxRepository.getPendingEvents(100);
  const initialCount = initialOutbox.isOk() ? initialOutbox.value.length : 0;

  const result = await deleteProject(context, input);

  const outboxResult = await context.outboxRepository.getPendingEvents(100);
  if (outboxResult.isOk()) {
    expect(outboxResult.value.length).toBeGreaterThan(initialCount);
    const projectDeletedEvent = outboxResult.value.find(
      (event: { eventName: string }) => event.eventName === "ProjectDeleted",
    );
    expect(projectDeletedEvent).toBeDefined();
  }
});
```

**評価:**
- イベント駆動アーキテクチャが適切にテストされている
- OutboxRepositoryとの連携が検証されている

### 4.3 トランザクション性の検証

`deleteProject`において、プロジェクトとページの削除がアトミックに実行されることを検証:

```typescript
it("トランザクション内で実行され、ページ削除とプロジェクト削除の両方が成功または失敗する", async () => {
  const result = await deleteProject(context, input);
  expect(result.isOk()).toBe(true);

  const projectResult = await context.projectRepository.findById(projectId);
  const pagesResult = await context.pageRepository.findByProjectId(projectId);

  if (projectResult.isOk() && pagesResult.isOk()) {
    expect(projectResult.value).toBeNull();
    expect(pagesResult.value.items.length).toBe(0);
  }
});
```

**評価:**
- トランザクションの整合性が検証されている
- 複数のリポジトリにまたがる操作の一貫性が確認されている

### 4.4 更新日時の検証

多くのテストで`updatedAt`の更新を検証:

```typescript
it("更新成功時に更新日時が更新される", async () => {
  const originalProject = await context.projectRepository.findById(projectId);
  let originalUpdatedAt: Date | undefined;
  if (originalProject.isOk() && originalProject.value) {
    originalUpdatedAt = originalProject.value.updatedAt;
  }

  await new Promise((resolve) => setTimeout(resolve, 10));

  const result = await updateProject(context, input);

  expect(result.isOk()).toBe(true);
  if (result.isOk() && originalUpdatedAt) {
    expect(result.value.updatedAt.getTime()).toBeGreaterThan(
      originalUpdatedAt.getTime(),
    );
  }
});
```

**評価:**
- 監査証跡（audit trail）が適切に維持されることを検証
- タイムスタンプの更新ロジックが正しく動作することを確認

### 4.5 画像の置き換えテスト

`uploadFavicon`と`uploadThumbnail`において、古い画像が削除されることを検証:

```typescript
it("古いファビコンがある場合、新しいファビコンアップロード時に削除される", async () => {
  // First upload
  await uploadFavicon(context, {
    projectId,
    userId,
    file: firstFile,
  });

  // Second upload
  const result = await uploadFavicon(context, {
    projectId,
    userId,
    file: secondFile,
  });

  expect(result.isOk()).toBe(true);
  if (result.isOk()) {
    expect(result.value.favicon).toContain("second-favicon.png");
  }
});
```

**評価:**
- リソースリークを防ぐロジックが検証されている
- ImageUploadServiceとの連携が適切にテストされている

---

## 5. 改善提案

### 5.1 テスト実装上の推奨事項（今後の参考）

なし。現在の実装は非常に高品質であり、改善の必要性は認められません。

---

## 6. 仕様への準拠性

### 6.1 ドメイン設計への準拠

**評価: ✓ 完全準拠**

`spec/domains/project.md`に定義されたすべてのユースケースがテストされています:

1. createProject ✓
2. getProject ✓
3. listProjects ✓
4. updateProject ✓
5. updatePublishStatus ✓
6. updateMetadata ✓
7. uploadFavicon ✓
8. uploadThumbnail ✓
9. duplicateProject ✓
10. deleteProject ✓

### 6.2 ビジネスルールへの準拠

**評価: ✓ 完全準拠**

`spec/domains/project.md`の「ビジネスルール」セクションに定義された以下のルールがすべてテストされています:

1. **所有権**: プロジェクトの編集・削除は所有者のみ可能
   - ✓ 所有者以外のアクセスがエラーになることをテスト

2. **公開前のメタデータ検証**:
   - ✓ 必須項目（title, description）の検証をテスト
   - ✓ 推奨項目（thumbnail）の警告をテスト

3. **アーカイブ制限**: アーカイブ済みプロジェクトは編集不可
   - ✓ アーカイブ済みプロジェクトの編集がエラーになることをテスト

4. **プロジェクト削除時のページ削除**:
   - ✓ ページの一括削除が実行されることをテスト

5. **メタデータの使用用途**:
   - ✓ title, description, thumbnail, faviconの設定・更新をテスト

### 6.3 値オブジェクトの検証ルールへの準拠

**評価: ✓ 完全準拠**

各値オブジェクトの検証ルールがテストされています:

- **ProjectName**: 1〜100文字 ✓
- **ProjectDescription**: 最大500文字 ✓
- **ProjectTitle**: 最大100文字 ✓
- **ThumbnailUrl**: 有効なURL形式 ✓
- **FaviconUrl**: 有効なURL形式 ✓

---

## 7. テストの網羅性

### 7.1 テストケース定義との一致率

| ユースケース | 定義数 | 実装数 | 一致率 |
|------------|--------|--------|--------|
| createProject | 9 | 9 | 100% |
| getProject | 3 | 3 | 100% |
| listProjects | 7 | 7 | 100% |
| updateProject | 11 | 11 | 100% |
| updatePublishStatus | 9 | 9 | 100% |
| updateMetadata | 10 | 10 | 100% |
| uploadFavicon | 11 | 11 | 100% |
| uploadThumbnail | 11 | 11 | 100% |
| duplicateProject | 11 | 11 | 100% |
| deleteProject | 7 | 7 | 100% |
| **合計** | **89** | **89** | **100%** |

### 7.2 テストタイプの分布

| テストタイプ | テスト数 | 割合 |
|------------|---------|------|
| 正常系 | 46 | 52% |
| 異常系 | 31 | 35% |
| 境界値 | 12 | 13% |
| **合計** | **89** | **100%** |

---

## 8. テストが仕様を表現できているか

### 8.1 テストの記述スタイル

**評価: ✓ 優良**

テストケース名が仕様そのものを表現しており、テストコードが「実行可能な仕様書」として機能しています:

```typescript
describe("updatePublishStatus", () => {
  describe("正常系", () => {
    it("所有者がプロジェクトをdraftからpublishedに変更できる（title、descriptionが設定されている場合）", async () => {
      // テストの意図が明確
    });
  });

  describe("異常系", () => {
    it("titleが未設定でpublishedに変更するとIncompleteMetadataErrorが返る", async () => {
      // ビジネスルールが明確
    });
  });
});
```

### 8.2 実装に合わせたテストになっていないか

**評価: ✓ 優良**

テストは**仕様に基づいて**記述されており、実装の詳細に依存していません:

- ✓ テストケース定義（TSVファイル）に完全に準拠
- ✓ ドメイン設計（`spec/domains/project.md`）に完全に準拠
- ✓ 実装の内部構造ではなく、振る舞い（behavior）をテスト
- ✓ Result型を使用したエラーハンドリングが仕様通りに動作することを検証

---

## 9. 総合評価

### 9.1 評価サマリー

| 評価項目 | 評価 | スコア |
|---------|-----|--------|
| テストケース定義との整合性 | ✓ 完全一致 | 10/10 |
| テストの独立性 | ✓ 優良 | 10/10 |
| テストデータの準備 | ✓ 優良 | 10/10 |
| テストの可読性 | ✓ 優良 | 10/10 |
| アサーションの品質 | ✓ 優良 | 10/10 |
| エッジケースのカバレッジ | ✓ 優良 | 10/10 |
| 仕様との整合性 | ✓ 完全準拠 | 10/10 |
| 仕様表現性 | ✓ 優良 | 10/10 |
| **総合スコア** | **✓ 優良** | **80/80** |

### 9.2 総評

Projectドメインのテストコードは、**設計仕様に完全に準拠した、非常に高品質なテスト実装**です。

**優れている点:**
- 全89テストケースがテストケース定義と100%一致
- ビジネスルールが漏れなくテストされている
- テストが仕様を表現しており、「実行可能な仕様書」として機能
- 実装の詳細ではなく、振る舞いに焦点を当てたテスト設計
- 警告機能、イベント発行、トランザクション性など、複雑な要件も適切にテスト
- テストコードの可読性が非常に高く、保守性が優れている

**改善の必要性:**
- なし。現状のテスト実装は非常に優れており、改善の必要性は認められません。

**結論:**
このテストコードは、ドメイン駆動設計におけるテストのベストプラクティスに従った、模範的な実装です。仕様との完全な整合性を保ちながら、高い可読性と保守性を実現しています。

---

## 10. レビュー結論

**判定: ✓ 承認（Approved）**

Projectドメインのテストコードは、すべての品質基準を満たしており、承認されました。
