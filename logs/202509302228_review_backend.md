# バックエンドコードレビュー

**日時**: 2025-09-30 22:28
**対象**: 全ドメイン実装
**責任範囲**: バックエンドのコードレビュー

## 総評

実装は全体的に設計仕様に従っており、Hexagonal Architecture、DDD、Result型によるエラーハンドリング、Outboxパターンによるイベント処理が適切に実装されている。

### 実装完了状況

- **User Domain**: ✅ 完全実装
- **Event Domain**: ⚠️ 実装済みだが重要な問題あり
- **ImageUpload Domain**: ⚠️ 実装済みだが形式検証に問題あり
- **Component Domain**: ✅ 完全実装
- **Project Domain**: ⚠️ 実装済みだが型安全性の問題あり
- **Page Domain**: ⚠️ 実装済みだがバリデーションに問題あり

---

## Critical Issues (必須対応)

### Event Domain

#### 1. EventOutboxエンティティにcreatedAtフィールドが欠落

**ファイル**: `src/core/domain/event/entity.ts:18-25`

**問題**: データベーススキーマ(spec/database.md:90)で定義されている`createdAt`フィールドがエンティティに存在しない。

**影響**: データベースとドメインモデルの不整合。

**対応**: EventOutboxエンティティに`createdAt: Date`フィールドを追加し、スキーマとreconstruct関数を更新する。

#### 2. occurredOnの未来日時バリデーションが欠落

**ファイル**: `src/core/domain/event/entity.ts:32`

**問題**: 仕様(spec/domains/event.md:50)では「occurredOnは未来の日時不可」と定義されているが、eventOutboxSchemaでバリデーションが実装されていない。

**影響**: 不正なイベントデータの永続化が可能。

**対応**:
```typescript
occurredOn: z.date().refine(
  (date) => date <= new Date(),
  "occurredOn cannot be a future date"
)
```

### ImageUpload Domain

#### 3. Faviconの許可形式が仕様と不一致

**ファイル**: `src/core/domain/imageUpload/valueObject.ts:47`

**問題**:
- 仕様にない`image/svg+xml`が含まれている
- 仕様で許可されている`image/jpeg`と`image/webp`が欠落している

**影響**: 不正な形式の受け入れ、正規の形式の拒否。

**対応**: Faviconの許可形式を以下に修正:
```typescript
const faviconAllowedFormats = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;
```

### Page Domain

#### 4. PageTitleのバリデーションが不正

**ファイル**: `src/core/domain/page/valueObject.ts:45`

**問題**: 仕様では「最大100文字、nullの場合はプロジェクトのtitleを使用」だが、`.min(1)`により必須かつ空文字列不可になっている。

**影響**: nullableなメタデータが必須になり、仕様違反。

**対応**:
```typescript
export const pageTitleSchema = z.string().max(100).brand<"PageTitle">();
```

#### 5. PageDescriptionのバリデーションが不正

**ファイル**: `src/core/domain/page/valueObject.ts:49-53`

**問題**: 仕様では「最大500文字、nullの場合はプロジェクトのdescriptionを使用」だが、`.min(1)`により必須かつ空文字列不可になっている。

**影響**: nullableなメタデータが必須になり、仕様違反。

**対応**:
```typescript
export const pageDescriptionSchema = z.string().max(500).brand<"PageDescription">();
```

---

## High Priority Issues (優先対応)

### Event Domain

#### 6. processedAtの日時制約バリデーションが欠落

**ファイル**: `src/core/domain/event/entity.ts:33`

**問題**: 仕様(spec/database.md:101)では「processedAtはoccurredOn以降の日時」と定義されているが、バリデーションが実装されていない。

**対応**:
```typescript
.refine(
  (data) => !data.processedAt || data.processedAt >= data.occurredOn,
  "processedAt must be after or equal to occurredOn"
)
```

#### 7. DomainEventのpayload型が不安全

**ファイル**: `src/core/event/index.ts:7`

**問題**: DomainEventインターフェースがジェネリック型`T`を使用しているが、OutboxRepositoryでは`Record<string, unknown>`へのキャストが必要になっている(src/core/adapters/drizzlePglite/outboxRepository.ts:26-32)。

**影響**: 型安全性の低下、実装の複雑化。

