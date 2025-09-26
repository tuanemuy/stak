# User Domain

ユーザーアカウント、認証、プロフィール管理を担当するドメイン。

## エンティティ

### User
ユーザーアカウントの集約ルート

```typescript
interface User {
  id: UserId
  email: Email
  username: Username
  password: HashedPassword
  profile: UserProfile
  plan: UserPlan
  status: UserStatus
  twoFactorEnabled: boolean
  emailVerified: boolean
  createdAt: DateTime
  updatedAt: DateTime
  lastLoginAt?: DateTime
}
```

### Session
ユーザーセッション

```typescript
interface Session {
  id: SessionId
  userId: UserId
  token: SessionToken
  ipAddress: IpAddress
  userAgent: string
  expiresAt: DateTime
  createdAt: DateTime
  lastActivityAt: DateTime
}
```

### PasswordResetToken
パスワードリセット用トークン

```typescript
interface PasswordResetToken {
  id: TokenId
  userId: UserId
  token: ResetToken
  expiresAt: DateTime
  usedAt?: DateTime
  createdAt: DateTime
}
```

### EmailVerificationToken
メールアドレス確認用トークン

```typescript
interface EmailVerificationToken {
  id: TokenId
  userId: UserId
  email: Email
  token: VerificationToken
  expiresAt: DateTime
  verifiedAt?: DateTime
  createdAt: DateTime
}
```

## 値オブジェクト

### UserId
```typescript
type UserId = string // UUID形式
```

### Email
```typescript
interface Email {
  value: string
  validate(): boolean
  getDomain(): string
}
```

### Username
```typescript
interface Username {
  value: string
  validate(): boolean // 3-30文字、英数字とアンダースコア
}
```

### HashedPassword
```typescript
interface HashedPassword {
  value: string
  verify(plainPassword: string): boolean
  static hash(plainPassword: string): HashedPassword
}
```

### UserProfile
```typescript
interface UserProfile {
  displayName: string
  avatarUrl?: Url
  bio?: string
  website?: Url
  location?: string
}
```

### UserPlan
```typescript
enum PlanType {
  FREE = 'free'
  PRO = 'pro'
  ENTERPRISE = 'enterprise'
}

interface UserPlan {
  type: PlanType
  startedAt: DateTime
  expiresAt?: DateTime
  limits: PlanLimits
}

interface PlanLimits {
  maxProjects: number
  maxPagesPerProject: number
  maxComponentsPerPage: number
  customDomainEnabled: boolean
  analyticsEnabled: boolean
  teamMembersAllowed: number
}
```

### UserStatus
```typescript
enum UserStatus {
  ACTIVE = 'active'
  SUSPENDED = 'suspended'
  DELETED = 'deleted'
}
```

### SessionToken
```typescript
interface SessionToken {
  value: string
  static generate(): SessionToken
}
```

### TwoFactorCode
```typescript
interface TwoFactorCode {
  value: string
  validate(): boolean // 6桁の数字
}
```

## ポート（インターフェース）

### UserRepository
```typescript
interface UserRepository {
  findById(id: UserId): Promise<User | null>
  findByEmail(email: Email): Promise<User | null>
  findByUsername(username: Username): Promise<User | null>
  save(user: User): Promise<void>
  delete(id: UserId): Promise<void>
}
```

### SessionRepository
```typescript
interface SessionRepository {
  findByToken(token: SessionToken): Promise<Session | null>
  findByUserId(userId: UserId): Promise<Session[]>
  save(session: Session): Promise<void>
  delete(id: SessionId): Promise<void>
  deleteByUserId(userId: UserId): Promise<void>
}
```

### PasswordResetTokenRepository
```typescript
interface PasswordResetTokenRepository {
  findByToken(token: ResetToken): Promise<PasswordResetToken | null>
  findByUserId(userId: UserId): Promise<PasswordResetToken | null>
  save(token: PasswordResetToken): Promise<void>
  delete(id: TokenId): Promise<void>
}
```

### EmailService
```typescript
interface EmailService {
  sendVerificationEmail(email: Email, token: VerificationToken): Promise<void>
  sendPasswordResetEmail(email: Email, token: ResetToken): Promise<void>
  sendWelcomeEmail(email: Email, username: Username): Promise<void>
}
```

### AuthProvider
```typescript
interface AuthProvider {
  authenticate(provider: string, token: string): Promise<OAuthUser>
}

interface OAuthUser {
  email: Email
  name?: string
  avatarUrl?: Url
  providerId: string
}
```

### TwoFactorService
```typescript
interface TwoFactorService {
  generateSecret(userId: UserId): Promise<TwoFactorSecret>
  generateQRCode(secret: TwoFactorSecret): Promise<QRCode>
  verifyCode(secret: TwoFactorSecret, code: TwoFactorCode): Promise<boolean>
}
```

## ユースケース

### 認証関連

#### registerUser
新規ユーザー登録
```typescript
interface RegisterUserInput {
  email: string
  username: string
  password: string
}

interface RegisterUserOutput {
  userId: UserId
  verificationToken: VerificationToken
}
```

#### authenticateUser
ユーザーログイン
```typescript
interface AuthenticateUserInput {
  email: string
  password: string
  twoFactorCode?: string
}

interface AuthenticateUserOutput {
  sessionToken: SessionToken
  user: User
}
```

