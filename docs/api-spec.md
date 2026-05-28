# API仕様書

## 共通仕様

### ベースURL

```
http://localhost:3000/api
```

### リクエストヘッダー

| ヘッダー | 値 | 必須 |
|---|---|---|
| `Content-Type` | `application/json` | リクエストボディがある場合 |
| `Authorization` | `Bearer <JWT>` | 認証が必要なエンドポイント |

### 認証エラー共通レスポンス

| ステータス | 発生条件 |
|---|---|
| `401 Unauthorized` | トークン未送信・不正・有効期限切れ、またはアカウントが無効化されている |
| `403 Forbidden` | トークンは有効だが操作権限がない |

### エラーレスポンス形式

```json
{
  "statusCode": 400,
  "message": "エラーの詳細（文字列 or 文字列配列）",
  "error": "Bad Request"
}
```

---

## 1. 認証 `/auth`

---

### POST `/auth/register` — ユーザー登録

認証不要。新規ユーザーを作成し、JWTを返す。

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `name` | string | ○ | 1〜50文字 |
| `email` | string | ○ | メール形式、重複不可 |
| `password` | string | ○ | 8文字以上 |

```json
{
  "name": "山田太郎",
  "email": "taro@example.com",
  "password": "secret123"
}
```

#### レスポンス `201 Created`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "山田太郎",
    "email": "taro@example.com",
    "role": "USER"
  }
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["name must be shorter than or equal to 50 characters", ...]` |
| `409 Conflict` | メールアドレスが既に登録済み | `"Email already exists"` |

---

### POST `/auth/login` — ログイン

認証不要。メールアドレスとパスワードで認証し、JWTを返す。

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `email` | string | ○ | メール形式 |
| `password` | string | ○ | 1文字以上 |

```json
{
  "email": "taro@example.com",
  "password": "secret123"
}
```

#### レスポンス `200 OK`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "山田太郎",
    "email": "taro@example.com",
    "role": "USER"
  }
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["email must be an email"]` |
| `401 Unauthorized` | メールアドレスまたはパスワードが不正 | `"Invalid credentials"` |
| `401 Unauthorized` | アカウントが無効化されている | `"Account is disabled"` |

---

### GET `/auth/me` — ログイン中ユーザー情報取得

**認証必須。**

#### リクエスト

ボディなし。`Authorization` ヘッダーのみ。

#### レスポンス `200 OK`

