# 掲示板アプリ 設計書

## 1. プロジェクト概要

Nuxt 3（SSR）+ NestJS で構築した掲示板アプリ。ユーザー登録・ログイン機能を備え、スレッドへの投稿・閲覧ができる。
フロントエンドはサーバーサイドレンダリング（SSR）＋クライアントハイドレーションのユニバーサルレンダリングで動作する。

### 確定技術スタック

| カテゴリ | 技術 |
|---|---|
| フロントエンド | Nuxt 3（SSR + クライアントハイドレーション） |
| UI コンポーネント | Vuetify 3 |
| 状態管理 | Pinia（`@pinia/nuxt` + `@pinia-plugin-persistedstate/nuxt`） |
| サーバー API | Nuxt server/api（Nitro）|
| バックエンド | NestJS |
| ORM | Prisma |
| DB | MySQL 8 |
| 認証 | JWT（`@nestjs/jwt` + `passport-jwt`）|
| 画像処理 | sharp（アバターリサイズ）/ vue-advanced-cropper（クライアント側クロップUI） |
| ユニットテスト | Vitest（フロントエンド）/ Jest（バックエンド: NestJS標準） |
| Linter / Formatter | ESLint（flat config）+ Prettier |
| ビルドツール | Nuxt 内蔵 Vite + Nitro |
| 言語 | TypeScript |

---

## 2. ディレクトリ構成

```
keijiban_fixed/
├── Makefile                      # 統合ビルド・開発コマンド
├── docker-compose.yml            # nginx + backend + frontend + db
├── README.md
├── backend/                      # NestJS
│   ├── src/
│   │   ├── main.ts               # エントリーポイント（CORS・静的ファイル配信設定）
│   │   ├── app.module.ts         # ルートモジュール（HttpLoggerMiddleware 適用）
│   │   ├── common/
│   │   │   └── http-logger.middleware.ts  # HTTPリクエストログ（method/URL/status/ms）
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts       # Logger: 登録・ログイン成功/失敗を記録
│   │   │   ├── jwt.strategy.ts       # Passport JWT Strategy（isActive検証含む）
│   │   │   ├── jwt-auth.guard.ts     # JwtAuthGuard
│   │   │   ├── roles.decorator.ts    # @Roles() カスタムデコレータ
│   │   │   ├── roles.guard.ts        # RolesGuard
│   │   │   └── dto/
│   │   ├── threads/                  # Logger: スレッド作成・削除を記録
│   │   ├── posts/                    # Logger: 投稿作成・更新・削除を記録
│   │   ├── users/
│   │   ├── admin/
│   │   └── prisma/
│   │       └── prisma.service.ts     # PrismaClientをDI可能なServiceとして提供
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── uploads/avatars/              # アップロードされたアバター画像の保存先
│   └── test/
│
├── frontend/                     # Nuxt 3
│   ├── nuxt.config.ts            # Nuxt設定（devServer.port: 3001、runtimeConfig等）
│   ├── app.vue                   # アプリルート（NuxtLayout > NuxtPage）
│   ├── pages/                    # ファイルシステムルーティング
│   │   ├── index.vue             # / スレッド一覧
│   │   ├── login.vue             # /login
│   │   ├── register.vue          # /register
│   │   ├── threads/
│   │   │   ├── new.vue           # /threads/new（auth middleware適用）
│   │   │   └── [id].vue          # /threads/:id（動的ルート）
│   │   └── users/
│   │       └── [id].vue          # /users/:id（動的ルート）
│   ├── server/
│   │   ├── api/
│   │   │   └── health.get.ts     # Nuxt server API（GET /api/health）
│   │   └── middleware/
│   │       └── logger.ts         # SSRリクエストログ（Nitroミドルウェア）
│   ├── layouts/
│   │   └── default.vue           # デフォルトレイアウト（AppHeader含む）
│   ├── components/               # 共通コンポーネント
│   │   ├── AppHeader.vue
│   │   ├── SearchField.vue
│   │   ├── ThreadCard.vue
│   │   ├── PostItem.vue
│   │   ├── PostForm.vue
│   │   └── AvatarUpload.vue
│   ├── composables/              # useXXX 形式の再利用ロジック
│   │   ├── useApiClient.ts       # axiosインスタンス生成（JWT付与・401ハンドリング）
│   │   ├── useAvatarUrl.ts       # アバターURL解決
│   │   ├── useThreadSearch.ts
│   │   ├── useProfileEdit.ts
│   │   ├── usePasswordChange.ts
│   │   └── usePermissions.ts     # 操作権限チェック（canEdit / canDelete）
│   ├── stores/                   # Pinia ストア
│   │   ├── auth.ts
│   │   ├── threads.ts
│   │   ├── posts.ts
│   │   └── profile.ts
│   ├── middleware/
│   │   └── auth.ts               # ルートガード（未認証時 /login にリダイレクト）
│   ├── plugins/
│   │   └── vuetify.ts            # Vuetify SSR 設定
│   ├── types/index.ts            # 共通型定義
│   ├── utils/date.ts             # 日付フォーマット
│   ├── eslint.config.js          # ESLint flat config
│   ├── .prettierrc
│   └── tests/
│       ├── setup.ts              # グローバルセットアップ（Vue/Nuxt API を globalThis に注入）
│       ├── stores/
│       ├── composables/
│       ├── middleware/
│       ├── utils/
│       └── components/           # コンポーネント単体テスト
│           ├── AppHeader.spec.ts
│           ├── SearchField.spec.ts
│           ├── ThreadCard.spec.ts
│           ├── PostItem.spec.ts
│           └── PostForm.spec.ts
│
├── nginx/
│   ├── Dockerfile
│   └── default.conf              # リバースプロキシ設定
└── docs/
```

