# step31 `reservations` 関数と daterange リテラル

> ゴール。`src/lib/supabase/database/reservations.ts` に 4 関数、`getUserReservations`、`checkListingAvailability`、`createReservation`、`cancelReservation` が作られ、daterange 型を JS から扱えるようになる。

> 前提条件。step30 まで完了、listings.ts の全関数が揃っている状態。

予約テーブルは、PostgreSQL の daterange と EXCLUDE、step26 を最大限活用します。JS 側では `[start, end)` 形式の文字列として扱い、SDK が DB の daterange にマッピングします。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| daterange リテラル | `[2026-05-01, 2026-05-05)` のような文字列形式 |
| `.overlaps()` | Supabase SDK の range 重複判定クエリ。`&&` に対応 |
| `Omit<T, K>` | TypeScript の「T から K を除外した型」ユーティリティ |
| `Pick<T, K>` | 「T から K だけ取り出した型」ユーティリティ |
| 型述語、`: is T` | `.filter` の戻り値型を絞るための型付け |

---

## 31-1. 予約帳の入れ方と追い出し方

4 関数の役割はこうです。

| 関数 | 動作 |
|---|---|
| `getUserReservations(userId)` | ユーザーの予約一覧、物件情報、画像を一括取得 |
| `checkListingAvailability(id, start, end)` | 日程重複がないかチェック。UX 向けの早期検知 |
| `createReservation(params)` | 予約作成。日程チェックしてから INSERT |
| `cancelReservation(id, ownerId)` | 予約キャンセル。所有者チェック |

### EXCLUDE 制約との関係

step26 で `EXCLUDE USING gist (listing_id with =, duration with &&)` を設定しました。DB レベルで重複を防ぐので、`checkListingAvailability` を省略しても安全です。ただし、

- `checkListingAvailability` は UX 向けの早期警告。フォーム送信前
- EXCLUDE 制約は真のアクセス制御。race condition 対応

両方使うのがベストプラクティスです。

> この比喩が対応する範囲。UI チェックと DB チェックの 2 重防御。
>
> 対応しない範囲。ユーザーが JS を無効化してもチェックが効くかどうか。DB チェックがあれば OK です。

---

## 31-2. 実際にやってみる。ファイルと型定義

`src/lib/supabase/database/reservations.ts` を作ります。

```ts
"use server";

import { createServerClient } from "../server";
import { Tables, TablesInsert } from "../types/database.types";

type Reservation = Tables<"reservations">;
type Listing = Tables<"listings">;
type ListingImage = Tables<"listing_images">;
type NewReservation = TablesInsert<"reservations">;

export type UserReservationDetails = Reservation & {
  listings: Pick<
    Listing,
    "id" | "title" | "price" | "location_value" | "user_id"
  > & {
    listing_images: Pick<ListingImage, "url">[];
  };
};
```

- `Pick<T, K>` で必要なカラムだけ取り出します。ダッシュボード表示に不要な `description` などを除外
- `&` のインターセクションで複数型を合成

---

## 31-3. 実際にやってみる。`getUserReservations`

```ts
export const getUserReservations = async (
  userId: string,
): Promise<UserReservationDetails[]> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("reservations")
    .select(
      `
      *,
      listings (
        id,
        title,
        price,
        location_value,
        user_id,
        listing_images ( url )
      )
    `,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user reservations:", error);
    throw new Error(`Error fetching user reservations: ${error.message}`);
  }

  return (data ?? []).filter(
    (res): res is UserReservationDetails =>
      res.listings !== null && Array.isArray(res.listings.listing_images),
  );
};
```

### ポイント、型述語 `res is UserReservationDetails`

```ts
.filter((res): res is UserReservationDetails => ...)
```

`is T` は型述語です。この `.filter` を通過した要素の型が `UserReservationDetails` であることを TypeScript に教えます。`listings` が null の行を除外しつつ、残った行の型を狭めるわけですね。`as` を使わない型安全パターンです。

---

## 31-4. 実際にやってみる。`checkListingAvailability`

```ts
export const checkListingAvailability = async (
  listingId: string,
  startDate: Date,
  endDate: Date,
): Promise<boolean> => {
  const supabase = await createServerClient();

  const dateRange = `[${startDate.toISOString()}, ${endDate.toISOString()})`;

  const { data, error } = await supabase
    .from("reservations")
    .select("id")
    .eq("listing_id", listingId)
    .overlaps("duration", dateRange);

  if (error) {
    console.error("Error checking listing availability:", error);
    throw new Error(`Error checking listing availability: ${error.message}`);
  }

  return (data ?? []).length === 0;
};
```

### ポイント、`.overlaps()` と daterange リテラル

```ts
const dateRange = `[${startDate.toISOString()}, ${endDate.toISOString()})`;
// 例: "[2026-05-01T00:00:00.000Z, 2026-05-05T00:00:00.000Z)"

.overlaps("duration", dateRange)
// SQL: WHERE duration && '[...start..., ...end...)'::daterange
```

Supabase の `.overlaps()` は PostgreSQL の `&&` 演算子、範囲重複です。step26 の EXCLUDE 制約と同じ演算子。

