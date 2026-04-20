# step05 Google Fonts で和風フォントを読み込む

> ゴール。ブラウザの見出しが Shippori Mincho B1、つまり明朝体、本文が Zen Kaku Gothic New、つまり丸ゴシックで表示される。

> 前提条件。step04 まで完了し、`src/components/ui/` に 13 個の shadcn コンポーネントがある状態。

この step からは、民泊アプリの和モダンな見た目を作っていきます。和モダンの雰囲気を決める要素は 3 つ。

1. フォント、明朝体と丸ゴシック。この step で扱う
2. 配色、墨、生成り、朱、霞。step06 で扱う
3. 質感、和紙テクスチャ、縦書きなど。後の step、pilot scope 外

まずフォントから入るのは、フォントだけ変えてもガラッと和風になる効果があるからです。1 step 完了ごとに、あ、和に寄った、と実感できる進め方にしています。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `next/font/google` | Next.js が Google Fonts をビルド時にダウンロードして自前配信する仕組み |
| CSS 変数、カスタムプロパティ | `--font-shippori` のような自前定義の変数 |
| font-family | CSS でフォントを指定するプロパティ |
| Shippori Mincho B1 | 明朝体。筆で書いたような縦棒と横棒の筆致を持つ日本語 Google Font |
| Zen Kaku Gothic New | 丸ゴシック。角が丸いゴシック体の日本語 Google Font |
| `subsets` | フォントファイルからどの文字集合を取り出すかの指定。`"latin"` など |
| `display: "swap"` | フォント読み込み中は代替フォントで表示し、読み込めたら差し替える挙動 |

---

## 5-1. Google から借りた本を、自宅本棚にコピーしておく

Google Fonts は、Google が無料配布しているフォントの倉庫です。普通にブラウザで使う場合、毎回 Google のサーバーにアクセスしてフォントファイルを取ってきます。

```
ユーザー → あなたのサイト → Google Fonts サーバー
                ↑
           「この文字、どう描けばいいの？」
           毎回聞く
```

この方式には欠点があります。

- Google のサーバーが遅い、または障害だと、フォントの描画が遅れる
- ユーザーが Google にアクセスしたことがログに残る。プライバシー懸念
- 表示がカクつく

Next.js の `next/font/google` は、これを解決してくれます。仕組みはビルド時に Google から一度だけフォントファイルをダウンロードして、あなたのサイトから配信する、というもの。

```
ビルド時:       Next.js → Google Fonts → .next/ にフォントを保存
ランタイム:     ユーザー → あなたのサイト（= あなたのサーバー）
                        ↑
                   Google を経由しない
```

### 本棚に例えると

| | ブラウザ直 Google Fonts | Next.js と next/font/google |
|---|---|---|
| 例え | 本を毎回 Google まで借りに行く | ビルド時に Google から借りて、自宅本棚にコピー |
| 速さ | Google の状態に依存 | 自分のサイトの状態のみに依存。速い |
| プライバシー | Google にアクセスログが残る | Google を経由しない |
| 設定 | CSS に `@import url(https://fonts.googleapis.com/...)` | TypeScript で `Shippori_Mincho_B1({...})` |

> この比喩が対応する範囲。Next.js はビルド時にフォントを自分のサイトに取り込むことで、ランタイムの Google 依存を消している、ということ。
>
> 対応しない範囲。Google Fonts が終了してもずっと使える、という意味ではない。フォントのライセンス上は Google 配布であり、本教材は自前でホストしているわけではない。`.next/` 配下にダウンロードした実体があるだけで、次回ビルド時にまた Google から取ってくる。本格的なオフライン耐性が欲しいなら、別途フォントファイルを `public/` に置いてカスタムする話になる。本教材では扱わない。

### 使う 2 フォントの役割

| フォント | 役割 | 理由 |
|---|---|---|
| Shippori Mincho B1 | 見出し、`<h1>` から `<h6>` | 明朝体の筆致で和の静けさを出す |
| Zen Kaku Gothic New | 本文 | 丸ゴシックで読みやすさを優先 |

