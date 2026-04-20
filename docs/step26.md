# step26 `listing_images` と `reservations`、daterange と EXCLUDE 制約

> ゴール。残り 2 テーブル、`listing_images` と `reservations` が作られ、同じ物件の日程重複予約を DB レベルで防ぐ EXCLUDE 制約が動いている。

> 前提条件。step25 まで完了していて、`listings` テーブルが作られている。

Phase E の 3 つ目です。ここが本教材の DB の見どころ。PostgreSQL の強力な機能、`daterange` 型と `EXCLUDE` 制約を使って、アプリのコードを書かなくても日付重複予約を拒否する仕組みを作ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `daterange` | PostgreSQL の日付範囲を表す型。`'[2026-05-01, 2026-05-05)'` 記法 |
| `[a, b)` 記法 | a 以上 b 未満。チェックインからチェックアウトにぴったり |
| `EXCLUDE` 制約 | 特定の条件に合う複数行の同時存在を禁止する制約 |
| `USING gist` | GIST、汎用検索ツリー、インデックスを使う |
| `btree_gist` 拡張 | 等価比較と範囲比較を混合するために必要な PostgreSQL 拡張 |
| `&&` 演算子 | 2 つの range が重なるかを返す。true か false |
| Race Condition | 同時並行リクエストでデータ競合が起きる問題 |

---

## 26-1. 宿帳と予約帳の二冊

旅館の裏方には 2 冊のノートが並んでいます。

- 宿の写真帳、`listing_images` は各物件の写真アルバム。1 物件に複数枚
- 予約帳、`reservations` は「○月○日から×月×日、△さん」という記録

この step では 2 冊を同時に作ります。特に予約帳には、「同じ部屋の日程が被る予約を書けない」というルールをノートの仕組みとして組み込みます。

### 予約重複問題

通常のアプリでは、こんなコードで重複チェックします。

```typescript
// 擬似コード: アプリ側でチェック
const overlapping = await query("SELECT * FROM reservations WHERE listing_id = ? AND dates overlap ?");
if (overlapping.length > 0) {
  throw new Error("既に予約があります");
}
await query("INSERT INTO reservations ...");
```

問題はこうです。2 人が同時に同じ日を予約すると、両方のチェックが通って両方 insert されてしまいます。race condition ですね。

PostgreSQL の `EXCLUDE` 制約があれば、DB が自動で弾いてくれるので race condition 対策が不要になります。

> この比喩が対応する範囲。予約帳に物理的なルールを組み込むというイメージ。
>
> 対応しない範囲。実際の旅館の予約帳は人が見て判断する。PostgreSQL の `EXCLUDE` はもっと厳密で、並行処理にも対応。

---

## 26-2. 実際にやってみる。`listing_images` テーブル

SQL Editor で Run します。

```sql
create table listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  url text not null,
  "order" integer not null default 0,
  created_at timestamp with time zone not null default now()
);
```

### ポイント

- `listing_id references listings(id) on delete cascade` で、物件が消えると画像も自動削除
- `"order"` は SQL 予約語なのでダブルクオート必須です。外すとエラー
- `"order" default 0` で最初の画像、Hero 候補を 0 番目、以降 1、2... と増やす運用

---

## 26-3. 実際にやってみる。`reservations` テーブルと EXCLUDE

### まず拡張を有効化

```sql
create extension if not exists btree_gist;
```

`btree_gist` は異なる型の混合インデックスを可能にする PostgreSQL 拡張です。次の EXCLUDE 制約で必須になります。

### テーブル作成

```sql
create table reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  duration daterange not null,
  guest_count integer not null,
  total_price integer not null,
  created_at timestamp with time zone not null default now(),
  constraint reservations_no_overlap
    exclude using gist (listing_id with =, duration with &&)
);
```

SQL Editor で Run します。

---

## 26-4. このコードのポイント

### 26-4-1. `daterange` 型

```sql
duration daterange not null
```

`daterange` は日付範囲を 1 カラムで表現する PostgreSQL 固有の型です。挿入時はこう書きます。

```sql
insert into reservations (listing_id, duration, ...)
values ('...', '[2026-05-01, 2026-05-05)', ...);
```

記法はこうなっています。

- `[` は包含、inclusive
- `)` は除外、exclusive
- `[start, end)` は start 以上 end 未満

チェックイン日、含む、からチェックアウト日、含まない、の宿泊期間に完璧にマッチします。

- 5/1 チェックイン、5/5 チェックアウトなら、実際泊まるのは 5/1、5/2、5/3、5/4 の 4 泊
- `[2026-05-01, 2026-05-05)` は「5/1 以上 5/5 未満」で 4 日間を指す

### 26-4-2. `EXCLUDE USING gist (listing_id with =, duration with &&)`

```sql
constraint reservations_no_overlap
  exclude using gist (listing_id with =, duration with &&)
```

この制約を読み解きます。

| 要素 | 意味 |
|---|---|
| `listing_id with =` | 同じ `listing_id`、同じ物件 |
| `duration with &&` | 重なる期間。`&&` は range の重複演算子 |
| 両方成立 | 同時に存在できない、つまり拒否 |

つまり、同じ物件かつ日程が重なる予約は 2 件存在不可、ということです。

### 26-4-3. `&&` 演算子の例

`&&` は range の重複を判定します。

