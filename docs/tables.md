# テーブル定義書

## ER図

```
┌─────────────────────────────┐
│            users            │
├─────────────────────────────┤
│ PK  id          INT         │
│     name        VARCHAR(50) │
│ UQ  email       VARCHAR(255)│
│     password    VARCHAR(255)│
│     role        ENUM        │
│     is_active   TINYINT(1)  │
│     avatar_url  VARCHAR(255)│
│     created_at  DATETIME(3) │
└──────────────┬──────────────┘
               │ 1
               │
       ┌───────┴────────┐
       │ N              │ N
┌──────┴──────────┐  ┌──┴──────────────────┐
│    threads      │  │       posts          │
├─────────────────┤  ├──────────────────────┤
│ PK  id      INT │  │ PK  id       INT     │
│     title   ... │  │     body     TEXT    │
│     created_at  │  │     created_at       │
│     updated_at  │  │     updated_at       │
│ FK  author_id   │  │ FK  author_id  INT   │
└──────┬──────────┘  │ FK  thread_id  INT   │
       │ 1           └──────────────────────┘
       │ N (CASCADE DELETE)
       └────────────────┘
```

---

## テーブル一覧

| テーブル名 | 概要 |
|---|---|
| `users` | ユーザー情報 |
| `threads` | スレッド情報 |
| `posts` | 投稿情報 |

---

## users テーブル

ユーザーの認証情報・プロフィールを管理する。

### カラム定義

| カラム名 | データ型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| `id` | INT | NOT NULL | AUTO_INCREMENT | サロゲートキー |
| `name` | VARCHAR(50) | NOT NULL | — | ユーザー表示名。1〜50文字 |
| `email` | VARCHAR(255) | NOT NULL | — | ログイン用メールアドレス。重複不可 |
| `password` | VARCHAR(255) | NOT NULL | — | bcrypt ハッシュ（ラウンド数: 10）。平文パスワードは保存しない |
| `role` | ENUM('USER','ADMIN') | NOT NULL | `'USER'` | ユーザー権限区分 |
| `is_active` | TINYINT(1) | NOT NULL | `1` | アカウント有効フラグ。`0` の場合はログイン不可・API 401 |
| `avatar_url` | VARCHAR(255) | NULL | `NULL` | アバター画像の配信パス（例: `/uploads/avatars/abc123.jpg`）。未設定時は NULL |
| `created_at` | DATETIME(3) | NOT NULL | `CURRENT_TIMESTAMP(3)` | レコード作成日時（ミリ秒精度） |

### 制約

| 制約名 | 種別 | 対象カラム |
|---|---|---|
| `users_pkey` | PRIMARY KEY | `id` |
| `users_email_key` | UNIQUE | `email` |

### インデックス

| インデックス名 | カラム | 用途 |
|---|---|---|
| `users_pkey` | `id` | 主キー検索 |
| `users_email_key` | `email` | ログイン時のメールアドレス検索 |

### 補足

- `password` は bcrypt（コスト係数 10）でハッシュ化して保存する。
- `avatar_url` に保存するのはファイルパスのみ。実ファイルは `backend/uploads/avatars/` に格納する。ファイル名は UUID v4 で生成し、元のファイル名は使用しない。
- `is_active = 0` にされたユーザーは、JWT が有効であっても `JwtStrategy.validate()` で `UnauthorizedException` を返す。

---

## threads テーブル

掲示板のスレッドを管理する。

### カラム定義

| カラム名 | データ型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| `id` | INT | NOT NULL | AUTO_INCREMENT | サロゲートキー |
| `title` | VARCHAR(100) | NOT NULL | — | スレッドタイトル。1〜100文字 |
| `created_at` | DATETIME(3) | NOT NULL | `CURRENT_TIMESTAMP(3)` | レコード作成日時 |
| `updated_at` | DATETIME(3) | NOT NULL | — | レコード更新日時（Prisma が自動更新） |
| `author_id` | INT | NOT NULL | — | スレッド作成者の `users.id` |

### 制約

| 制約名 | 種別 | 対象カラム | 参照先 |
|---|---|---|---|
| `threads_pkey` | PRIMARY KEY | `id` | — |
| `threads_author_id_fkey` | FOREIGN KEY | `author_id` | `users(id)` |

> `author_id` に対する `ON DELETE` / `ON UPDATE` は制約なし（スキーマ上は `RESTRICT` 相当）。ユーザーを削除する機能は現在スコープ外のため未定義。

### インデックス

| インデックス名 | カラム | 種別 | 用途 |
|---|---|---|---|
| `threads_pkey` | `id` | PRIMARY | 主キー検索 |
| `threads_author_id_idx` | `author_id` | INDEX | 外部キー・ユーザー別スレッド一覧取得 |

#### タイトル検索の実装方針

タイトルの**部分一致**検索には `LIKE '%keyword%'` を使用する。Prisma では `contains` を指定することで自動的に `LIKE '%keyword%'` が生成される。

```typescript
// ThreadsService での Prisma クエリ例
prisma.thread.findMany({
  where: q ? { title: { contains: q } } : undefined,
})
```

