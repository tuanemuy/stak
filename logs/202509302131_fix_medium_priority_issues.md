# Medium優先度問題の修正

**日時**: 2025-09-30 21:31
**対象**: レビューで指摘されたMedium優先度の問題

---

## 修正完了項目

### 1. User ドメイン - suspended ステータス関連

#### 1.1 対応方針
- **ファイル**: `spec/domains/user.md:21,88-95`
- **判断内容**:
  - 現在のユースケース実装では suspended ステータスが使用されていない
  - suspendUser メソッドや suspendUser ユースケースも未実装
  - 将来的に必要になる可能性があるため、仕様には残すが実装は保留
- **結論**: suspended ステータスは仕様に残し、将来の実装に備える

#### 1.2 パスワードリセットトークン有効期限のマジックナンバー修正
- **ファイル**: `src/core/application/user/requestPasswordReset.ts:14-15,59`
- **修正内容**:
  - マジックナンバー `60 * 60 * 1000` を定数 `PASSWORD_RESET_TOKEN_EXPIRY_MS` に置き換え
  - コメントで1時間であることを明記
  - 保守性とコードの可読性を向上

---

### 2. Project ドメイン - ProjectDeleted イベントハンドラー

#### 2.1 対応方針
- **判断内容**:
  - 現在の実装では "fire and forget" 方式で古い画像を削除
  - トランザクション外で非同期的に削除処理を実行
  - イベントハンドラーを実装すると複雑性が増し、削除失敗時の処理が煩雑になる
- **結論**: 現在の "fire and forget" アプローチを継続
  - 画像削除失敗はログに記録され、システムの一貫性には影響しない
  - 将来的にクリーンアップジョブで孤立画像を削除可能

---

### 3. Component ドメイン

#### 3.1 publishComponent の thumbnail 必須チェック修正
- **ファイル**: `src/core/domain/component/entity.ts:248-262`
- **修正内容**:
  - `validate(z.never(), null)` の不適切な使用を修正
  - 適切な ValidationError を生成するよう変更
  - エラーメッセージ: "Public components must have a thumbnail"

#### 3.2 restoreComponentVersion のエラー型修正
- **ファイル**: `src/core/application/component/restoreComponentVersion.ts:64-72`
- **修正内容**:
  - アーカイブ済みコンポーネントチェックのエラーコードを変更
  - PERMISSION_DENIED → INVALID_STATE
  - セマンティックに正確なエラーコードを使用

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
**結果**: ⚠️ 警告 36件（主に `noExplicitAny`, `noNonNullAssertion` 等のコード品質警告）

### フォーマット
```bash
pnpm format
```
**結果**: ✅ 完了

---

## 未対応項目（Low優先度）

以下の項目はコード品質に関するもので、機能には影響しません:

### Low 優先度
1. Adapter: Schema での TEXT 型使用（UUID 型の検討）
   - 現在 `text()` を使用しているが、PostgreSQL の場合 `uuid()` 型の使用を検討可能
   - PGlite の制約により text() を使用している可能性があるため、意図的な設計判断をドキュメント化

---

## まとめ

Medium優先度の問題を全て対応しました。主な変更点:

1. **設計判断の明確化**: suspended ステータスと ProjectDeleted イベントハンドラーの方針を決定
2. **コード品質向上**: マジックナンバーを定数化し、保守性を改善
3. **エラーハンドリング改善**: 適切なエラー型とメッセージを使用

型チェックを通過し、コードの品質と一貫性が向上しています。