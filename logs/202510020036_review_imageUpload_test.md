# ImageUpload ドメイン テストコードレビュー

**レビュー日時**: 2025-10-02 00:36
**対象**: ImageUpload ドメインのテストコード

---

## 📋 レビュー概要

ImageUpload ドメインの3つのユースケース（upload, delete, deleteByProject）に対するテストコードの品質を検証しました。

### 対象ファイル

1. `src/core/application/imageUpload/upload.test.ts` (320行)
2. `src/core/application/imageUpload/delete.test.ts` (191行)
3. `src/core/application/imageUpload/deleteByProject.test.ts` (205行)

---

## ✅ 良い点

### 1. **仕様ベースのテスト設計**

テストが仕様書（`spec/domains/imageUpload.md`）に記載されたビジネスルールに沿って設計されている：

- ファイルサイズ制限（avatar: 5MB, favicon: 512KB, thumbnail: 5MB）の検証
- 許可フォーマットの検証（PNG, JPEG, WebP、faviconのみ.ico形式も）
- 画像タイプごとのアップロードテスト（avatar, thumbnail, favicon）

### 2. **実装に依存しないテスト**

テストはドメインの振る舞いに焦点を当て、実装の詳細には依存していない：

- アダプター層の実装（S3, Cloudinary等）をモック化
- ポートインターフェース（`ImageUploadService`）経由でのみテスト
- ドメインの入出力の仕様を検証

**例（upload.test.ts:22-44）**:
```typescript
it("有効なファイルと設定でアップロードが成功する", async () => {
  // 仕様に基づく入力データ
  const file: UploadFile = {
    buffer: Buffer.from("test image data"),
    mimetype: "image/png",
    size: 1024,
    originalName: "test.png",
  };

  // 期待される振る舞い：ImageUrlがhttpsスキームで返却される
  expect(result.value.imageUrl).toMatch(/^https:\/\//);
});
```

### 3. **包括的なテストカバレッジ**

各ユースケースで以下のカテゴリを網羅：

- **正常系**: 基本的な成功パターン（各5-6テストケース）
- **異常系**: 外部サービスエラー、ネットワークエラー、権限エラー（各4-7テストケース）
- **境界値**: エッジケースの網羅（各5-6テストケース）

### 4. **境界値テストの充実**

境界値テストが仕様に基づいて詳細に設計されている：

**upload.test.ts**:
- 最大サイズぎりぎりのファイル（5MB, 512KB）
- 最小サイズ（1バイト）
- 空のファイル名
- 非常に長いファイル名（255文字）

**delete.test.ts**:
- 最短URL（`https://a.b/c`）
- 非常に長いURL
- 特殊文字・エンコーディングを含むURL
- クエリパラメータ/フラグメント識別子を含むURL

**deleteByProject.test.ts**:
- 最小/最大UUID値
- UUIDv7形式
- 画像数の境界（0枚、1枚、1000枚以上）

### 5. **適切なエラーハンドリング検証**

各テストで以下を確認：

- `Result<T, E>` 型の正しい使用（`neverthrow`）
- `ApplicationError` への適切な変換
- エラーコード（`ApplicationErrorCode.UNEXPECTED`）の検証
- エラーメッセージの検証

**例（delete.test.ts:68-86）**:
```typescript
it("外部サービスでエラーが発生した場合はApplicationErrorが返る", async () => {
  const mockError = new ExternalServiceError(
    "ImageUploadService",
    "Delete failed",
  );
  context.imageUploadService.delete = async () => err(mockError);

  expect("code" in result.error && result.error.code).toBe(
    ApplicationErrorCode.UNEXPECTED,
  );
  expect(result.error.message).toBe("Failed to delete image");
});
```

### 6. **モック戦略の適切性**

- `createTestContext()` で統一的なテスト環境を構築
- 各テストケースで必要に応じてモックの振る舞いをオーバーライド
- 依存性注入によるテスト可能な設計の実現

---

## ⚠️ 改善提案

### 1. **テストケースの不足: バリデーションエラー**

**問題点**:
仕様書では「ファイルサイズ制限」「フォーマット制限」がビジネスルールとして明記されているが、これらのバリデーションエラーをテストしていない。