```json
{
  "id": 1,
  "name": "山田太郎",
  "email": "taro@example.com",
  "role": "USER",
  "isActive": true,
  "createdAt": "2026-04-01T09:00:00.000Z"
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `401 Unauthorized` | トークンなし・無効・期限切れ | `"Unauthorized"` |
| `401 Unauthorized` | アカウントが無効化されている | `"Account is disabled"` |

---

## 2. スレッド `/threads`

---

### GET `/threads` — スレッド一覧取得

認証不要。

#### クエリパラメータ

| パラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `q` | string | 任意 | タイトルの部分一致検索キーワード。省略時は全件返す |

> `q` は前後の空白をトリムして使用する。空文字列の場合は全件返す。

#### レスポンス `200 OK`

```json
[
  {
    "id": 1,
    "title": "Vue 3について語ろう",
    "createdAt": "2026-04-01T09:00:00.000Z",
    "updatedAt": "2026-04-01T09:00:00.000Z",
    "author": {
      "id": 1,
      "name": "山田太郎"
    },
    "_count": {
      "posts": 5
    }
  },
  {
    "id": 2,
    "title": "NestJSのDIについて",
    "createdAt": "2026-04-02T10:00:00.000Z",
    "updatedAt": "2026-04-02T10:00:00.000Z",
    "author": {
      "id": 2,
      "name": "鈴木花子"
    },
    "_count": {
      "posts": 2
    }
  }
]
```

> 検索結果が 0 件の場合は空配列 `[]` を返す（404 にはしない）。

---

### GET `/threads/:id` — スレッド詳細取得

認証不要。スレッドの情報と紐づく投稿一覧を返す。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | スレッドID |

#### レスポンス `200 OK`

```json
{
  "id": 1,
  "title": "Vue 3について語ろう",
  "createdAt": "2026-04-01T09:00:00.000Z",
  "updatedAt": "2026-04-01T09:00:00.000Z",
  "author": {
    "id": 1,
    "name": "山田太郎"
  },
  "posts": [
    {
      "id": 1,
      "body": "Composition APIが好きです",
      "createdAt": "2026-04-01T09:05:00.000Z",
      "updatedAt": "2026-04-01T09:05:00.000Z",
      "author": {
        "id": 2,
        "name": "鈴木花子"
      }
    }
  ]
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `404 Not Found` | 指定IDのスレッドが存在しない | `"Thread not found"` |

---

### POST `/threads` — スレッド作成

**認証必須。**

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `title` | string | ○ | 1〜100文字 |

```json
{
  "title": "Vue 3について語ろう"
}
```

#### レスポンス `201 Created`

```json
{
  "id": 1,
  "title": "Vue 3について語ろう",
  "createdAt": "2026-04-01T09:00:00.000Z",
  "updatedAt": "2026-04-01T09:00:00.000Z",
  "author": {
    "id": 1,
    "name": "山田太郎"
  }
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["title must be shorter than or equal to 100 characters"]` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |

---

### DELETE `/threads/:id` — スレッド削除

**認証必須。** スレッド作成者本人、または管理者（`ADMIN`）のみ実行可能。削除するとそのスレッドへの投稿も連鎖削除される。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | スレッドID |

#### レスポンス `204 No Content`

ボディなし。

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `403 Forbidden` | 本人でも管理者でもない | `"Forbidden"` |
| `404 Not Found` | 指定IDのスレッドが存在しない | `"Thread not found"` |

---

## 3. 投稿 `/threads/:threadId/posts` / `/posts`

---

### POST `/threads/:threadId/posts` — 投稿作成

**認証必須。**

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `threadId` | number | 投稿先スレッドID |

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `body` | string | ○ | 1〜1000文字 |

```json
{
  "body": "Composition APIが好きです"
}
```

#### レスポンス `201 Created`

```json
{
  "id": 1,
  "body": "Composition APIが好きです",
  "createdAt": "2026-04-01T09:05:00.000Z",
  "updatedAt": "2026-04-01T09:05:00.000Z",
  "author": {
    "id": 2,
    "name": "鈴木花子"
  },
  "threadId": 1
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["body must be shorter than or equal to 1000 characters"]` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `404 Not Found` | 指定IDのスレッドが存在しない | `"Thread not found"` |

---

### PUT `/posts/:id` — 投稿編集

**認証必須。** 投稿作成者本人のみ実行可能。管理者であっても編集は不可。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | 投稿ID |

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `body` | string | ○ | 1〜1000文字 |

```json
{
  "body": "やっぱりOptions APIも捨てがたいです"
}
```

#### レスポンス `200 OK`

```json
{
  "id": 1,
  "body": "やっぱりOptions APIも捨てがたいです",
  "createdAt": "2026-04-01T09:05:00.000Z",
  "updatedAt": "2026-04-01T10:00:00.000Z",
  "author": {
    "id": 2,
    "name": "鈴木花子"
  },
  "threadId": 1
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["body must be shorter than or equal to 1000 characters"]` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `403 Forbidden` | 本人以外（管理者含む） | `"Forbidden"` |
| `404 Not Found` | 指定IDの投稿が存在しない | `"Post not found"` |

---

### DELETE `/posts/:id` — 投稿削除

**認証必須。** 投稿作成者本人、または管理者（`ADMIN`）のみ実行可能。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | 投稿ID |

#### レスポンス `204 No Content`

ボディなし。

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `403 Forbidden` | 本人でも管理者でもない | `"Forbidden"` |
| `404 Not Found` | 指定IDの投稿が存在しない | `"Post not found"` |

---

## 4. ユーザープロフィール `/users`

---

### GET `/users/:id` — ユーザープロフィール取得

認証不要。指定ユーザーの公開プロフィールを返す。パスワード・メールアドレスは含まない。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | ユーザーID |

#### レスポンス `200 OK`

```json
{
  "id": 1,
  "name": "山田太郎",
  "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
  "role": "USER",
  "createdAt": "2026-04-01T09:00:00.000Z",
  "_count": {
    "threads": 3,
    "posts": 12
  }
}
```

> `avatarUrl` はアバター未設定の場合 `null` を返す。

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `404 Not Found` | 指定IDのユーザーが存在しない | `"User not found"` |

---

### PATCH `/users/me` — プロフィール更新（名前・メールアドレス）

**認証必須。** 自分自身の名前とメールアドレスを変更する。メールアドレス変更時は現在のパスワードによる確認が必要。

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `name` | string | △ | 1〜50文字（変更する場合） |
| `email` | string | △ | メール形式・重複不可（変更する場合） |
| `currentPassword` | string | △ | `email` を変更する場合は必須 |

> `name` と `email` は少なくとも一方が必須。両方省略した場合は `400`。

```json
{
  "name": "山田次郎",
  "email": "jiro@example.com",
  "currentPassword": "secret123"
}
```

#### レスポンス `200 OK`

```json
{
  "id": 1,
  "name": "山田次郎",
  "email": "jiro@example.com",
  "role": "USER",
  "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
  "isActive": true,
  "createdAt": "2026-04-01T09:00:00.000Z"
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["name must be shorter than or equal to 50 characters"]` |
| `400 Bad Request` | nameもemailも送られていない | `"At least one of name or email is required"` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `401 Unauthorized` | currentPassword が不正 | `"Invalid password"` |
| `409 Conflict` | 変更先のメールアドレスが既存ユーザーと重複 | `"Email already exists"` |

---

### PATCH `/users/me/password` — パスワード変更

**認証必須。** 現在のパスワードを確認した上で新しいパスワードに変更する。

#### リクエストボディ

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `currentPassword` | string | ○ | 1文字以上 |
| `newPassword` | string | ○ | 8文字以上 |

```json
{
  "currentPassword": "secret123",
  "newPassword": "newSecret456"
}
```

#### レスポンス `204 No Content`

ボディなし。

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["newPassword must be longer than or equal to 8 characters"]` |
| `400 Bad Request` | 現在と同じパスワードに変更しようとした | `"New password must be different from current password"` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `401 Unauthorized` | currentPassword が不正 | `"Invalid password"` |

---

### POST `/users/me/avatar` — アバター画像アップロード

**認証必須。** プロフィールアイコン画像をアップロードする。既存のアバターがある場合は上書き（古いファイルは削除）。

クライアント側（`vue-advanced-cropper`）で正方形にクロップした画像が送信される。サーバーは受け取った画像を **256×256px にリサイズ** して保存する（`sharp` を使用）。

#### リクエスト

`Content-Type: multipart/form-data`

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `avatar` | File | ○ | jpeg / png / gif のみ、5MB以下 |

#### レスポンス `200 OK`

```json
{
  "avatarUrl": "/uploads/avatars/e5f6a7b8.jpg"
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | ファイルなし | `"File is required"` |
| `400 Bad Request` | 許可されていない拡張子・MIMEタイプ | `"Only jpeg, png, gif are allowed"` |
| `400 Bad Request` | ファイルサイズ超過 | `"File size must not exceed 5MB"` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |

---

### DELETE `/users/me/avatar` — アバター画像削除

**認証必須。** アバター画像を削除し `avatarUrl` を `null` に戻す。

#### レスポンス `204 No Content`

ボディなし。

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | アバターが設定されていない | `"No avatar to delete"` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |

---

### GET `/users/:id/threads` — ユーザーが作成したスレッド一覧

認証不要。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | ユーザーID |

#### レスポンス `200 OK`

```json
[
  {
    "id": 1,
    "title": "Vue 3について語ろう",
    "createdAt": "2026-04-01T09:00:00.000Z",
    "updatedAt": "2026-04-01T09:00:00.000Z",
    "_count": {
      "posts": 5
    }
  }
]
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `404 Not Found` | 指定IDのユーザーが存在しない | `"User not found"` |

---

### GET `/users/:id/posts` — ユーザーの投稿一覧

認証不要。各投稿が属するスレッドの情報を含む。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | ユーザーID |

#### レスポンス `200 OK`

```json
[
  {
    "id": 1,
    "body": "Composition APIが好きです",
    "createdAt": "2026-04-01T09:05:00.000Z",
    "updatedAt": "2026-04-01T09:05:00.000Z",
    "thread": {
      "id": 1,
      "title": "Vue 3について語ろう"
    }
  }
]
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `404 Not Found` | 指定IDのユーザーが存在しない | `"User not found"` |

---

## 5. 管理者 `/admin`

全エンドポイントで **認証必須 + `ADMIN` ロール必須。**

---

### GET `/admin/users` — ユーザー一覧取得

全ユーザーの情報を返す。パスワードは含まない。

#### レスポンス `200 OK`

```json
[
  {
    "id": 1,
    "name": "山田太郎",
    "email": "taro@example.com",
    "role": "USER",
    "isActive": true,
    "createdAt": "2026-04-01T09:00:00.000Z"
  },
  {
    "id": 2,
    "name": "鈴木花子",
    "email": "hanako@example.com",
    "role": "USER",
    "isActive": false,
    "createdAt": "2026-04-02T10:00:00.000Z"
  },
  {
    "id": 3,
    "name": "管理者",
    "email": "admin@example.com",
    "role": "ADMIN",
    "isActive": true,
    "createdAt": "2026-03-01T00:00:00.000Z"
  }
]
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `403 Forbidden` | `ADMIN` ロール以外 | `"Forbidden"` |

---

### PATCH `/admin/users/:id/active` — ユーザー有効フラグ切り替え

指定ユーザーの `isActive` を更新する。`isActive=false` にされたユーザーは以降のAPIリクエストで即時 `401` が返されるため、ログイン中であっても次のアクション時に強制ログアウトされる。

自分自身の `isActive` を `false` にすることは不可。

#### パスパラメータ

| パラメータ | 型 | 説明 |
|---|---|---|
| `id` | number | 操作対象ユーザーID |

#### リクエストボディ

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `isActive` | boolean | ○ | `true`: 有効化 / `false`: 無効化 |

```json
{
  "isActive": false
}
```

#### レスポンス `200 OK`

```json
{
  "id": 2,
  "name": "鈴木花子",
  "email": "hanako@example.com",
  "role": "USER",
  "isActive": false,
  "createdAt": "2026-04-02T10:00:00.000Z"
}
```

#### エラーレスポンス

| ステータス | 発生条件 | message |
|---|---|---|
| `400 Bad Request` | バリデーションエラー | `["isActive must be a boolean value"]` |
| `400 Bad Request` | 自分自身を無効化しようとした | `"Cannot deactivate yourself"` |
| `401 Unauthorized` | 未認証・アカウント無効 | `"Unauthorized"` / `"Account is disabled"` |
| `403 Forbidden` | `ADMIN` ロール以外 | `"Forbidden"` |
| `404 Not Found` | 指定IDのユーザーが存在しない | `"User not found"` |

---

## 6. HTTPステータスコード一覧

| コード | 意味 | 使用場面 |
|---|---|---|
| `200 OK` | 成功 | GET・PUT・PATCH |
| `201 Created` | 作成成功 | POST（登録・スレッド作成・投稿作成） |
| `204 No Content` | 削除成功 | DELETE |
| `400 Bad Request` | リクエスト不正 | バリデーションエラー・業務ルール違反 |
| `401 Unauthorized` | 認証失敗 | 未認証・無効トークン・アカウント無効 |
| `403 Forbidden` | 認可失敗 | 操作権限なし |
| `404 Not Found` | リソース不存在 | 指定IDのリソースがない |
| `409 Conflict` | 競合 | メールアドレス重複 |
| `500 Internal Server Error` | サーバーエラー | 予期しないエラー |
