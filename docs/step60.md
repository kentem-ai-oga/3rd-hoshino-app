# step60 updateListingAction と所有者チェック

> ゴール。`src/app/(pages)/host/listings/[id]/edit/actions.ts` で updateListingAction を実装する。所有者チェック、revalidate、redirect の 3 つを行う。

> 前提条件。step59 まで完了していて edit ページとフォームが動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| 部分適用 | `action.bind(null, id)` で引数を先に渡す |
| `updateListing` | step30 で作った DB update 関数 |
| revalidate 2 箇所 | host/dashboard と listings/[id] の両方 |
| 所有者の二重チェック | Action 側と DB 関数側の両方でチェックする |

---

## 60-1. 登記の修正届

不動産の登記を変更する届をイメージしてください。本人確認として auth、既存登記の所有者確認として user_id 一致、上書き、関連記録の再取得として revalidate という流れです。

> この比喩が対応する範囲。update のフローまでが対象です。
>
> 対応しない範囲。history や audit log は本教材では扱いません。

---

## 60-2. 実際にやってみる

本体の `src/app/(pages)/host/listings/[id]/edit/actions.ts` を配置します。

```ts
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { parseListingFormFields } from "@/lib/listing-form";
import { updateListing } from "@/lib/supabase/database/listings";
import { createServerClient } from "@/lib/supabase/server";
import { ROUTES } from "@/constants";

export const updateListingAction = async (id: string, formData: FormData) => {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(ROUTES.LOGIN);

  const fields = parseListingFormFields(formData);
  if (!fields) return { error: "入力内容を確認してください" };

  await updateListing(id, user.id, {
    title: fields.title,
    description: fields.description,
    category: fields.category,
    location_value: fields.locationValue,
    price: fields.price,
    guest_count: fields.guestCount,
    room_count: fields.roomCount,
    bathroom_count: fields.bathroomCount,
  });

  revalidatePath(ROUTES.HOST_DASHBOARD);
  revalidatePath(ROUTES.LISTING_DETAIL(id));
  redirect(ROUTES.HOST_DASHBOARD);
};
```

---

## 60-3. このコードのポイント

### 60-3-1. 第 1 引数の `id` は bind で固定

form 側で `action={updateListingAction.bind(null, listing.id)}` と書いて id を先に渡します。FormData は第 2 引数に入ります。

### 60-3-2. `updateListing(id, user.id, updates)` の二重チェック

step30 の `updateListing` は SQL で `.eq("id", id).eq("user_id", ownerId)` をかけます。Action と DB の両方で user_id チェックが走る形です。

### 60-3-3. revalidatePath を 2 つ書く

- `/host/dashboard` はホスト物件リスト
- `/listings/[id]` は詳細ページ

どちらのキャッシュも無効化しておくと、次回の訪問で新しいデータが表示されます。

### 60-3-4. エラー戻り値と redirect の使い分け

- 検証エラーのときは `return { error }` で UI に表示する
- 成功や認証エラーのときは `redirect` で別画面へ飛ばす

---

## 60-4. Q&A

### Q1. `action.bind(null, id)` の `null` は何か

bind の第 1 引数は `this` バインドです。関数が this を使わない書き方であれば null で問題ありません。

### Q2. 他人が editUrl を叩いたらどうなるか

1. middleware で /host を保護するので、未ログインは /login に飛ぶ
2. page.tsx で listing.user_id と user.id を比較して、違えば notFound。step59
3. updateListingAction で updateListing の .eq("user_id") が効くので、0 行ヒットで無反応

3 層で防ぎます。

### Q3. update で画像はどうなるか

本教材では画像編集 UI を作っていません。step59 で説明した通りです。DB update をかけても画像は変わりません。物理的に画像を差し替えたい場合は新規作成と削除の組み合わせで対応します。

### Q4. revalidatePath の効果範囲

指定したパスの Server Component キャッシュが clear されます。次のリクエストで再 fetch が走ります。特定のユーザーだけでなく全セッションに反映されます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] updateListingAction に `"use server"` が付いている
- [ ] bind で id が部分適用されている
- [ ] updateListing の所有者チェックが効いている
- [ ] revalidatePath が 2 箇所書かれている
- [ ] 成功で /host/dashboard に redirect される

</details>

---

## よくあるつまずき

### bind の型警告が出る

TypeScript が推論できないことがあります。`as any` で逃げずに wrapper 関数で回避してください。本体コードも型警告を許容している箇所があります。

### update が反映されない

revalidatePath を書き忘れていないか、action が呼ばれているかを console で確認してください。

---

## 次のステップへ

次の step61 で deleteListingAction と edit 画面の loading.tsx を実装し、Phase K を完成させます。

次は [step61 deleteListingAction と edit/loading.tsx](./step61.md) へ。