```sql
SELECT '[2026-05-01, 2026-05-05)'::daterange && '[2026-05-03, 2026-05-07)'::daterange;
-- → true（5/3〜5/5 が重なる）

SELECT '[2026-05-01, 2026-05-05)'::daterange && '[2026-05-05, 2026-05-08)'::daterange;
-- → false（5/5 は左側の範囲に含まれないので重ならない）
```

`[a, b)` 記法のおかげで、チェックアウト日と次のチェックイン日が同じでも OK。同日に退出して入館できます。

### 26-4-4. なぜ `btree_gist` 拡張が必要？

通常の GIST インデックスは同じ型の集合に対して動きます。

- `daterange with &&` は範囲同士の重複で GIST でサポート
- `listing_id with =` は等価比較で B-tree 向き

両者を混合するには `btree_gist` 拡張が必要です。これにより「特定の listing_id で、範囲が重なる」という複合条件が効率的にチェックできます。

### 26-4-5. 重複予約のテスト

SQL Editor で実験してみます。

```sql
-- 仮の listing を入れる
insert into listings (id, user_id, title, description, category, location_value, price, guest_count, room_count, bathroom_count)
values ('00000000-0000-0000-0000-000000000001', auth.uid(), 'test', 't', '一軒家', '東京', 10000, 2, 1, 1);

-- 予約 1 件目
insert into reservations (listing_id, duration, guest_count, total_price)
values ('00000000-0000-0000-0000-000000000001', '[2026-05-01, 2026-05-05)', 2, 40000);
-- → 成功

-- 予約 2 件目（日程重複！）
insert into reservations (listing_id, duration, guest_count, total_price)
values ('00000000-0000-0000-0000-000000000001', '[2026-05-03, 2026-05-07)', 2, 40000);
-- → ERROR: conflicting key value violates exclusion constraint "reservations_no_overlap"
```

アプリのコードに 1 行も書いていないのに、DB が自動で弾きます。これが EXCLUDE 制約の威力です。

step31 の `createReservation` Server Action では、この PostgreSQL エラーをキャッチして日本語メッセージに変換するだけで済みます。

---

## 26-5. Q&A

### Q1. `date` 型 2 つ、start_date と end_date ではダメ？

動きますが、こういう手間が増えます。

- 重複チェックを自前で書く必要あり。`WHERE listing_id = ? AND start < ? AND end > ?`
- Race condition 対策のためロックが必要
- コードが増える

`daterange` と `EXCLUDE` なら DB が一括処理してくれます。しかも高速、GIST インデックスで。

### Q2. `[a, b)` ではなく `[a, b]`、両端 inclusive はどう？

技術的には使えますが、チェックアウト日に次の客が来られない問題が出ます。

- 予約 1 が `[5/1, 5/5]` で 5/5 も含む
- 予約 2 が `[5/5, 5/8]` で 5/5 も含む
- 5/5 が重複して弾かれる

本教材は `[a, b)` で統一し、チェックアウトと次のチェックインを許可する設計にしています。

### Q3. EXCLUDE 制約に引っかかった時のエラーメッセージを変えたい

PostgreSQL レベルでは難しいですが、Server Action で catch して日本語に変換できます。

```typescript
try {
  await supabase.from("reservations").insert({...});
} catch (error) {
  if (error.code === "23P01") {  // exclusion_violation
    return { error: "選択された日程は既に予約されています" };
  }
  throw error;
}
```

step31 で実装します。

### Q4. Table Editor で `duration` カラムをどう編集する？

Table Editor は `daterange` 専用の編集 UI を持っていません。文字列で `[2026-05-01,2026-05-05)` を入力すれば OK。または SQL Editor で UPDATE します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `btree_gist` 拡張が有効、`create extension if not exists btree_gist;`
- [ ] `listing_images` テーブル作成、`"order"` がダブルクオート付きで定義
- [ ] `reservations` テーブル作成、`duration daterange` と EXCLUDE 制約
- [ ] Table Editor で 3 テーブル、listings、listing_images、reservations が揃う
- [ ] テストで重複予約が `ERROR: conflicting key value` で弾かれることを確認

</details>

---

## よくあるつまずき

### `type "daterange" does not exist`

PostgreSQL 以外の DB を使っている可能性があります。Supabase であれば自動で使えます。

### `permission denied to create extension "btree_gist"`

Supabase の一部プランで拡張の追加が制限される場合があります。Free プランでは通常 OK。

### EXCLUDE で `operator does not exist` エラー

`btree_gist` 拡張が有効化されていません。`create extension if not exists btree_gist;` を先に Run します。

### `"order"` のダブルクオート忘れ

SQL の予約語なので、ダブルクオート無しは構文エラーです。

### 重複予約テストでエラーにならない

1 件目と 2 件目の日程が本当に重なっているか確認してください。`'[2026-05-01, 2026-05-05)'` と `'[2026-05-05, 2026-05-07)'` は重なりません、5/5 の扱いに注意。

---

## 次のステップへ

DB の 3 テーブルが揃いました。次の step27 では、これを Node.js や Next.js から使うための Supabase クライアント 3 種、Client Component 用、Server Component 用、middleware 用、を作ります。cookie の扱いが微妙に違うのがポイント。

次は [step27 Supabase クライアント 3 種と middleware](./step27.md) へ。