---

## 3. データベース設計

### Prismaスキーマ (`prisma/schema.prisma`)

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  ADMIN
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String   // bcryptハッシュ
  role      Role     @default(USER)
  isActive  Boolean  @default(true)
  avatarUrl String?  // アップロードされたアイコン画像のパス（未設定時はnull）
  createdAt DateTime @default(now())
  threads   Thread[]
  posts     Post[]
}

model Thread {
  id        Int      @id @default(autoincrement())
  title     String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
  posts     Post[]
}

model Post {
  id        Int      @id @default(autoincrement())
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
  threadId  Int
  thread    Thread   @relation(fields: [threadId], references: [id], onDelete: Cascade)
}
```

---

## 4. API設計

### 認証

| Method | Path | 認証 | 概要 |
|---|---|---|---|
| POST | `/api/auth/register` | 不要 | ユーザー登録 |
| POST | `/api/auth/login` | 不要 | ログイン・JWT発行 |
| GET | `/api/auth/me` | 必要 | ログイン中ユーザー情報取得 |

### スレッド

| Method | Path | 認証 | 概要 |
|---|---|---|---|
| GET | `/api/threads` | 不要 | スレッド一覧取得 |
| GET | `/api/threads/:id` | 不要 | スレッド詳細取得（投稿一覧含む） |
| POST | `/api/threads` | 必要 | スレッド作成 |
| DELETE | `/api/threads/:id` | 必要（本人 or 管理者） | スレッド削除 |

### 投稿

| Method | Path | 認証 | 概要 |
|---|---|---|---|
| POST | `/api/threads/:threadId/posts` | 必要 | 投稿作成 |
| PUT | `/api/posts/:id` | 必要（本人のみ） | 投稿編集 |
| DELETE | `/api/posts/:id` | 必要（本人 or 管理者） | 投稿削除 |

### ユーザープロフィール

| Method | Path | 認証 | 概要 |
|---|---|---|---|
| GET | `/api/users/:id` | 不要 | ユーザープロフィール取得 |
| PATCH | `/api/users/me` | 必要（本人） | 名前・メールアドレス変更 |
| PATCH | `/api/users/me/password` | 必要（本人） | パスワード変更 |
| POST | `/api/users/me/avatar` | 必要（本人） | アバター画像アップロード |
| DELETE | `/api/users/me/avatar` | 必要（本人） | アバター画像削除 |
| GET | `/api/users/:id/threads` | 不要 | ユーザーが作成したスレッド一覧 |
| GET | `/api/users/:id/posts` | 不要 | ユーザーの投稿一覧 |

### 管理者

| Method | Path | 認証 | 概要 |
|---|---|---|---|
| GET | `/api/admin/users` | 必要（管理者のみ） | ユーザー一覧取得 |
| PATCH | `/api/admin/users/:id/active` | 必要（管理者のみ） | ユーザー有効フラグ切り替え |

### リクエスト / レスポンス例

#### POST `/api/auth/register`

```json
// Request
{ "name": "山田太郎", "email": "taro@example.com", "password": "secret123" }

