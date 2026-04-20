# step25 listings テーブルと RLS 準備

> ゴール。Supabase の SQL Editor で `listings` テーブルを作る。UUID 主キー、`auth.uid()` による自動 user_id 設定、外部キーの `CASCADE` を理解する。

> 前提条件。step24 まで完了。Supabase プロジェクト作成と `.env.local` 設定済み。

Phase E の 2 つ目です。物件マスターテーブル `listings` を作ります。本教材の DB の中心となるテーブルで、後の `listing_images` と `reservations` がこれに紐付きます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| DDL、Data Definition Language | `CREATE TABLE` などテーブル定義の SQL |
| UUID | 世界で一意な ID。`"550e8400-e29b-41d4-a716-446655440000"` 形式 |
| `gen_random_uuid()` | PostgreSQL の UUID 自動生成関数 |
| 外部キー、foreign key | 他テーブルの id を指す参照 |
| `ON DELETE CASCADE` | 親が削除されたら子も自動削除 |
| `auth.uid()` | Supabase が提供する関数。ログイン中のユーザー ID を返す |
| RLS、Row Level Security | 行ごとにアクセス制御する PostgreSQL の機能。step66 で設定 |

---

## 25-1. 物件マスターノート

民泊アプリの中心は物件です。各物件についてこういう情報を持ちます。

- タイトル、「京都の町家」など
- 説明文
- カテゴリ、一軒家、マンション、個室、シェア
- 所在地
- 1 泊料金
- 定員
- 部屋数と浴室数

これを 1 行にまとめたマスターノートが `listings` テーブルです。

### 設計の全体像

```
[listings] ← 物件マスター（このステップで作る）
   │
   │ 1対 N
   │
   ├── listing_images ← 写真（step26）
   └── reservations   ← 予約（step26）
```

> この比喩が対応する範囲。複数の子テーブルが 1 つの親に紐付く「1 対 多」の関係。
>
> 対応しない範囲。実際の紙のマスターノートと違い、同時に複数から更新されない保証は DB の制約で別途必要。本教材では RLS で対応します。

---

## 25-2. 実際にやってみる。SQL Editor を開く

Supabase ダッシュボードで次の手順を踏みます。

1. 左サイドバーの SQL Editor アイコンをクリック
2. テキストエリアに SQL を入力して Run ボタンで実行

> 💡 Table Editor でも作れますが
> GUI でカラムを 1 つずつ追加することもできますが、SQL で一気に定義する方が再現性が高く、教材として残しやすいです。以降も SQL 中心で進めます。

---

## 25-3. 実際にやってみる。`listings` テーブルを作る

以下を SQL Editor に貼り付けて Run します。

```sql
create table listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  location_value text not null,
  price integer not null,
  guest_count integer not null,
  room_count integer not null,
  bathroom_count integer not null,
  created_at timestamp with time zone not null default now()
);
```

成功すると `Success. No rows returned` と表示されます。

---

## 25-4. このコードのポイント

### 25-4-1. `id uuid primary key default gen_random_uuid()`

```sql
id uuid primary key default gen_random_uuid()
```

- `uuid` は 128bit の識別子。世界中で一意で、重複確率がほぼゼロ
- `primary key` はこのテーブルの主キー
- `default gen_random_uuid()` で、行を挿入するとき id 指定がなければ自動生成

従来の自動インクリメント整数、`SERIAL` と比べてみます。

| | 整数 | UUID |
|---|---|---|
| 衝突 | 異なる DB 間で起きる | ほぼゼロ |
| 桁数 | 4-10 桁 | 36 文字 |
| URL 公開 | 「3 番目の予約」と推測される | 推測不能 |
| 可読性 | 高い | 低い |

本教材はセキュリティ重視で UUID を採用します。

### 25-4-2. `user_id ... default auth.uid()`

```sql
user_id uuid not null default auth.uid() references auth.users(id) on delete cascade
```

- `default auth.uid()` は Supabase 特有の関数。ログイン中のユーザー ID を返す
- `references auth.users(id)` は、Supabase が管理する認証テーブル `auth.users` への外部キー
- `on delete cascade` でユーザー削除時にその人の物件も自動削除

アプリのコードで `insert into listings (title, ...)` と書くだけで、`user_id` が自動的に現在のユーザーに設定されます。これが Supabase の便利なところです。