> `LIKE '%keyword%'` は先頭がワイルドカードのため B-tree インデックスは使用されない。このアプリの規模ではフルスキャンで十分な性能が得られるため、`title` への専用インデックスは設けない。

### 補足

- スレッドを削除すると、紐づく `posts` レコードも連鎖削除される（`posts.thread_id` の `ON DELETE CASCADE`）。
- スレッドの編集機能はスコープ外のため、`updated_at` は Prisma の `@updatedAt` により自動付与されるが、現状は `created_at` と同値になる。

---

## posts テーブル

スレッドへの投稿を管理する。

### カラム定義

| カラム名 | データ型 | NULL | デフォルト | 備考 |
|---|---|---|---|---|
| `id` | INT | NOT NULL | AUTO_INCREMENT | サロゲートキー |
| `body` | TEXT | NOT NULL | — | 投稿本文。1〜1000文字（アプリ側バリデーション）。VARCHAR(1000) ではなく TEXT を使用 |
| `created_at` | DATETIME(3) | NOT NULL | `CURRENT_TIMESTAMP(3)` | レコード作成日時 |
| `updated_at` | DATETIME(3) | NOT NULL | — | レコード更新日時（Prisma が自動更新） |
| `author_id` | INT | NOT NULL | — | 投稿者の `users.id` |
| `thread_id` | INT | NOT NULL | — | 所属スレッドの `threads.id` |

### 制約

| 制約名 | 種別 | 対象カラム | 参照先 | ON DELETE |
|---|---|---|---|---|
| `posts_pkey` | PRIMARY KEY | `id` | — | — |
| `posts_author_id_fkey` | FOREIGN KEY | `author_id` | `users(id)` | RESTRICT |
| `posts_thread_id_fkey` | FOREIGN KEY | `thread_id` | `threads(id)` | **CASCADE** |

> `thread_id` の `ON DELETE CASCADE` により、スレッド削除時に紐づく投稿が全て自動削除される。

### インデックス

| インデックス名 | カラム | 用途 |
|---|---|---|
| `posts_pkey` | `id` | 主キー検索 |
| `posts_thread_id_idx` | `thread_id` | スレッド詳細取得時の投稿一覧取得 |
| `posts_author_id_idx` | `author_id` | ユーザー別投稿一覧取得 |

### 補足

- `body` は TEXT 型を使用する。VARCHAR(1000) でも格納可能だが、将来的な上限変更に備えて TEXT とする。アプリ側の上限（1000文字）は DTO バリデーションで担保する。
- 投稿編集は **本人のみ** 可能。管理者であっても編集不可（サービス層で制御）。
- 投稿削除は本人または管理者が可能。

---

## ENUM 定義

### Role

ユーザーの権限区分。`users.role` カラムで使用。

| 値 | 説明 |
|---|---|
| `USER` | 一般ユーザー（デフォルト）。自分のスレッド・投稿の編集・削除が可能 |
| `ADMIN` | 管理者。全スレッド・投稿の削除、ユーザー有効フラグの操作が可能。投稿・スレッドの編集は不可 |

---

## リレーション一覧

| 親テーブル | 子テーブル | 結合キー | ON DELETE | 説明 |
|---|---|---|---|---|
| `users` | `threads` | `threads.author_id` → `users.id` | RESTRICT | ユーザーが作成したスレッド |
| `users` | `posts` | `posts.author_id` → `users.id` | RESTRICT | ユーザーが作成した投稿 |
| `threads` | `posts` | `posts.thread_id` → `threads.id` | **CASCADE** | スレッドに属する投稿 |

---

## Prisma と MySQL の型対応

| Prisma 型 | MySQL 型 | 備考 |
|---|---|---|
| `Int @id @default(autoincrement())` | `INT NOT NULL AUTO_INCREMENT` | |
| `String` | `VARCHAR(191)` | Prisma デフォルト。カラムごとに `@db.VarChar(N)` で上書き |
| `String?` | `VARCHAR(191) NULL` | |
| `Boolean` | `TINYINT(1)` | `1` = true、`0` = false |
| `DateTime @default(now())` | `DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)` | |
| `DateTime @updatedAt` | `DATETIME(3) NOT NULL` | Prisma がクエリ発行時に自動で現在時刻をセット |
| `Enum` | `ENUM(...)` | |
| `TEXT`（`@db.Text`） | `TEXT` | |

### schema.prisma への反映（型の明示指定）

```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(50)
  email     String   @unique @db.VarChar(255)
  password  String   @db.VarChar(255)
  role      Role     @default(USER)
  isActive  Boolean  @default(true)
  avatarUrl String?  @db.VarChar(255)
  createdAt DateTime @default(now())
  threads   Thread[]
  posts     Post[]
}

model Thread {
  id        Int      @id @default(autoincrement())
  title     String   @db.VarChar(100)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
  posts     Post[]
}

model Post {
  id        Int      @id @default(autoincrement())
  body      String   @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
  threadId  Int
  thread    Thread   @relation(fields: [threadId], references: [id], onDelete: Cascade)
}
```
