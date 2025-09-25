# Projectドメインのユースケース

## listProjects
**説明**: ユーザーのプロジェクト一覧を取得する
**入力**:
- userId: string
- filter?: ProjectFilter
- sort?: ProjectSort
- pagination?: Pagination
**出力**:
- projects: Project[]
- totalCount: number
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## createProject
**説明**: 新しいプロジェクトを作成する
**入力**:
- userId: string
- name: string
- description?: string
- templateId?: string
**出力**:
- project: Project
**事前条件**:
- ユーザーが認証済みである
- プロジェクト作成制限内である
**事後条件**:
- プロジェクトが作成される
- デフォルトページが作成される

## deleteProject
**説明**: プロジェクトを削除する
**入力**:
- projectId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- プロジェクトが存在する
- ユーザーが所有者である
**事後条件**:
- プロジェクトが削除される
- 関連リソースがクリーンアップされる

## getProject
**説明**: プロジェクトの詳細情報を取得する
**入力**:
- projectId: string
- userId: string
**出力**:
- project: Project
**事前条件**:
- プロジェクトが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## updateProject
**説明**: プロジェクト情報を更新する
**入力**:
- projectId: string
- userId: string
- name?: string
- description?: string
- settings?: ProjectSettings
**出力**:
- project: Project
**事前条件**:
- プロジェクトが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- プロジェクト情報が更新される

## duplicateProject
**説明**: 既存プロジェクトを複製する
**入力**:
- sourceProjectId: string
- userId: string
- newName: string
**出力**:
- project: Project
**事前条件**:
- 元プロジェクトが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- 新しいプロジェクトが作成される
- すべてのページとコンテンツが複製される

## createProjectFromTemplate
**説明**: テンプレートから新しいプロジェクトを作成する
**入力**:
- templateId: string
- userId: string
- projectName: string
**出力**:
- project: Project
**事前条件**:
- テンプレートが存在する
- ユーザーがテンプレートへのアクセス権を持つ
**事後条件**:
- プロジェクトが作成される
- テンプレートの内容が適用される

## searchProjects
**説明**: プロジェクトを検索する
**入力**:
- userId: string
- searchQuery: string
**出力**:
- projects: Project[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## filterProjects
**説明**: 条件に基づいてプロジェクトをフィルタリングする
**入力**:
- userId: string
- filter: ProjectFilter
**出力**:
- projects: Project[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## publishProject
**説明**: プロジェクトを公開する
**入力**:
- projectId: string
- userId: string
- publishSettings?: PublishSettings
**出力**:
- publishedUrl: string
- status: PublishStatus
**事前条件**:
- プロジェクトが存在する
- ユーザーが公開権限を持つ
**事後条件**:
- プロジェクトが公開される
- 公開URLが生成される

## unpublishProject
**説明**: プロジェクトの公開を停止する
**入力**:
- projectId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- プロジェクトが公開中である
- ユーザーが公開権限を持つ
**事後条件**:
- プロジェクトが非公開になる

## updateProjectSettings
**説明**: プロジェクトの詳細設定を更新する
**入力**:
- projectId: string
- userId: string
- settings: ProjectSettings
**出力**:
- project: Project
**事前条件**:
- プロジェクトが存在する
- ユーザーが設定変更権限を持つ
**事後条件**:
- プロジェクト設定が更新される

## archiveProject
**説明**: プロジェクトをアーカイブする
**入力**:
- projectId: string
- userId: string
**出力**:
- success: boolean
**事前条件**:
- プロジェクトが存在する
- ユーザーが所有者である
**事後条件**:
- プロジェクトがアーカイブされる
- プロジェクトリストから非表示になる

## restoreProject
**説明**: アーカイブされたプロジェクトを復元する
**入力**:
- projectId: string
- userId: string
**出力**:
- project: Project
**事前条件**:
- プロジェクトがアーカイブされている
- ユーザーが所有者である
**事後条件**:
- プロジェクトが復元される
- プロジェクトリストに表示される

## generateAPIKey
**説明**: プロジェクト用のAPIキーを生成する
**入力**:
- projectId: string
- userId: string
- keyName: string
- permissions: string[]
**出力**:
- apiKey: string
- keyId: string
**事前条件**:
- プロジェクトが存在する
- ユーザーがAPIキー生成権限を持つ
**事後条件**:
- APIキーが生成される
- キーが有効化される

## revokeAPIKey
**説明**: プロジェクトのAPIキーを無効化する
**入力**:
- projectId: string
- userId: string
- keyId: string
**出力**:
- success: boolean
**事前条件**:
- APIキーが存在する
- ユーザーがAPIキー管理権限を持つ
**事後条件**:
- APIキーが無効化される

## getRecentProjects
**説明**: 最近アクセスしたプロジェクトを取得する
**入力**:
- userId: string
- limit?: number
**出力**:
- projects: Project[]
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## getProjectHistory
**説明**: プロジェクトの変更履歴を取得する
**入力**:
- projectId: string
- userId: string
- limit?: number
**出力**:
- history: ProjectHistoryEntry[]
**事前条件**:
- プロジェクトが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし

## exportProjectList
**説明**: プロジェクト一覧をエクスポートする
**入力**:
- userId: string
- format: 'csv' | 'json'
**出力**:
- exportData: string
**事前条件**:
- ユーザーが認証済みである
**事後条件**:
- なし

## sortProjects
**説明**: プロジェクトを指定条件でソートする
**入力**:
- projects: Project[]
- sortBy: 'name' | 'createdAt' | 'updatedAt'
- order: 'asc' | 'desc'
**出力**:
- sortedProjects: Project[]
**事前条件**:
- なし
**事後条件**:
- なし

## bulkUpdateProjects
**説明**: 複数のプロジェクトを一括更新する
**入力**:
- projectIds: string[]
- userId: string
- updates: Partial<Project>
**出力**:
- updatedCount: number
**事前条件**:
- プロジェクトが存在する
- ユーザーが編集権限を持つ
**事後条件**:
- 指定されたプロジェクトが更新される

## bulkDeleteProjects
**説明**: 複数のプロジェクトを一括削除する
**入力**:
- projectIds: string[]
- userId: string
**出力**:
- deletedCount: number
**事前条件**:
- プロジェクトが存在する
- ユーザーが削除権限を持つ
**事後条件**:
- 指定されたプロジェクトが削除される

## checkQuotaUsage
**説明**: プロジェクトのリソース使用状況を確認する
**入力**:
- projectId: string
- userId: string
**出力**:
- usage: QuotaUsage
**事前条件**:
- プロジェクトが存在する
- ユーザーがアクセス権限を持つ
**事後条件**:
- なし