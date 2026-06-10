# 掲示板アプリ（keijiban_fixed）

NestJS バックエンド + Nuxt 3 フロントエンドで構築した掲示板アプリ。
ファイルシステムルーティング・SSR・Nuxt server API を活用したユニバーサルレンダリング構成。

## 機能

- ユーザー登録・ログイン（JWT 認証）
- スレッドの作成・削除・タイトル検索
- スレッドへの投稿・編集・削除
- プロフィール編集（名前・メールアドレス・パスワード変更）
- アバター画像のアップロード（クライアント側でクロップ）
- 管理者によるユーザーの有効・無効化
- Nuxt server API（`/api/health`）によるサーバーヘルスチェック

## 技術スタック

| カテゴリ | 技術 |
|---|---|
| フレームワーク | Nuxt 3 (SSR + クライアントハイドレーション) |
| UI コンポーネント | Vuetify 3 |
| 状態管理 | Pinia（`@pinia/nuxt` + persistedstate） |
| HTTP クライアント | axios |
| バックエンド | NestJS |
| ORM | Prisma |
| DB | MySQL 8 |
| 認証 | JWT（`@nestjs/jwt` + `passport-jwt`）|
| 画像処理 | sharp / vue-advanced-cropper |
| テスト | Vitest（フロント）/ Jest（バックエンド） |
| Linter / Formatter | ESLint + Prettier |
| 言語 | TypeScript |

## ディレクトリ構成

```
keijiban_fixed/
├── Makefile
├── docker-compose.yml
├── backend/                  # NestJS
│   ├── src/
│   │   ├── auth/
│   │   ├── threads/
│   │   ├── posts/
│   │   ├── users/
│   │   ├── admin/
│   │   └── prisma/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── uploads/avatars/
├── frontend/                 # Nuxt 3
│   ├── nuxt.config.ts
│   ├── app.vue
│   ├── pages/                # ファイルシステムルーティング
│   │   ├── index.vue         # スレッド一覧（useFetch でヘルスチェック表示）
│   │   ├── login.vue
│   │   ├── register.vue
│   │   ├── threads/
│   │   │   ├── new.vue
│   │   │   └── [id].vue
│   │   └── users/[id].vue
│   ├── server/
│   │   └── api/
│   │       └── health.get.ts  # Nuxt server API
│   ├── layouts/default.vue
│   ├── components/
│   ├── composables/
│   ├── stores/
│   ├── middleware/auth.ts
│   ├── plugins/vuetify.ts
│   ├── types/
│   ├── utils/
│   ├── eslint.config.js
│   ├── .prettierrc
│   └── tests/
├── nginx/
│   ├── Dockerfile
│   └── default.conf
└── docs/
    ├── design.md
    ├── api-spec.md
    ├── screens.md
    ├── tables.md
    └── development.md
```

## セットアップ

### 前提条件

- Node.js 20.x（[asdf](https://asdf-vm.com/) / nodenv 推奨。`.tool-versions` で 20.19.0 を指定済み）
- MySQL 8.x（ローカル開発時）
- Docker / Docker Compose（本番デプロイ時）

### 初回セットアップ

```bash
make setup
```

`make setup` は以下を順番に実行します。

1. `npm install`（バックエンド・フロントエンド両方）
2. `.env` ファイルの作成（`.env.example` からコピー）
3. `uploads/avatars/` ディレクトリの作成
4. Prisma マイグレーション実行（DB テーブル作成）

### 開発サーバー起動

```bash
# バックエンド（ターミナル 1）
make dev-backend   # http://localhost:3000/api

# フロントエンド（ターミナル 2）
make dev-frontend  # http://localhost:3001
```

### Nuxt server API の確認

```bash
# 開発時（Nuxt 直接）
curl http://localhost:3001/api/health
# => {"status":"ok","timestamp":"2026-xx-xxTxx:xx:xx.xxxZ"}

# Docker 経由（nginx が /api/health を Nuxt へルーティング）
curl http://localhost/api/health
# => {"status":"ok","timestamp":"2026-xx-xxTxx:xx:xx.xxxZ"}
```

### テスト

```bash
make test           # バックエンド（Jest）+ フロントエンド（Vitest）
make test-backend
make test-frontend
```

### Lint / Format

```bash
make lint    # ESLint（自動修正あり）
make format  # Prettier
```

### シードデータ投入

```bash
make seed
```

## Docker デプロイ

nginx（ポート 80）がリバースプロキシとして機能し、
`/api/health` → Nuxt SSR サーバー（frontend:3001、Nuxt server API）、
`/api/`・`/uploads/` → NestJS（backend:3000）、
`/` → Nuxt SSR サーバー（frontend:3001）に振り分ける。

アバター画像は Docker ボリューム（`uploads_data`）で永続化されるため、
コンテナ再起動・再ビルド後もアップロード済み画像が保持される。

```bash
# .env.production を用意してから実行
make docker-setup   # ビルド + 起動 + マイグレーション

# アクセス
# http://localhost
```