// Response 201
{ "token": "<JWT>", "user": { "id": 1, "name": "山田太郎", "email": "taro@example.com" } }
```

#### POST `/api/auth/login`

```json
// Request
{ "email": "taro@example.com", "password": "secret123" }

// Response 200
{ "token": "<JWT>", "user": { "id": 1, "name": "山田太郎", "email": "taro@example.com" } }
```

#### POST `/api/threads`

```json
// Request Header: Authorization: Bearer <JWT>
// Request Body
{ "title": "Vue 3について語ろう" }

// Response 201
{ "id": 1, "title": "Vue 3について語ろう", "createdAt": "...", "author": { "id": 1, "name": "山田太郎" } }
```

---

## 5. 認証・認可設計

### JWT仕様

| 項目 | 値 |
|---|---|
| アルゴリズム | HS256 |
| ペイロード | `{ sub: userId, email, role }` |
| 有効期限 | 7日 |
| 保存場所 | フロントエンド: `localStorage` |

### フロー

```
1. ユーザーがログイン → AuthServiceが isActive を確認、falseなら 401 を返す
2. 認証成功時、JWT発行（ペイロードに role を含める）
3. フロントエンドが localStorage に JWT 保存
4. 以降のAPIリクエストにはAuthorizationヘッダーを自動付与
   Authorization: Bearer <token>
5. @UseGuards(JwtAuthGuard) が付いたエンドポイントで JwtStrategy が検証
6. JwtStrategy.validate() がDBからユーザーを取得し isActive を再確認
   → isActive=false なら UnauthorizedException をスロー（即時強制ログアウト）
7. 検証成功: { userId, email, role } が @Req().user にセット
```

### 認可ルール

| アクション | 一般ユーザー | 管理者 |
|---|---|---|
| スレッド作成 | ○ | ○ |
| スレッド編集 | 自分のみ | × （編集不可） |
| スレッド削除 | 自分のみ | 全て削除可 |
| 投稿作成 | ○ | ○ |
| 投稿編集 | 自分のみ | × （編集不可） |
| 投稿削除 | 自分のみ | 全て削除可 |
| ユーザー管理 | × | ○ |

- Serviceレイヤーで `requestUserId !== resource.authorId && role !== 'ADMIN'` を確認し、不一致なら `ForbiddenException` をスロー
- 管理者の編集禁止は `role === 'ADMIN'` のとき編集エンドポイントへのアクセスを `ForbiddenException` で弾く

### NestJS認証関連の実装概要

**`jwt.strategy.ts`** — リクエストごとに `isActive` をDB確認
```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: { sub: number; email: string; role: Role }) {
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }
    return { userId: user.id, email: user.email, role: user.role };
  }
}
```

**`roles.decorator.ts`**
```typescript
import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
```

**`roles.guard.ts`**
```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<Role[]>('roles', context.getHandler());
    if (!roles) return true;
    const { user } = context.switchToHttp().getRequest();
    return roles.includes(user.role);
  }
}
```

**コントローラーでの使用例**
```typescript
// 認証必須 + 管理者のみ
@Patch(':id/active')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
toggleActive(@Param('id') id: string, @Body() dto: ToggleActiveDto) {
  return this.adminService.toggleActive(+id, dto);
}

// 認証必須（一般・管理者共通）
@Post()
@UseGuards(JwtAuthGuard)
create(@Req() req, @Body() dto: CreateThreadDto) {
  return this.threadsService.create(req.user.userId, dto);
}
```

### 強制ログアウトの仕組み

```
[バックエンド]
JwtStrategy.validate() がリクエストごとに isActive を DB 確認
→ false の場合 401 UnauthorizedException をスロー

[フロントエンド]
axios インターセプター（api/client.ts）で全レスポンスを監視
→ 401 を受け取った場合:
   1. authStore.logout() を呼び出し（token/user をクリア、localStorage削除）
   2. router.push('/login') でログインページへリダイレクト
