# User ドメイン設計

## 概要

ユーザーアカウントと認証管理を担うドメイン。システム利用者の識別、認証、プロフィール管理を行う。

---

## エンティティ

### User

ユーザーアカウントのライフサイクルを管理するエンティティ。

**属性**:
- `id: UserId` - ユーザーID（UUID）
- `email: Email` - メールアドレス（一意）
- `passwordHash: PasswordHash` - ハッシュ化されたパスワード
- `name: UserName` - ユーザー名
- `avatarUrl: AvatarUrl | null` - プロフィール画像URL
- `status: UserStatus` - ステータス（active, suspended, deleted）
- `createdAt: DateTime` - 作成日時
- `updatedAt: DateTime` - 更新日時

**不変条件**:
- emailは一意である
- statusがdeletedの場合、操作は制限される
- passwordHashは外部に公開されない

---

## 値オブジェクト

### UserId

**型**: 文字列（ブランド型）

ユーザーを一意に識別するID。

**推奨形式**: UUID v7

**検証ルール**:
- 空文字列は不可
- システム内で一意である必要がある

### Email

**型**: 文字列

**検証ルール**:
- RFC5322準拠のメールアドレス形式
- システム内で一意
- 最大254文字

### Password

**型**: 文字列

平文パスワード（一時的な保持のみ）。

**検証ルール**:
- 最小8文字
- 大文字、小文字、数字、記号をそれぞれ1文字以上含む
- 最大128文字

### PasswordHash

**型**: 文字列

bcryptでハッシュ化されたパスワード。

### UserName

**型**: 文字列

**検証ルール**:
- 1文字以上100文字以下
- 空文字列は不可

### AvatarUrl

**型**: 文字列（URL）

**検証ルール**:
- 有効なURL形式
- httpsスキーム

### UserStatus

**型**: 列挙型

**取りうる値**:
- active: 通常利用可能
- suspended: 一時停止中
- deleted: 論理削除済み

### SessionToken

**型**: 文字列（JWT）

JWT形式の認証トークン。

**ペイロード**:
- userId: ユーザーID
- iat: 発行日時（Unix timestamp）
- exp: 有効期限（Unix timestamp）

**有効期限**: 24時間

**セキュリティ上の注意**: トークンには最小限の情報（userId）のみを含めます。emailなどの個人識別情報（PII）はトークンに含めません（Base64エンコードのみで暗号化されていないため、簡単にデコード可能）。

### RefreshToken

**型**: 文字列（JWT）

JWT形式のリフレッシュトークン。

**ペイロード**:
- userId: ユーザーID
- iat: 発行日時（Unix timestamp）
- exp: 有効期限（Unix timestamp）

**有効期限**: 30日

### PasswordResetToken

**型**: 文字列（32バイトhex）

ランダム生成されるパスワードリセット用トークン（32バイト、hex形式）。

**有効期限**: 1時間

**使い捨て**: 一度使用したら無効化

---

## ポート（インターフェース）

### UserRepository

ユーザーエンティティの永続化を担うリポジトリ。

**メソッド**:

- **findById**: IDでユーザーを検索
  - 入力: UserId
  - 出力: User（存在しない場合はnull）、またはRepositoryError

- **findByEmail**: メールアドレスでユーザーを検索
  - 入力: Email
  - 出力: User（存在しない場合はnull）、またはRepositoryError

- **save**: ユーザーを保存（作成または更新）
  - 入力: User
  - 出力: User、またはRepositoryError

- **delete**: ユーザーを論理削除
  - 入力: UserId
  - 出力: 成功、またはRepositoryError

- **isEmailUnique**: メールアドレスの一意性をチェック
  - 入力: Email、除外するUserId（オプション）
  - 出力: 一意性の真偽値、またはRepositoryError

### PasswordHashService

パスワードのハッシュ化と検証を担うサービス。

**メソッド**:

- **hash**: パスワードをハッシュ化
  - 入力: Password
  - 出力: PasswordHash、またはHashError

- **verify**: パスワードとハッシュを検証
  - 入力: Password、PasswordHash
  - 出力: 検証結果の真偽値、またはHashError

### TokenService

認証トークンの生成と検証を担うサービス。

**メソッド**:

- **generateSessionToken**: セッショントークンを生成
  - 入力: UserId
  - 出力: SessionToken、またはTokenError

- **generateRefreshToken**: リフレッシュトークンを生成
  - 入力: UserId
  - 出力: RefreshToken、またはTokenError

- **verifySessionToken**: セッショントークンを検証
  - 入力: SessionToken
  - 出力: SessionTokenPayload、またはTokenError

- **verifyRefreshToken**: リフレッシュトークンを検証
  - 入力: RefreshToken
  - 出力: RefreshTokenPayload、またはTokenError

### PasswordResetTokenRepository

パスワードリセットトークンの永続化を担うリポジトリ。

**メソッド**:

- **save**: トークンを保存
  - 入力: UserId、PasswordResetToken、有効期限DateTime
  - 出力: 成功、またはRepositoryError

- **findByToken**: トークンで検索
  - 入力: PasswordResetToken
  - 出力: PasswordResetRecord（存在しない場合はnull）、またはRepositoryError

- **invalidate**: トークンを無効化
  - 入力: PasswordResetToken
  - 出力: 成功、またはRepositoryError

- **cleanupExpired**: 期限切れトークンをクリーンアップ
  - 入力: なし
  - 出力: 成功、またはRepositoryError

**PasswordResetRecord構造**:
- userId: UserId
- token: PasswordResetToken
- expiresAt: DateTime
- used: boolean（使用済みフラグ）

### EmailService

メール送信を担うサービス。

**メソッド**:

- **sendPasswordResetEmail**: パスワードリセットメールを送信
  - 入力: Email（送信先）、PasswordResetToken
  - 出力: 成功、またはEmailError

---

## ユースケース

### 1. registerUser

新規ユーザー登録。

**入力**:
- email: Email
- password: Password
- name: UserName

**出力**:
- 成功時: UserId、SessionToken、RefreshToken
- 失敗時: RegisterUserError

**処理フロー**:
1. メールアドレスの一意性を検証（UserRepository）
2. パスワードをハッシュ化（PasswordHashService）
3. Userエンティティを生成
4. Userを永続化（UserRepository）
5. セッショントークンとリフレッシュトークンを生成（TokenService）
6. 結果を返す

**注**: セキュリティ上の理由から、Userエンティティ全体ではなくUserIdのみを返します。これによりパスワードハッシュなどの機密情報の漏洩リスクを軽減します。

**エラー**:
- EmailAlreadyExistsError: メールアドレスが既に使用されている
- InvalidPasswordError: パスワードが要件を満たさない
- RepositoryError: データベースエラー
- HashError: ハッシュ化エラー

---

### 2. authenticateUser

ユーザー認証（ログイン）。

**入力**:
- email: Email
- password: Password

**出力**:
- 成功時: UserId、SessionToken、RefreshToken
- 失敗時: AuthenticationError

**処理フロー**:
1. メールアドレスでユーザーを検索（UserRepository）
2. パスワードを検証（PasswordHashService）
3. ユーザーステータスを確認（active以外はエラー）
4. セッショントークンとリフレッシュトークンを生成（TokenService）
5. 結果を返す

**注**: セキュリティのベストプラクティスに従い、以下の点に注意しています:
- Userエンティティ全体ではなくUserIdのみを返すことで、機密情報の漏洩リスクを軽減
- 認証失敗時は、ユーザーの存在やステータスを推測されないよう、常に同じエラーメッセージ「Invalid email or password」を返す
- これにより、メールアドレスの列挙攻撃やアカウント状態の推測を防ぐ