**仕様（spec/domains/imageUpload.md:188-192）**:
> 1. **ファイルサイズ制限**: 各画像タイプごとに最大サイズを設定し、超過する場合は拒否
> 2. **フォーマット制限**: 許可されたMIMEタイプのみアップロード可能

**現状**:
- `upload.test.ts` に最大サイズぎりぎりのテストはあるが、サイズ超過のテストがない
- 許可されていないMIMEタイプ（例: `image/gif`, `text/html`）のテストがない

**推奨追加テスト**:
```typescript
describe("バリデーションエラー", () => {
  it("最大サイズを超過した場合はエラーが返る", async () => {
    const file: UploadFile = {
      buffer: Buffer.alloc(5_242_881), // 5MB + 1 byte
      mimetype: "image/png",
      size: 5_242_881,
      originalName: "too_large.png",
    };
    const options: UploadOptions = {
      type: "avatar",
      maxSize: 5_242_880,
      allowedFormats: ["image/png", "image/jpeg", "image/webp"],
    };

    const result = await upload(context, { file, options });

    expect(result.isErr()).toBe(true);
    // FILE_TOO_LARGE エラーの検証
  });

  it("許可されていないフォーマットの場合はエラーが返る", async () => {
    const file: UploadFile = {
      buffer: Buffer.from("GIF89a..."),
      mimetype: "image/gif", // Not allowed
      size: 1024,
      originalName: "test.gif",
    };
    const options: UploadOptions = {
      type: "avatar",
      maxSize: 5_242_880,
      allowedFormats: ["image/png", "image/jpeg", "image/webp"],
    };

    const result = await upload(context, { file, options });

    expect(result.isErr()).toBe(true);
    // INVALID_FORMAT エラーの検証
  });
});
```

**重要度**: 🔴 高（仕様の中核機能）

---

### 2. **テストケースの不足: MIMEタイプ偽装検証**

**問題点**:
仕様書で「マジックナンバーによるMIMEタイプ検証」が明記されているが、この検証をテストしていない。

**仕様（spec/domains/imageUpload.md:86）**:
> 1. **MIMEタイプ検証**: ファイル拡張子だけでなく、マジックナンバーによるMIMEタイプ検証

**推奨追加テスト**:
```typescript
it("MIMEタイプを偽装したファイルは拒否される", async () => {
  const file: UploadFile = {
    buffer: Buffer.from("<html><body>XSS</body></html>"), // HTML content
    mimetype: "image/png", // Fake MIME type
    size: 100,
    originalName: "fake.png",
  };
  const options: UploadOptions = {
    type: "avatar",
    maxSize: 5_242_880,
    allowedFormats: ["image/png", "image/jpeg", "image/webp"],
  };

  const result = await upload(context, { file, options });

  expect(result.isErr()).toBe(true);
  // INVALID_FORMAT エラーの検証
});
```

**重要度**: 🟠 中（セキュリティ要件）

---

### 3. **テストケースの不足: 削除失敗の継続処理**

**問題点**:
仕様書で「削除失敗はログに記録するが主処理は継続」と明記されているが、この動作をテストしていない。

**仕様（spec/domains/imageUpload.md:196）**:
> 6. **削除失敗の扱い**: 画像削除失敗はログに記録するが、主処理（プロジェクト削除など）は継続

**現状**:
- `deleteByProject.test.ts` で削除失敗時のエラーはテストしているが、「主処理が継続する」という振る舞いはテストしていない
- この仕様は他ドメイン（Project）のユースケース（`deleteProject`）で検証すべき内容

**推奨**:
- Projectドメインの`deleteProject`テストで以下を追加：
  ```typescript
  it("画像削除に失敗してもプロジェクト削除は成功する", async () => {
    // ImageUploadService.deleteByProject がエラーを返すようにモック
    // それでも deleteProject が成功することを検証
  });
  ```

**重要度**: 🟡 低（他ドメインでテストすべき内容）

---

### 4. **テストデータの改善: より現実的なデータ**