```

**`api/client.ts` インターセプター概要**
```typescript
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
      router.push('/login');
    }
    return Promise.reject(error);
  }
);
```

---

## 6. Piniaストア設計

### `stores/auth.ts`

```typescript
// state
{
  user: User | null,
  token: string | null,
}

// actions
login(email, password)   // APIコール → token/userをstateにセット、localStorageに保存
register(name, email, password)
logout()                 // state・localStorageをクリア
fetchMe()                // ページリロード時にlocalStorageからtokenを復元してユーザー情報再取得
```

### `stores/threads.ts`

```typescript
// state
{
  threads: Thread[],
  currentThread: Thread | null,
  searchQuery: string,
  loading: boolean,
}

// actions
fetchThreads(q?: string)   // q を渡すと GET /api/threads?q=... で絞り込み
fetchThread(id)
createThread(title)
deleteThread(id)
```

### `stores/posts.ts`

```typescript
// state
{
  loading: boolean,
}

// actions
createPost(threadId, body)   // 成功後にthreadStoreのcurrentThreadを更新
updatePost(postId, body)
deletePost(postId)
```

### `stores/profile.ts`

```typescript
// state
{
  profile: UserProfile | null,   // 表示中のユーザープロフィール
  userThreads: Thread[],
  userPosts: Post[],
  loading: boolean,
}

