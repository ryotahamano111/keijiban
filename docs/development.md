# 開発手順書

## 前提条件

以下がインストール済みであること。

| ツール | 推奨バージョン | 確認コマンド |
|---|---|---|
| Node.js | 20.19.0（`.tool-versions` で固定） | `node -v` |
| asdf または nodenv | 最新 | `asdf version` |
| npm | 10.x 以上 | `npm -v` |
| MySQL | 8.x | `mysql --version` |
| Docker | 24.x 以上 | `docker -v` |
| Docker Compose | v2.x | `docker compose version` |

プロジェクトルートの `.tool-versions` に `nodejs 20.19.0` が記載されており、asdf を使用している場合は自動的にバージョンが切り替わる。

---

## 1. 初回セットアップ

### 1-1. リポジトリのクローン

```bash
git clone <repository-url>
cd keijiban
```

### 1-2. 依存パッケージのインストール

```bash
# バックエンド
cd backend
npm install

# フロントエンド
cd ../frontend
npm install
```

### 1-3. 環境変数の設定

**バックエンド**

```bash
cp backend/.env.example backend/.env
```

`backend/.env` を編集:

```env
DATABASE_URL="mysql://user:password@localhost:3306/keijiban"
JWT_SECRET="your-secret-key"   # 十分にランダムな文字列を設定
PORT=3000
UPLOAD_DIR="uploads/avatars"
UPLOAD_MAX_SIZE_MB=5
```

**フロントエンド**

```bash
cp frontend/.env.example frontend/.env
```

`frontend/.env` を編集:

```env
API_BASE_URL=http://localhost:3000
```

> Nuxt 3 では `VITE_` プレフィックスではなく `nuxt.config.ts` の `runtimeConfig.public` 経由で公開する。

### 1-4. データベースの準備

MySQL が起動している状態で実行する。

```bash
# データベースの作成
mysql -u root -p -e "CREATE DATABASE keijiban CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p -e "CREATE USER 'user'@'localhost' IDENTIFIED BY 'password';"
mysql -u root -p -e "GRANT ALL PRIVILEGES ON keijiban.* TO 'user'@'localhost';"
mysql -u root -p -e "FLUSH PRIVILEGES;"
```

### 1-5. マイグレーションの実行

```bash
cd backend
npx prisma migrate dev --name init
```

### 1-6. シードデータの投入（任意）

```bash
cd backend
npx prisma db seed
```

---

## 2. 開発サーバーの起動

バックエンドとフロントエンドをそれぞれ別のターミナルで起動する。

### バックエンド（NestJS）

```bash
cd backend
npm run start:dev
```

- ホットリロード有効（`@nestjs/cli` の watch モード）
- `http://localhost:3000` で起動

### フロントエンド（Nuxt 3 SSR）

```bash
cd frontend
npm run dev
```

- HMR（Hot Module Replacement）有効
- `http://localhost:3001` で起動
- `devServer.port: 3001` は `nuxt.config.ts` に明示設定済み

---

## 3. 主要コマンド一覧

### バックエンド

| コマンド | 説明 |
|---|---|
| `npm run start:dev` | 開発サーバー起動（ホットリロード） |
| `npm run start` | 通常起動（ビルド済みコードを実行） |
| `npm run start:prod` | 本番起動 |
| `npm run build` | TypeScript をビルド（`dist/` に出力） |
| `npm run lint` | ESLint を実行 |
| `npm run format` | Prettier でフォーマット |
| `npm run test` | 全テストを実行 |
| `npm run test:watch` | テストをウォッチモードで実行 |
| `npm run test:coverage` | カバレッジレポートを出力 |

### フロントエンド

| コマンド | 説明 |
|---|---|
| `npm run dev` | 開発サーバー起動（HMR） |
| `npm run build` | 本番ビルド（`dist/` に出力） |
| `npm run preview` | ビルド済みファイルをローカルでプレビュー |
| `npm run lint` | ESLint を実行 |
| `npm run format` | Prettier でフォーマット |
| `npm run test` | 全テストを実行（Vitest） |
| `npm run test:watch` | テストをウォッチモードで実行 |
| `npm run test:coverage` | カバレッジレポートを出力 |

---

## 4. Prisma コマンド

すべて `backend/` ディレクトリで実行する。