見出しは明朝体、本文はゴシック、はデザインの定石の 1 つです。明朝体は目を止める、ゴシック体は読ませる、という役割分担です。

---

## 5-2. 実際にやってみる。`layout.tsx` を書き換える

`src/app/layout.tsx` を開いて、丸ごと以下の内容に置き換えてください。全文コピペで OK。

```tsx
import type { Metadata } from "next";
import { Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";

const fontDisplay = Shippori_Mincho_B1({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: true,
});

const fontBody = Zen_Kaku_Gothic_New({
  variable: "--font-zen-kaku",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "民泊アプリ",
  description: "和モダンな民泊予約アプリ",
};

type Props = Readonly<{
  children: React.ReactNode;
}>;

const RootLayout = ({ children }: Props) => {
  return (
    <html
      lang="ja"
      className={`${fontDisplay.variable} ${fontBody.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        {/*
          flex: 横並び（flex-col と組で縦 flex）
          min-h-screen: 画面の高さ以上に最低限広げる
          flex-col: 縦方向に並べる
          antialiased: フォントの縁を滑らかに描画する
        */}
        <main className="flex-1">
          {/*
            flex-1: 残りの縦スペースを全部使う（将来フッターを貼り付ける下地）
          */}
          {children}
        </main>
      </body>
    </html>
  );
};