---

## 31-5. 実際にやってみる。`createReservation`

```ts
export type PostReservationParams = Omit<NewReservation, "duration"> & {
  start_date: string;
  end_date: string;
};

export const createReservation = async (
  reservation: PostReservationParams,
): Promise<Reservation> => {
  const supabase = await createServerClient();

  const { start_date, end_date, ...otherData } = reservation;

  const isAvailable = await checkListingAvailability(
    reservation.listing_id,
    new Date(start_date),
    new Date(end_date),
  );

  if (!isAvailable) {
    throw new Error("The listing is not available for the selected dates");
  }

  const newReservation: NewReservation = {
    ...otherData,
    duration: `[${start_date}, ${end_date})`,
  };

  const { data, error } = await supabase
    .from("reservations")
    .insert(newReservation)
    .select()
    .single();

  if (error) {
    console.error("Error creating reservation:", error);
    throw new Error(`Error creating reservation: ${error.message}`);
  }

  return data;
};
```

### ポイント、`Omit<T, K>` で型を作り直す

```ts
type PostReservationParams = Omit<NewReservation, "duration"> & {
  start_date: string;
  end_date: string;
};
```

- `NewReservation` から `duration`、daterange を除外
- 代わりに `start_date` と `end_date`、string を追加
- クライアント側は daterange リテラルを組み立てなくて済む

DB は `duration: daterange`、API は `start_date` と `end_date` の型変換レイヤーですね。

### 2 重チェック

1. `checkListingAvailability` で事前チェック、UX
2. `insert` で DB の EXCLUDE 制約が最終防御

どちらも通れば確実に予約成功です。

---

## 31-6. 実際にやってみる。`cancelReservation`

listings の delete と同じパターンです。

```ts
export const cancelReservation = async (
  reservationId: string,
  ownerId: string,
): Promise<void> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("reservations")
    .delete()
    .eq("id", reservationId)
    .eq("user_id", ownerId)
    .select("id");

  if (error) {
    console.error("Error canceling reservation:", error);
    throw new Error(`Error canceling reservation: ${error.message}`);
  }

  if ((data ?? []).length === 0) {
    throw new Error("Reservation not found or not owned by user");
  }
};
```

---

## 31-7. Q&A

### Q1. なぜ `checkListingAvailability` が必要？ EXCLUDE だけで十分では？

DB チェックだけでも機能的には十分ですが、こういう理由があります。

- EXCLUDE の失敗は PostgreSQL のエラーで、Node.js で扱いづらい。error.code が `"23P01"` の特殊コード
- ユーザーが送信する前に知らせたい。確認ボタン押す前に「その日程は既に予約されています」

`checkListingAvailability` は UX 向けの事前確認です。真の race condition は EXCLUDE 制約が止めます。両立。

### Q2. 型述語 `res is UserReservationDetails` は `as` と何が違う？

- `as`、型アサーションはコンパイラに「これはこの型だと思え」と強制します。間違っていても何も教えてくれません
- 型述語、`is T` は関数内の条件分岐に基づいて型を絞ります。コンパイラが実体と型の整合性を見てくれます

本教材では `as`、`any`、`!` 禁止なので、こういう場面では必ず型述語か型ガードを使います。

### Q3. `Omit` と `Pick` の違い

```ts
type A = { x: number; y: number; z: number };
type B = Omit<A, "x">;   // { y: number; z: number }
type C = Pick<A, "x">;   // { x: number }
```

- `Omit` は除外
- `Pick` は選抜

両方 `K` が union なら複数指定可、`Omit<A, "x" | "y">` など。

### Q4. daterange リテラルのタイムゾーン

本教材では `start_date` と `end_date` を JS の Date でローカル時刻から `.toISOString()` で UTC に変換。Supabase の DB は UTC で保存します。

表示時に `date-fns-tz` などでローカルに戻す必要があるケースもありますが、本教材は予約の日付のみ、時刻なし、なのでタイムゾーンは気にしません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `reservations.ts` が作られた
- [ ] `UserReservationDetails` 型に Pick と & が使われている
- [ ] `getUserReservations` に型述語の filter
- [ ] `checkListingAvailability` が `.overlaps()` で daterange 重複チェック
- [ ] `createReservation` が 2 重チェック、事前と EXCLUDE
- [ ] `cancelReservation` が所有者チェックと `.select("id")`

</details>

---

## よくあるつまずき

### `.overlaps()` が存在しない型エラー

Supabase JS SDK のバージョンが古いです。`@supabase/ssr` と `@supabase/supabase-js` を最新に update します。

### daterange リテラルの形式エラー

`[start, end)` の `[` と `)` を間違えないこと。終端は `)` で exclusive です。

### 型述語が効かない

`.filter((res): res is T => ...)` の戻り値が `boolean` であることが必要です。判定式が複雑だと推論が外れます。

---

## 次のステップへ

次の step32 では `listing_images.ts` を作ります。物件画像の CRUD、get、add、update、delete、並び替え。6 関数を一気に書きますが、listings.ts と同じパターンなので速く進むはず。

次は [step32 `listing_images` の CRUD](./step32.md) へ。
