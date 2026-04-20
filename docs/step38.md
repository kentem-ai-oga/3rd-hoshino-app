# step38 /listings 一覧ページと FilterBar 準備

> ゴール。`src/app/(pages)/listings/page.tsx` と `src/app/(pages)/listings/_components/filter-bar.tsx` の骨格が作られ、`/listings` で DB から物件一覧を表示できる。

> 前提条件。step37 まで完了していて、Phase F のデータ層ができていること。

Phase G（一覧、詳細）の初回です。step21 で作った `ListingCard` と step29 の `getListings` を組み合わせて、実データに基づく一覧ページを作ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Route Group（`(pages)`）| URL には現れずファイル構造のみのグループ分け |
| `searchParams` | URL の `?key=value` を Server Component が受け取るパラメータ |
| `parsePositiveInt` | URL 文字列を安全に整数に変換するヘルパー |
| `Promise.all` | 複数の非同期処理を並列実行する |
| `FILTER_SENTINEL` | すべて、を表す番兵値。`__any_category__` |

---

## 38-1. 宿帳を検索順に並べ替える係

旅館業の予約係が宿帳を見やすく並べ替えて見せる姿を想像してください。URL の `?` 以降（`?category=一軒家&maxPrice=20000`）が並べ替えの指示にあたります。

> この比喩が対応する範囲。URL ベースのフィルタ検索パターン。
>
> 対応しない範囲。フリーテキスト全文検索は本教材で扱いません。

---

## 38-2. 実際にやってみる

`src/app/(pages)/listings/page.tsx` と `src/app/(pages)/listings/_components/filter-bar.tsx` を本体 repo からコピーします。`src/app/(pages)/listings/loading.tsx` も配置します。

コード全文は長いため、本体の `src/app/(pages)/listings/page.tsx`（139 行）と `filter-bar.tsx` をそのまま使います。ポイントは次節で解説します。

---

## 38-3. このコードのポイント

### 38-3-1. `searchParams: Promise<...>` 型

Next.js 15 以降では `searchParams` が Promise になっています。

```tsx
type Props = {
  searchParams: Promise<{ category?: string; maxPrice?: string; ... }>;
};

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  // params.category や params.maxPrice などを使う
}
```

### 38-3-2. `Promise.all` で並列に画像取得

物件リストと各物件の画像を並列に取得します。

```ts
const listings = await getListings(filters);
const imagesArr = await Promise.all(
  listings.map((l) => getImagesByListingId(l.id))
);
```

個別に await するより高速です。

### 38-3-3. `parsePositiveInt` の安全変換

URL 文字列 `"20000"` を数値 `20000` に変換します。空文字や `"abc"` なら undefined を返します。`NaN` を吐かないヘルパーです。

### 38-3-4. `Awaited<ReturnType<typeof getListings>>` 型

関数の戻り値型を TypeScript が型推論するパターンです。型名を書かず、関数から導出します。

---

## 38-4. Q&A

### Q1. `(pages)` って何？ URL に出ないの？

Next.js の Route Group です。括弧付きのフォルダ名は URL に含まれません。`src/app/(pages)/listings/page.tsx` なら URL は `/listings` です。ファイル整理のための仕切りとして使います。

### Q2. `searchParams` から「全て」（カテゴリ絞り込み解除）を送るには？

`FILTER_SENTINEL.anyCategory = "__any_category__"` という番兵値を使います。shadcn の `<Select>` は空文字を受け付けないので、この値で「絞り込みなし」を表現します。次の step39 で詳しく見ます。

### Q3. 画像がない物件はどう表示する？

`ListingImageFallback`（step21）が自動で SVG を出します。`imageUrl: ""` を渡せば OK です。

### Q4. Windows でパスの URL が化ける

本番は問題ありません。開発時のみ、サーバーとクライアントでパスが異なる場合がありますが、Next.js が吸収してくれます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/(pages)/listings/page.tsx` が作られた
- [ ] `searchParams` を Promise で受けている
- [ ] `Promise.all` で並列画像取得している
- [ ] loading.tsx で skeleton を表示している
- [ ] `/listings` で一覧が見える（空でも OK）

</details>

---

## よくあるつまずき

### 物件が出ない

DB が空です。Supabase の Table Editor で listings に 1 件でも入れてみてください。

### `searchParams` が `await` 必要で型エラー

Next.js 15 以降の挙動です。`await searchParams` を忘れないでください。

---

## 次のステップへ

次の step39 では FilterBar、つまりカテゴリ、場所、価格、人数の絞り込み UI と、それが URL を書き換える仕組みを詳しく見ます。

次は [step39 FilterBar の実装と URL ベース絞り込み](./step39.md) へ。
