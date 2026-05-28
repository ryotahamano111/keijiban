# デプロイ手順書

本ドキュメントは Docker Compose を使った本番デプロイ手順を記載する。
ローカル開発手順は `development.md` を参照。

---

## 前提条件

| ツール | 推奨バージョン | 確認コマンド |
|---|---|---|
| Docker | 24.x 以上 | `docker -v` |
| Docker Compose | v2.x | `docker compose version` |

---

## コンテナ構成

| サービス名 | イメージ | 役割 | 内部ポート |
|---|---|---|---|
| `nginx` | `nginx/Dockerfile` | リバースプロキシ | 80（ホスト公開） |
| `frontend` | `frontend/Dockerfile` | Nuxt 3 SSR サーバー | 3001 |
| `backend` | `backend/Dockerfile` | NestJS REST API | 3000 |
| `db` | `mysql:8` | MySQL データベース | 3306 |

nginx のリクエスト振り分け:
- `/api/*`、`/uploads/*` → `backend:3000`
- それ以外 (`/*`) → `frontend:3001`（Nuxt SSR サーバー）

---

## 初回デプロイ手順

### 1. 本番用環境変数の設定

```bash
cp backend/.env.production.example backend/.env.production
```

`backend/.env.production` を編集する:

```env
DATABASE_URL="mysql://user:password@db:3306/keijiban"  # ホストは "db"（コンテナ名）
JWT_SECRET="本番用のランダムな文字列（32文字以上推奨）"
PORT=3000
UPLOAD_DIR="uploads/avatars"
UPLOAD_MAX_SIZE_MB=5
FRONTEND_URL="http://nginx"
```

> `DATABASE_URL` のホストは `localhost` ではなく Docker Compose のサービス名 `db` にすること。

### 2. イメージのビルドとコンテナ起動

```bash
docker compose up -d --build
```

起動順序は `depends_on` により自動制御される:
1. `db` が起動し healthcheck が通る
2. `backend` が起動
3. `frontend` が起動
4. `nginx` が起動

起動確認:

```bash
docker compose ps
# 全サービスの STATUS が "Up" であることを確認
```

### 3. DB マイグレーションの適用

```bash
docker compose exec backend npx prisma migrate deploy
```

> `migrate deploy` は既存のマイグレーションファイルを適用するコマンド（shadow DB不要）。
> 本番では `migrate dev` は使用しない。

### 4. シードデータの投入（初回のみ）

```bash
docker compose exec backend npx prisma db seed
```

初期ユーザー:

| メールアドレス | パスワード | 権限 |
|---|---|---|
| `admin@example.com` | `admin1234` | ADMIN |
| `user@example.com` | `password123` | USER |

### 5. 動作確認

```bash
# アプリケーションへのアクセス
curl -I http://localhost/

# NestJS API の確認
curl http://localhost/api/threads

# Nuxt server API の確認（SSR サーバー内部で処理）
curl http://localhost:3001/api/health
# => {"status":"ok","timestamp":"..."}
```

---

## 更新デプロイ手順

### コード変更のみ（スキーマ変更なし）

```bash
# イメージを再ビルドして起動
docker compose up -d --build
```

### スキーマ変更あり

```bash
# 1. コンテナ再ビルド
docker compose up -d --build

# 2. マイグレーション適用
docker compose exec backend npx prisma migrate deploy
```

---

## ロールバック手順

### アプリケーションのロールバック

```bash
# 1. 現在のコンテナを停止
docker compose down

# 2. 前バージョンのコードに戻す（git checkout 等）
git checkout <前バージョンのコミット>

# 3. 再ビルドして起動
docker compose up -d --build
```

### DB マイグレーションのロールバック

Prisma は自動ロールバックをサポートしていない。
以下の手順で手動対応する:

```bash
# 適用済みマイグレーションの確認
docker compose exec backend npx prisma migrate status

# 特定のマイグレーションを手動で打ち消す場合は
# prisma/migrations/<対象>/migration.sql の逆操作を手動で実行する
docker compose exec db mysql -u user -p keijiban
```

---

## 日常的なメンテナンス操作

### ログの確認

```bash
# 全サービス
docker compose logs -f

# サービス別
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx
docker compose logs -f db

# 直近100行のみ
docker compose logs --tail=100 backend
```

### コンテナの状態確認

```bash
docker compose ps
```

### バックエンドコンテナへのシェルアクセス

```bash
docker compose exec backend sh
```

### DB への直接接続

```bash
docker compose exec db mysql -u user -p keijiban
```

### Prisma Studio（ブラウザ上でDBを操作）

```bash
# コンテナ内で起動（ポートフォワードが必要）
docker compose exec -p 5555:5555 backend npx prisma studio
# http://localhost:5555 でアクセス
```

---

## コンテナの停止・削除

```bash
# コンテナを停止・削除（DBデータは保持）
docker compose down

# コンテナ・ボリューム（DBデータ）をすべて削除
# ⚠️ 全データが消えるため本番では実施しない
docker compose down -v
```

---

## 環境変数変更後の反映

| 変更対象 | 反映方法 |
|---|---|
| `backend/.env.production` | `docker compose restart backend` |
| `frontend` の環境変数（`API_BASE_URL` 等） | `docker compose up -d --build frontend` |
| `docker-compose.yml` | `docker compose up -d` |
| nginx の設定 | `docker compose build --no-cache nginx && docker compose up -d` |

---

## トラブルシューティング

よくある問題と解決手順は `troubleshooting.md` を参照。