| コマンド | 説明 |
|---|---|
| `npx prisma migrate dev --name <名前>` | マイグレーションファイルを作成して適用（開発用） |
| `npx prisma migrate deploy` | 既存のマイグレーションを適用（本番・CI用） |
| `npx prisma migrate reset` | DBをリセットしてマイグレーションを再適用（開発用） |
| `npx prisma migrate status` | マイグレーションの適用状況を確認 |
| `npx prisma generate` | `schema.prisma` から Prisma Client を再生成 |
| `npx prisma db seed` | シードデータを投入（`prisma/seed.ts`） |
| `npx prisma studio` | ブラウザ上でDBを操作できる GUI を起動（`http://localhost:5555`） |
| `npx prisma format` | `schema.prisma` をフォーマット |
| `npx prisma validate` | `schema.prisma` の構文チェック |

### スキーマ変更の流れ

```
1. schema.prisma を編集
2. npx prisma format              # フォーマット
3. npx prisma validate            # 構文チェック
4. npx prisma migrate dev --name <変更内容を表す名前>
                                  # マイグレーションファイル生成 + DB適用 + Prisma Client 再生成
```

---

## 5. テストの実行

### バックエンド（Jest）

```bash
cd backend

# 全テスト実行
npm run test

# 特定ファイルのみ
npm run test -- test/auth.service.spec.ts

# ウォッチモード
npm run test:watch

# カバレッジ
npm run test:coverage
```

### フロントエンド（Vitest）

```bash
cd frontend

# 全テスト実行
npm run test

# 特定ファイルのみ（ストアテスト）
npm run test -- tests/stores/auth.spec.ts

# 特定ファイルのみ（コンポーネントテスト）
npm run test -- tests/components/PostForm.spec.ts

# ウォッチモード（UIあり）
npm run test:watch

# カバレッジ
npm run test:coverage
```

#### テストファイル構成

```
frontend/tests/
├── setup.ts                    # グローバルセットアップ（Vue/Nuxt API を globalThis に注入）
├── stores/                     # Pinia ストアのユニットテスト
├── composables/                # composable のユニットテスト
├── middleware/                 # ルートガードのユニットテスト
├── utils/                      # ユーティリティ関数のユニットテスト
└── components/                 # コンポーネント単体テスト
    ├── AppHeader.spec.ts
    ├── SearchField.spec.ts
    ├── ThreadCard.spec.ts
    ├── PostItem.spec.ts
    └── PostForm.spec.ts
```

---

## 6. ログの確認

### ログ出力の概要

| 層 | 実装 | 出力内容 |
|---|---|---|
| バックエンド（NestJS）| `HttpLoggerMiddleware` | 全 HTTP リクエスト: `[HTTP] GET /api/threads 200 +12ms` |
| バックエンド（NestJS）| 各 Service の `Logger` | 認証・スレッド・投稿の操作イベント |
| フロントエンド（Nuxt SSR）| `server/middleware/logger.ts` | SSR リクエスト: `[Nuxt] GET / 200 +5ms` |

### バックエンドログの確認

#### 開発時

```bash
cd backend
npm run start:dev
# ターミナルに NestJS のログがリアルタイム出力される
```

ログ例:
```
[HTTP] POST /api/auth/login 200 +43ms
[AuthService] Login success: userId=3 email=taro@example.com
[HTTP] POST /api/threads 201 +21ms
[ThreadsService] Thread created: id=5 title="Vue3について" userId=3
[HTTP] DELETE /api/threads/5 200 +15ms
[ThreadsService] Thread deleted: id=5 by userId=3
```

ログレベル:
- `log`: 正常操作（ログイン成功・リソース作成/削除等）
- `warn`: 認証失敗（パスワード不一致・無効アカウント等）
- `error`: 5xx エラー

#### Docker 使用時

```bash
# バックエンドのログをリアルタイム表示
docker compose logs -f backend

# 直近 100 行を確認
docker compose logs --tail=100 backend
```

### フロントエンドログの確認

#### 開発時

```bash
cd frontend
npm run dev
# ターミナルに Nuxt/Nitro のログがリアルタイム出力される
```

#### Docker 使用時

```bash
docker compose logs -f frontend
```

---

## 7. Docker Compose を使ったデプロイ

### コンテナ構成

| サービス名 | イメージ | 役割 |
|---|---|---|
| `nginx` | `nginx/Dockerfile`（マルチステージ） | フロントのビルド + 静的配信 + リバースプロキシ |
| `backend` | `backend/Dockerfile`（マルチステージ） | NestJS API サーバー |
| `db` | `mysql:8` | MySQL データベース |

`db` には `healthcheck` が設定されており、MySQL が完全に起動してから `backend` が接続しにいく（`depends_on: condition: service_healthy`）。

### 初回起動

