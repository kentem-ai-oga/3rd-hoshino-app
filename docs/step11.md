# step11 テーマ定数とコピー定数を定義する、Phase A 完成

> ゴール。`src/constants/theme.ts` で数値、色、時間を、`src/constants/copy.ts` で全日本語コピーを揃え、アプリの裏方データが完成する。

> 前提条件。step10 まで完了。`src/constants/index.ts` に ROUTES と CATEGORIES がある。

Phase A の土台の最後の step です。ここまでで次のものが揃いました。

- CSS の土台、step01 から 02
- shadcn/ui、step03 から 04
- フォント、step05
- 和紙パレット、step06
- `@layer utilities`、step07 から 08
- アニメ keyframes、step09
- ルートとカテゴリ、step10

この step では残りの定数 2 ファイルを足します。

- `src/constants/theme.ts` は数値、時間、色などのそろえておく値
- `src/constants/copy.ts` はアプリ内のすべての日本語文言

これが Phase A のゴールです。次の step12 から Phase B、演出コンポーネントに入ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `theme.ts` | 数値系の定数、色、アニメ時間、上限値などを集めたファイル |
| `copy.ts` | 日本語コピー、見出し、本文、ボタン文字などを集めたファイル |
| `Readonly<T>` | 型を readonly 化する TypeScript ユーティリティ |
| `as const` の再登場 | すべての定数で再利用 |
| `MAX_IMAGES_PER_LISTING` など | マジックナンバーを避けるための命名付き数値 |

---

## 11-1. 台本と衣装表を完成させる

step10 で登場人物リスト、ROUTES と CATEGORIES ができました。映画撮影で言えば、次に必要なのはこの 2 つ。

- 台本、copy は役者が読み上げるセリフ一覧
- 衣装表、theme は衣装の色、サイズ、着替えタイミングの一覧

この 2 つが揃って、初めて映画の準備が整います。

| ファイル | 映画に例えると | 中身 |
|---|---|---|
| `index.ts`、step10 | 登場人物リストとロケ地一覧 | ROUTES、CATEGORIES |
| `theme.ts` | 衣装表と撮影スケジュール | 色、アニメ時間、数値上限 |
| `copy.ts` | 完全な台本 | 全日本語文言。見出し、本文、ボタン、エラーメッセージ |

> この比喩が対応する範囲。数値、時間、文言を外部ファイルに集約する意味
>
> 対応しない範囲。国際化、i18n の仕組みではない。本教材では日本語のみ、多言語対応は別物

---

## 11-2. 実際にやってみる。`src/constants/theme.ts`

新規ファイル `src/constants/theme.ts` を作成、以下を貼り付けます。

```ts
export const WAMODAN_COLORS = {
  SUMI: "oklch(0.13 0.008 60)",
  SUMI_SUB: "oklch(0.22 0.012 60)",
  KINARI: "oklch(0.95 0.012 85)",
  KINARI_SOFT: "oklch(0.97 0.012 85)",
  SHU: "oklch(0.48 0.14 35)",
  SHU_SOFT: "oklch(0.60 0.12 35)",
  KASUMI: "oklch(0.88 0.008 80)",
  KASUMI_SUB: "oklch(0.82 0.010 78)",
} as const;

export const ANIMATION_DURATION_MS = {
  VEIL_MIN_HOLD: 700,
  VEIL_FADE: 1100,
  INKLING_SPREAD: 1200,
  SPLIT_TEXT_STAGGER: 60,
  SPLIT_TEXT_DURATION: 900,
  STAMP_IMPRINT: 800,
} as const;

export const IMAGE_FALLBACK_VARIANT_COUNT = 4;

export const BREAKPOINTS_PX = {
  MD: 768,
} as const;

export const FEATURED_LISTING_COUNT = 4;

export const HERO_IMAGE_SRCS = [
  "/hero.jpg",
  "/kyoto.jpg",
  "/enoshima.jpg",
  "/shibuya.jpg",
  "/shirakawa.jpg",
] as const;

export const HERO_SLIDESHOW_INTERVAL_MS = 6000;

export const STORAGE_KEYS = {
  PAPER_VEIL_DISMISSED: "paperVeilDismissed",
} as const;

export const MIN_NIGHTS = 1;

export const DATE_FORMATS = {
  YEAR_MONTH_DAY: "yyyy年M月d日",
  MONTH_DAY: "M月d日",
  YEAR_MONTH: "yyyy年M月",
  ISO_DATE: "yyyy-MM-dd",
} as const;

export const MAX_IMAGES_PER_LISTING = 5;

export const LISTING_FIELD_LIMITS = {
  PRICE_MIN: 1000,
  PRICE_MAX: 1_000_000,
  PRICE_STEP: 500,
  GUEST_MIN: 1,
  GUEST_MAX: 20,
  ROOM_MIN: 1,
  ROOM_MAX: 20,
  BATHROOM_MIN: 1,
  BATHROOM_MAX: 10,
} as const;
```