**対応**: DomainEventインターフェースのpayloadを`Record<string, unknown>`に統一するか、適切な制約を追加する。

#### 8. OutboxRecordにcreatedAtフィールドが欠落

**ファイル**: `src/core/domain/event/ports/outboxRepository.ts:5-12`

**問題**: データベーススキーマに存在する`createdAt`フィールドがOutboxRecordインターフェースに存在しない。

**対応**: OutboxRecordインターフェースに`createdAt: Date`を追加。

### Component Domain

#### 9. サムネイル削除がfire-and-forget

**ファイル**: `src/core/application/component/uploadThumbnail.ts:114-120`

**問題**: 古いサムネイル削除が失敗してもエラーハンドリングされず、孤立した画像が残る可能性がある。

**影響**: ストレージの無駄な使用。

**対応**: 削除失敗をログに記録するか、クリーンアップジョブを実装する。

### Project Domain

#### 10. ImageUploadServiceにdeleteByProjectメソッドが未定義の可能性

**ファイル**: `src/core/application/project/deleteProject.ts:92-96`

**問題**: `context.imageUploadService.deleteByProject(input.projectId)`を呼び出しているが、このメソッドが仕様やポートインターフェースに明示的に定義されているか確認が必要。

**対応**: ImageUploadServiceポートインターフェースに`deleteByProject`メソッドが定義されているか確認し、なければ追加する。

#### 11. Faviconアップロード時の型キャストが不安全

**ファイル**: `src/core/application/project/uploadFavicon.ts:87`

**問題**: `const faviconUrl = imageUrl as unknown as FaviconUrl`という二重キャストが使用されており、ImageUrlがFaviconUrlの要件(.ico, .png, .svg拡張子)を満たすか検証されていない。

**影響**: 型安全性の低下、実行時エラーの可能性。

**対応**: thumbnailアップロードと同様に、faviconUrlSchemaでバリデーションしてからキャストする。

### Page Domain

#### 12. VersionNumber生成時にバリデーションをバイパス

**ファイル**: `src/core/application/page/restorePageVersion.ts:114-115`

**問題**: `((latestVersionResult.value ?? 0) + 1) as VersionNumber`というキャストでVersionNumberバリデーションをバイパスしている。

**影響**: 型安全性の低下。

**対応**: `createVersionNumber()`関数を使用して適切にバリデーションする。

---

## Missing Implementations (未実装機能)

### Event Domain

#### 13. イベントハンドラーの実装例がない

**問題**: 仕様(spec/domains/event.md:158-241)ではイベントハンドラーの実装が説明されているが、実装例やドキュメントが存在しない。

**対応**: イベントハンドラーの実装例とベストプラクティスをドキュメント化する。

#### 14. イベントプロセッサーの常駐プロセスが未実装

**問題**: 仕様(spec/domains/event.md:162-186)では継続的にイベントをポーリング・処理するプロセッサーが説明されているが、`processEvents`関数は単発実行のみ対応(src/core/application/event/processEvents.ts)。

**対応**: 長時間実行ワーカープロセスまたはスケジュールジョブを実装する。

#### 15. イベントハンドラーのべき等性ガイダンスがない

**問題**: 仕様(spec/domains/event.md:207)ではべき等性が強調されているが、実装支援ユーティリティや例が提供されていない。

**対応**: べき等なイベントハンドラーの実装パターンとユーティリティを提供する。

---

## 注意事項

### 仕様の誤り・不整合

1. **Page Domain仕様のuse case番号重複**: spec/domains/page.mdで複数のuse caseが番号「8」で定義されている(473行目、510行目、549行目)。
2. **Component Domainのarchived状態チェック**: 実装では`saveComponentVersion`と`restoreComponentVersion`で適切にarchived状態をチェックしているが、仕様には明記されていない。仕様を更新すべき。

---

## 推奨事項

1. **Critical Issuesを最優先で修正**する(特にEvent DomainとPage Domainのバリデーション)
2. **High Priority Issuesは次回のイテレーションで対応**する
3. **Missing Implementationsは機能要件に応じて優先順位を決定**する
4. **型安全性を向上**させるため、`as unknown as Type`のような二重キャストを避ける
5. **仕様書の誤り・不整合を修正**し、実装との整合性を保つ