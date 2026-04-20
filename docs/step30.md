# step30 `listings` の書き込み関数と host 取得

> ゴール。`listings.ts` に `createListing`、`updateListing`、`deleteListing` と `getHostListingsWithDetails` が追加され、物件の書き込み CRUD とホスト一覧が可能になる。

> 前提条件。step29 まで完了、読み取り関数 2 つが動く状態。

書き込み系関数と、ホストダッシュボード用のネスト JOIN 取得を足します。所有者チェック、`.eq("user_id", ownerId)` がシンプルだが本質的なアクセス制御を担います。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `.insert()`、`.update()`、`.delete()` | Supabase の書き込みクエリ |
| 所有者チェック | `.eq("user_id", ownerId)` で自分の物件だけ操作を許可 |
| ネスト JOIN | `.select("*, listing_images(*)")` で関連テーブルを一度に取得 |
| 2 段階挿入 | まず listings、次に listing_images を insert |
| `CASCADE` の効果 | `deleteListing` で画像も自動削除される。step26 で設定済み |

---

## 30-1. 台帳に書き込む、書き換える、消す

読み取りはコピーで、書き込みは台帳そのものを変更する重い操作です。ミスの影響が大きいので、以下の原則を守ります。

1. 所有者チェック。ログイン中のユーザー ID が物件の user_id と違えばエラー
2. 関連データも同時操作。物件追加時に画像も同時挿入
3. 成功判定。`.delete()` の戻り値で「何行消えたか」を確認

### 4 つの関数

| 関数 | 動作 |
|---|---|
| `createListing(data, images?)` | 物件追加と画像 0 から N 枚 |
| `updateListing(id, ownerId, updates)` | 所有者のみ更新 |
| `deleteListing(id, ownerId)` | 所有者のみ削除。画像は CASCADE で自動 |
| `getHostListingsWithDetails(userId)` | ホスト自分の物件、画像、予約の一括取得 |

> この比喩が対応する範囲。書き込みは本質的にリスキーなので所有者チェックとエラー処理が必須。
>
> 対応しない範囲。台帳は物理的ですが DB は並行処理対応。PostgreSQL の MVCC が同時書き込みをうまく扱います。

---

## 30-2. 実際にやってみる。`createListing`

`src/lib/supabase/database/listings.ts` の末尾に追記します。

```ts
export const createListing = async (
  listing: NewListing,
  images?: { url: string; order: number }[],
): Promise<Listing> => {
  const supabase = await createServerClient();

  const { data: newListing, error: listingError } = await supabase
    .from("listings")
    .insert(listing)
    .select()
    .single();

  if (listingError) {
    console.error("Error creating listing:", listingError);
    throw new Error(`Error creating listing: ${listingError.message}`);
  }

  if (images && images.length > 0) {
    const listingImages = images.map((image) => ({
      listing_id: newListing.id,
      url: image.url,
      order: image.order,
    }));

    const { error: imagesError } = await supabase
      .from("listing_images")
      .insert(listingImages);

    if (imagesError) {
      console.error("Error adding listing images:", imagesError);
      throw new Error(`Error adding listing images: ${imagesError.message}`);
    }
  }

  return newListing;
};
```

### ポイント

- `.insert(listing).select().single()` で INSERT して、そのまま生成された行を返してもらう。id が必要なので
- 2 段階 INSERT で、まず listings、次に新 listing.id を使って listing_images に insert
- `images` は optional なので、画像なしで物件追加も可能

---

## 30-3. 実際にやってみる。`updateListing` と `deleteListing`

```ts
export const updateListing = async (
  listingId: string,
  ownerId: string,
  updates: UpdateListing,
): Promise<Listing> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listings")
    .update(updates)
    .eq("id", listingId)
    .eq("user_id", ownerId)  // 所有者チェック
    .select()
    .single();

  if (error) {
    console.error("Error updating listing:", error);
    throw new Error(`Error updating listing: ${error.message}`);
  }

  return data;
};

export const deleteListing = async (
  listingId: string,
  ownerId: string,
): Promise<void> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("user_id", ownerId)  // 所有者チェック
    .select("id");

  if (error) {
    console.error("Error deleting listing:", error);
    throw new Error(`Error deleting listing: ${error.message}`);
  }

  if ((data ?? []).length === 0) {
    throw new Error("Listing not found or not owned by user");
  }
};
```

