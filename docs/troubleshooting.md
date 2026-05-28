# トラブルシューティング

## セットアップ・起動時のエラー

---

### `npm install` で vitest のバージョン不整合エラー

**症状**
```
npm error ERESOLVE could not resolve
npm error peerOptional vitest@"^3.2.0" from @nuxt/test-utils@x.x.x
```

**原因**
`@nuxt/test-utils` の最新版が `vitest@^3.x` を要求するが、`package.json` に `vitest@^1.x` が指定されている。

**解決策**
`frontend/package.json` の `vitest` を `^3.2.0` 以上に更新する。

```json
"vitest": "^3.2.0"
```

---

### DBポート 3306 が既に使用中

**症状**
```
Error: Bind for 0.0.0.0:3306 failed: port is already allocated
```

**原因**
他のプロジェクトのMySQLコンテナが 3306 を占有している。

**解決策**
`docker-compose.yml` のポートマッピングを変更し、`backend/.env` も合わせて更新する。

```yaml
# docker-compose.yml
db:
  ports:
    - "3308:3306"  # ホスト側を 3308 に変更
```

```env
# backend/.env
DATABASE_URL="mysql://user:password@localhost:3308/keijiban"
```

> `backend/.env.production` の `DATABASE_URL` はコンテナ内部通信（`db:3306`）なので変更不要。

---

### Prisma マイグレーション時の shadow DB 権限エラー

**症状**
```
Error: P3014
Prisma Migrate could not create the shadow database.
User `user` was denied access on the database `keijiban`
```

**原因**
`prisma migrate dev` はマイグレーション検証用に shadow database（一時的な別DB）を作成する。
Docker の MySQL で作成した `user` アカウントにはデフォルトで CREATE DATABASE 権限がない。

**解決策**
root アカウントで全権限を付与する。

```bash
docker compose exec db mysql -u root -prootpassword \
  -e "GRANT ALL PRIVILEGES ON *.* TO 'user'@'%'; FLUSH PRIVILEGES;"
```

> 本番では権限を絞ることを推奨。開発環境のみ全権限を付与する。

---

### `make setup` 実行時に DB 接続エラー

**症状**
```
Error: P1000: Authentication failed against database server at `localhost`
```
または
```
Error: Can't reach database server at `localhost:3308`
```

**原因**
MySQL コンテナが起動していない状態でマイグレーションを実行している。

**解決策**
DB コンテナを先に起動してから `make setup` を実行する（初回のみ）。

```bash
# 1. DB コンテナを起動
docker compose up -d db

# 2. ヘルスチェックが通るまで待つ（10〜30秒）
docker compose ps  # db の STATUS が (healthy) になるまで待機

# 3. マイグレーション実行
make migrate name=init

# または make setup を再実行
make setup
```

---

### ログインで「Invalid credentials」

**症状**
正しいはずの認証情報でログインできない。

**原因**
シードデータが投入されていないため、ユーザーが存在しない。

**解決策**

```bash
make seed
```

シードユーザー情報:

| メールアドレス | パスワード | 権限 |
|---|---|---|
| `admin@example.com` | `admin1234` | ADMIN |
| `user@example.com` | `password123` | USER |

---

### `nuxt prepare` が実行されていない（型エラー）

**症状**
フロントエンドで `Cannot find module '#imports'` 等の型エラーが発生する。

**原因**
`npm install` 後に `nuxt prepare` が実行されていない（`.nuxt/` ディレクトリが存在しない）。

**解決策**
`npm install` は `postinstall` スクリプトで `nuxt prepare` を自動実行するが、失敗した場合は手動実行する。

```bash
cd frontend
npx nuxt prepare
# または
make prepare
```

---

## 開発中のエラー

---

### フロントエンドから API に繋がらない（CORS エラー）

**症状**
ブラウザのコンソールに `CORS policy: No 'Access-Control-Allow-Origin'` が表示される。

**原因・確認箇所**
1. `backend/.env` の `FRONTEND_URL` が正しいか確認する
   ```env
   FRONTEND_URL="http://localhost:3001"
   ```
2. NestJS が起動しているか確認する（`make dev-backend`）
3. `frontend/.env` の `API_BASE_URL` が正しいか確認する
   ```env
   API_BASE_URL=http://localhost:3000
   ```

---

### アバター画像が表示されない（404）

**症状**
アバター画像のURLにアクセスすると 404 が返る。

**原因・確認箇所**
1. `backend/uploads/avatars/` ディレクトリが存在するか確認する
   ```bash
   mkdir -p backend/uploads/avatars
   ```
2. NestJS の `main.ts` で静的ファイル配信が設定されているか確認する
3. 開発時: `frontend/.env` の `API_BASE_URL` が正しいか（画像 URL の prefix に使用）

---

### Prisma Client の型が古い（スキーマ変更後）

**症状**
`schema.prisma` を変更後、TypeScript で型エラーが出る。

**解決策**
Prisma Client を再生成する。

```bash
make generate
# または
cd backend && npx prisma generate
```

---

## Docker 関連のエラー

---

### backend コンテナが起動しない（DB 接続失敗）

**症状**
`docker compose logs backend` に DB 接続エラーが表示される。

**確認手順**
```bash
docker compose ps        # db の STATUS を確認
docker compose logs db   # DB のエラーログを確認
```

`db` が `(health: starting)` のままの場合は起動完了を待つ。
`(unhealthy)` の場合は DB 自体のエラーを調査する。

---

### `docker compose up --build` でフロントエンドが古いまま

**症状**
コードを変更して再ビルドしても反映されない。

**解決策**
nginx イメージのキャッシュをクリアして再ビルドする。

```bash
docker compose build --no-cache frontend
docker compose up -d
```

---

### DB のデータをリセットしたい

> **注意**: 全データが削除される。開発環境でのみ実施する。

```bash
docker compose down -v                          # コンテナ＋ボリューム削除
docker compose up -d db                         # DB 起動
docker compose exec db mysql -u root -prootpassword \
  -e "GRANT ALL PRIVILEGES ON *.* TO 'user'@'%'; FLUSH PRIVILEGES;"
make migrate name=init                          # マイグレーション再適用
make seed                                       # シードデータ投入
```

---

### `.env.production` の変更が反映されない

**解決策**
環境変数はコンテナ起動時に読み込まれるため、再起動で反映される。

```bash
docker compose restart backend
```

---

## テスト実行時のエラー

---

### フロントエンドテストで `Cannot find module '~/stores/...'` エラー

**原因**
`vitest.config.ts` の `resolve.alias` に `~` → プロジェクトルートのマッピングが必要。

**確認**
`frontend/vitest.config.ts` に以下が設定されているか確認する。

```ts
resolve: {
  alias: {
    '~': resolve(__dirname, '.'),
    '#app': resolve(__dirname, 'tests/__mocks__/nuxt-app.ts'),
    '#imports': resolve(__dirname, 'tests/__mocks__/nuxt-imports.ts'),
  },
},
```

---

### バックエンドテストで Prisma のモックエラー

**症状**
```
TypeError: Cannot read properties of undefined (reading 'findUnique')
```

**解決策**
テストファイルで `PrismaService` を正しくモック化する。

```ts
const mockPrismaService = {
  user: { findUnique: jest.fn(), create: jest.fn(), ... },
  thread: { findMany: jest.fn(), ... },
}
```
