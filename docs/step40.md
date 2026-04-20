# step40 /listings/[id] 詳細ページ

> ゴール。物件詳細ページ `src/app/(pages)/listings/[id]/page.tsx` が DB から物件と画像を取得して、5 層レイアウトで表示する。

> 前提条件。step39 まで完了していて、FilterBar ができていること。

Phase G の最終回です。動的ルーティング `[id]` で個別の物件を表示します。所有者には編集ボタンを、それ以外には予約フォームを出す分岐を入れます。予約フォーム本体は Phase I で実装します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| 動的ルーティング `[id]` | フォルダ名に `[]` を付けると URL の一部が変数になる |
| `params: Promise<{id: string}>` | 動的ルートのパラメータ。Next.js 15 以降は Promise |
| `notFound()` | Next.js の 404 ページを表示する関数 |
| `HostListingActions` | 所有者専用の操作 UI |
| `lg:sticky lg:top-24` | デスクトップで画像ギャラリーの横に追従するサイドバー |

---

## 40-1. 宿の名刺を表と裏から見る

宿の名刺（物件詳細）を、お客さん向けとホスト向けで裏表に見せ分ける、と考えてください。ログイン中のユーザーがその物件の所有者なら編集 UI を出し、そうでなければ予約フォームを出します。

> この比喩が対応する範囲。1 ページで訪問者のロール別に UI を切り替える設計。
>
> 対応しない範囲。完全に分離した管理画面、つまり別 URL ではありません。あくまで同じ `/listings/[id]` で切替えます。

---

## 40-2. 実際にやってみる

`src/app/(pages)/listings/[id]/page.tsx`（195 行）を本体から配置します。主な層はこうです。

1. Hero image（aspect 21:9）
2. Spec パネル 3 個（寝室、浴室、定員）
3. Description
4. Gallery（画像 5 枚）
5. Sidebar（予約フォーム placeholder、所有者なら HostListingActions）

補助として `host-listing-actions.tsx` も配置します。`reservation-form.tsx` は step47 で書き換える予定なので、現時点では `PriceCardPlaceholder` という仮のプレースホルダを使います。

---

## 40-3. このコードのポイント

### 40-3-1. 動的ルート `[id]`

```
src/app/(pages)/listings/[id]/page.tsx
URL: /listings/abc-123 → params.id = "abc-123"
```

### 40-3-2. `notFound()` で 404

```ts
try {
  const { listing, images } = await getListingById(id);
  // ...
} catch {
  notFound();
}
```

### 40-3-3. 所有者分岐

```tsx
const { data: { user } } = await supabase.auth.getUser();
const isOwn = user?.id === listing.user_id;

{isOwn ? <HostListingActions ... /> : <PriceCardPlaceholder ... />}
```

### 40-3-4. `lg:sticky lg:top-24` でサイドバー追従

画面幅 `lg:` でサイドバーがスクロールに追従します。モバイルは通常配置です。

---

## 40-4. Q&A

### Q1. URL の id は UUID のまま？

はい。step25 の UUID 主キーがそのまま URL に入ります。たとえば `/listings/550e8400-e29b-...` のようになります。URL が長くなりますが、セキュリティ上の推奨です。

### Q2. `params` を `await` しないとどうなる？

Next.js 15 以降で型エラーになります。`await` は必須です。

### Q3. 存在しない id でアクセスしたら？

`getListingById` が throw するので、catch で `notFound()` を呼び、Next.js の 404 ページが出ます。

### Q4. Safari で 21:9 の aspect 表示が崩れる

`aspect-[21/9]` は CSS でサポート済みです。古い Safari（13 以下）で崩れる可能性がありますが、現代ブラウザでは問題ありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/(pages)/listings/[id]/page.tsx` が作られた
- [ ] 存在しない id で 404 になる
- [ ] 所有者なら HostListingActions、そうでなければ予約フォーム placeholder が出る
- [ ] 画像ギャラリーが 5 枚表示される
- [ ] Console エラーが 0 件

</details>

---

## よくあるつまずき

### `await params` を忘れている

Next.js 15 以降で型エラーになります。`const { id } = await params;` と書いてください。

### 画像が出ない

listing_images テーブルに該当 listing_id のレコードがありません。`ListingImageFallback` が自動で出ます。

---

## 🎉 Phase G 完了

Phase G の 3 step で一覧と詳細のページが完成しました。

---

## 次のステップへ

次は Phase H（認証）に入ります。step41 で middleware の深掘り（step27 のおさらい）、step42 で `/auth/callback`、step43 で `/login`、step44 で Header を Client Component 化、step45 で reservation-intent（未ログイン予約の下書き保存）を扱います。

次は [step41 middleware の深掘り](./step41.md) へ。