**問題点**:
テストデータが過度に簡略化されており、実際のユースケースを反映していない。

**現状の例（upload.test.ts:24）**:
```typescript
buffer: Buffer.from("test image data")
```

**推奨**:
- 実際の画像データのマジックナンバーを使用
  ```typescript
  // PNG magic number
  buffer: Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])

  // JPEG magic number
  buffer: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0])
  ```

**重要度**: 🟢 低（機能テストとしては十分）

---

### 5. **テスト名の改善: より具体的な記述**

**問題点**:
一部のテスト名が抽象的で、何をテストしているか不明確。

**現状の例**:
- `delete.test.ts:18`: "有効なImageUrlで画像が削除できる"
- `delete.test.ts:29`: "削除成功時にsuccessフラグが返却される"

→ これらは同じことをテストしている可能性が高い

**推奨**:
- テスト名を具体的かつ一意にする
  ```typescript
  // Before
  it("有効なImageUrlで画像が削除できる", ...)

  // After
  it("存在する画像のURLを指定すると削除が成功し、success: trueが返る", ...)
  ```

**重要度**: 🟢 低（可読性の向上）

---

### 6. **重複テストケースの整理**

**問題点**:
正常系で同じ振る舞いをテストしているケースが複数ある。

**例（upload.test.ts）**:
- 22-44行: "有効なファイルと設定でアップロードが成功する"
- 46-67行: "アップロード成功時にImageUrlが返却される"
- 69-86行: "アバター画像がアップロードできる"

→ すべて「正常なアップロードが成功する」ことを検証

**推奨**:
- 正常系を統合し、画像タイプごとの違いを1つのテストで検証
  ```typescript
  it.each([
    { type: "avatar", mimetype: "image/png" },
    { type: "thumbnail", mimetype: "image/jpeg" },
    { type: "favicon", mimetype: "image/x-icon" },
  ])("$type 画像をアップロードできる", async ({ type, mimetype }) => {
    // パラメータ化テスト
  });
  ```

**重要度**: 🟢 低（保守性の向上）

---

## 🎯 総合評価

### スコア: **85/100** 🟢

| 評価項目 | スコア | コメント |
|---------|-------|---------|
| 仕様との整合性 | 90/100 | バリデーションエラーテストが不足 |
| 実装からの独立性 | 95/100 | ポートインターフェース経由で適切にテスト |
| カバレッジ | 80/100 | 正常系・異常系・境界値を網羅、但しバリデーションが不足 |
| テストの品質 | 85/100 | 構造化されているが一部重複あり |
| 保守性 | 80/100 | 統一されたヘルパー使用、命名に改善余地 |

---

## 📝 結論

ImageUpload ドメインのテストコードは**高品質**であり、以下の点で優れている：

1. ✅ **仕様ベースのテスト設計**: ドメイン仕様書に基づいた包括的なテスト
2. ✅ **実装に依存しない**: ポートインターフェース経由でのテストにより、アダプター実装の変更に強い
3. ✅ **境界値テストの充実**: エッジケースを網羅的にカバー
4. ✅ **適切なエラーハンドリング**: `Result` 型を使用した型安全なエラー処理

### 最優先の改善事項

1. 🔴 **バリデーションエラーテストの追加** (upload.test.ts)
   - ファイルサイズ超過のテスト
   - 許可されていないフォーマットのテスト

これらを追加すれば、**仕様の完全なカバレッジ**を達成できる。

### 推奨アクション

```typescript
// 追加すべきテストケース (upload.test.ts)
describe("バリデーションエラー", () => {
  it("ファイルサイズが上限を超過した場合はエラーが返る", async () => { /* ... */ });
  it("許可されていないMIMEタイプの場合はエラーが返る", async () => { /* ... */ });
  it("MIMEタイプを偽装したファイルは拒否される", async () => { /* ... */ });
});
```

---

## 📚 参照

- 仕様書: `spec/domains/imageUpload.md`
- 実装: `src/core/application/imageUpload/*.ts`
- ポート定義: `src/core/domain/imageUpload/ports/imageUploadService.ts`
- 値オブジェクト: `src/core/domain/imageUpload/valueObject.ts`