// actions
fetchProfile(userId)              // プロフィール・スレッド・投稿を一括取得
updateProfile(name, email)        // 名前・メールアドレス変更
changePassword(currentPassword, newPassword)
uploadAvatar(file: File)          // multipart/form-data でPOST
deleteAvatar()
toggleActive(userId, isActive)    // 管理者専用: PATCH /api/admin/users/:id/active → profile.isActive を更新
```

---

## 7. フロントエンド画面設計

### ルーティング（ファイルシステムベース）

Nuxt 3 は `pages/` ディレクトリの構造がそのままルートになる。Vue Router の手動設定は不要。

| ファイルパス | URL | 認証必要 | 概要 |
|---|---|---|---|
| `pages/index.vue` | `/` | 不要 | スレッド一覧 |
| `pages/login.vue` | `/login` | 不要 | ログイン |
| `pages/register.vue` | `/register` | 不要 | ユーザー登録 |
| `pages/threads/new.vue` | `/threads/new` | 必要 | スレッド作成 |
| `pages/threads/[id].vue` | `/threads/:id` | 不要 | スレッド詳細・投稿一覧 |
| `pages/users/[id].vue` | `/users/:id` | 不要 | ユーザープロフィール閲覧 |

認証が必要なページには `definePageMeta({ middleware: 'auth' })` を記述する。
`middleware/auth.ts` で `authStore.token` を確認し、未認証時は `navigateTo('/login')` でリダイレクト。

### 主要コンポーネント

> UI コンポーネントは Vuetify 3 を使用する。以下に各コンポーネントで用いる主要な Vuetify コンポーネントを示す。

#### `AppHeader.vue`
- `<v-app-bar>` でヘッダーを構成
- ロゴ/アプリ名: `<v-toolbar-title>`
- 未ログイン時: `<v-btn>` でログイン・登録リンク
- ログイン時: `<v-avatar>`（丸型アバター）・ユーザー名（`<v-btn>` でプロフィールページへ）・`<v-btn>` ログアウト

#### `ThreadCard.vue`
- `<v-card>` でカード表示
- タイトル: `<v-card-title>`、作成者・日時・投稿数: `<v-card-subtitle>` / `<v-card-text>`
- クリックで詳細ページへ遷移（`<v-card>` の `@click`）

#### `PostItem.vue`
- `<v-card>` または `<v-list-item>` で投稿を表示
- 投稿本文・投稿者名・日時を配置
- 本人のみ: `<v-btn icon>` で編集・削除ボタンを表示

#### `PostForm.vue`
- `<v-textarea>` と `<v-btn>` で構成
- ログイン済みユーザーのみ表示

#### `ProfileView.vue`
- ページ上部: `<v-avatar>`（丸型アバター）・ユーザー名・登録日を `<v-card>` に配置
- 自分のプロフィール閲覧時のみ編集フォームを表示
  - 名前・メールアドレス変更フォーム: `<v-text-field>` + `<v-btn>`（送信時に現在のパスワードを要求）
  - パスワード変更フォーム: `<v-text-field type="password">` × 3 + `<v-btn>`
  - アバター画像アップロード（`AvatarUpload.vue`）
- **管理者が他ユーザーのプロフィールを閲覧時**: [無効化する] / [有効化する] ボタンを表示
  - クリック時に `<v-dialog>` で確認ダイアログを表示（「このユーザーを無効化します。よろしいですか？」）
  - OK 押下で `profileStore.toggleActive()` → ボタンラベルが切り替わる
- タブ切り替えで「スレッド一覧」「投稿一覧」を表示: `<v-tabs>` + `<v-window>`

#### `AvatarUpload.vue`
- ファイル選択後にクロップモーダルを表示（`vue-advanced-cropper` の `SquareStencil` を使用）
  - モーダルは `<v-dialog>` で実装
  - ユーザーが正方形の切り抜き範囲をドラッグ・リサイズで選択
  - [確定] `<v-btn color="primary">`: クロップ済み画像（`canvas.toBlob()`、JPEG 品質 0.9）をプレビュー表示し、アップロード対象とする
  - [キャンセル] `<v-btn variant="text">`: ファイル選択に戻る
- プレビュー・アップロード後のアバター表示は `<v-avatar>` で正円表示
- クロップ確定後に即時アップロード（`multipart/form-data`）
- 画像削除ボタン: `<v-btn color="error" variant="text">`（現在のアバターがある場合のみ表示）
- バリデーション: jpeg / png / gif のみ、5MB以下（ファイル選択時にチェック）
- バリデーションエラー: `<v-alert type="error">` で表示

---

## 8. テスト設計

### バックエンドテスト (Jest / NestJS標準)

| ファイル | テスト対象 |
|---|---|
| `test/auth.service.spec.ts` | 登録・ログイン・JWT発行・isActive=false 時のログイン拒否 |
| `test/threads.service.spec.ts` | スレッドCRUD・一般ユーザーの認可・管理者による削除・管理者の編集拒否 |
| `test/posts.service.spec.ts` | 投稿CRUD・認可・スレッド削除時のカスケード |
| `test/users.service.spec.ts` | プロフィール取得・名前/メール変更・パスワード変更・アバター更新 |
| `test/admin.service.spec.ts` | ユーザー一覧取得・有効フラグ切り替え |

- `@nestjs/testing` の `Test.createTestingModule()` でモジュールを構築
- `PrismaService` は `jest.fn()` でモック化し、実DBに依存しない
- 各テスト前に `jest.clearAllMocks()` でモックをリセット

```typescript
// テストセットアップ例
const module = await Test.createTestingModule({
  providers: [
    ThreadsService,
    { provide: PrismaService, useValue: mockPrismaService },
  ],
}).compile();
```

### フロントエンドテスト (Vitest + @vue/test-utils)

#### ストア・composable・ユーティリティテスト

| ファイル | テスト対象 |
|---|---|
| `tests/stores/auth.spec.ts` | ログイン成功/失敗・ログアウト・トークン復元・401時の強制ログアウト |
| `tests/stores/threads.spec.ts` | 一覧取得・作成・削除 |
| `tests/stores/posts.spec.ts` | 投稿作成・更新・削除 |
| `tests/stores/profile.spec.ts` | プロフィール取得・更新・パスワード変更・アバターアップロード・ユーザー有効フラグ切り替え |

#### コンポーネント単体テスト

| ファイル | テスト対象 |
|---|---|
| `tests/components/AppHeader.spec.ts` | 未ログイン/ログイン時の表示切り替え・ユーザー名表示・ログアウト |
| `tests/components/SearchField.spec.ts` | 値の表示・update:modelValue emit・Enter→search・クリア |
| `tests/components/ThreadCard.spec.ts` | タイトル・投稿数表示・削除ボタン表示権限・削除→deleted emit |
| `tests/components/PostItem.spec.ts` | 本文表示・編集/削除ボタン権限・編集フォーム表示・削除フロー |
| `tests/components/PostForm.spec.ts` | 初期disabled・入力後有効化・送信→API呼び出し・送信後クリア |

#### テスト設計方針

**Nuxt auto-imports への対応**

Nuxt のテスト環境（`happy-dom`）では SFC の `<script setup>` 内で使われる `ref` / `computed` などの Vue API や `useRouter` などの Nuxt API が自動インポートされない。これらは `tests/setup.ts` で `globalThis` に注入する。

```typescript
// tests/setup.ts（抜粋）
import * as Vue from 'vue'
import { useRouter, useRoute, navigateTo, useRuntimeConfig } from '#app'