#### authenticateWithOAuth
OAuth認証
```typescript
interface AuthenticateWithOAuthInput {
  provider: string
  token: string
}

interface AuthenticateWithOAuthOutput {
  sessionToken: SessionToken
  user: User
  isNewUser: boolean
}
```

#### verifyEmail
メールアドレス確認
```typescript
interface VerifyEmailInput {
  token: string
}

interface VerifyEmailOutput {
  success: boolean
}
```

#### logout
ログアウト
```typescript
interface LogoutInput {
  sessionToken: string
}

interface LogoutOutput {
  success: boolean
}
```

### パスワード管理

#### requestPasswordReset
パスワードリセット要求
```typescript
interface RequestPasswordResetInput {
  email: string
}

interface RequestPasswordResetOutput {
  success: boolean
}
```

#### resetPassword
パスワードリセット実行
```typescript
interface ResetPasswordInput {
  token: string
  newPassword: string
}

interface ResetPasswordOutput {
  success: boolean
}
```

#### changePassword
パスワード変更
```typescript
interface ChangePasswordInput {
  userId: UserId
  currentPassword: string
  newPassword: string
}

interface ChangePasswordOutput {
  success: boolean
}
```

### プロフィール管理

#### getUserProfile
プロフィール取得
```typescript
interface GetUserProfileInput {
  userId: UserId
}

interface GetUserProfileOutput {
  user: User
}
```

#### updateUserProfile
プロフィール更新
```typescript
interface UpdateUserProfileInput {
  userId: UserId
  displayName?: string
  bio?: string
  website?: string
  location?: string
}

interface UpdateUserProfileOutput {
  user: User
}
```

#### uploadAvatar
アバター画像アップロード
```typescript
interface UploadAvatarInput {
  userId: UserId
  image: File
}

interface UploadAvatarOutput {
  avatarUrl: Url
}
```

### アカウント管理

#### updateEmail
メールアドレス変更
```typescript
interface UpdateEmailInput {
  userId: UserId
  newEmail: string
  password: string
}

interface UpdateEmailOutput {
  verificationToken: VerificationToken
}
```

#### enableTwoFactor
2要素認証有効化
```typescript
interface EnableTwoFactorInput {
  userId: UserId
  password: string
}

interface EnableTwoFactorOutput {
  secret: TwoFactorSecret
  qrCode: QRCode
  backupCodes: string[]
}
```

#### disableTwoFactor
2要素認証無効化
```typescript
interface DisableTwoFactorInput {
  userId: UserId
  password: string
  code: string
}

interface DisableTwoFactorOutput {
  success: boolean
}
```

#### updatePlan
プラン変更
```typescript
interface UpdatePlanInput {
  userId: UserId
  planType: PlanType
  paymentMethodId?: string
}

interface UpdatePlanOutput {
  user: User
  invoice?: Invoice
}
```

#### deleteAccount
アカウント削除
```typescript
interface DeleteAccountInput {
  userId: UserId
  password: string
  reason?: string
}

interface DeleteAccountOutput {
  success: boolean
}
```

### セッション管理

#### getActiveSessions
アクティブセッション取得
```typescript
interface GetActiveSessionsInput {
  userId: UserId
}

interface GetActiveSessionsOutput {
  sessions: Session[]
}
```

#### terminateSession
セッション終了
```typescript
interface TerminateSessionInput {
  sessionId: SessionId
  userId: UserId
}

interface TerminateSessionOutput {
  success: boolean
}
```

#### terminateAllSessions
全セッション終了
```typescript
interface TerminateAllSessionsInput {
  userId: UserId
  exceptCurrent?: SessionId
}

interface TerminateAllSessionsOutput {
  terminatedCount: number
}
```

## ドメインイベント

```typescript
interface UserRegistered {
  userId: UserId
  email: Email
  username: Username
  timestamp: DateTime
}

interface UserLoggedIn {
  userId: UserId
  sessionId: SessionId
  ipAddress: IpAddress
  timestamp: DateTime
}

interface PasswordChanged {
  userId: UserId
  timestamp: DateTime
}

interface EmailVerified {
  userId: UserId
  email: Email
  timestamp: DateTime
}

interface TwoFactorEnabled {
  userId: UserId
  timestamp: DateTime
}

interface PlanUpgraded {
  userId: UserId
  fromPlan: PlanType
  toPlan: PlanType
  timestamp: DateTime
}

interface AccountDeleted {
  userId: UserId
  reason?: string
  timestamp: DateTime
}
```

## ビジネスルール

1. **メールアドレスの一意性**: システム内でメールアドレスは一意でなければならない
2. **ユーザー名の一意性**: システム内でユーザー名は一意でなければならない
3. **パスワード強度**: 最低8文字、大文字・小文字・数字を含む
4. **セッション有効期限**: 7日間（Remember Meの場合は30日間）
5. **パスワードリセットトークン**: 1時間で失効
6. **メール確認トークン**: 24時間で失効
7. **2要素認証**: 有効化には現在のパスワードが必要
8. **アカウント削除**: 削除後30日間は復旧可能（ソフトデリート）
9. **プラン制限**: 各プランに応じた機能制限を適用