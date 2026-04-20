# step58 `/api/host/listings/upload` の Route Handler

> ゴール。`src/app/api/host/listings/upload/route.ts` で multipart POST による画像 upload を受け付け、validation と Supabase Storage 保存を行い、URL を返す。

> 前提条件。step57 まで完了していて createListingAction が動くこと。

Server Action ではなく API Route Handler を使う理由があります。multipart/form-data で File を受け取るには、Route Handler の方が都合が良いからです。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Route Handler | `route.ts` で HTTP エンドポイントを定義する仕組み |
| `POST` | multipart body を受ける HTTP POST のハンドラ関数 |
| `instanceof File` | FormData から取った値を File 型に絞り込む型述語 |
| HTTP 401、400、500 | 認証エラー、バリデーションエラー、内部エラーのステータスコード |

---

## 58-1. 写真保管係

保管庫に写真を預ける係をイメージしてください。身分証となる Cookie を確認し、写真が本当に画像かを validation で確かめ、Storage に保管し、引換番号として URL を渡します。

> この比喩が対応する範囲。HTTP API の基本までが対象です。
>
> 対応しない範囲。GraphQL や tRPC は本教材では扱いません。

---

## 58-2. 実際にやってみる

本体の `src/app/api/host/listings/upload/route.ts` を配置します。

```ts
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { uploadMultipleListingImages } from "@/lib/supabase/storage";
import { validateImageFiles } from "@/lib/validation/image";

export const POST = async (request: NextRequest) => {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const files = formData.getAll("files").filter((v): v is File => v instanceof File);

  const validationError = await validateImageFiles(files);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  try {
    const urls = await uploadMultipleListingImages(files, user.id);
    return NextResponse.json({ urls });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
};
```

---

## 58-3. このコードのポイント

### 58-3-1. `export const POST = async (...)` の形式

Route Handler は HTTP method 名で export した関数で定義します。`GET`、`POST`、`PUT`、`DELETE` を関数として置くと、Next.js が自動でルーティングしてくれます。

### 58-3-2. `instanceof File` の型述語

```ts
files.filter((v): v is File => v instanceof File)
```

FormData の `getAll` は `FormDataEntryValue[]`、つまり `(string | File)[]` を返します。`instanceof` で File だけに絞り込みます。`as File[]` でキャストする形は使わないので、これが定石です。

### 58-3-3. 3 段階の status code

- 401 は未ログイン。Client 側でログインしてくださいと表示する
- 400 は validation error。メッセージを UI に出す
- 500 はサーバー内部エラー。セキュリティのため詳細は返さない

### 58-3-4. validation と upload の分離

- validation は File が安全な画像かのチェック。step34 の 3 段防御
- upload は Storage にバイナリを配置すること。step33

責務を分けると読みやすくなります。

---

## 58-4. Q&A

### Q1. なぜ Route Handler なのか、Server Action ではだめなのか

Server Action でも File は受け取れます。ただし複数 File の progress 表示など細かい UX を作りたい場合は、Route Handler と fetch() の組み合わせの方が柔軟です。

### Q2. file を 1 つずつ upload するのか、一括でやるのか

この実装では `files.getAll()` で一括で処理します。Form から複数送られてきたものをまとめて扱います。

### Q3. `instanceof File` が server 側で動くのか

Next.js の Route Handler は File グローバルを提供します。Node.js 18 以上なら File と FormData が標準で使えます。

### Q4. CORS の設定はどうするか

同一ドメイン、本教材では `localhost:3000` 内からの呼び出ししかないので CORS の設定は不要です。外部からの呼び出しは middleware で弾きます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] route.ts が作られた
- [ ] POST を export した関数がある
- [ ] auth check が失敗すると 401 を返す
- [ ] validation に失敗すると 400 を返す
- [ ] upload 成功で urls を JSON で返す
- [ ] NewListingForm から呼び出せる

</details>

---

## よくあるつまずき

### 401 が返ってくる、認証済みのはずなのに

Cookie が送信されているかを確認してください。fetch に `credentials: "include"` を付けるなどの対応が必要です。

### File が全部欠損する

FormData の key が一致しているか確認してください。Client 側は `formData.append("files", file)`、Server 側は `formData.getAll("files")` です。

---

## 次のステップへ

次の step59 から `/host/listings/[id]/edit` の編集画面を実装します。step59 でページとフォーム骨格、step60 で updateListingAction と 3 層防御、step61 で削除と loading.tsx に進みます。

次は [step59 編集ページと EditListingForm](./step59.md) へ。
