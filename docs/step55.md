# step55 新規物件登録フォームの骨格

> ゴール。`/host/listings/new` で物件登録フォームのテキスト入力部分 8 フィールドが動く。画像アップロードは step56、submit は step57 で扱う。

> 前提条件。step54 まで完了していて /host/dashboard が動くこと。

Phase K の 2 つ目です。本体の `NewListingForm` は 391 行の大作なので、3 分割で実装します。この step ではフォームの骨格だけを作ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Client Form | `"use client"` で state 管理しつつフォームを組み立てる形 |
| `form-keys.ts` | フォームの name 属性値を定数にまとめたファイル。typo 防止のため |
| `useState` と controlled inputs | 各入力値を state で保持するパターン |
| category Select | shadcn の Select で 4 カテゴリから 1 つ選ぶ |

---

## 55-1. 新築宿の登録台帳

新しい宿を登録する台帳をイメージしてください。タイトル、説明、カテゴリ、所在地、料金、定員、部屋数、浴室数の 8 項目を書き込みます。

> この比喩が対応する範囲。基本フォームの実装までが対象です。
>
> 対応しない範囲。リアルタイムプレビューや自動保存は本教材では扱いません。

---

## 55-2. 実際にやってみる

本体から次のファイルを配置します。

- `src/app/(pages)/host/listings/new/page.tsx`
- `src/app/(pages)/host/listings/new/form-keys.ts`
- `src/app/(pages)/host/listings/new/_components/new-listing-form.tsx`
- `src/app/(pages)/host/listings/new/actions.ts`。step57 で詳しく扱う

この step では NewListingForm のうち、テキストや数値入力の部分だけを実装します。

---

## 55-3. このコードのポイント

### 55-3-1. `form-keys.ts` で name 値を定数化

```ts
export const FORM_KEYS = {
  TITLE: "title",
  DESCRIPTION: "description",
  CATEGORY: "category",
  // ...
} as const;
```

HTML form の `name` 属性と Server Action の FormData key が一致している必要があります。同じソースで参照すると typo が起きにくくなります。

### 55-3-2. category は state で管理

shadcn の Select は value と onChange の controlled パターンが必須です。他のフィールドは uncontrolled、つまり form submit のタイミングで FormData から取る形で構いません。category だけを controlled にします。

### 55-3-3. 8 フィールドの配置

- Title は shadcn Input
- Description は shadcn Textarea
- Category は shadcn Select で 4 値
- Location は Input
- Price は Input type=number
- Guest count、Room count、Bathroom count は number で、上限下限は step11 で定義した値を使う

### 55-3-4. defaultValue でフォームの初期値

編集画面 step59 でも同じ form を流用するので、`defaultValue` で既存値をセットできる設計にしています。

---

## 55-4. Q&A

### Q1. なぜ全部 controlled、つまり useState 管理にしないのか

uncontrolled の方がパフォーマンスが良く、コードもシンプルになります。category だけは Select の仕様上、state 管理が必要です。

### Q2. form-keys.ts の意義

`name="title"` のような文字列リテラルがコード内に散らばると、typo が発生しやすくなります。定数に集約すれば 1 箇所で管理できます。

### Q3. 数値入力の min と max

step11 の `LISTING_FIELD_LIMITS` を使います。たとえば `min={LISTING_FIELD_LIMITS.PRICE_MIN} max={...}` のように書きます。

### Q4. ラベルとプレースホルダ

step11 の `HOST_FORM_COPY` から引用します。全文言を定数化しています。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `/host/listings/new` にアクセスでフォームが表示される
- [ ] 8 フィールドすべて揃っている
- [ ] category Select が 4 値から選べる
- [ ] 数値入力に min と max が設定されている
- [ ] Console エラー 0

</details>

---

## よくあるつまずき

### Select の value が空で送信される

category の useState 初期値を空文字ではなく `LISTING_CATEGORIES[0].value` などにしてください。

### form-keys の import error

`@/app/(pages)/host/listings/new/form-keys` からの import になっているか確認してください。

---

## 次のステップへ

次の step56 では、このフォームに画像アップロード UI を追加します。`URL.createObjectURL` でプレビューを作り、ドラッグアンドドロップにも対応させます。

次は [step56 画像アップロード UI、プレビューとドラッグアンドドロップ](./step56.md) へ。
