# アーキテクチャ概要

## 1. システム構成

### 開発環境

```
ブラウザ
  │
  ├─ http://localhost:3001/*        → Nuxt 3 SSR サーバー（frontend）
  │       │
  │       ├─ /api/health           → Nuxt server/api（Nitro）が処理
  │       └─ axios 経由でNestJSへ   → http://localhost:3000/api/*
  │
  └─ http://localhost:3000/api/*   → NestJS（backend）
  └─ http://localhost:3000/uploads/ → NestJS 静的ファイル配信（アバター画像）

MySQL: localhost:3308（Dockerコンテナ、ホスト側ポート）
       ※ payment_group_manager 等が 3306 を使用しているため 3308 にオフセット
```

| サービス | ホストポート | 役割 |
|---|---|---|
| frontend（Nuxt） | 3001 | SSR + ページ配信 + Nuxt server API |
| backend（NestJS） | 3000 | REST API + アバター静的配信 |
| db（MySQL） | 3308 | データ永続化 |

### 本番環境（Docker Compose）

```
ブラウザ
  │
  └─ http://localhost:80            → Nginx（nginx サービス）
         │
         ├─ /api/health proxy_pass → frontend:3001（Nuxt server API）
         ├─ /api/*     proxy_pass → backend:3000（NestJS）
         ├─ /uploads/* proxy_pass → backend:3000（NestJS 静的配信）
         └─ /*         proxy_pass → frontend:3001（Nuxt SSR サーバー）

Docker 内部ネットワーク（keijiban_fixed_default）:
  backend ──→ db:3306（MySQL）
  frontend ─→ backend:3000（SSR 時の API コール: NUXT_API_BASE_SSR）
  ブラウザ ─→ nginx:80/api/* （クライアント時は同一オリジン経由）
```

| サービス | 内部ポート | 外部公開 | 役割 |
|---|---|---|---|
| nginx | 80 | :80 | リバースプロキシ |
| frontend | 3001 | なし | Nuxt SSR サーバー |
| backend | 3000 | なし | NestJS REST API |
| db | 3306 | なし | MySQL |

**アバター画像の永続化**：`uploads_data` Docker ボリュームを `/app/uploads/avatars` にマウント。コンテナ再ビルド後もアップロード済み画像が保持される。

---

## 2. リクエストフロー

### 通常ページ（例: スレッド一覧 `/`）

```
1. ブラウザ → nginx:80 /
2. nginx → frontend:3001 /
3. Nuxt SSR サーバー:
   a. pages/index.vue の setup を実行
   b. useAsyncData で threadsStore.fetchThreads() を呼び出し
   c. frontend → backend:3000 /api/threads （NUXT_API_BASE_SSR による内部通信）
   d. NestJS がDB照会してレスポンス
   e. スレッドデータを埋め込んだ HTML を生成
4. nginx → ブラウザ（完全な HTML）
5. ブラウザ側でハイドレーション（Vue がイベントリスナーを付与）
6. 以降のユーザー操作は SPA として動作
   ※ クライアント側 API コールは同一オリジン（/api/*）経由で nginx が振り分け
```

### SSR とクライアントの API URL 使い分け

```
【SSR 時（Nuxt サーバー内部）】
useApiClient() → import.meta.server = true
→ baseURL = config.apiBaseSSR = http://backend:3000（Docker 内部通信）

【クライアント時（ブラウザ）】
useApiClient() → import.meta.server = false
→ baseURL = ''（同一オリジン）
→ /api/* リクエスト → nginx → backend:3000

環境変数: NUXT_API_BASE_SSR=http://backend:3000（docker-compose.yml）
開発時デフォルト: http://localhost:3000（nuxt.config.ts）
```

### Nuxt server API（例: `GET /api/health`）

```
ブラウザ → nginx:80 /api/health

nginx の location 優先順位:
  /api/health → location = /api/health（完全一致）が優先
             → frontend:3001（Nuxt server API が処理）
  /api/*      → backend:3000（NestJS）

※ location = /api/health を追加したことで、ブラウザから直接
  http://localhost/api/health にアクセスしても 200 が返るようになった。
```

> **開発時**: `useFetch('/api/health')` は Nuxt SSR サーバーが自身の server/api を呼び出すため正常動作。

---

## 3. 認証フロー

```
[ログイン]
ブラウザ → POST /api/auth/login → NestJS → DB照合 → JWT 発行
                                              ↓
                         authStore.token = JWT（Pinia + Cookie に保存）
                         ※ @pinia-plugin-persistedstate/nuxt は SSR 互換のため
                           localStorage ではなく Cookie をデフォルトストレージとして使用

[認証付きリクエスト]
ブラウザ → useApiClient() → axios interceptor → Authorization: Bearer JWT → NestJS
                                                                              ↓
                                                              JwtStrategy.validate()
                                                              → DB で isActive 確認
                                                              → req.user にセット

[401 強制ログアウト]
NestJS が 401 返却 → axios response interceptor → authStore.logout() → navigateTo('/login')

[ルートガード]
middleware/auth.ts: authStore.token が null → navigateTo('/login')
pages/threads/new.vue: definePageMeta({ middleware: 'auth' })
```

---

## 4. 状態管理

```
Pinia Store（SSR 対応）
  ├─ auth.ts       token / user  → localStorage に永続化（pinia-plugin-persistedstate）
  ├─ threads.ts    スレッド一覧・検索状態
  ├─ posts.ts      投稿操作（loading フラグのみ）
  └─ profile.ts    プロフィール・ユーザーのスレッド/投稿一覧

SSR 時の注意:
  - サーバー側での store は各リクエストで独立したインスタンスが使われる（状態汚染なし）
  - localStorage は SSR では存在しないため、persistedstate は client 側でのみ動作
```

---

## 5. Nuxt server API と NestJS API の使い分け

| | Nuxt server/api（Nitro） | NestJS API |
|---|---|---|
| 場所 | `frontend/server/api/` | `backend/src/` |
| 用途 | フロント専用の軽量処理・BFF | ビジネスロジック・DB操作 |
| DB アクセス | 原則なし（このプロジェクトでは） | Prisma 経由でアクセス |
| 現在の実装 | `GET /api/health`（ヘルスチェック） | 認証・CRUD・管理機能すべて |
| 将来の拡張例 | データ集約・キャッシュ・レート制限 | 変わらず |

---

## 6. ポート割り当て一覧

| 用途 | 開発ポート | 本番ポート（Docker内部） | 備考 |
|---|---|---|---|
| Nuxt SSR | localhost:3001 | frontend:3001 | devServer.port: 3001 |
| NestJS | localhost:3000 | backend:3000 | PORT=3000 |
| MySQL | localhost:3308 | db:3306 | ホスト 3306 は他プロジェクト使用中 |
| nginx | - | :80（ホスト公開） | 本番のみ |