---

## 11-3. このコードのポイント。代表的な定数

### 11-3-1. `WAMODAN_COLORS`

step06 で `globals.css` に書いた OKLCH 色を、TypeScript からも参照できるようコピーします。CSS とは別世界ですが、たとえば Tailwind の `style` prop で色を動的に指定したいときに使います。

```tsx
<div style={{ backgroundColor: WAMODAN_COLORS.SUMI }}>...</div>
```

### 11-3-2. `ANIMATION_DURATION_MS`

JavaScript 側で setTimeout や GSAP タイムラインを制御するとき、CSS の keyframe と同じ時間を使わないと、見た目と挙動がずれる、という問題が起きます。

- `VEIL_MIN_HOLD: 700` は PaperVeil が最低表示される時間
- `STAMP_IMPRINT: 800` は InkStamp の押印時間

同じ値を 2 箇所、CSS と JS に書く冗長性はありますが、JS から CSS の値を動的に取るのは面倒なので、定数で同期する方が現実的です。step12、PaperVeil で実際にこれを使います。

### 11-3-3. `HERO_IMAGE_SRCS` と `HERO_SLIDESHOW_INTERVAL_MS`

Hero の背景画像 5 枚と、切り替え間隔の 6 秒。step20、Hero 実装で `HeroSlideshow` コンポーネントに渡します。

```tsx
<HeroSlideshow images={HERO_IMAGE_SRCS} intervalMs={HERO_SLIDESHOW_INTERVAL_MS} />
```

画像ファイル本体は `public/` に後で配置します。step20 で指示します。

### 11-3-4. `LISTING_FIELD_LIMITS`

物件登録フォームでの数値の上限下限です。step56 から 58、ホスト機能で使います。

```tsx
<input
  type="number"
  min={LISTING_FIELD_LIMITS.PRICE_MIN}
  max={LISTING_FIELD_LIMITS.PRICE_MAX}
  step={LISTING_FIELD_LIMITS.PRICE_STEP}
/>
```

マジックナンバー、`min={1000} max={1000000}` を避け、名前付き定数で意図を明示します。

### 11-3-5. `MAX_IMAGES_PER_LISTING: 5` の意味

物件 1 つあたりの画像を 5 枚までという制約をここで宣言します。以下で参照されます。

- フォーム UI、残り枚数表示
- Server Action、アップロード枚数チェック
- エラーメッセージ文、最大 5 枚までです

この 1 つの定数を直せば、全部が連動して変わります。

---

## 11-4. 実際にやってみる。`src/constants/copy.ts`

これがこの step の最大のファイルです。約 290 行と長いですが、中身は文字列を集めただけなので貼り付けて OK。

新規ファイル `src/constants/copy.ts` を作成、以下を貼り付けます。

```ts
export const BRAND = {
  NAME_JA: "民泊",
  NAME_EN: "minpaku",
  TAGLINE: "日本の、余白を旅する。",
} as const;

export const SECTION_LABELS = {
  MA: "間",
  NIWA: "庭",
  KURASHI: "暮",
  IRI: "入",
  CHIKU: "築",
  TOTONOERU: "整",
} as const;

export const HERO_COPY = {
  guest: {
    eyebrow: "minpaku",
    headline: "静けさに、泊まる。",
    body: "数日だけ、その町に住む。",
    ctaPrimary: "宿を探す",
    ctaSecondary: "コンセプト",
  },
  loggedIn: {
    eyebrowPrefix: "",
    eyebrowSuffix: "さん",
    headline: "おかえりなさい。",
    body: "予約中の宿と、訪れた町の記録。",
    ctaPrimary: "宿を探す",
    ctaSecondary: "マイページ",
  },
} as const;

export const SITE_META = {
  title: `${BRAND.NAME_JA} / ${BRAND.NAME_EN} ── ${BRAND.TAGLINE}`,
  description: "静けさに、泊まる。日本の風情と余白を旅する、民泊プラットフォーム。",
} as const;

// ... (残り約 250 行、CONCEPT_SECTION_COPY、LISTINGS_PAGE_COPY、DASHBOARD_COPY、ERROR_MESSAGES など)
```

