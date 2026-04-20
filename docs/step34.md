# step34 画像アップロードの validation（MIME、サイズ、Magic Number）

> ゴール。`src/lib/validation/image.ts` で 3 段防御、つまり MIME ホワイトリスト、ファイルサイズ、magic number 照合の画像検証が書ける状態になる。

> 前提条件。step33 まで完了していて、Supabase Storage のアップロード機能ができていること。

ユーザーがアップロードするファイルは信用できません。拡張子を変えて偽装した悪意あるファイルを防ぐため、3 段の検証をかけます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| MIME タイプ | ファイル種別を示す HTTP 識別子。たとえば `image/jpeg` |
| magic number | ファイルの先頭バイトでファイル種別を識別する方法 |
| サロゲートペア | Unicode で 2 バイトを組み合わせて 1 文字を表す仕組み。今回は関係ない |
| ホワイトリスト | 許可されたものだけを通す設計 |
| 3 段防御 | 複数の検証を重ねてセキュリティを高めるパターン |

---

## 34-1. 荷物検査の 3 段階

ユーザーが画像をアップロードするとき、3 つの関門を通ります。プレート、つまり MIME で種別を確認します。次に重さ、つまりファイルサイズを量ります。最後に中身、つまり magic number で本当に画像か照合します。

1 つ目と 2 つ目だけだと、拡張子を `.jpg` に変えた `.exe` が通ってしまいます。3 つ目の中身チェックが肝心です。

> この比喩が対応する範囲。複数チェックの多層防御。
>
> 対応しない範囲。物理的な荷物検査と違って、100% 安全ではありません。正当な画像に悪意のコードが埋め込まれる可能性もゼロではありませんが、非常に稀です。

---

## 34-2. 実際にやってみる。`validation/image.ts`

`src/lib/validation/image.ts` を次の内容で作ります。

```ts
import { MAX_IMAGES_PER_LISTING } from "@/constants/theme";

export const IMAGE_MIME_WHITELIST = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMime = (typeof IMAGE_MIME_WHITELIST)[number];

export const IMAGE_MAX_SIZE_BYTES = 5 * 1024 * 1024;  // 5MB
export const IMAGE_MAGIC_NUMBER_HEADER_BYTES = 12;

export const IMAGE_VALIDATION_MESSAGES = {
  invalidType: "対応していない形式の画像です。JPEG / PNG / WebP のみアップロードできます。",
  tooLarge: "画像サイズが大きすぎます。1 枚あたり 5MB 以下にしてください。",
  tooMany: `画像は最大 ${MAX_IMAGES_PER_LISTING} 枚までです。`,
  corrupted: "画像ファイルを読み取れませんでした。別のファイルをお試しください。",
} as const;

// バイトシグネチャ（magic number）
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const WEBP_RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46] as const;
const WEBP_WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50] as const;
const WEBP_WEBP_OFFSET = 8;

const bytesMatch = (
  bytes: Uint8Array,
  signature: readonly number[],
  offset = 0,
): boolean => signature.every((byte, index) => bytes[offset + index] === byte);

const detectMimeByMagicNumber = (bytes: Uint8Array): AllowedImageMime | null => {
  if (bytesMatch(bytes, JPEG_SIGNATURE)) return "image/jpeg";
  if (bytesMatch(bytes, PNG_SIGNATURE)) return "image/png";
  if (
    bytesMatch(bytes, WEBP_RIFF_SIGNATURE) &&
    bytesMatch(bytes, WEBP_WEBP_SIGNATURE, WEBP_WEBP_OFFSET)
  ) {
    return "image/webp";
  }
  return null;
};

const isAllowedMime = (mime: string): boolean =>
  IMAGE_MIME_WHITELIST.some((allowed) => allowed === mime);

export const validateImageFile = async (file: File): Promise<string | null> => {
  if (!isAllowedMime(file.type)) {
    return IMAGE_VALIDATION_MESSAGES.invalidType;
  }
  if (file.size > IMAGE_MAX_SIZE_BYTES) {
    return IMAGE_VALIDATION_MESSAGES.tooLarge;
  }

  const headerBuffer = await file
    .slice(0, IMAGE_MAGIC_NUMBER_HEADER_BYTES)
    .arrayBuffer();
  const detectedMime = detectMimeByMagicNumber(new Uint8Array(headerBuffer));

  if (detectedMime === null || detectedMime !== file.type) {
    return IMAGE_VALIDATION_MESSAGES.corrupted;
  }
  return null;
};

export const validateImageFiles = async (files: File[]): Promise<string | null> => {
  if (files.length > MAX_IMAGES_PER_LISTING) {
    return IMAGE_VALIDATION_MESSAGES.tooMany;
  }
  for (const file of files) {
    const error = await validateImageFile(file);
    if (error) return error;
  }
  return null;
};
```

