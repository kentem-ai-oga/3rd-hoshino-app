# step57 createListingAction、物件作成 Server Action

> ゴール。`/host/listings/new/actions.ts` で Server Action を実装する。フォームを受け取り、画像を API でアップロードしてから DB に insert する流れを作る。

> 前提条件。step56 まで完了していて画像 UI が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `parseListingFormFields` | step36 で作った関数。FormData から validated object を返す |
| 画像 API Route | step58 で実装する、画像を Storage にアップロードする API |
| `collectImageUrls` | 画像 URL を自分のフォルダ配下のものだけ受け入れるセキュリティチェック |
| `revalidatePath` | dashboard などのキャッシュを無効化する |

---

## 57-1. 登録係の最終受付

新築宿の登録受付係をイメージしてください。書類となるフォームを確認し、写真となる画像を保管庫に預け、台帳に登録し、ダッシュボードに反映する。この流れを 1 つの関数にまとめます。

> この比喩が対応する範囲。Server Action に責務を集約することまでが対象です。
>
> 対応しない範囲。登録後のメール通知は本教材では扱いません。

---

## 57-2. 実際にやってみる

本体の `src/app/(pages)/host/listings/new/actions.ts` を配置します。

```ts
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { parseListingFormFields } from "@/lib/listing-form";
import { createListing } from "@/lib/supabase/database/listings";
import { createServerClient } from "@/lib/supabase/server";
import { ROUTES } from "@/constants";

const collectImageUrls = (formData: FormData, userId: string): string[] => {
  const urls = formData.getAll("imageUrls");
  return urls
    .filter((v): v is string => typeof v === "string")
    .filter(url => url.includes(`/${userId}/`));  // 自分のフォルダ配下のみ
};

export const createListingAction = async (formData: FormData) => {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(ROUTES.LOGIN);

  const fields = parseListingFormFields(formData);
  if (!fields) return { error: "入力内容を確認してください" };

  const imageUrls = collectImageUrls(formData, user.id);

  await createListing(
    {
      title: fields.title,
      description: fields.description,
      category: fields.category,
      location_value: fields.locationValue,
      price: fields.price,
      guest_count: fields.guestCount,
      room_count: fields.roomCount,
      bathroom_count: fields.bathroomCount,
    },
    imageUrls.map((url, idx) => ({ url, order: idx })),
  );

  revalidatePath(ROUTES.HOST_DASHBOARD);
  redirect(ROUTES.HOST_DASHBOARD);
};
```

---

## 57-3. このコードのポイント

### 57-3-1. `collectImageUrls` のセキュリティチェック

Client から送られた URL が自分の userId フォルダ配下であることを確認します。step33 で設計した `${userId}/${fileName}` のパスが、ここで効いてきます。

### 57-3-2. Client 側での画像アップロード

`NewListingForm` は submit する前に次の処理を行います。

1. 各 File を `/api/host/listings/upload` に POST する
2. 返ってきた URL を `formData.append("imageUrls", url)` で追加する
3. 最後に Server Action を呼ぶ

### 57-3-3. DB insert は 2 段階

step30 の `createListing(listing, images)` で listings と listing_images の 2 段階 insert を行います。

### 57-3-4. `revalidatePath` と `redirect`

- `revalidatePath` は /host/dashboard のキャッシュを無効化する
- `redirect` は /host/dashboard に遷移する

どちらも必要です。Next.js の Server Action でよく出てくるパターンです。

---

## 57-4. Q&A

### Q1. `collectImageUrls` の `includes("/userId/")` はセキュリティ的に十分か

完璧ではありませんが、実用的には使える水準です。厳密には URL をパースして path を検証するべきです。本教材は学習重視でシンプルにしています。実運用では regex や url-parse で検証することを勧めます。

### Q2. 画像 upload と fields validation はどちらが先か

この実装では fields が先、画像は Client 側で先に upload して formData に追加しておきます。失敗時のロールバックは Storage の孤児ファイルとして残ります。step33 でも触れた通りです。

### Q3. Error 戻り値の扱い

Client Form が `{ error }` を受け取ったら、error メッセージを UI に表示します。`throw` ではないので画面遷移はしません。

### Q4. 同じ title で 2 件同時登録した場合

UUID なので衝突しません。両方とも登録が成功します。ユニーク制約は本教材では設定していません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] actions.ts に `"use server"` が付いている
- [ ] auth check、fields parse、image collect、createListing、revalidate、redirect の順で呼ばれる
- [ ] `collectImageUrls` で userId フィルタが効いている
- [ ] NewListingForm が action を呼び出す
- [ ] 成功後に /host/dashboard に飛ぶ

</details>

---

## よくあるつまずき

### 画像が DB に入らない

`formData.getAll("imageUrls")` と NewListingForm の append が一致しているか確認してください。

### `redirect is not a function`

`next/navigation` から import します。

---

## 次のステップへ

次の step58 では、NewListingForm から呼ぶ `/api/host/listings/upload` の Route Handler を実装します。multipart POST で画像を Supabase Storage に入れる API です。

次は [step58 /api/host/listings/upload の Route Handler](./step58.md) へ。