Object.assign(globalThis, {
  ref: Vue.ref, reactive: Vue.reactive, computed: Vue.computed,
  // ... その他 Vue API
  useRouter, useRoute, navigateTo, useRuntimeConfig,
  formatDate, formatDateTime,
})

// テンプレート内の関数アクセスには config.global.mocks を使用
config.global.mocks = { formatDate, formatDateTime }
```

**Pinia の分離**

各テストファイルで `createPinia()` → `setActivePinia(pinia)` → `mount({ global: { plugins: [pinia] } })` のパターンで独立したストアインスタンスを使用する。`setup.ts` にはグローバルな Pinia 設定を置かない（vi.mock ホイスティングとの干渉を防ぐため）。

**Vuetify コンポーネントのスタブ化**

Vuetify コンポーネントは `defineComponent` で軽量スタブに置き換える。スタブのテンプレートは TypeScript の型アサション構文（`as`）が使えないため、プレーンな JavaScript 式で記述する。

```typescript
// OK
template: `<textarea @input="$emit('update:modelValue', $event.target.value)"></textarea>`

// NG（テンプレートコンパイルエラー）
template: `<textarea @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"></textarea>`
```

**APIコールのモック化**

```typescript
const mockApi = vi.hoisted(() => ({
  get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn(),
}))
vi.mock('~/composables/useApiClient', () => ({ useApiClient: () => mockApi }))
```

`vi.mock` はファイル先頭にホイスティングされるため、ストアの import より前に評価される。ストア関数（`useAuthStore` 等）の `globalThis` 注入は `beforeEach` 内で行うことで、モックが正しく適用された後にストアを初期化できる。

---

## 9. 環境変数

### バックエンド (`backend/.env`)

```env
DATABASE_URL="mysql://user:password@localhost:3308/keijiban"  # 開発時のホストポート
JWT_SECRET="your-secret-key"   # 十分にランダムな文字列
PORT=3000
UPLOAD_DIR="uploads/avatars"
UPLOAD_MAX_SIZE_MB=5
FRONTEND_URL="http://localhost:3001"   # CORS 許可オリジン
```

### フロントエンド (`frontend/.env`)

Nuxt 3 では `VITE_` プレフィックスではなく `nuxt.config.ts` の `runtimeConfig.public` 経由で公開する。

```env
API_BASE_URL=http://localhost:3000
```

`nuxt.config.ts` での参照:

```ts
runtimeConfig: {
  public: {
    apiBase: process.env.API_BASE_URL || 'http://localhost:3000',
  },
}
```

コンポーネント・composable 内での利用:

```ts
const config = useRuntimeConfig()
const apiBase = config.public.apiBase  // "http://localhost:3000"
```

---

## 10. デプロイ構成（Docker Compose）

### 構成概要

```
ブラウザ
  └─→ Nginx :80
         ├─ /api/*    → NestJS(backend) :3000 にリバースプロキシ
         ├─ /uploads/ → NestJS(backend) :3000 にリバースプロキシ
         └─ /*        → Nuxt SSRサーバー(frontend) :3001 にリバースプロキシ
                              ↓
                          MySQL(db) :3306（内部ネットワーク）
```

フロントエンドは Nuxt SSR サーバー（Node.js）として稼働する。静的ファイルの配信ではなくリクエストごとにサーバーサイドでレンダリングを行い、クライアントにHTMLを返す。

> Nuxt server/api（`/api/health` 等）も Nuxt SSR サーバーが処理する。NestJS の `/api/*` とパスプレフィックスが重複するため、nginx の location 順序（`/api/` を先に記述）で振り分ける。

詳細は `docs/deployment.md` を参照。

---

## 11. 今後の拡張候補（スコープ外）

- リフレッシュトークンによるJWT自動更新
- ページネーション
- 画像添付
- リアルタイム更新（WebSocket）
