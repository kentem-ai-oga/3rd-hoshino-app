# step62 LP のダミーデータを DB に接続、FeaturedListings

> ゴール。`/` のトップページの「間」セクションを、step21 のダミー配列から実 DB データに差し替える。Suspense、Skeleton、3 段フォールバックを組み合わせる。

> 前提条件。step61 まで完了していて Phase K が終わっていること。

Phase L、仕上げの初回です。pilot では page.tsx に直接配列が書いてあった「間」セクションを、async Server Component の FeaturedListings に置き換えます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| FeaturedListings | トップページ専用の async Server Component |
| DisplayListing 型 | DB 物件とダミー物件を共通化するための型 |
| 3 段フォールバック | try catch、empty、dummy の組み合わせで LP が必ず見える仕組み |
| `<Suspense>` | 非同期境界。fallback で skeleton を表示する |
| HERO_COPY.guest と loggedIn | ログイン状態で Hero を切り替える |

---

## 62-1. ダミーから本物へ

建築現場の仮設ロビーがダミー、竣工時の本物ロビーが DB データというイメージです。お客さんが来る前に必ず整えます。

> この比喩が対応する範囲。ダミーから実データへの段階的な移行までが対象です。
>
> 対応しない範囲。pagination や cursor base は FeaturedListings では扱いません。

---

## 62-2. 実際にやってみる

本体から次のファイルを配置します。

- `src/app/(pages)/_components/featured-listings.tsx`
- `src/app/(pages)/_data/listings.ts`。ダミー 4 件のフォールバック用

`page.tsx` を書き換えます。

```tsx
import { Suspense } from "react";
import { ListingGridSkeleton } from "@/components/skeletons/listing-grid-skeleton";
import FeaturedListings from "./_components/featured-listings";

// ...

<Suspense fallback={<ListingGridSkeleton />}>
  <FeaturedListings />
</Suspense>
```

---

## 62-3. このコードのポイント

### 62-3-1. 3 段フォールバック

```ts
try {
  const data = await getListings({ /* ... */ });
  if (data.length === 0) return DUMMY_LISTINGS;  // 2 段目
  return data.map(toDisplay);
} catch {
  return DUMMY_LISTINGS;  // 3 段目
}
```

LP が必ず何かを表示するようにします。教材リポジトリを clone した直後、DB が空の状態でも壊れません。

### 62-3-2. DisplayListing 型で抽象化

DB 型である `Tables<"listings">` に `listing_images` を加えた型と、Dummy 型を、同じ shape に正規化します。

```ts
type DisplayListing = {
  id: string;
  title: string;
  imageUrl: string;
  // ...
};
```

ListingCard は DB と Dummy のどちらから来たかを知らずに済みます。

### 62-3-3. `<Suspense>` で skeleton を表示

FeaturedListings が async なので Suspense で囲みます。fallback に ListingGridSkeleton を指定します。DB fetch 中でも骨格が見える状態になります。

### 62-3-4. ログイン状態で Hero を切り替える

```tsx
const { data: { user } } = await supabase.auth.getUser();
const heroCopy = user ? HERO_COPY.loggedIn : HERO_COPY.guest;
```

ログイン中は「おかえりなさい」、未ログインは「静けさに、泊まる。」を出します。

---

## 62-4. Q&A

### Q1. 3 段フォールバックは過剰ではないか

LP が壊れると離脱に直結します。初期状態、つまり DB 空の状態でもダミーで格好良く見えれば離脱率が下がります。教材 repo としても clone 直後に動くことは大事です。

### Q2. Featured の件数はどう決めるか

step11 の `FEATURED_LISTING_COUNT = 4` を使います。grid-cols-4 のレイアウトに合わせています。

### Q3. Suspense の fallback と loading.tsx の違い

- loading.tsx はページ全体の遷移時に使う
- Suspense は一部のコンポーネントが非同期なときに使う

併用できます。

### Q4. `HERO_IMAGE_SRCS` のランダムピックはどうするか

pilot spec の初期バージョンは `getRandomHeroImageUrl()` で 1 枚選ぶ設計でしたが、step20 で HeroSlideshow、つまり複数画像のクロスフェードに置き換えています。この step では HeroSlideshow 固定で問題ありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] FeaturedListings が async Server Component になっている
- [ ] 3 段フォールバックが組まれている
- [ ] DisplayListing 型で DB と Dummy を抽象化している
- [ ] Suspense と ListingGridSkeleton が組み合わさっている
- [ ] Hero がログイン状態で切り替わる

</details>

---

## よくあるつまずき

### DB 空なのに dummy が出ない

3 段フォールバックの 2 段目、`data.length === 0` の条件を確認してください。

### Suspense fallback が一瞬しか見えない

DB fetch が速すぎるせいです。Slow 3G で確認してみてください。

---

## 次のステップへ

次の step63 では RLS ポリシー 14 個を SQL Editor で投入します。これまで公開状態だった DB を本番相当のアクセス制御に切り替えます。

次は [step63 RLS 投入、14 policies](./step63.md) へ。
