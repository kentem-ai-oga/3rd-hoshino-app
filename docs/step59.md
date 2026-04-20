# step59 編集ページと EditListingForm

> ゴール。`/host/listings/[id]/edit` で既存物件の編集フォームが表示される。`defaultValue` で既存の値がプリロードされる。

> 前提条件。step58 まで完了していて upload API が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `defaultValue` | uncontrolled input の初期値 |
| `notFound()` | 他人の物件にアクセスされたときに 404 を出す |
| 3 層防御 | middleware、Server Component の user_id チェック、RLS の 3 段構え |
| 画像編集を YAGNI で省略 | new 画面では画像あり、edit 画面では画像なしで簡素化 |

---

## 59-1. 建てた宿を手直しする

新築時の書類となる new listing form と、リフォーム時の書類となる edit form はほぼ同じ内容です。defaultValue で既存情報を事前記入しておきます。

> この比喩が対応する範囲。既存データの編集フォームまでが対象です。
>
> 対応しない範囲。画像の追加、削除、並び替えは省略します。物件自体を削除して再登録する形で代用します。

---

## 59-2. 実際にやってみる

本体から次のファイルを配置します。

- `src/app/(pages)/host/listings/[id]/edit/page.tsx`
- `src/app/(pages)/host/listings/[id]/edit/actions.ts`。step60 で詳しく扱う
- `src/app/(pages)/host/listings/[id]/edit/_components/edit-listing-form.tsx`
- `src/app/(pages)/host/listings/[id]/edit/loading.tsx`。step61 で配置する

---

## 59-3. このコードのポイント

### 59-3-1. Server Component での所有者チェック

```ts
const { listing } = await getListingById(id);
if (listing.user_id !== user.id) notFound();
```

他人の物件 URL に直接アクセスされても 404 を返します。middleware では防ぎきれないので、ページレベルでも確認します。

### 59-3-2. defaultValue による初期値

```tsx
<Input name="title" defaultValue={listing.title} />
<Textarea name="description" defaultValue={listing.description} />
<Select defaultValue={listing.category} ... />
```

uncontrolled で十分です。React state は要りません。

### 59-3-3. 画像編集を省略する判断

NewListingForm は画像 UI 付きで 5 枚まで扱えます。EditListingForm は画像なしにしています。編集時に画像を差し替えたい場合は次のいずれかを選びます。

1. 削除して再作成する
2. Supabase ダッシュボードから直接操作する

教材の範囲を絞る判断です。現実の運用では追加実装が必要になるケースです。

### 59-3-4. `updateListingAction(id, formData)` の部分適用

Server Action に id を事前バインドします。

```tsx
<form action={updateListingAction.bind(null, listing.id)}>
```

bind で第 1 引数を固定すると、form submit のタイミングで formData が第 2 引数に入ります。

---

## 59-4. Q&A

### Q1. 3 層防御とは何か

1. middleware で `/host` を保護する
2. Server Component の page で user_id チェックと notFound を行う
3. Server Action の updateListingAction で `.eq("user_id", ownerId)` を SQL レベルでかける

これに step66 の RLS を加えて 4 層防御が完成します。

### Q2. defaultValue は本当に controlled 不要なのか

Form submit のタイミングで FormData が正しい値を拾ってくれるので controlled は不要です。ただしリアルタイムプレビューが要る場合は controlled にします。

### Q3. Edit 画面で画像が表示されない

本教材では画像編集 UI を作っていません。表示だけしたい場合は別途実装が必要です。

### Q4. bind と action 属性の型警告

TypeScript が `bind` の部分適用型を推論できないことがあります。`updateListingAction(listing.id, formData)` を包む wrapper 関数を書く形でも問題ありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `/host/listings/[id]/edit` にアクセスで編集フォームが表示される
- [ ] 既存値が defaultValue でプリロードされる
- [ ] 他人の物件 URL で 404 になる
- [ ] 3 層防御が見える
- [ ] Console エラー 0

</details>

---

## よくあるつまずき

### 404 が出る、自分の物件なのに

listing.user_id と user.id の型が一致しているかを確認してください。UUID 文字列です。

### defaultValue が効かない、空欄のまま

getListingById で listing が正しく取れているかを console.log で確認してください。

---

## 次のステップへ

次の step60 では updateListingAction を実装します。所有者チェック付きの update と revalidate を行います。

次は [step60 updateListingAction と所有者チェック](./step60.md) へ。
