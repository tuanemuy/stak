# Low優先度問題の修正

**日時**: 2025-09-30 21:37
**対象**: レビューで指摘されたLow優先度の問題（Schema での TEXT 型使用）

---

## 修正完了項目

### 1. Adapter Layer - Schema での UUID 型使用

#### 1.1 問題の分析
- **ファイル**: `src/core/adapters/drizzlePglite/schema.ts`
- **問題**: データベース仕様では UUID 型を使用すべきだが、全ての ID カラムで `text()` を使用している
- **影響**:
  - 型安全性: text() では任意の文字列を受け入れてしまう
  - パフォーマンス: UUID 型の方がインデックス検索が高速
  - データ整合性: UUID 型はフォーマット検証を提供

#### 1.2 PGlite の UUID 型サポート調査
- **Drizzle ORM**: `drizzle-orm/pg-core` モジュールで `uuid()` 型をサポート
- **PGlite**: PostgreSQL 互換のため UUID 型を完全サポート
- **結論**: UUID 型の使用に技術的な制約なし

#### 1.3 修正内容

**import に uuid を追加**:
```typescript
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,  // 追加
  varchar,
} from "drizzle-orm/pg-core";
```

**全テーブルの ID カラムを UUID 型に変更**:

1. **users テーブル**:
   - `id: text("id")` → `id: uuid("id")`

2. **password_reset_tokens テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - `userId: text("user_id")` → `userId: uuid("user_id")`

3. **components テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - `ownerId: text("owner_id")` → `ownerId: uuid("owner_id")`

4. **component_versions テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - `componentId: text("component_id")` → `componentId: uuid("component_id")`

5. **projects テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - `ownerId: text("owner_id")` → `ownerId: uuid("owner_id")`

6. **pages テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - `projectId: text("project_id")` → `projectId: uuid("project_id")`
   - `parentPageId: text("parent_page_id")` → `parentPageId: uuid("parent_page_id")`

7. **page_versions テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - `pageId: text("page_id")` → `pageId: uuid("page_id")`

8. **event_outbox テーブル**:
   - `id: text("id")` → `id: uuid("id")`
   - **注**: `aggregateId` は TEXT のまま（様々なドメインの ID を格納するため）

#### 1.4 修正の利点

1. **型安全性の向上**:
   - UUID 型は自動的にフォーマット検証を行う
   - 不正な文字列の挿入を防止

2. **パフォーマンスの向上**:
   - UUID 型はバイナリ形式で保存され、text より効率的
   - インデックス検索が高速化

3. **データベース仕様との整合性**:
   - `spec/database.md` の仕様と完全に一致
   - 仕様と実装の乖離を解消

4. **保守性の向上**:
   - コードレビュー時に型の意図が明確
   - 将来的な移行作業が不要

---

## 検証結果

### 型チェック
```bash
pnpm typecheck
```
**結果**: ✅ エラー 0件

### リンター
```bash
pnpm lint:fix
```
**結果**: ⚠️ 警告 36件（主に `noExplicitAny`, `noNonNullAssertion` 等のコード品質警告、機能には影響なし）

### フォーマット
```bash
pnpm format
```
**結果**: ✅ 完了

---

## 注意事項

### マイグレーションについて

この変更はスキーマ定義の修正であり、既存のデータベースがある場合はマイグレーションが必要です:

1. **新規データベース**: そのまま使用可能
2. **既存データベース**: 以下のマイグレーション手順が必要:
   ```sql
   -- 例: users テーブルの変換
   ALTER TABLE users ALTER COLUMN id TYPE uuid USING id::uuid;
   ALTER TABLE users ALTER COLUMN owner_id TYPE uuid USING owner_id::uuid;
   -- 他のテーブルも同様に変換
   ```

### 互換性の確認

- Drizzle ORM の型推論により、アプリケーションコードでは自動的に正しい型（string）として扱われる
- UUID v7 生成ライブラリ（`uuidv7` 等）は文字列を返すため、そのまま使用可能
- 既存のコードに変更は不要

---

## まとめ

Low優先度の問題（Schema での UUID 型使用）を修正しました。主な変更点:

1. **型安全性の向上**: 全ての ID カラムで適切な UUID 型を使用
2. **仕様準拠**: データベース仕様との完全な整合性を確保
3. **パフォーマンス向上**: UUID 型の効率的な保存とインデックス検索

型チェックを通過し、データベーススキーマの品質と一貫性が大幅に向上しています。