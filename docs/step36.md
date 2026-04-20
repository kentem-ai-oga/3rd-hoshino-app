# step36 listings フォームのバリデーション（`listing-form.ts`）

> ゴール。`src/lib/listing-form.ts` で、物件フォームの 8 フィールドを一括パースしてバリデーションできる。category のホワイトリスト照合も書ける。

> 前提条件。step35 まで完了していて、form-data.ts と narrow.ts ができていること。

step35 で作った小さなヘルパーを組み合わせて、物件フォームの完全バリデーションを構築します。成功なら `ListingFormFields` 型のオブジェクト、失敗なら null を返す単純な API です。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| ホワイトリスト照合 | 許可された値のみを通す（`LISTING_CATEGORIES` に含まれるか） |
| Early Return | バリデーション失敗時に即 `return null` で抜ける |
| 型絞り込みの連鎖 | `title !== ""` で string を保証、`price !== null` で number を保証 |

---

## 36-1. 書類の突合せ

物件フォームには 8 フィールドあります。title、description、category、location_value、price、guest_count、room_count、bathroom_count です。

全部揃っていて、範囲内で、category が許可値でないと物件登録させません。

> この比喩が対応する範囲。書類チェックリストとしてのバリデーション。
>
> 対応しない範囲。実際の書類と違って再送信がしやすいのが UX 上の強みです。

---

## 36-2. 実際にやってみる。`listing-form.ts`

`src/lib/listing-form.ts` を次の内容で作ります。

```ts
import { LISTING_CATEGORIES } from "@/constants";
import { LISTING_FIELD_LIMITS } from "@/constants/theme";
import { getString, getIntegerInRange } from "@/lib/form-data";

export type ListingFormFields = {
  title: string;
  description: string;
  category: string;
  locationValue: string;
  price: number;
  guestCount: number;
  roomCount: number;
  bathroomCount: number;
};

const isAllowedCategory = (value: string): boolean =>
  LISTING_CATEGORIES.some((category) => category.value === value);

export const parseListingFormFields = (
  formData: FormData,
): ListingFormFields | null => {
  const title = getString(formData, "title");
  const description = getString(formData, "description");
  const category = getString(formData, "category");
  const locationValue = getString(formData, "location_value");
  const price = getIntegerInRange(
    formData,
    "price",
    LISTING_FIELD_LIMITS.PRICE_MIN,
    LISTING_FIELD_LIMITS.PRICE_MAX,
  );
  const guestCount = getIntegerInRange(
    formData,
    "guest_count",
    LISTING_FIELD_LIMITS.GUEST_MIN,
    LISTING_FIELD_LIMITS.GUEST_MAX,
  );
  const roomCount = getIntegerInRange(
    formData,
    "room_count",
    LISTING_FIELD_LIMITS.ROOM_MIN,
    LISTING_FIELD_LIMITS.ROOM_MAX,
  );
  const bathroomCount = getIntegerInRange(
    formData,
    "bathroom_count",
    LISTING_FIELD_LIMITS.BATHROOM_MIN,
    LISTING_FIELD_LIMITS.BATHROOM_MAX,
  );

  if (
    !title ||
    !description ||
    !locationValue ||
    !isAllowedCategory(category) ||
    price === null ||
    guestCount === null ||
    roomCount === null ||
    bathroomCount === null
  ) {
    return null;
  }

  return {
    title,
    description,
    category,
    locationValue,
    price,
    guestCount,
    roomCount,
    bathroomCount,
  };
};
```

---

## 36-3. このコードのポイント

### 36-3-1. `LISTING_CATEGORIES` のホワイトリスト

```ts
const isAllowedCategory = (value: string): boolean =>
  LISTING_CATEGORIES.some((category) => category.value === value);
```

step10 で定義した `LISTING_CATEGORIES`、つまり一軒家、マンション、個室、シェアルームに含まれない値を拒否します。悪意あるクライアントが `category="悪意のある値"` を送っても弾かれます。

### 36-3-2. `!title` の意味

```ts
if (!title || ...)
```

空文字は falsy なので `!title` が true になります。何か文字が入っていれば truthy で `!title` は false です。`title === ""` と書くよりシンプルで、同じ意図を表せます。

### 36-3-3. 成功時に 1 つのオブジェクトを返す

```ts
return { title, description, category, ... };
```

8 フィールドすべてを含むオブジェクトです。呼び出し側は全部揃った前提で使えます。

```ts
const fields = parseListingFormFields(formData);
if (!fields) return { error: "入力に不備があります" };
// 以降、fields.title や fields.price 等が確実に使える
```

---

## 36-4. Q&A

### Q1. エラーフィールドをユーザーに返したい。どこが問題か教えたい

本教材では null か object のシンプル設計です。もっと細かくするならこう書けます。

```ts
export const parseListingFormFields = (formData) => {
  const errors: Record<string, string> = {};
  if (!title) errors.title = "タイトル必須";
  if (price === null) errors.price = "価格が不正";
  // ...
  return Object.keys(errors).length > 0 ? { errors } : { fields: { ... } };
};
```

UX 向上には有用ですが、本教材では全体 OK か NG の単純設計で統一します。

### Q2. `LISTING_CATEGORIES.some(...)` の計算量は？

4 要素の配列を線形探索するだけなので、定数時間です。Set を使う必要はありません。

### Q3. `category` が undefined のときはどうなる？

`getString` が空文字を返すので、`isAllowedCategory("")` が false になり、全体が null になります。安全です。

### Q4. Server Action 以外で呼べる？

`parseListingFormFields(formData)` は純粋関数なので、Client Component でも使えます。ただし validation 結果を UI に反映するなら、useState で管理する必要があります。本教材は Server Action を前提にしています。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/lib/listing-form.ts` が作られた
- [ ] `ListingFormFields` 型に 8 フィールドある
- [ ] `isAllowedCategory` でホワイトリスト照合している
- [ ] `parseListingFormFields` が early return で null を返す
- [ ] TypeScript エラーが出ない

</details>

---

## よくあるつまずき

### `LISTING_CATEGORIES` が undefined

step10 で定義済みのはずです。`import { LISTING_CATEGORIES } from "@/constants"` のパスを確認してください。

### price の上限が効かない

step11 の `LISTING_FIELD_LIMITS.PRICE_MAX = 1_000_000` を確認してください。`getIntegerInRange` で範囲外は null 扱いになります。

---

## 次のステップへ

次の step37 では、Phase F 最後の小さなヘルパー `date-range-parser.ts` を作ります。`reservations.duration` の daterange 文字列、たとえば `[2026-05-01, 2026-05-05)` を JavaScript の Date オブジェクトに戻すパーサーです。Phase F の締めくくりと振り返りも入れます。

次は [step37 daterange 文字列を Date に戻すパーサーと Phase F 振り返り](./step37.md) へ。
