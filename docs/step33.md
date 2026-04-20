# step33 Supabase Storage で画像をアップロード

> ゴール。`src/lib/supabase/storage.ts` と `storage-constants.ts` が作られ、画像ファイルを Supabase Storage にアップロードして URL を取得し、削除できる状態になる。

> 前提条件。step32 まで完了していて、images.ts のメタデータ操作ができること。

画像のファイル本体の置き場所を作ります。Supabase Storage は S3 互換のオブジェクトストレージです。ファイル構造を `userId/fileName.ext` にすることで、あとで step66 の RLS と連動させます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Supabase Storage | 画像や動画などのバイナリファイル置き場。S3 互換 |
| バケット | ファイルのグループ。本教材は `listing-images` の 1 つだけ |
| 公開 URL | バケット内のファイルをブラウザから読めるように公開した URL |
| `crypto.randomUUID()` | ブラウザ標準のランダム UUID 生成 |
| `${userId}/` パス | 自分のフォルダ配下のみ操作可、という RLS の設計 |

---

## 33-1. 倉庫と引換票の関係

画像ファイルの本体は倉庫、つまり Supabase Storage に保管します。画像の URL は引換票で、`listing_images.url` カラムに持ちます。引換票を見れば倉庫から取り出せる、という分業です。

> この比喩が対応する範囲。バイナリと URL の分離。
>
> 対応しない範囲。実倉庫は有形ですが、Storage はクラウド上にあります。

### バケット作成（UI 操作）

1. Supabase ダッシュボードを開き、Storage から New bucket を選ぶ
2. Name に `listing-images` と入れる
3. Public bucket にチェックを入れる。読み取りは公開で、書き込みは認証済みのみ
4. Create を押す

---

## 33-2. 実際にやってみる。`storage-constants.ts`

```ts
export const LISTING_IMAGES_BUCKET = "listing-images";
export const STORAGE_CACHE_CONTROL_SECONDS = "3600";
```

定数を集約します。step66 の RLS でもこのバケット名を使います。

---

## 33-3. 実際にやってみる。`storage.ts`

`src/lib/supabase/storage.ts` を次の内容で作ります。

```ts
import { createServerClient } from "./server";
import {
  LISTING_IMAGES_BUCKET,
  STORAGE_CACHE_CONTROL_SECONDS,
} from "./storage-constants";

const PUBLIC_URL_MARKER = `/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/`;

const extractStoragePath = (publicUrl: string): string | null => {
  try {
    const parsed = new URL(publicUrl);
    const markerIndex = parsed.pathname.indexOf(PUBLIC_URL_MARKER);
    if (markerIndex === -1) return null;
    const encodedPath = parsed.pathname.slice(markerIndex + PUBLIC_URL_MARKER.length);
    if (!encodedPath) return null;
    return decodeURIComponent(encodedPath);
  } catch {
    return null;
  }
};

export const uploadListingImage = async (file: File, userId: string): Promise<string> => {
  const supabase = await createServerClient();

  const fileExt = file.name.split(".").pop() ?? "";
  const fileName = fileExt ? `${crypto.randomUUID()}.${fileExt}` : crypto.randomUUID();
  const filePath = `${userId}/${fileName}`;

  const { error } = await supabase.storage
    .from(LISTING_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: STORAGE_CACHE_CONTROL_SECONDS,
      upsert: false,
      contentType: file.type,
    });

  if (error) throw new Error(`Error uploading image: ${error.message}`);

  const { data: { publicUrl } } = supabase.storage
    .from(LISTING_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  return publicUrl;
};

export const uploadMultipleListingImages = async (
  files: File[],
  userId: string,
): Promise<string[]> =>
  Promise.all(files.map((file) => uploadListingImage(file, userId)));

export const deleteListingImage = async (url: string): Promise<void> => {
  const supabase = await createServerClient();
  const filePath = extractStoragePath(url);
  if (!filePath) throw new Error(`Unrecognized storage URL shape: ${url}`);

  const { error } = await supabase.storage
    .from(LISTING_IMAGES_BUCKET)
    .remove([filePath]);
  if (error) throw new Error(`Error deleting image: ${error.message}`);
};
```