---

## 34-3. このコードのポイント

### 34-3-1. MIME のホワイトリスト

```ts
IMAGE_MIME_WHITELIST = ["image/jpeg", "image/png", "image/webp"]
```

GIF、BMP、TIFF、SVG、AVIF などは拒否します。画像としての用途が限定され、security 的にも安全な 3 種に絞ります。

### 34-3-2. magic number の意味

各ファイル形式には、先頭バイトに固有のパターン、つまり magic number やバイトシグネチャと呼ばれるものがあります。

| 形式 | 先頭バイト |
|---|---|
| JPEG | `FF D8 FF` |
| PNG | `89 50 4E 47 0D 0A 1A 0A` |
| WebP | `52 49 46 46 ... 57 45 42 50`（RIFF...WEBP）|

MIME が `image/jpeg` と自称していても、中身が JPEG のバイトで始まっていないなら偽装です。magic number のチェックで見抜きます。

### 34-3-3. `file.slice().arrayBuffer()` で先頭だけ読む

```ts
const headerBuffer = await file.slice(0, 12).arrayBuffer();
```

ファイル全体を読むのは重いので、先頭 12 バイトだけ切り出してチェックします。5MB のファイルでも一瞬です。

### 34-3-4. 失敗時は文字列を返す

```ts
export const validateImageFile = async (file: File): Promise<string | null> => {
  ...
  return IMAGE_VALIDATION_MESSAGES.invalidType;  // エラーメッセージ
  ...
  return null;  // 成功
};
```

エラーメッセージそのものを返す設計です。呼び出し側はこうなります。

```ts
const error = await validateImageFile(file);
if (error) alert(error);
```

`throw` ではなく返り値で予期したエラーを扱います。

### 34-3-5. `AllowedImageMime` 型

```ts
type AllowedImageMime = (typeof IMAGE_MIME_WHITELIST)[number];
// = "image/jpeg" | "image/png" | "image/webp"
```

配列の要素型を union にします。step10 で学んだパターンです。

---

## 34-4. Q&A

### Q1. なぜ MIME だけじゃダメなの？

`file.type` はブラウザが拡張子から推測した値です。`.exe.jpg` のように拡張子を偽装すると `image/jpeg` と報告されます。ファイルの中身は知らないのです。

magic number チェックは実際のバイトを見るので、偽装を見破れます。

### Q2. 5MB 上限はどこから来たの？

Supabase Storage Free プランのファイル上限が 50MB です。5MB に絞る理由はこうです。10 倍の余裕があって安全側です。現代のスマホ写真は 2-5MB 程度なので、画像として十分です。アップロードも速いので、ユーザー体験がいいです。

### Q3. 悪意のある JPEG 画像は検出できる？

magic number チェックは形式の偽装を見破りますが、正当な JPEG の中に悪意、たとえば ExifTool で仕込むスクリプトなどは見破れません。本格的にはウイルススキャンや画像の再エンコードが必要ですが、本教材では現実的なリスクバランスで 3 段防御までとします。

### Q4. Server 側と Client 側、どちらで validate する？

両方が推奨です。Client では即座にフィードバックでき、UX が良くなります。Server では悪意あるクライアントでもバリデートできます。

step59 の `/api/host/listings/upload` で Server 側も同じ validation を呼びます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `validation/image.ts` が作られた
- [ ] MIME ホワイトリストに jpeg、png、webp が入っている
- [ ] 5MB のサイズ上限が効いている
- [ ] magic number 照合が 3 種類できている
- [ ] エラーメッセージが定数化されている（copy.ts 系と同じ流儀）

</details>

---

## よくあるつまずき

### `file.slice()` でブラウザが固まる

`.slice(0, 12)` で先頭のみ取得します。ファイル全体を `arrayBuffer` すると重くなります。

### WebP の判定が通らない

WebP は `RIFF` と `WEBP` の 2 箇所チェックします。片方だけだと他の形式を誤検出します。

### file.type が空文字になる

一部のブラウザで、画像でないファイルが空文字になることがあります。`IMAGE_MIME_WHITELIST` に含まれないため invalidType で拒否されます。

---

## 次のステップへ

次の step35 では FormData ヘルパーを作ります。`<form>` から送られる `FormData` オブジェクトを型安全に扱うユーティリティです。`as` 禁止ルール下での値の取り出し技術を身につけます。

次は [step35 FormData から型安全に値を取り出す](./step35.md) へ。