> 💡 残り 250 行は本体 repo からコピー
>
> `src/constants/copy.ts` の全容は本教材本体、`../../3rd-hoshino-app/src/constants/copy.ts` にあります。この step では本体を開いて丸ごとコピーしてください。中身は後続の各 step で使うコピーが集約されています。
>
> - `CONCEPT_SECTION_COPY` は step23 の暮セクション
> - `LISTINGS_PAGE_COPY` は step40 の一覧ページ
> - `LISTING_DETAIL_COPY` は step41 の詳細ページ
> - `DASHBOARD_COPY` は step53 のダッシュボード
> - `HOST_FORM_COPY` は step56 から 58 のホストフォーム
> - `RESERVATION_MESSAGES`、`CELEBRATION_COPY`、`CANCEL_COPY` は step49 から 52
> - `ERROR_MESSAGES` はアプリ全体のエラー文
>
> 必要になった step で、具体的なフィールドを紹介します。この step ではまずファイルに貼り付けて存在させるところまで。

### コピーすれば OK の理由

`copy.ts` はロジックなし、文字列の塊なので、丸ごとコピー貼り付けで問題ありません。各 step で、あ、こんな文言あるんだ、と発見しながら進めても全然困りません。

---

## 11-5. このコードのポイント、copy.ts 側

### 11-5-1. 階層構造で整理

```ts
SECTION_LABELS.MA  // "間"

HERO_COPY.guest.headline  // "静けさに、泊まる。"

CONCEPT_SECTION_COPY.essays[0].paragraphs[0]
// "町の朝のささやきが聞こえる場所。"
```

画面ごと、セクションごと、役割ごとに入れ子にして、IDE の補完で目的の文字列が見つかりやすくしています。`copy.` と打つだけで候補が出てくる。

### 11-5-2. テンプレートリテラルで参照

```ts
export const SITE_META = {
  title: `${BRAND.NAME_JA} / ${BRAND.NAME_EN} ── ${BRAND.TAGLINE}`,
  //      ↑ BRAND の定数を参照して組み立てる
};
```

`${BRAND.NAME_JA}` のように、他の定数を組み合わせて新しい文字列を作れます。ブランド名を変えたら SITE_META.title も自動で追従。

### 11-5-3. Essay 構造のネスト

```ts
essays: [
  { label: "静", headline: "...", paragraphs: ["..."] },
  { label: "間", headline: "...", paragraphs: ["..."] },
  { label: "余", headline: "...", paragraphs: ["..."] },
]
```

step23 の暮セクションで 3 つのエッセイを横並びに配置する元データ。配列の順序がそのまま表示順になります。

### 11-5-4. `as const` が全部で必要

`copy.ts` の各定数にも `as const` を忘れず付けています。理由はこう。

- `HERO_COPY.guest.headline` の型を `"静けさに、泊まる。"` というリテラルに固定
- 将来、なぜかここの文字が変わっている、という事故を防ぐ。型レベルで書き換え不可

---

## 11-6. Q&A

### Q1. `copy.ts` と `theme.ts` を 1 ファイルにまとめちゃダメ？

まとめられますが、読みにくくなると思います。役割が違うから。

- `theme.ts` は数値、色、時間、約 60 行
- `copy.ts` は日本語文言、約 290 行

1 ファイルで 350 行になると、探すのが大変です。意味の違う定数は別ファイルの方が、後で、こんなコピーどこに書いたっけ、と探しに来たとき、`copy.ts` を開けば見つかる。

ただし、3 ファイル以上に細かく分けるのはやりすぎです。本教材のバランス、`index.ts`、`theme.ts`、`copy.ts` の 3 分割が目安。

### Q2. `import { BRAND } from "@/constants"` でエラーが出る