---

## 33-4. このコードのポイント

### 33-4-1. `${userId}/${fileName}` というパス設計

```ts
const filePath = `${userId}/${fileName}`;
```

ファイルをユーザーごとのフォルダに入れます。

```
listing-images/
├── user-A-uuid/
│   ├── abc.jpg
│   └── def.png
└── user-B-uuid/
    └── xyz.jpg
```

step66 で RLS を設定すると、自分のフォルダ（`${userId}/`）配下のみ操作可、というポリシーが効きます。パス設計が RLS と連動しています。

### 33-4-2. `crypto.randomUUID()` で一意な名前をつける

元のファイル名（たとえば `image.jpg`）を使うと困ったことが起きます。ユーザーが同じ名前のファイルを上げると衝突しますし、特殊文字が URL でエラーになります。`crypto.randomUUID()` で UUID を使えば、衝突ゼロで URL も安全です。

### 33-4-3. `extractStoragePath` で URL からパスを逆引き

画像 URL からファイルパスを抽出します。削除するとき、どのファイルを消すか特定するために必要です。

### 33-4-4. `upsert: false` の意味

`upsert: true` だと既存ファイルを上書きします。`false` にすると、既存があれば失敗するようになります。重複を避けるためです。

### 33-4-5. `next.config.ts` に remotePatterns を追加

Next.js の `<Image>` は外部ドメインを拒否するので、Supabase の URL を許可リストに入れます。

```ts
// next.config.ts
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "xxxxxxxxx.supabase.co" },
    ],
  },
};
```

`xxxxxxxxx` は step24 で取得した Project Ref です。

---

## 33-5. Q&A

### Q1. なぜ Public bucket にするの？

本教材は物件画像を公開前提にしているからです。全ユーザーが閲覧できる設計です。Public bucket なら URL で直接アクセスできます。

非公開にしたい場合は Private bucket と signed URL、つまり期限付き URL を使いますが、実装が複雑になります。公開物件の画像なら Public で十分です。

### Q2. `upsert: false` でエラーが出たらどう対処する？

UUID で命名しているので衝突確率はほぼゼロです。もし出たら、ユーザーに「同じ画像は追加済みです」と通知するか、UUID を再生成してリトライします。

### Q3. ファイルサイズの上限は？

Supabase Storage の Free プランは 1 ファイルあたり 50MB、合計 1GB です。step34 の validation で 5MB 上限を入れるので、実質的に困りません。

### Q4. Windows で `crypto.randomUUID()` が undefined になる

`crypto` はブラウザと Node.js 20 以上で使えます。古い Node.js では未対応です。本教材の前提は step01 の要件どおり Node 20 以上なので問題ありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `storage-constants.ts` でバケット名を定義した
- [ ] `storage.ts` で `uploadListingImage`、`uploadMultipleListingImages`、`deleteListingImage` が書けた
- [ ] `${userId}/${fileName}` のパス設計になっている
- [ ] `crypto.randomUUID()` で一意な名前になっている
- [ ] `next.config.ts` に Supabase の remotePatterns を追加した

</details>

---

## よくあるつまずき

### Image Next.js が invalid src エラー

`next.config.ts` の `remotePatterns` に Supabase ドメインを追加し忘れています。

### Storage アップロードで 403 が出る

バケットが Private になっているか、RLS が未設定で認証済みユーザーが書けません。バケット設定か、step66 の RLS を確認してください。

### パスに日本語が入ってエラーになる

`crypto.randomUUID()` を使っているので通常は入りません。カスタム命名なら `encodeURIComponent` で URL エスケープします。

---

## 次のステップへ

次の step34 では、画像アップロード時の validation、つまり MIME、サイズ、magic number の 3 段防御を実装します。偽装ファイル対策です。

次は [step34 画像アップロードの validation](./step34.md) へ。
