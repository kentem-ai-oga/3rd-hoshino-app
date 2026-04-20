# step29 `listings` の読み取り関数、`getListings` と `getListingById`

> ゴール。`src/lib/supabase/database/listings.ts` に 2 つの読み取り関数、全件取得と個別取得が作られ、Server Component から安全に呼べる状態になる。

> 前提条件。step28 まで完了、DB と 3 クライアントと型定義が揃っている。

Phase F、データ層の初回です。DB からデータを読む関数を書きます。この Phase は 9 step でデータ層 7 ファイルを作る最重 Phase。一歩ずつ進めます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Server Action、`"use server"` | Server 側でだけ動く関数。ブラウザに JS が送られない |
| `Tables<"listings">` | 自動生成した `Database` 型からテーブル行の型を取り出すヘルパー |
| `TablesInsert` と `TablesUpdate` | INSERT と UPDATE 時の型。nullable と optional が違う |
| `supabase.from("listings").select("*")` | SELECT クエリ |
| `.eq()`、`.gte()`、`.lte()` | WHERE の等価、以上、以下 |
| `.order()` | ORDER BY |
| `.single()` | 1 行を返す。複数あるとエラー |

---

## 29-1. 棚卸しと棚出し

DB は倉庫、データ層は倉庫管理係の仕事です。

- 棚卸し、読み取りは在庫全体や特定商品を見る。この step
- 棚出し、書き込みは商品を置いたり取り除いたりする。次 step

読み取り専用の関数は副作用なしで安全です。テストしやすく、複数箇所から何度でも呼べます。

### 2 つの関数の役割

| 関数 | 用途 |
|---|---|
| `getListings(params?)` | 条件付きで複数物件を取得、`/listings` ページで使う |
| `getListingById(id)` | 特定物件とその画像を取得、`/listings/[id]` ページで使う |

> この比喩が対応する範囲。読み取り関数は副作用なしで何度呼んでも安全、という原則。
>
> 対応しない範囲。実際の棚卸しと違い、DB 読み取りは瞬時で多数同時に可能です。

---

## 29-2. 実際にやってみる。ファイルを作る

`src/lib/supabase/database/` フォルダを作成します。

```powershell
mkdir src\lib\supabase\database
```

`src/lib/supabase/database/listings.ts` を新規作成。先頭にこう書きます。

```ts
"use server";

import { createServerClient } from "../server";
import { Tables, TablesInsert, TablesUpdate } from "../types/database.types";

type NewListing = TablesInsert<"listings">;
type UpdateListing = TablesUpdate<"listings">;
type Listing = Tables<"listings">;
type ListingImage = Tables<"listing_images">;
```

---

## 29-3. 実際にやってみる。`getListings`

続きにこう書きます。

```ts
type GetListingsParams = {
  userId?: string;
  category?: string;
  location?: string;
  minBathrooms?: number;
  minRooms?: number;
  minGuests?: number;
  maxPrice?: number;
};

export const getListings = async (
  params?: GetListingsParams,
): Promise<Listing[]> => {
  const supabase = await createServerClient();

  let query = supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (params) {
    if (params.userId !== undefined) {
      query = query.eq("user_id", params.userId);
    }
    if (params.category !== undefined) {
      query = query.eq("category", params.category);
    }
    if (params.location !== undefined) {
      query = query.eq("location_value", params.location);
    }
    if (params.minBathrooms !== undefined) {
      query = query.gte("bathroom_count", params.minBathrooms);
    }
    if (params.minRooms !== undefined) {
      query = query.gte("room_count", params.minRooms);
    }
    if (params.minGuests !== undefined) {
      query = query.gte("guest_count", params.minGuests);
    }
    if (params.maxPrice !== undefined) {
      query = query.lte("price", params.maxPrice);
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching listings:", error);
    throw new Error(`Error fetching listings: ${error.message}`);
  }

  return data ?? [];
};
```

---

## 29-4. 実際にやってみる。`getListingById`

```ts
export const getListingById = async (
  listingId: string,
): Promise<{ listing: Listing; images: ListingImage[] }> => {
  const supabase = await createServerClient();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listingId)
    .single();

  if (listingError) {
    console.error("Error fetching listing:", listingError);
    throw new Error(`Error fetching listing: ${listingError.message}`);
  }

  const { data: images, error: imagesError } = await supabase
    .from("listing_images")
    .select("*")
    .eq("listing_id", listingId)
    .order("order", { ascending: true });

  if (imagesError) {
    console.error("Error fetching listing images:", imagesError);
    throw new Error(`Error fetching listing images: ${imagesError.message}`);
  }

  return {
    listing,
    images: images ?? [],
  };
};
```

---

## 29-5. このコードのポイント

### 29-5-1. `"use server"` ディレクティブ

```ts
"use server";
```

ファイル先頭に書くと、このファイルの関数はすべてサーバー側でしか動きません。

- ブラウザに送られる JS に含まれない、バンドル削減
- Client Component から呼び出せる、RPC のような形で
- `process.env.NEXT_PUBLIC_*` 以外の秘密も安全に使える

