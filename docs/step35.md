# step35 FormData から型安全に値を取り出す（`form-data.ts` と `narrow.ts`）

> ゴール。`<form>` 送信で渡ってくる `FormData` オブジェクトから、型安全に値を取り出すユーティリティ関数が揃う。

> 前提条件。step34 まで完了していて、validation/image.ts ができていること。

Next.js の Server Actions でフォームを受けると `FormData` が来ますが、型は `FormDataEntryValue`、つまり `string | File` です。`as string` せずに型安全に狭めるためのヘルパーを作ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `FormData` | HTML フォームの内容を表すブラウザ標準の型 |
| `FormDataEntryValue` | `string | File` の union 型 |
| 型絞り込み（type narrowing）| `typeof value === "string"` などで型を狭める TypeScript の機能 |
| `as` 禁止（CLAUDE.md ルール）| `value as string` のような型アサーションは使わない |
| バリデーション関数 | 値を取って OK か null を返す |

---

## 35-1. 封筒から中身を安全に取り出す

`FormData` は封筒で、中身は string（テキスト入力）か File（アップロード）です。どちらが入っているかは開けてみないと分かりません。

```ts
const value = formData.get("title");  // 型: string | File | null
```

`value.trim()` を直接呼ぶと、File には trim が無い、というエラーになります。型絞り込みが必要です。

### ヘルパーの役割

| 関数 | 入力 | 出力 |
|---|---|---|
| `getString(formData, key)` | FormData とキー名 | string（未入力なら空文字）|
| `getNumber(formData, key)` | 同じ | number か null |
| `getIntegerInRange(formData, key, min, max)` | 同じと範囲 | number か null |
| `asString(value: unknown)` | unknown 型の値 | string か null |

> この比喩が対応する範囲。`as` を使わず `typeof` で型を狭める TypeScript 流儀。
>
> 対応しない範囲。実際の封筒は 1 種類の中身ですが、FormData は複数キーと複数値のコレクションです。

---

## 35-2. 実際にやってみる。`form-data.ts`

`src/lib/form-data.ts` を次の内容で作ります。

```ts
export const getString = (formData: FormData, key: string): string => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

export const getNumber = (formData: FormData, key: string): number | null => {
  const value = formData.get(key);
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const getIntegerInRange = (
  formData: FormData,
  key: string,
  min: number,
  max: number,
): number | null => {
  const parsed = getNumber(formData, key);
  if (parsed === null) return null;
  if (!Number.isInteger(parsed)) return null;
  if (parsed < min || parsed > max) return null;
  return parsed;
};
```

## 35-3. 実際にやってみる。`narrow.ts`

`src/lib/narrow.ts` を次の内容で作ります。

```ts
export const asString = (value: unknown): string | null =>
  typeof value === "string" ? value : null;
```

ほとんど 1 行ですが、`as` を使わずに `unknown` を `string | null` に狭める定石です。

---

## 35-4. このコードのポイント

### 35-4-1. `typeof value === "string"` による型絞り込み

```ts
const value: string | File | null = formData.get(key);
if (typeof value === "string") {
  value.trim();  // ✓ TypeScript が string と認識
}
```

`typeof` チェックのあと、TypeScript は自動で型を狭めます。control flow analysis と呼ばれる仕組みです。`as string` より厳密で安全です。

### 35-4-2. `Number.isFinite` と `Number.isInteger`

```ts
const parsed = Number(value);
return Number.isFinite(parsed) ? parsed : null;
```

`Number("abc")` は `NaN` を返すので、`isFinite` で有効数値かチェックします。`isInteger` で整数かの追加チェックをします。部屋数に 2.5 が入らないようにするためです。

### 35-4-3. `getIntegerInRange` の合成

```ts
export const getIntegerInRange = (
  formData, key, min, max,
): number | null => {
  const parsed = getNumber(formData, key);
  if (parsed === null) return null;
  if (!Number.isInteger(parsed)) return null;
  if (parsed < min || parsed > max) return null;
  return parsed;
};
```

`getNumber` を呼び出して、さらに整数チェックと範囲チェックを追加します。小さい関数の合成で複雑さを管理します。

### 35-4-4. `asString` は unknown 用

```ts
export const asString = (value: unknown): string | null =>
  typeof value === "string" ? value : null;
```

Supabase の `user.user_metadata` のような型 unknown の値を扱うときに使います。`user.user_metadata?.full_name as string` の代わりに `asString(user.user_metadata?.full_name)` と書けます。CLAUDE.md のルールに沿った書き方です。

---

## 35-5. Q&A

### Q1. なぜ `as string` を使ってはいけないの？

型チェックを回避してしまうからです。本当は File かもしれないのに string として扱ってしまいます。ランタイムエラーの原因になりますし、本教材の規約（CLAUDE.md）で禁止されています。

`typeof`、`Array.isArray`、`instanceof` などの型ガードを使えば、実体と型の整合が取れます。

### Q2. `getNumber` で空文字と `"0"` の扱いは？

空文字は null になります。`"0"` は数値の 0 になります。`"abc"` は `Number("abc")` が `NaN` になるので null です。

空文字を null 扱いにしているのは、フォーム未入力を区別するためです。

### Q3. `FormData` は Server Component でも使える？

Server Action で `action={async (formData) => ...}` の引数として受け取ります。Server Component の中では直接使いませんが、フォーム処理の入口で必ず登場します。

### Q4. バリデーションエラーの統合はどうする？

`getString` などは null を返さず空文字を返すので、空文字を別途チェックします。

```ts
const title = getString(formData, "title");
if (title === "") return { error: "タイトルは必須です" };
```

これを 1 箇所にまとめるのが step36 の `listing-form.ts` です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/lib/form-data.ts` が作られた
- [ ] `getString`、`getNumber`、`getIntegerInRange` の 3 関数が書けた
- [ ] `src/lib/narrow.ts` で `asString` を定義した
- [ ] どの関数も `as` を使わず `typeof` で型絞り込みしている
- [ ] TypeScript エラーが出ない

</details>

---

## よくあるつまずき

### `value.trim()` で TS エラー

`typeof value === "string"` のチェック直後でなければ絞り込まれません。if の中だけ trim が使えます。

### `Number("")` が 0 になって null と扱われない

`value.trim() === ""` チェックを先に入れます。空文字は null 扱いです。

### `asString` 以外で `as` を使いたい誘惑

ほとんどの場合、`typeof` や `instanceof` で代替できます。CLAUDE.md のルールを守りましょう。

---

## 次のステップへ

次の step36 では、これらのヘルパーを使って `listing-form.ts`、つまり物件フォームのバリデーションを実装します。8 フィールドを一気にパースし、category のホワイトリストもここで書きます。

次は [step36 listings フォームのバリデーション](./step36.md) へ。
