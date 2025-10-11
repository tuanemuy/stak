# Userドメイン バックエンドコードレビュー

レビュー日時: 2025-09-30 16:14

## 1. ドメイン層 (Domain Layer)

### 1.1 値オブジェクト (valueObject.ts)

#### 問題点

- **Password検証の不一致**: 仕様では「大文字、小文字、数字、記号をそれぞれ1文字以上含む」とあるが、正規表現 `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/` は文字列全体の検証ができていない（末尾に `+$` が欠如）。この正規表現では許可された文字以外も通過してしまう
  - **位置**: src/core/domain/user/valueObject.ts:21-23
  - **修正案**: `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/` に修正

### 1.2 エンティティ (entity.ts)

実装は設計通りで、問題なし。

### 1.3 イベント (events.ts)

実装は設計通りで、問題なし。

### 1.4 ポート (ports/*.ts)

実装は設計通りで、問題なし。

## 2. アダプター層 (Adapter Layer)

### 2.1 UserRepository (drizzlePglite/userRepository.ts)

実装は設計通りで、問題なし。

### 2.2 PasswordHashService (bcrypt/passwordHashService.ts)

実装は設計通りで、問題なし。

### 2.3 TokenService (jwt/tokenService.ts)

実装は設計通りで、問題なし。

### 2.4 PasswordResetTokenRepository (drizzlePglite/passwordResetTokenRepository.ts)

実装は設計通りで、問題なし。

### 2.5 EmailService (nodemailer/emailService.ts)

実装は設計通りで、問題なし。

### 2.6 データベーススキーマ (drizzlePglite/schema.ts)

実装は設計通りで、問題なし。

## 3. アプリケーション層 (Application Layer)

### 3.1 registerUser.ts

実装は設計通りで、問題なし。

### 3.2 authenticateUser.ts

#### 改善提案

- **エラーメッセージの一貫性**: line 41と74で同じエラーメッセージ "Invalid email or password" を使用しているが、line 47-53 では "User account is not active" という異なるメッセージを使用。セキュリティ上、アカウントの存在を推測できないようにするため、すべて "Invalid email or password" に統一すべき
  - **位置**: src/core/application/user/authenticateUser.ts:47-53

### 3.3 refreshSession.ts

実装は設計通りで、問題なし。

### 3.4 getUserProfile.ts

実装は設計通りで、問題なし。

### 3.5 uploadAvatar.ts

実装は設計通りで、問題なし。

### 3.6 updateUserProfile.ts

#### 問題点

- **不要な非nullアサーション**: line 61 で `updatedUser!` としているが、`updateProfile` は `Result<AggregateOperationResult<User>, ValidationError>` を返すため、`data` フィールドは常に `User` 型であり、`null` になることはない
  - **位置**: src/core/application/user/updateUserProfile.ts:61
  - **修正案**: `updatedUser!` → `updatedUser` に修正

### 3.7 updateEmail.ts

実装は設計通りで、問題なし。

### 3.8 updatePassword.ts

実装は設計通りで、問題なし。

### 3.9 requestPasswordReset.ts

実装は設計通りで、問題なし。セキュリティベストプラクティス（ユーザーが存在しない場合でも成功を返す）も適切に実装されている。

### 3.10 resetPassword.ts

実装は設計通りで、問題なし。

### 3.11 deleteAccount.ts

#### 問題点

- **パスワード検証の欠如**: 仕様では「パスワードを検証」とあるが、実装ではパスワード検証が行われていない。これはセキュリティ上の重大な問題
  - **位置**: src/core/application/user/deleteAccount.ts:20-79
  - **修正案**:
    - `DeleteAccountInput` に `password: Password` フィールドを追加
    - ユーザー取得後、パスワード検証ロジックを追加（`context.passwordHashService.verify` を使用）

## 4. まとめ

### 重大な問題（Must Fix）

1. **Password検証の正規表現エラー** (valueObject.ts:21-23): 許可されていない文字が通過する可能性
2. **deleteAccountのパスワード検証欠如** (deleteAccount.ts): 仕様との不一致、セキュリティリスク

### 軽微な問題（Should Fix）

1. **authenticateUserのエラーメッセージ** (authenticateUser.ts:47-53): セキュリティベストプラクティスとの不一致
2. **updateUserProfileの非nullアサーション** (updateUserProfile.ts:61): 不要なコード

### 評価

- ドメイン層とアダプター層は概ね設計通りに実装されており、品質は高い
- アプリケーション層は一部仕様との不一致があるが、全体的な構造は適切
- エラーハンドリングとトランザクション管理は適切に実装されている