### 25-4-3. `not null` を全カラムに付ける理由

```sql
title text not null,
description text not null,
category text not null,
...
```

NULL を許さない設定です。理由はこうです。

- アプリ側での扱いが楽。TypeScript で `string | null` にならず `string` 確定になる
- 不完全なデータを拒否。タイトル無しの物件など存在しない前提にできる
- クエリが簡潔。`WHERE title IS NOT NULL` が不要

デメリットは必須値が多いこと。insert 時に全部揃える必要があります。step30 の `createListing` Server Action で対応します。

### 25-4-4. `created_at timestamp with time zone`

```sql
created_at timestamp with time zone not null default now()
```

- `timestamp with time zone`、`timestamptz` と略せる、はタイムゾーン付きの日時
- `default now()` で挿入時の現在時刻を自動設定

タイムゾーンなしの `timestamp` ではなく付きを選ぶ理由はこうです。

- Vercel サーバー、UTC、と日本のユーザー、JST、で時刻がずれない
- 国際化対応が容易

### 25-4-5. RLS はまだ OFF

```
-- RLS は step66 で一括有効化
```

本教材では、step66、Phase L まで RLS を無効のまま進めます。理由はこうです。

- 学習を段階的に進めるため。認証、予約、ホスト機能を先に作る
- dev 時の確認が楽。anon key で全データが見えるので動作確認しやすい

最終的に RLS を設定すると、ユーザーは自分の予約と全物件の閲覧のみ許可される、という本番相当の制御に切り替わります。

---

## 25-5. Q&A

### Q1. `auth.uid()` は本当にログイン中を返す？未ログイン時は？

Supabase の認証コンテキストを見て返します。

- ログイン中はそのユーザーの UUID を返す
- 未ログインは `NULL` を返す

`user_id` カラムに `NULL` が入ると `not null` 違反でエラー。つまりログインしていない状態では `INSERT` 不可です。これが最初のアクセス制御になっています。

### Q2. `uuid` ではなく `serial`、自動連番、にしたい

技術的には可能です。`id bigserial primary key` に変更すれば動きます。ただし、

- 連番だと次の ID が推測される。URL で `/listings/1`、`/listings/2`... と総当たりされる
- 分散システムで衝突リスク

学習用途でも UUID の方が実務的な感覚が身につくので本教材は UUID 採用。

### Q3. テーブル作成後にカラムを追加したい

SQL Editor でこう書きます。

```sql
alter table listings add column address text;
```

または Table Editor の GUI でカラム追加。本教材では最初の DDL で全カラム揃えるので追加は不要ですが、実務では頻出パターンです。

### Q4. `permission denied for schema auth` が出る

Supabase プロジェクトが壊れているか、auth schema にアクセス権がありません。プロジェクトを作り直すのが早いです。Free プランならコストなし。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] SQL Editor で `listings` テーブル作成 Run 成功
- [ ] Table Editor に `listings` が現れる
- [ ] 列が 11 個、id、user_id、title、description、category、location_value、price、guest_count、room_count、bathroom_count、created_at
- [ ] `id` に `gen_random_uuid()` の default、`user_id` に `auth.uid()` の default
- [ ] `user_id` と `id` の両方に外部キー、`auth.users` への参照

</details>

---

## よくあるつまずき

### `permission denied for schema auth`

Q4 を参照。

### `type "uuid" does not exist`

`uuid-ossp` 拡張の有効化が必要な場合があります。`create extension if not exists "uuid-ossp";` を先に実行します。通常 Supabase は自動有効化されています。

### `extension btree_gist already exists`

これは正常です。重複 CREATE を防ぐため `if not exists` 推奨。

### カラム名を間違えた

Table Editor で右クリックから Rename column、または SQL `alter table listings rename column xxx to yyy;` で直します。

---

## 次のステップへ

次の step26 では、残り 2 テーブル、`listing_images` と `reservations` を作ります。特に `reservations` の `daterange` 型と EXCLUDE 制約は PostgreSQL の特徴的な機能で、日付重複予約を DB レベルで防ぐ強力なパターンです。

次は [step26 `listing_images` と `reservations`、daterange と EXCLUDE](./step26.md) へ。