### ポイント、所有者チェック

```ts
.eq("id", listingId).eq("user_id", ownerId)
```

両方の条件が合う行だけ操作します。他人の物件を操作しようとすると 0 行マッチで削除されません。エラーにならずに 0 件完了してしまいます。

`deleteListing` で `(data ?? []).length === 0` を明示的にチェックして「見つからなかった」エラーを投げます。step66 の RLS と合わせて多層防御。

---

## 30-4. 実際にやってみる。`getHostListingsWithDetails`

ホストダッシュボード用にネスト JOIN します。

```ts
export type HostListingWithDetails = Listing & {
  listing_images: ListingImage[];
  reservations: Tables<"reservations">[];
};

export const getHostListingsWithDetails = async (
  userId: string,
): Promise<HostListingWithDetails[]> => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("listings")
    .select("*, listing_images(*), reservations(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching host listings with details:", error);
    throw new Error(`Error fetching host listings with details: ${error.message}`);
  }

  return (data ?? []).map((item) => ({
    ...item,
    listing_images: item.listing_images ?? [],
    reservations: item.reservations ?? [],
  }));
};
```

### ポイント、`.select("*, listing_images(*), reservations(*)")`

Supabase の関連テーブル入れ子取得の構文です。

- `*` で `listings` の全カラム
- `listing_images(*)` で関連する画像配列
- `reservations(*)` で関連する予約配列

1 回のクエリで 3 テーブル分のデータを取得できます。効率的。

---

## 30-5. Q&A

### Q1. 2 段階 INSERT の途中で失敗したら？

`createListing` で画像 INSERT が失敗すると、listing は挿入済みで画像なしの状態で終わります。トランザクション管理したい場合はこうします。

```ts
// PostgreSQL 関数を作って atomic に
```

ただし本教材ではこの程度のアトミック性は実務でも許容範囲、後で画像だけ追加すれば済む。完全トランザクションは stored procedure で組みますが、今回は不要。

### Q2. 所有者チェックが抜けたらどうなる？

他人の物件を勝手に操作できる状態になります。例えば `updateListing(someId, updates)` で ownerId チェックが抜けたら、誰でも誰の物件でも更新可能になってしまいます。

本教材では `.eq("user_id", ownerId)` で SQL レベルでチェック。さらに step66 で RLS を入れて多層防御。1 層目がアプリのチェック、2 層目が DB の RLS です。

### Q3. `getHostListingsWithDetails` のネスト JOIN で型が `{} | null` になる

Supabase の型生成で、関連テーブルのネストは結合関係によって null が入る可能性がある型になります。`(data ?? []).map((item) => ({ ...item, listing_images: item.listing_images ?? [] }))` で null を `[]` に変換して扱いやすくします。

### Q4. `delete()` で `.select("id")` が不要では？

`.select()` を呼ばないと、`data` が `null` になって何行消えたか分かりません。`.select("id")` を付けると削除した行の id 配列が返るので、0 行なら「見つからなかった」エラーを出せます。

PostgreSQL 的には `DELETE ... RETURNING id;` に相当します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `createListing` が実装された、2 段階 INSERT
- [ ] `updateListing` が実装された、所有者チェック
- [ ] `deleteListing` が実装された、所有者チェックと `.select("id")` で成功判定
- [ ] `getHostListingsWithDetails` が実装された、ネスト JOIN
- [ ] TypeScript 型エラー 0

</details>

---

## よくあるつまずき

### `insert()` の戻り値が null

`.select()` を chain してないと戻り値なしです。`.insert(data).select().single()` のセットで使います。

### 所有者チェック抜けで他人のデータに影響

`updateListing` と `deleteListing` で必ず `.eq("user_id", ownerId)` を付けます。

### ネスト JOIN の型が厳しい

Supabase 型生成の制約です。`.map()` で null を `[]` に揃える定石で対応。

---

## 次のステップへ

次の step31 では `reservations.ts` を作ります。daterange 型の扱い、`createReservation` での EXCLUDE 制約エラーキャッチ、予約一覧の型パターンなど。step26 の EXCLUDE 制約がここで効いてくるのが見どころです。

次は [step31 `reservations` 関数と daterange リテラル](./step31.md) へ。