`@/constants` は `src/constants/index.ts` を指します。`BRAND` は `copy.ts` 側にあるので、そのままでは解決しません。

解決策は 2 通り。

1. import 元を明示。`import { BRAND } from "@/constants/copy";`
2. `index.ts` で re-export。`src/constants/index.ts` の末尾に `export * from "./copy"; export * from "./theme";` を足す

本教材は 1 の明示 import 方式を採用しています。step12 以降、`@/constants/copy` や `@/constants/theme` から直接 import する例が出てきます。

### Q3. `as const` を忘れたら何が壊れる？

見た目は動くが、型安全が落ちます。

```ts
// as const なし
export const ROUTES = { HOME: "/" };
// ROUTES.HOME の型: string

// 間違って代入できる
ROUTES.HOME = "/new-home";  // エラーにならない
```

本教材では `as const` は必須と考えてください。付け忘れたら TS コンパイルの時点で type エラーが出るはずですが、厳格さのレベルは tsconfig 次第です。

### Q4. 絵文字を copy に入れたときの Windows ファイル保存問題

`copy.ts` には、間、庭、暮のような漢字と、基本的な日本語文字しか使いません。絵文字、😊 や 🎉 などは本教材では使わないので問題ありません。

もし自分のプロジェクトで絵文字を入れるなら、ファイルが UTF-8、BOM なしで保存されていることを確認してください。VS Code のデフォルトは UTF-8、BOM なしで、これで安全です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/constants/theme.ts` が作られ、`WAMODAN_COLORS`、`ANIMATION_DURATION_MS`、`HERO_IMAGE_SRCS`、`LISTING_FIELD_LIMITS` などが定義されている
- [ ] `src/constants/copy.ts` が作られ、`BRAND`、`HERO_COPY`、`CONCEPT_SECTION_COPY` などが定義されている
- [ ] すべての定数に `as const` が付いている
- [ ] dev サーバーが Compile 成功、`/` ページ HTTP 200

</details>

---

## よくあるつまずき

### `copy.ts` の貼り付け後、dev サーバーが Compile error になる

文字列の閉じ忘れ、カンマ忘れ、閉じ波括弧 `}` の不足が多いです。本体 repo の `src/constants/copy.ts` から丸ごと再コピーするのが最速。

### `Cannot find name 'BRAND'` のような未定義エラー

`copy.ts` の中で他の定数を参照している順序の問題です。例として、`SITE_META` が `BRAND` を参照するなら、`BRAND` を先に定義。本教材のコードはそのように並べてあります。

### `as const` 忘れで `readonly` にならない

`as const` は忘れがちです。保存後に VS Code のホバー表示で型を確認するのが習慣化のコツ。

### `copy.ts` の日本語が文字化けする

ファイルのエンコーディングを UTF-8 にしてください。VS Code の右下に `UTF-8` と表示されていれば OK。そうでなければ、エンコードを使って再度開くから UTF-8、そして保存。

---

## 🎉 Phase A 完了

この step を終えると、Phase A、土台がすべて完成します。次の step12 から Phase B、演出コンポーネントに入ります。ここからは `src/components/` に実際の React コンポーネントを作っていきます。

### これまでの成果物

| ファイル | step |
|---|---|
| `src/app/page.tsx` | step02 で初期化、試し置き |
| `src/app/layout.tsx` | step05 で Shippori と Zen Kaku 読み込み |
| `src/app/globals.css` | step06 から 09 で和紙パレットと utilities、keyframes |
| `src/lib/utils.ts` | step03 で `cn` 関数 |
| `src/components/ui/*` | step03 から 04 で shadcn 13 個 |
| `src/constants/index.ts` | step10 で ROUTES と CATEGORIES |
| `src/constants/theme.ts` | step11 で数値、色、時間 |
| `src/constants/copy.ts` | step11 で全日本語コピー |

---

## 次のステップへ

次は Phase B。PaperVeil、つまり初回訪問時のスプラッシュ画面を 2 step に分けて実装します。sessionStorage で、一度表示したら二度目は出さない制御と、step09 で定義した `veil-inkling` と `veil-fade` キーフレームを組み合わせて、墨が広がって消える演出を作ります。

次は [step12 PaperVeil の骨格、sessionStorage と初回訪問判定](./step12.md) へ。