**エラー**:
- InvalidCredentialsError: メールアドレス・パスワードが不正、またはアカウントが利用不可（セキュリティのため統一されたエラーメッセージ）
- RepositoryError: データベースエラー

---

### 3. refreshSession

リフレッシュトークンを使用してセッショントークンを再発行。

**入力**:
- refreshToken: RefreshToken

**出力**:
- 成功時: SessionToken、RefreshToken
- 失敗時: RefreshSessionError

**処理フロー**:
1. リフレッシュトークンを検証（TokenService）
2. ユーザーを取得（UserRepository）
3. ユーザーステータスを確認
4. 新しいセッショントークンとリフレッシュトークンを生成（TokenService）
5. 結果を返す

**エラー**:
- InvalidTokenError: トークンが無効
- TokenExpiredError: トークンが期限切れ
- UserNotFoundError: ユーザーが見つからない
- AccountSuspendedError: アカウントが停止中

---

### 4. getUserProfile

ユーザープロフィール情報を取得。

**入力**:
- userId: UserId

**出力**:
- 成功時: User
- 失敗時: GetUserProfileError

**処理フロー**:
1. ユーザーを取得（UserRepository）
2. 結果を返す

**エラー**:
- UserNotFoundError: ユーザーが見つからない
- RepositoryError: データベースエラー

---

### 5. uploadAvatar

ユーザーのプロフィール画像をアップロード。

**入力**:
- userId: UserId
- file: UploadFile（画像ファイル）

**出力**:
- 成功時: User
- 失敗時: UploadAvatarError

**処理フロー**:
1. ユーザーを取得（UserRepository）
2. 画像をアップロード（ImageUploadService）
   - type: 'avatar'
   - maxSize: 5MB
   - allowedFormats: ['image/png', 'image/jpeg', 'image/webp']
3. 古いアバターがあれば削除（ImageUploadService）
4. avatarUrlを更新
5. 更新日時を設定
6. Userを永続化（UserRepository）
7. 結果を返す

**エラー**:
- UserNotFoundError: ユーザーが見つからない
- ImageUploadError: 画像アップロードエラー（ファイルサイズ超過、不正なフォーマットなど）
- RepositoryError: データベースエラー

---

### 6. updateUserProfile

ユーザープロフィール情報を更新。

**入力**:
- userId: UserId
- name: UserName（オプション）

**出力**:
- 成功時: User
- 失敗時: UpdateUserProfileError

**処理フロー**:
1. ユーザーを取得（UserRepository）
2. プロフィール情報を更新
3. 更新日時を設定
4. Userを永持化（UserRepository）
5. 結果を返す

**注**: avatarUrlの更新は`uploadAvatar`ユースケースを使用してください。

**エラー**:
- UserNotFoundError: ユーザーが見つからない
- RepositoryError: データベースエラー

---

### 7. updateEmail

メールアドレスを変更。

**入力**:
- userId: UserId
- newEmail: Email

**出力**:
- 成功時: User
- 失敗時: UpdateEmailError

**処理フロー**:
1. ユーザーを取得（UserRepository）
2. 新しいメールアドレスの一意性を検証（UserRepository）
3. メールアドレスを更新
4. 更新日時を設定
5. Userを永続化（UserRepository）
6. 結果を返す

**エラー**:
- UserNotFoundError: ユーザーが見つからない
- EmailAlreadyExistsError: メールアドレスが既に使用されている
- RepositoryError: データベースエラー

---

### 8. updatePassword

パスワードを変更。

**入力**:
- userId: UserId
- currentPassword: Password
- newPassword: Password

**出力**:
- 成功時: なし
- 失敗時: UpdatePasswordError

**処理フロー**:
1. ユーザーを取得（UserRepository）
2. 現在のパスワードを検証（PasswordHashService）
3. 新しいパスワードをハッシュ化（PasswordHashService）
4. パスワードハッシュを更新
5. 更新日時を設定
6. Userを永続化（UserRepository）
7. 結果を返す