Next.js 14+ の App Router で Server Actions と呼ばれるパターンです。

### 29-5-2. `Tables<"listings">` のヘルパー型

`database.types.ts`、step28 で自動生成、は深い階層の型を持ちます。`Tables<T>` はそれを短く取り出すヘルパーです。

```ts
type Listing = Tables<"listings">;
// 等価: Database["public"]["Tables"]["listings"]["Row"]
```

- `Tables<"listings">` は SELECT 結果の型
- `TablesInsert<"listings">` は INSERT 時の型。id、user_id、created_at は optional
- `TablesUpdate<"listings">` は UPDATE 時の型。すべて optional

### 29-5-3. `getListings` のクエリビルダーパターン

```ts
let query = supabase.from("listings").select("*").order("created_at", { ascending: false });
if (params?.category) query = query.eq("category", params.category);
```

- `let query = ...` で初期クエリ
- 条件付きで `.eq()` などをチェーン
- 最後に `await query` で実行

各 `.eq()` は新しいクエリオブジェクトを返すので、上書きで組み立てていきます。`let` が必要なのはここだけです。

### 29-5-4. `.single()` と通常のクエリの違い

```ts
.from("listings").select("*").eq("id", listingId).single();
```

`.single()` はこういう動作です。

- 必ず 1 行返す
- 0 行なら error
- 2 行以上なら error
- 1 行なら data に直接オブジェクト、配列じゃない

通常の `.select()` は配列を返すので、1 件確実な場合は `.single()` の方が扱いやすい。

### 29-5-5. `data ?? []` の意味

```ts
return data ?? [];
```

Null 合体演算子 `??` で「`data` が `null` か `undefined` なら `[]`」を返します。Supabase の戻り値は `data: Listing[] | null` なので、null 安全化する定石ですね。

### 29-5-6. 2 段階クエリでなぜ 2 回 `supabase.from(...)` が呼べる？

```ts
const { data: listing } = await supabase.from("listings").select("*").eq("id", listingId).single();
const { data: images } = await supabase.from("listing_images").select("*").eq("listing_id", listingId);
```

`supabase` オブジェクトは多重使用可能です。`listing` と `images` を並列に取る最適化もできます、`Promise.all`、が、本教材では順次取得で十分。

---

## 29-6. Q&A

### Q1. `.select("*, listing_images(*)")` で JOIN できる？

できます。`select("*, listing_images(*), reservations(*)")` で入れ子の関連データを一発取得。次の step30 の `getHostListingsWithDetails` でそのパターンを使います。

この `getListingById` で JOIN しなかった理由はこうです。

- `listing` と `images` の取得エラーを別々に扱いたい
- listing が存在しないケースと画像 0 枚のケースを区別したい

### Q2. `.order("created_at", { ascending: false })` の書き方

`{ ascending: false }` で降順、DESC。`true` または省略で昇順、ASC。SQL の `ORDER BY created_at DESC` と同じです。

### Q3. params の条件分岐が多い。もっとシンプルに書けない？

できますが、Supabase JS SDK の型安全性を保つには条件分岐が無難です。動的にカラム名を組み立てると型が失われます。

```ts
// 型安全（本教材）
if (params?.category) query = query.eq("category", params.category);

// 動的（型が緩む）
Object.entries(params).forEach(([key, value]) => {
  query = query.eq(key, value);  // key が string 型で listings の列名と一致しない可能性
});
```

### Q4. `order("order", ...)` が怪しい、SQL 予約語 order

Supabase の `.order()` メソッドの引数としての `"order"` はカラム名指定なのでクオートなし文字列で OK です。PostgreSQL 側の "order" カラムへのクエリは、SDK 内部で適切にエスケープされます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/lib/supabase/database/listings.ts` が `"use server"` 付きで作られた
- [ ] `getListings(params?)` 関数が定義された
- [ ] `getListingById(id)` 関数が定義された
- [ ] TypeScript の型エラーなし、`Tables<"listings">` が解決
- [ ] dev サーバーで compile pass

</details>

---

## よくあるつまずき

### `Tables<"listings"> is not assignable to ...`

step28 の型生成が走っていません。`npx supabase gen types typescript --linked > src/lib/supabase/types/database.types.ts` を再実行します。

### `Cannot find module "../server"`

`createServerClient` の import パスの問題です。`src/lib/supabase/database/listings.ts` から見ると `../server` は `src/lib/supabase/server.ts` になります。

### `getListingById` で NULL が返る

`.single()` は 0 行でエラーを出します。単純に return null したいなら `.maybeSingle()` を使う手もありますが、本教材では `notFound()`、Next.js、で 404 を出すので `single()` で OK。

---

## 次のステップへ

次の step30 では、書き込み系の関数、`createListing`、`updateListing`、`deleteListing` と、ホスト用のネスト JOIN、`getHostListingsWithDetails` を作ります。`supabase.from().insert()` などの書き込みクエリと、所有者チェックパターンを学びます。

次は [step30 `listings` の書き込み関数と host 取得](./step30.md) へ。