export default RootLayout;
```

保存したら、dev サーバーを再起動します。`Ctrl + C` から `npm run dev` です。

---

## 5-3. このコードのポイント

### 5-3-1. `next/font/google` から 2 つの関数を import

```tsx
import { Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";
```

`next/font/google` は、Google Fonts のカタログを TypeScript の関数として公開しています。ライブラリに登録されているフォント 1 つ 1 つが、関数になっています。

- `Shippori_Mincho_B1({...})` は明朝体のロード関数
- `Zen_Kaku_Gothic_New({...})` は丸ゴシックのロード関数

この名前は Google Fonts の実際の名前、Shippori Mincho B1 と Zen Kaku Gothic New をスネークケース化したものです。

> 💡 typo したら TypeScript が教えてくれる
> `Shippori_Minchoo_B1`、o が 1 つ多い、みたいなミスをすると、エディタが赤波線で、そんな export はありません、と教えてくれます。他のフォントを試したくなったら、`next/font/google` の補完候補を見れば使えるフォント一覧がわかります。

### 5-3-2. `variable: "--font-shippori"` で CSS 変数として登録

```tsx
const fontDisplay = Shippori_Mincho_B1({
  variable: "--font-shippori",
  // ...
});
```

`variable: "--font-shippori"` と指定すると、Next.js は以下の作業をしてくれます。

1. フォントファイルを `.next/` 配下にダウンロード
2. `.font-shippori-xxxx { font-family: 'Shippori Mincho B1 Fallback'; src: url(/_next/static/media/...); }` のような CSS を自動生成
3. `fontDisplay.variable` という文字列、`"__variable_xxxxxx"` のような生成値を返す

そして `<html className={fontDisplay.variable}>` のように載せると、その子孫要素で `var(--font-shippori)` が使えるようになります。

```css
h1 {
  font-family: var(--font-shippori), serif;
}
```

> 💡 なぜ `variable` で CSS 変数にする？
> もう 1 つの使い方として `className` プロパティ、`fontDisplay.className` もあります。こちらは className を直接生成してくれるので、`<div className={fontDisplay.className}>` のように使えます。
>
> ただし本教材では CSS 変数方式を採用します。理由は step06 で `globals.css` の `@layer base` で h1 から h6 に一括でフォントを当てるため。CSS 変数経由なら `font-family: var(--font-shippori)` とシンプルに書けます。

### 5-3-3. `weight: ["400", "500", "700"]` の数字

```tsx
weight: ["400", "500", "700"],
```

フォントの太さを指定します。400 は標準、500 はやや太、700 は太字、bold です。不要な太さを除外すると、フォントファイルのダウンロード量が減って速くなります。

本教材ではこう使い分けています。

- 見出し用、Shippori は 400、500、700。見出しは太めが欲しい
- 本文用、Zen Kaku は 300、400、500。本文はやや細めが読みやすい

### 5-3-4. `lang="ja"` の重要性

```tsx
<html lang="ja" ...>
```

HTML の `lang` 属性を `"ja"` にしておくのは、以下の理由で必須です。

- スクリーンリーダーが日本語の発音で読み上げる
- ブラウザの自動翻訳がこのページは日本語と認識して、無駄に翻訳を提案しない
- SEO で日本語検索でヒットしやすくなる

デフォルトは `"en"` なので、日本語サイトを作るときは必ず `"ja"` に変えます。

### 5-3-5. `type Props = Readonly<{ children: React.ReactNode }>`

```tsx
type Props = Readonly<{
  children: React.ReactNode;
}>;

const RootLayout = ({ children }: Props) => {
  // ...
};
```

本教材のコード規約、`CLAUDE.md` で決めている Props の書き方の定石です。

- `type Props = ...` は `interface` ではなく `type` を使う。このプロジェクトのルール
- Props という名前はコンポーネント名に関わらず常に Props。コンポーネント名を変えても修正不要
- `Readonly<{ ... }>` は props の書き換えを防ぐ意思表示
- `children: React.ReactNode` は children に何でも入る、JSX、文字列、数値、null、配列などすべて

> 💡 arrow function で統一
> 本教材は関数宣言の `function Foo(){}` よりアロー関数の `const Foo = () => {}` を使います。例外は `src/lib/utils.ts` の `cn` だけで、shadcn 生成物の慣例に合わせます。

---

## 5-4. 動かしてみよう

dev サーバーが動いている状態でブラウザを Ctrl+F5 でリロードして、http://localhost:3000 を見てください。

### 目で確認するポイント

- 見出し、こんにちは、民泊アプリなどが明朝体に
- 本文、リスト項目などが丸ゴシックに

明朝体は縦の線が太くて横が細い、筆の跳ねが残っている字体。丸ゴシックは角がすべて丸く取れた、柔らかい字体です。

### DevTools で確認するポイント

F12 で DevTools を開き、Elements タブで `<h1>` を選択。右側の Computed タブで `font-family` を見るとこう表示されます。

```
font-family: "Shippori Mincho B1", "Shippori Mincho B1 Fallback", serif
```

`body` 側ではこう。

```
font-family: var(--font-zen-kaku), sans-serif
```

h1 と body で別々のフォントが効いているのが見えれば成功です。

> 💡 Fallback って何？
> Next.js は、フォントがまだ読み込み中のとき暫定的に表示するフォールバックフォントを自動生成します。`"Shippori Mincho B1 Fallback"` はその名前。ブラウザの既存フォントで、Shippori に似た寸法の書体を選んでくれるので、フォント差し替え時のカクつき、layout shift を防げます。

---

## 5-5. Q&A

### Q1. なぜ `variable` で CSS 変数にする？ `className` で直接適用じゃダメ？

どちらでも動きます。違いは汎用性です。

- `className` 方式は `<div className={fontDisplay.className}>` のように使う。その要素にだけフォントが当たる
- `variable` 方式は `<html className={fontDisplay.variable}>` のように載せて、CSS の中で `var(--font-shippori)` を呼ぶ。CSS のどこからでも使える

本教材は後者を採用しています。理由はこう。

1. step06 で `globals.css` の `@layer base` を書き、`h1〜h6 { font-family: var(--font-shippori), serif; }` とグローバルにフォントを当てたい
2. 部分的にここだけ明朝体にしたい、ときも `className="font-display"`、`--font-shippori` を使うユーティリティクラスは step06 で定義、で呼べる

複数箇所から参照する場合は CSS 変数方式のほうが柔軟です。

### Q2. 見出しが明朝体にならない、Zen Kaku のままっぽい、どこを疑う？

順番に確認してください。

1. dev サーバーを再起動したか。フォント設定の変更は HMR では反映されないことがあります。`Ctrl + C` から `npm run dev`
2. `<html>` に `className={fontDisplay.variable}` が入っているか。これが抜けると CSS 変数が定義されない
3. `globals.css` を import しているか。`layout.tsx` の先頭に `import "./globals.css";` が必要
4. ブラウザのハードリロード。`Ctrl + F5`、`Shift + F5` で強制再読込
5. step06 の `h1, h2, h3... { font-family: var(--font-shippori) }` がまだ適用されていない。step05 の時点では、h1 が明朝体に自動ではなりません。h1 に対する CSS ルールが無いから。step06 で `@layer base` に `h1 { font-family: var(--font-shippori); }` を書いて初めて、見出しが明朝体に切り替わります

step05 単独ではフォント変数が読み込まれているだけで、まだ h1 は明朝体になっていません。step06 まで進んで初めて完成します。

### Q3. `next/font/google` で typo したら？ 例えば `Shippori_Minchoo_B1` の o が 1 つ多い場合

TypeScript の型エラーが出ます。

```
Module '"next/font/google"' has no exported member 'Shippori_Minchoo_B1'.
Did you mean 'Shippori_Mincho_B1'?
```

エディタ、VS Code などが赤波線で即座に教えてくれるので、大抵は書いた瞬間に気づけます。`Did you mean ...` の提案に従うか、`next/font/google` の補完候補、`Ctrl+Space` で正しい名前を選びます。

### Q4. DevTools の Computed で `font-family: "Shippori Mincho B1", "Shippori Mincho B1 Fallback", serif` と 3 段重ねなのは？

これは Next.js のフォールバック機構です。

| 優先度 | フォント名 | 意味 |
|---|---|---|
| 1 | `"Shippori Mincho B1"` | 本命。Google からダウンロード済みの本物 |
| 2 | `"Shippori Mincho B1 Fallback"` | 読み込み中の暫定表示。ブラウザの既存フォントから、Shippori に似た寸法のものを Next.js が自動選択 |
| 3 | `serif` | 汎用系統名。ブラウザの既定明朝体、OS 依存 |

ブラウザは 1 が使えるなら 1、無理なら 2、それも無理なら 3、と上から順に試します。普通は 1 で描画されますが、Next.js が Fallback を挟むことでレイアウトが急にずれる現象、CLS と呼ぶ Cumulative Layout Shift を抑えられます。

気にしなくて OK、Next.js が裏で頑張ってくれているサインです。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/layout.tsx` が arrow function と `type Props`、Shippori と Zen Kaku の 2 フォント変数を持つ
- [ ] `<html lang="ja">` になっている
- [ ] DevTools で `<body>` を選ぶと `font-family` に `Zen Kaku Gothic New` が含まれる
- [ ] Console にエラー 0

</details>

---

## よくあるつまずき

### `Cannot find module 'next/font/google'`

Next.js 13.2 以降で追加された機能です。`next` のバージョンを確認してください。`15.5.15` なら OK。不足なら `npm install next@15.5`。

### フォントが反映されない

Q2 を参照。大抵は dev サーバー再起動忘れか、`<html className={...}>` に variable が入っていない。

### 文字が一瞬別フォントで表示されてから差し替わる

これは `display: "swap"` の挙動で、正常な動作です。`"swap"` はフォント読み込み中は代替フォントで表示し、読み込めたら本物に差し替え、という設定。切り替わりを見せたくないなら `"block"`、最大 3 秒読み込み待つ、や `"optional"`、タイムアウト超えたら諦める、もありますが、UX 上は `"swap"` が鉄板です。

### `Error: Font file not found`

`.next/` キャッシュが壊れている可能性があります。`Ctrl + C` から `rmdir /s /q .next`、そして `npm run dev` で再生成してください。

### プライバシーモードのブラウザで読み込みが遅い

Next.js は Google 依存を消してくれていますが、初回ビルド時に Google へのアクセスが必要です。VPN や企業プロキシ経由でブロックされている場合、ビルド時にエラーになります。

---

## 次のステップへ

フォントの土台はできました。次の step06 では、アプリの配色を和モダン、墨、生成り、朱、霞に塗り替えます。`globals.css` を書き換えて、OKLCH という色指定方式で 8 色の和紙パレットを定義し、shadcn の Button を自動で朱色にします。この step06 で pilot は完走です。

次は [step06 和モダンカラーを OKLCH で塗る、`@theme inline`](./step06.md) へ。
