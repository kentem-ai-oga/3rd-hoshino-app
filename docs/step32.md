# step32 `listing_images` の CRUD

> ゴール。`src/lib/supabase/database/images.ts` に 6 関数、get、add、update、delete、order 並び替えが作られる。

> 前提条件。step31 まで完了、reservations.ts が動く状態。

物件画像のデータ層です。並び順、`order` カラムを扱うのが特徴。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `"order"` カラム | SQL 予約語なのでダブルクオート必須のカラム名、step26 |
| order 並び替え | 複数画像の表示順を 0、1、2... で管理 |
| `.insert(arr)` | 配列で複数行を一括挿入 |

---

## 32-1. 写真帳の貼り直し

物件ごとに複数の画像があり、順序が重要です。1 枚目、order=0 が Hero 候補として扱われます。並び替えはドラッグ UI でやるのが一般的です、step57 で実装。

> この比喩が対応する範囲。写真の順序が意味を持つこと。
>
> 対応しない範囲。Web の並び替えはクリック操作で、物理的な貼り直しとは違います。

---

## 32-2. 実際にやってみる。`images.ts`

`src/lib/supabase/database/images.ts` を新規作成します。フルコードは本体 repo の `src/lib/supabase/database/images.ts` からコピーするのが早いですが、主な関数は以下の 6 個。

```ts
"use server";
import { createServerClient } from "../server";
import { Tables, TablesInsert } from "../types/database.types";

type ListingImage = Tables<"listing_images">;
type NewListingImage = TablesInsert<"listing_images">;

export const getImagesByListingId = async (listingId: string) => { /* ... */ };
export const addListingImages = async (listingId: string, images: {url: string; order: number}[]) => { /* ... */ };
export const updateListingImageOrder = async (imageId: string, order: number) => { /* ... */ };
export const deleteListingImage = async (imageId: string) => { /* ... */ };
export const replaceListingImages = async (listingId: string, newImages: {url: string; order: number}[]) => {
  // 既存を全削除 → 新規を一括 insert
};
```

---

## 32-3. このコードのポイント

### 32-3-1. `"order"` の扱い

SQL 予約語です。Supabase SDK の `.eq("order", 0)` などではクオート不要、SDK が処理します。TypeScript 型では問題なし。

```ts
.from("listing_images").eq("order", 0)  // OK
.from("listing_images").order("order", { ascending: true })  // OK
```

### 32-3-2. `.insert(arr)` で配列挿入

```ts
await supabase.from("listing_images").insert([
  { listing_id: "...", url: "...", order: 0 },
  { listing_id: "...", url: "...", order: 1 },
]);
```

1 クエリで複数行挿入できます。画像 5 枚を一気に追加するときに便利。

### 32-3-3. `replaceListingImages` の 2 段階

編集画面で「画像全とっかえ」する場合はこうします。

```ts
// 1. 既存を全削除
await supabase.from("listing_images").delete().eq("listing_id", listingId);
// 2. 新規を一括 insert
await supabase.from("listing_images").insert(newImages.map(...));
```

古い画像は Storage に残るのですが、定期バッチで掃除するのが本番パターンです、本教材では割愛。

---

## 32-4. Q&A

### Q1. `"order"` を別名、`sort_order` などにした方がいい？

ベストプラクティスとしてはその通りです。SQL 予約語の回避として `sort_order` や `position` が定番。

ただし本教材は本体 repo が `"order"` で統一されているので合わせます。実務では新規プロジェクトで予約語を避ける選択推奨。

### Q2. 画像並び替えの race condition

ドラッグで order を変えると、複数 UPDATE が並列に走ることがあります。`order` の重複が一時的に発生する可能性があります。本教材では UI 側で楽観的更新、まず UI を更新してから順次 DB update、で対応。

### Q3. `replaceListingImages` で delete から insert の間に他処理が入ると？

厳密にはトランザクションで囲むべきですが、本教材の規模では許容範囲です。所有者が自分のみ、step66 の RLS、なので、競合自体起きにくいです。

### Q4. Storage と `listing_images` テーブルの関係

- Storage は実ファイル、画像バイナリを保存、step33
- `listing_images` テーブルは画像の URL、public URL かパスを保存

テーブルの URL は Storage の URL を指します。2 層構造です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/lib/supabase/database/images.ts` が作られた
- [ ] 6 関数が定義されている
- [ ] TypeScript エラーなし
- [ ] dev サーバーで compile pass

</details>

---

## よくあるつまずき

### `order` カラムで PostgREST エラー

Supabase SDK ならクオート自動なので大丈夫です。生 SQL なら `"order"` と書きます。

### 配列 `.insert([...])` で型エラー

配列要素の型が `NewListingImage` に合っていません。`listing_id` 必須を忘れないこと。

---

## 次のステップへ

次の step33 では Supabase Storage、画像のバイナリ保存を扱います。`storage.ts` でアップロードと削除関数、`storage-constants.ts` でバケット名やパス設計を集約。step26 の RLS 設計とも連動します。

次は [step33 Supabase Storage で画像アップロード](./step33.md) へ。
