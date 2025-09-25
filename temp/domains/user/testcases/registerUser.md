# registerUser テストケース

## 概要
新規ユーザーアカウントを作成する機能のテストケース

## 正常系テスト

### TC001: 有効な情報での新規ユーザー登録成功
**テスト内容**: 有効な登録情報で新規ユーザーが正常に作成されることを確認
**入力データ**:
```json
{
  "email": "newuser@example.com",
  "password": "SecurePass123!",
  "name": "New User",
  "acceptedTerms": true
}
```
**期待する出力**:
```json
{
  "user": {
    "id": "user-new-123",
    "email": "newuser@example.com",
    "name": "New User",
    "status": "pending_verification",
    "createdAt": "2024-01-01T12:00:00Z"
  },
  "verificationToken": "verify-token-xyz"
}
```
**前提条件**:
- メールアドレス "newuser@example.com" が未使用である
- 利用規約に同意している（acceptedTerms: true）
**事後条件**:
- ユーザーアカウントが作成される
- メール確認トークンが生成される
- 確認メールが送信される
- ユーザー作成イベントがログに記録される

## 異常系テスト

### TC002: 既存メールアドレスでの登録失敗
**テスト内容**: 既に使用されているメールアドレスで登録が失敗することを確認
**入力データ**:
```json
{
  "email": "existing@example.com",
  "password": "SecurePass123!",
  "name": "Test User",
  "acceptedTerms": true
}
```
**期待する出力**:
```json
{
  "success": false,
  "error": "EMAIL_ALREADY_EXISTS",
  "message": "このメールアドレスは既に使用されています"
}
```
**前提条件**:
- メールアドレス "existing@example.com" が既に登録されている
**事後条件**:
- ユーザーアカウントは作成されない

### TC003: 利用規約未同意での登録失敗
**テスト内容**: 利用規約に同意していない場合に登録が失敗することを確認
**入力データ**:
```json
{
  "email": "newuser2@example.com",
  "password": "SecurePass123!",
  "name": "Test User",
  "acceptedTerms": false
}
```
**期待する出力**:
```json
{
  "success": false,
  "error": "TERMS_NOT_ACCEPTED",
  "message": "利用規約への同意が必要です"
}
```
**前提条件**:
- 利用規約への同意が必須である
**事後条件**:
- ユーザーアカウントは作成されない

### TC004: 不正なメールアドレス形式での登録失敗
**テスト内容**: 不正な形式のメールアドレスで登録が失敗することを確認
**入力データ**:
```json
{
  "email": "invalid-email-format",
  "password": "SecurePass123!",
  "name": "Test User",
  "acceptedTerms": true
}
```
**期待する出力**:
```json
{
  "success": false,
  "error": "INVALID_EMAIL_FORMAT",
  "message": "メールアドレスの形式が正しくありません"
}
```
**前提条件**:
- なし
**事後条件**:
- ユーザーアカウントは作成されない

### TC005: 弱いパスワードでの登録失敗
**テスト内容**: セキュリティ要件を満たさないパスワードで登録が失敗することを確認
**入力データ**:
```json
{
  "email": "newuser3@example.com",
  "password": "123",
  "name": "Test User",
  "acceptedTerms": true
}
```
**期待する出力**:
```json
{
  "success": false,
  "error": "WEAK_PASSWORD",
  "message": "パスワードが安全性要件を満たしていません",
  "details": [
    "最低8文字が必要です",
    "大文字と小文字を含める必要があります",
    "数字を含める必要があります",
    "特殊文字を含める必要があります"
  ]
}
```
**前提条件**:
- パスワードポリシーが設定されている
**事後条件**:
- ユーザーアカウントは作成されない

## 境界値テスト

### TC006: 最小長名前での登録
**テスト内容**: 最小長の名前（1文字）で登録が成功することを確認
**入力データ**:
```json
{
  "email": "minname@example.com",
  "password": "SecurePass123!",
  "name": "A",
  "acceptedTerms": true
}
```
**期待する出力**: 正常系と同様の成功レスポンス
**前提条件**:
- 名前の最小長が1文字である
**事後条件**: 正常系と同様

### TC007: 最大長名前での登録
**テスト内容**: 最大長の名前（100文字）で登録が成功することを確認
**入力データ**:
```json
{
  "email": "maxname@example.com",
  "password": "SecurePass123!",
  "name": "A very long name that contains exactly one hundred characters for testing maximum length boundary",
  "acceptedTerms": true
}
```
**期待する出力**: 正常系と同様の成功レスポンス
**前提条件**:
- 名前の最大長が100文字である
**事後条件**: 正常系と同様

### TC008: 最大長メールアドレスで登録
**テスト内容**: 最大長のメールアドレス（320文字）で登録が成功することを確認
**入力データ**:
```json
{
  "email": "very-long-local-part-that-reaches-maximum-allowed-length-for-email-addresses@very-long-domain-name-that-also-reaches-the-maximum-allowed-length-for-domain-names-in-email-addresses.example.com",
  "password": "SecurePass123!",
  "name": "Test User",
  "acceptedTerms": true
}
```
**期待する出力**: 正常系と同様の成功レスポンス
**前提条件**:
- メールアドレスの最大長が320文字である
**事後条件**: 正常系と同様

## セキュリティテスト

### TC009: SQLインジェクション攻撃の防止
**テスト内容**: SQLインジェクション攻撃を含む入力が適切にサニタイズされることを確認
**入力データ**:
```json
{
  "email": "test'; DROP TABLE users; --@example.com",
  "password": "SecurePass123!",
  "name": "Test User",
  "acceptedTerms": true
}
```
**期待する出力**:
```json
{
  "success": false,
  "error": "INVALID_EMAIL_FORMAT",
  "message": "メールアドレスの形式が正しくありません"
}
```
**前提条件**:
- 入力検証とサニタイゼーションが実装されている
**事後条件**:
- データベースに影響を与えない
- 悪意のある入力が適切にブロックされる

### TC010: XSS攻撃の防止
**テスト内容**: XSS攻撃を含む名前入力が適切にサニタイズされることを確認
**入力データ**:
```json
{
  "email": "xsstest@example.com",
  "password": "SecurePass123!",
  "name": "<script>alert('XSS')</script>",
  "acceptedTerms": true
}
```
**期待する出力**: 名前がエスケープ処理された成功レスポンス
**前提条件**:
- XSS防止策が実装されている
**事後条件**:
- スクリプトタグが無害化される
- ユーザーは正常に作成される

## パフォーマンステスト

### TC011: 大量同時登録処理
**テスト内容**: 100件の同時登録要求を処理できることを確認
**入力データ**: 100件のユニークな登録情報
**期待する出力**: 全てのリクエストが5秒以内に処理される
**前提条件**:
- システムが並行処理に対応している
**事後条件**:
- 全ユーザーが適切に作成される
- メール送信キューが適切に処理される

## 重複処理テスト

### TC012: 同時重複登録の防止
**テスト内容**: 同じメールアドレスでの同時登録要求が適切に処理されることを確認
**入力データ**: 同一メールアドレスでの2つの同時リクエスト
**期待する出力**: 1つは成功、もう1つは "EMAIL_ALREADY_EXISTS" エラー
**前提条件**:
- データベースレベルでの一意制約が設定されている
**事後条件**:
- 1つのアカウントのみが作成される