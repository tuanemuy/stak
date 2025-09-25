# Userドメインのユースケース

## authenticateUser
**説明**: ユーザーの認証情報を検証してログインを行う
**入力**:
- email: string
- password: string
**出力**:
- user: User
- session: Session
**事前条件**:
- ユーザーがシステムに登録されている
**事後条件**:
- ユーザーセッションが作成される
- ログイン履歴が記録される

## createSession
**説明**: 認証済みユーザーのセッションを作成する
**入力**:
- userId: string
- userAgent: string
- ipAddress: string
**出力**:
- session: Session
- sessionToken: string
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- 有効なセッションが作成される
- セッショントークンが発行される

## validateCredentials
**説明**: ユーザーの認証情報が正しいか検証する
**入力**:
- email: string
- password: string
**出力**:
- isValid: boolean
- user: User | null
**事前条件**:
- なし
**事後条件**:
- 認証情報の妥当性が確認される

## recordLoginAttempt
**説明**: ログイン試行を記録する
**入力**:
- email: string
- isSuccess: boolean
- ipAddress: string
- timestamp: Date
**出力**:
- attemptId: string
**事前条件**:
- なし
**事後条件**:
- ログイン試行がログに記録される

## registerUser
**説明**: 新規ユーザーアカウントを作成する
**入力**:
- email: string
- password: string
- name: string
- acceptedTerms: boolean
**出力**:
- user: User
- verificationToken: string
**事前条件**:
- メールアドレスが未使用である
- 利用規約に同意している
**事後条件**:
- ユーザーアカウントが作成される
- メール確認トークンが生成される

## validateRegistrationData
**説明**: 登録データの妥当性を検証する
**入力**:
- email: string
- password: string
- name: string
- acceptedTerms: boolean
**出力**:
- isValid: boolean
- errors: ValidationError[]
**事前条件**:
- なし
**事後条件**:
- 登録データの妥当性が確認される

## hashPassword
**説明**: パスワードを安全にハッシュ化する
**入力**:
- plainPassword: string
**出力**:
- hashedPassword: string
**事前条件**:
- パスワードが最小要件を満たしている
**事後条件**:
- パスワードがハッシュ化される

## recordUserCreation
**説明**: ユーザー作成イベントを記録する
**入力**:
- userId: string
- email: string
- timestamp: Date
**出力**:
- eventId: string
**事前条件**:
- ユーザーが作成されている
**事後条件**:
- ユーザー作成イベントがログに記録される

## requestPasswordReset
**説明**: パスワードリセットを要求する
**入力**:
- email: string
**出力**:
- resetToken: string
- tokenExpiry: Date
**事前条件**:
- ユーザーが存在する
**事後条件**:
- リセットトークンが生成される
- リセットリンクがメールで送信される

## validateResetToken
**説明**: パスワードリセットトークンの有効性を検証する
**入力**:
- token: string
**出力**:
- isValid: boolean
- userId: string | null
**事前条件**:
- なし
**事後条件**:
- トークンの有効性が確認される

## updatePassword
**説明**: ユーザーのパスワードを更新する
**入力**:
- userId: string
- newPassword: string
- resetToken?: string
**出力**:
- success: boolean
**事前条件**:
- ユーザーが存在する
- リセットトークンが有効（リセット時）
**事後条件**:
- パスワードが更新される
- リセットトークンが無効化される（リセット時）

## invalidateResetToken
**説明**: パスワードリセットトークンを無効化する
**入力**:
- token: string
**出力**:
- success: boolean
**事前条件**:
- トークンが存在する
**事後条件**:
- トークンが無効化される

## getUserProfile
**説明**: ユーザープロフィール情報を取得する
**入力**:
- userId: string
**出力**:
- profile: UserProfile
**事前条件**:
- ユーザーが存在する
**事後条件**:
- なし

## updateUserProfile
**説明**: ユーザープロフィール情報を更新する
**入力**:
- userId: string
- name?: string
- bio?: string
- avatarUrl?: string
**出力**:
- profile: UserProfile
**事前条件**:
- ユーザーが存在する
**事後条件**:
- プロフィール情報が更新される

## changePassword
**説明**: 既存パスワードを確認してから新しいパスワードに変更する
**入力**:
- userId: string
- currentPassword: string
- newPassword: string
**出力**:
- success: boolean
**事前条件**:
- ユーザーが認証済みである
- 現在のパスワードが正しい
**事後条件**:
- パスワードが変更される
- セキュリティ通知が送信される

## deleteAccount
**説明**: ユーザーアカウントを削除する
**入力**:
- userId: string
- confirmPassword: string
**出力**:
- success: boolean
**事前条件**:
- ユーザーが存在する
- パスワードが正しい
**事後条件**:
- アカウントが削除または無効化される
- 関連データがクリーンアップされる

## uploadProfileImage
**説明**: プロフィール画像をアップロードする
**入力**:
- userId: string
- imageFile: File
**出力**:
- imageUrl: string
**事前条件**:
- ユーザーが存在する
- 画像ファイルが有効な形式である
**事後条件**:
- 画像がアップロードされる
- プロフィールの画像URLが更新される

## enable2FA
**説明**: 二要素認証を有効化する
**入力**:
- userId: string
- totpSecret?: string
**出力**:
- secret: string
- qrCode: string
**事前条件**:
- ユーザーが存在する
- 2FAが未設定である
**事後条件**:
- 2FAが有効化される
- シークレットキーが生成される

## disable2FA
**説明**: 二要素認証を無効化する
**入力**:
- userId: string
- confirmPassword: string
- totpCode: string
**出力**:
- success: boolean
**事前条件**:
- ユーザーが存在する
- 2FAが有効である
- パスワードとTOTPコードが正しい
**事後条件**:
- 2FAが無効化される

## getActiveSessions
**説明**: ユーザーのアクティブなセッション一覧を取得する
**入力**:
- userId: string
**出力**:
- sessions: Session[]
**事前条件**:
- ユーザーが存在する
**事後条件**:
- なし

## terminateSession
**説明**: 特定のセッションを終了する
**入力**:
- sessionId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- セッションが存在する
- ユーザーがセッションの所有者である
**事後条件**:
- セッションが終了される

## getLoginHistory
**説明**: ユーザーのログイン履歴を取得する
**入力**:
- userId: string
- limit?: number
- offset?: number
**出力**:
- history: LoginAttempt[]
**事前条件**:
- ユーザーが存在する
**事後条件**:
- なし

## checkAccountStatus
**説明**: アカウントのステータスを確認する
**入力**:
- userId: string
**出力**:
- status: 'active' | 'suspended' | 'deleted'
- verifiedEmail: boolean
- enabled2FA: boolean
**事前条件**:
- ユーザーが存在する
**事後条件**:
- なし

## resizeProfileImage
**説明**: プロフィール画像をリサイズする
**入力**:
- imageUrl: string
- dimensions: { width: number, height: number }
**出力**:
- resizedImageUrl: string
**事前条件**:
- 画像が存在する
**事後条件**:
- リサイズされた画像が保存される

## createInitialProfile
**説明**: ユーザー登録時に初期プロフィールを作成する
**入力**:
- userId: string
- name: string
- email: string
**出力**:
- profile: UserProfile
**事前条件**:
- ユーザーが作成されている
- プロフィールが存在しない
**事後条件**:
- 初期プロフィールが作成される