```bash
# プロジェクトルートで実行

# 1. 本番用環境変数を作成（サンプルをコピーして編集）
cp backend/.env.production.example backend/.env.production
# DATABASE_URL のホストが "db"（コンテナ名）になっていることを確認
# JWT_SECRET を本番用のランダムな文字列に変更
# DB パスワードを docker-compose.yml の設定と合わせる

# 2. イメージをビルドして起動
docker compose up -d --build

# 3. DB マイグレーションを適用（初回のみ）
docker compose exec backend npx prisma migrate deploy

# 4. シードデータを投入（任意）
docker compose exec backend npx prisma db seed
```

### 日常的な操作

| コマンド | 説明 |
|---|---|
| `docker compose up -d` | コンテナをバックグラウンドで起動 |
| `docker compose up -d --build` | イメージを再ビルドして起動 |
| `docker compose down` | コンテナを停止・削除（DB データは保持） |
| `docker compose down -v` | コンテナ・ボリューム（DB データ）を削除 |
| `docker compose ps` | コンテナの稼働状況を確認 |
| `docker compose restart backend` | バックエンドコンテナのみ再起動 |
| `docker compose logs -f` | 全コンテナのログをリアルタイム表示 |
| `docker compose logs -f backend` | バックエンドのログのみ表示 |
| `docker compose logs -f nginx` | Nginx のログのみ表示 |
| `docker compose exec backend sh` | バックエンドコンテナにシェルで入る |
| `docker compose exec backend npx prisma migrate deploy` | コンテナ内でマイグレーション適用 |
| `docker compose exec backend npx prisma studio` | コンテナ内で Prisma Studio を起動 |
| `docker compose exec db mysql -u user -p keijiban` | DB に直接接続 |

### アプリケーションの更新

```bash
# コードを変更後
docker compose up -d --build

# スキーマ変更がある場合のみ
docker compose exec backend npx prisma migrate deploy
```

### 環境変数（Docker）

| サービス | 変数名 | 値 | 用途 |
|---|---|---|---|
| frontend | `NUXT_API_BASE_SSR` | `http://backend:3000` | SSR 時のバックエンド API URL（Nuxt ランタイム設定上書き） |

> `NUXT_API_BASE_SSR` は `runtimeConfig.apiBaseSSR` を起動時に上書きする。ブラウザ側（クライアント）は同一オリジン経由（`/api/*` → nginx → backend）でアクセスするため空文字がデフォルト。

---

## 8. よくある問題と対処

### `DATABASE_URL` の接続エラー

```
Error: Can't reach database server at localhost:3306
```

- MySQL が起動しているか確認: `brew services list | grep mysql`（macOS）
- `.env` の `DATABASE_URL` のホスト・ポート・認証情報を確認

### `npx prisma migrate dev` 後に型エラーが出る

Prisma Client の再生成が必要な場合がある。

```bash
cd backend
npx prisma generate
```

### フロントエンドから API に繋がらない（CORS エラー）

開発時は `API_BASE_URL=http://localhost:3000` が `frontend/.env` に設定されているか確認する。
本番（Docker Compose）では Nginx がプロキシするため `API_BASE_URL` は空でよい。

### アバター画像が表示されない

`backend/uploads/avatars/` ディレクトリが存在しているか確認する。

```bash
mkdir -p backend/uploads/avatars
```

### Docker: backend が起動しない（DB 接続エラー）

`docker compose ps` でコンテナの状態を確認し、`db` の STATUS が `healthy` になっているか確認する。
`healthcheck` が通るまで数十秒かかる場合がある。

```bash
docker compose ps
docker compose logs db
```

### Docker: `docker compose up --build` でフロントが古いまま

`nginx` サービスのイメージキャッシュが残っている場合がある。キャッシュを無効化して再ビルドする。

```bash
docker compose build --no-cache nginx
docker compose up -d
```

### Docker: DB のデータをリセットしたい

ボリュームごと削除してから再起動する。**DB の全データが消えるため注意。**

```bash
docker compose down -v
docker compose up -d --build
docker compose exec backend npx prisma migrate deploy
```

### Docker: `.env.production` の変更が反映されない

環境変数はイメージビルド時ではなく起動時に読み込まれるため、コンテナを再起動するだけで反映される。

```bash
docker compose restart backend
```

### アバター画像が再ビルド後に消える

`uploads_data` ボリュームが正しくマウントされているか確認する。

```bash
docker volume ls | grep uploads
docker inspect keijiban-backend-1 | grep -A5 Mounts
```

`docker compose down -v` を実行するとボリュームごと削除されるため注意。通常の再ビルドは `docker compose up -d --build` を使用すること。

### `describe` が見つからない（TypeScript エラー）

`backend/tsconfig.json` に `"types": ["jest", "node"]` が設定されているか確認する。IDE の TypeScript サーバーを再起動（`Cmd+Shift+P` → `TypeScript: Restart TS Server`）すると解消されることがある。
