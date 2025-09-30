# Userドメインバックエンドコードレビュー

**レビュー日時**: 2025-09-30 15:22
**対象ドメイン**: User
**レビュー範囲**: バックエンド実装（Domain層、Adapter層、Application層）

---

## 重大な問題

### 1. トークン有効期限の設計不整合

**ファイル**: `src/core/adapters/jwt/tokenService.ts:13-14`

```typescript
const SESSION_TOKEN_EXPIRY = "15m"; // 15 minutes
const REFRESH_TOKEN_EXPIRY = "7d"; // 7 days
```

**設計仕様**:
- SessionToken: 24時間有効（`spec/domains/user.md:108`）
- RefreshToken: 30日間有効（`spec/domains/user.md:123`）

**実装**:
- SessionToken: 15分
- RefreshToken: 7日

**影響**: ユーザーエクスペリエンスの低下。15分ごとに再認証が必要となり、設計意図と異なる。

**対応**: 設計が不適切なので、設計を修正する

---

### 2. uploadAvatarの実装不足

**ファイル**: `src/core/application/user/uploadAvatar.ts`

**設計仕様（`spec/domains/user.md:358-364`）**:
- 入力: `userId`, `file: UploadFile`（画像ファイル）
- 画像をアップロード（ImageUploadService）
- 古いアバターがあれば削除

**実装**:
- 入力: `userId`, `avatarUrl: AvatarUrl`（既にアップロード済みのURL）
- 画像アップロード処理が存在しない
- 古いアバターの削除処理が存在しない

**影響**: 設計仕様と大きく乖離。実際のファイルアップロード機能が未実装。

**対応**: ImageUploadServiceを使用した画像アップロード処理と、古いアバターの削除処理を実装する必要がある。

---

### 3. イベントハンドラーの未実装

**ファイル**: `src/core/application/user/registerUser.ts:124-126`

```typescript
void Promise.all(
  events.map((event) => context.eventBus.handlers[event.eventName]),
);
```

**問題**:
- `handlers[event.eventName]`は関数を返すが、実際には呼び出されていない
- イベントが発火されず、イベントハンドラーが実行されない
- 同様のコードが他のユースケースにも存在（updateEmail、updatePassword、resetPassword等）

**対応**: `docs/backend.md` の通りOutboxパターンを導入し、イベント発行とハンドラー実行を分離する。イベントハンドラーは非同期に実行されるよう修正。

---

## 設計との不整合

### 4. エラーコードの不適切な使用

**ファイル**: `src/core/application/user/registerUser.ts:49`

```typescript
return err(
  new ApplicationError(
    ApplicationErrorCode.PERMISSION_DENIED,
    "Email already exists",
  ),
);
```

**問題**: メールアドレス重複は権限エラー（PERMISSION_DENIED）ではなく、バリデーションエラーまたは競合エラー（CONFLICT）として扱うべき。

**同様の問題**: `updateEmail.ts:63`

---

### 5. PasswordResetTokenのバリデーション不足

**ファイル**: `src/core/application/user/requestPasswordReset.ts:38`

```typescript
const token = randomBytes(32).toString("hex") as PasswordResetToken;
```

**問題**:
- `passwordResetTokenSchema`（`src/core/domain/user/valueObject.ts:69-73`）でバリデーションを定義しているが、使用していない
- 型アサーションのみで検証をスキップしている

**対応**: スキーマによるバリデーションを実施すべき。

---

## コード品質

### 6. 不必要なnullアサーション

**複数箇所**:
- `registerUser.ts:87`: `await txContext.userRepository.save(user!);`
- `resetPassword.ts:111`: `await txContext.userRepository.save(updatedUser!);`
- `updatePassword.ts:105`: `await txContext.userRepository.save(updatedUser!);`
- `updateEmail.ts:82`: `await txContext.userRepository.save(updatedUser!);`
- `uploadAvatar.ts:62`: `await context.userRepository.save(updatedUser!);`

**問題**:
- `userResult.value`は`Result`型で既にチェック済み
- `updateResult.value`も同様にチェック済み
- Non-null assertion operator (`!`) の使用は型安全性を損なう

**対応**:
- 適切な型ガードを使用するか、パターンマッチングで値を取得する
- または、変数の型を明示的に定義して型推論を改善する

---

### 7. トランザクション処理の不統一

**問題**:
- `uploadAvatar.ts`はトランザクションを使用していない
- 他のユースケース（registerUser、updateEmail等）はトランザクションを使用している

**影響**: アバターアップロード時のデータ一貫性が保証されない

**対応**: トランザクション処理の使用基準を明確化し、必要に応じて追加する

---

## 推奨事項

### 8. エラーハンドリングの改善余地

**ファイル**: 各ユースケースのtry-catchブロック

```typescript
catch (error) {
  return err(
    new ApplicationError(
      ApplicationErrorCode.UNEXPECTED,
      "Failed to register user",
      error,
    ),
  );
}
```

**推奨**:
- より詳細なエラー分類を検討
- データベース制約違反など、予測可能なエラーは個別に処理

---

### 9. パスワードリセットトークンの型安全性

**ファイル**: `requestPasswordReset.ts:38`

**推奨**: トークン生成を専用のファクトリー関数に移動し、バリデーションを含めることで型安全性を向上

---

## まとめ

**対応必須（重大な問題）**: 3件
- トークン有効期限の修正
- uploadAvatarの再実装
- イベントハンドラーの修正

**対応推奨（設計不整合）**: 2件
- エラーコードの適切な使用
- PasswordResetTokenのバリデーション

**品質改善**: 4件
- nullアサーションの削除
- トランザクション処理の統一
- エラーハンドリングの改善
- 型安全性の向上
