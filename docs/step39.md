# step39 FilterBar の実装と URL ベース絞り込み

> ゴール。`filter-bar.tsx` が Client Component として動いて、カテゴリ、場所、価格、人数を選ぶと URL の `?` パラメータが更新され、ページが再描画される。

> 前提条件。step38 まで完了していて、/listings の骨格ができていること。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `URLSearchParams` | URL の `?` 部分を操作するブラウザ API |
| `router.push` | Next.js の Client 側 URL 遷移 |
| 番兵値 | 選択なしを表す特殊値。たとえば `__any_category__` |
| controlled component | `value` と `onChange` で state と同期する React パターン |

---

## 39-1. 窓口で条件を伝える

予約係に「2 人用の部屋で、10000 円以下」と条件を伝えるように、UI から URL に条件を追記します。URL が真実の源なので、リロードしても同じ条件が保たれます。

> この比喩が対応する範囲。URL をステート管理のミニ DB として使う設計。
>
> 対応しない範囲。複雑な検索、つまりフルテキストや地理的絞り込みは本教材では扱いません。

---

## 39-2. 実際にやってみる

`src/app/(pages)/listings/_components/filter-bar.tsx` を本体から使います。`"use client"`、`useRouter`、`useSearchParams` を使います。

コードの要点はこうです。shadcn の `<Select>` や `<Input>` で入力 UI を作ります。`FILTER_SENTINEL.anyCategory = "__any_category__"` で「すべて」を表現します。送信時には `URLSearchParams` で URL を組み立て、`router.push(newUrl)` で遷移します。

---

## 39-3. このコードのポイント

### 39-3-1. 番兵値パターン

空文字は shadcn Select が受け付けないため、`"__any_category__"` のような絶対衝突しない値を「すべて」に割り当てます。送信時に番兵値ならパラメータから除外します。

### 39-3-2. URLSearchParams の使い方

```ts
const params = new URLSearchParams();
if (category !== ANY) params.set("category", category);
if (maxPrice) params.set("maxPrice", String(maxPrice));
router.push(`/listings?${params.toString()}`);
```

### 39-3-3. Server Component と Client Component の協調

Server 側では `page.tsx` が `searchParams` を読んで DB クエリを投げます。Client 側では `filter-bar.tsx` が URL を書き換えて再描画のトリガーを引きます。

### 39-3-4. UX 設計。「条件をクリア」

`router.push("/listings")` でクエリなしにすれば、全条件がリセットされます。

---

## 39-4. Q&A

### Q1. なぜ URL にパラメータを載せるの？ state でよくない？

URL 方式なら URL をコピペで同じ検索結果を共有できます。リロードしても条件が消えません。SEO にも有利です。`useState` は一時的ですが、URL は永続的です。

### Q2. 送信ボタンを押さないと反映されない

本教材は明示送信方式、つまり「この条件で探す」ボタン式です。リアルタイム反映、つまり入力中に検索する方式は UX のトレードオフがあります。タイプごとに DB クエリを投げることになるので重くなります。

### Q3. `router.push` で loading.tsx が出ない

Next.js は同一セグメント内の遷移で loading を出さないことがあります。`router.refresh()` と組み合わせる手もありますが、本教材は遷移なしの URL 更新で十分です。

### Q4. Safari で `URLSearchParams` が古い挙動になる

現代の Safari（14 以上）では標準仕様に準拠しています。iOS 13 以下などではポリフィルが必要ですが、本教材の対象外です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] filter-bar.tsx に `"use client"` が付いている
- [ ] カテゴリ、場所、価格、人数の 4 フィールドがある
- [ ] 番兵値で「すべて」を表現している
- [ ] 「この条件で探す」で URL が更新される
- [ ] 「条件をクリア」で全解除できる

</details>

---

## よくあるつまずき

### URL は変わったが結果が更新されない

`page.tsx` が `searchParams` を正しく受けているか、`Promise<...>` 型を await しているか確認してください。

### `FILTER_SENTINEL` が undefined

`@/constants/copy` から import します。step11 で定義済みです。

---

## 次のステップへ

次の step40 では `/listings/[id]` 詳細ページを作ります。物件の写真ギャラリー、仕様、所有者アクション（編集、削除）、予約フォームの placeholder を含みます。

次は [step40 /listings/[id] 詳細ページ](./step40.md) へ。