**エラー**:
- UserNotFoundError: ユーザーが見つからない
- InvalidPasswordError: 現在のパスワードが不正
- WeakPasswordError: 新しいパスワードが要件を満たさない
- RepositoryError: データベースエラー
- HashError: ハッシュ化エラー

---

### 9. requestPasswordReset

パスワードリセットをリクエスト。

**入力**:
- email: Email

**出力**:
- 成功時: なし
- 失敗時: RequestPasswordResetError

**処理フロー**:
1. メールアドレスでユーザーを検索（UserRepository）
2. ユーザーが存在しない場合でも成功を返す（セキュリティ上の理由）
3. ユーザーが存在する場合:
   - パスワードリセットトークンを生成
   - トークンを保存（PasswordResetTokenRepository）
   - リセットメールを送信（EmailService）
4. 結果を返す

**エラー**:
- RepositoryError: データベースエラー
- EmailError: メール送信エラー

---

### 10. resetPassword

パスワードリセットトークンを使用してパスワードをリセット。

**入力**:
- token: PasswordResetToken
- newPassword: Password

**出力**:
- 成功時: なし
- 失敗時: ResetPasswordError

**処理フロー**:
1. トークンを検証・取得（PasswordResetTokenRepository）
2. トークンの有効期限と使用状態を確認
3. ユーザーを取得（UserRepository）
4. 新しいパスワードをハッシュ化（PasswordHashService）
5. パスワードハッシュを更新
6. 更新日時を設定
7. Userを永続化（UserRepository）
8. トークンを無効化（PasswordResetTokenRepository）
9. 結果を返す

**エラー**:
- InvalidTokenError: トークンが無効
- TokenExpiredError: トークンが期限切れ
- TokenAlreadyUsedError: トークンが既に使用済み
- UserNotFoundError: ユーザーが見つからない
- WeakPasswordError: パスワードが要件を満たさない
- RepositoryError: データベースエラー
- HashError: ハッシュ化エラー

---

### 11. deleteAccount

アカウントを削除（論理削除）。

**入力**:
- userId: UserId
- password: Password

**出力**:
- 成功時: なし
- 失敗時: DeleteAccountError

**処理フロー**:
1. ユーザーを取得（UserRepository）
2. パスワードを検証（PasswordHashService）
3. ユーザーステータスをdeletedに変更
4. 更新日時を設定
5. Userを永続化（UserRepository）
6. 結果を返す

**エラー**:
- UserNotFoundError: ユーザーが見つからない
- InvalidPasswordError: パスワードが不正
- RepositoryError: データベースエラー

---

## ドメインイベント

### UserRegistered

ユーザーが新規登録されたときに発行。

**ペイロード**:
- userId: UserId
- email: Email
- name: UserName
- registeredAt: DateTime

### UserEmailUpdated

ユーザーのメールアドレスが変更されたときに発行。

**ペイロード**:
- userId: UserId
- oldEmail: Email
- newEmail: Email
- updatedAt: DateTime

### UserPasswordUpdated

ユーザーのパスワードが変更されたときに発行。

**ペイロード**:
- userId: UserId
- updatedAt: DateTime

### UserDeleted

ユーザーアカウントが削除されたときに発行。

**ペイロード**:
- userId: UserId
- email: Email
- deletedAt: DateTime

---

## ビジネスルール

1. **メールアドレスの一意性**: システム内で同じメールアドレスを持つユーザーは1人のみ
2. **パスワード強度**: パスワードは最小8文字、大小文字・数字・記号を含む必要がある
3. **セッション有効期限**: セッショントークンは24時間有効
4. **リフレッシュトークン有効期限**: リフレッシュトークンは30日間有効
5. **パスワードリセットトークン**: 1時間有効、使い捨て
6. **論理削除**: ユーザー削除は論理削除（status = deleted）で実装
7. **削除済みアカウントの制限**: 削除済みアカウントではログインや操作が不可
