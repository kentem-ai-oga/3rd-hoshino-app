# step06 和モダンカラーを OKLCH で塗る、`@theme inline`

> ゴール。body の背景が生成り色、つまり薄いクリーム色、shadcn Button が朱色、試し置きした `<div className="bg-washi-sumi">` が墨色になる。

> 前提条件。step05 まで完了し、Shippori と Zen Kaku の 2 フォントが読み込まれている状態。

いよいよ pilot の最後の step です。この step では、アプリの配色を和モダンに塗り替えます。デフォルトのグレー系から、墨、生成り、朱、霞の 4 系統に 2 階調を掛けて、8 色の和紙パレットを定義します。

配色を変えるだけですが、アプリ全体の印象が一気に和風に寄るのが体感できるはずです。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| OKLCH | L 明度、C 彩度、H 色相の 3 軸で色を指定する、新しい CSS 色空間 |
| `@theme inline` | Tailwind CSS v4 の記法。CSS 変数を Tailwind のトークン、クラス名に紐付ける |
| `:root` | HTML の最上位を指すセレクタ。CSS 変数を定義する定位置 |
| セマンティックトークン | `--background` や `--primary` のような用途で名付けた変数 |
| 和紙パレット 8 色 | 墨、生成り、朱、霞の 4 系統に 2 階調を掛けた配色 |
| `@layer base` | Tailwind のベースレイヤー。html、body、h1 などの要素に直接当てるデフォルトスタイル |

---

## 6-1. 絵の具セットを和紙用に塗り替える

shadcn は `init` 時に `baseColor: "neutral"`、灰色系でセットアップされています。Button の背景は濃いグレー、背景は白に近い色。これを墨、生成り、朱、霞の和紙パレットに塗り替えるのがこの step の目標です。

絵の具セットの例え。

| | デフォルト、neutral | この step 完了後 |
|---|---|---|
| 例え | 市販の一般的なポスターカラーセット | 日本画用に墨、岩絵の具、顔彩で組み直したセット |
| 主要色 | 黒、白、グレー系 | 墨、生成り、朱、霞 |
| 色の指定方法 | `#rrggbb`、RGB 16 進 | OKLCH、明度、彩度、色相の 3 軸 |
| 紐付け | Tailwind のデフォルト色、`text-gray-500` など | 自分で定義。`bg-washi-sumi`、`text-primary` など |

> この比喩が対応する範囲。色の指定だけを変えると、アプリ全体が一気に和風に寄る、という点。
>
> 対応しない範囲。色だけ塗り替えても完全な和モダンにはならない。質感、和紙テクスチャ、縦書き、ink-rule などの区切り線も必要で、それは後の step で足していく。

---

## 6-2. まず OKLCH を直感でつかむ

色の指定には、本教材では `#c2410c` のような 16 進 RGB ではなく、`oklch()` を使います。

```css
--washi-shu: oklch(0.48 0.14 35);
/*            L    C    H  */
```

意味はこう。

| パラメータ | 意味 | 範囲 | 例 |
|---|---|---|---|
| L、Lightness | 明度。0 が真っ黒、1 が真っ白 | 0.0 から 1.0 | 0.48 はやや暗い |
| C、Chroma | 彩度。0 が灰色、大きいほど鮮やか | 0.0 から 0.4 くらい | 0.14 はほどよい鮮やかさ |
| H、Hue | 色相、角度。0 が赤、120 が緑、240 が青 | 0 から 360 | 35 は赤橙、朱色 |

### `#rrggbb` と比べて何がいいの？

| | `#rrggbb` | `oklch()` |
|---|---|---|
| 明度を変えたい | RGB を全部同じ割合で動かす必要があり、感覚と合わない | `L` の数値だけ動かせば均等に暗くなったり明るくなったりする |
| 同じ明度で色相だけ変えたい | RGB 3 軸すべて再計算 | `H` を動かすだけ |
| 人の目の感じ方 | 非線形、ガンマ補正の影響 | 線形に近い、知覚均等性 |

つまり OKLCH は、人間が感じる色の変化と数字が素直に対応するので、デザイナー向きの色空間です。

> 💡 L を 0.05 ずつ動かして試す
> `0.88`、`0.90`、`0.92`、`0.94` のように L を 0.02 刻みで変えると、均等な濃淡グラデになります。これを RGB でやろうとすると、見た目が等間隔なのに数字が不連続、になって難しいです。

---

## 6-3. このコードのポイント。Tailwind v4 の `@theme inline`

Tailwind CSS v4 は、v3 までと仕組みが大きく変わりました。設定の書く場所が変わったので、まず違いを押さえます。

### v3、昔は `tailwind.config.js` の JS で書いていた

```js
// tailwind.config.js（v3 の書き方、参考）
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: "#c2410c",
      },
    },
  },
};
```

### v4、今は CSS ファイルに `@theme` ブロックを書く

```css
/* src/app/globals.css */
@theme inline {
  --color-primary: var(--primary);
}

:root {
  --primary: oklch(0.48 0.14 35);
}
```

v4 のメリットはこうです。

- すべてが CSS に閉じる、シンプル
- CSS 変数をランタイムで切り替え可能、ダークモードやテーマ切り替え
- JS 設定ファイルが不要

### `@theme inline` と `@theme` の違い

| | `@theme { --color-primary: #c2410c; }` | `@theme inline { --color-primary: var(--primary); }` |
|---|---|---|
| 値の書き方 | 値を直接書く | 他の CSS 変数を参照 |
| 実行時切り替え | できない、ビルド時固定 | できる、`:root` の `--primary` を変えれば `--color-primary` も追従 |
| 本教材 | 使わない | こっちを使う |

`inline` がついていると、Tailwind に登録する名前と、実際の値を分離できます。なので step06 以降、ダークモード対応などで `--primary` だけ書き換えれば、`bg-primary` クラスが自動で追従します。本教材では使いませんが、設計思想として重要です。

---

## 6-4. `globals.css` を丸ごと書き換える

`src/app/globals.css` を開いて、全文を以下に置き換えてください。

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-zen-kaku);
  --font-serif: var(--font-shippori);

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  --color-washi-sumi: var(--washi-sumi);
  --color-washi-sumi-sub: var(--washi-sumi-sub);
  --color-washi-kinari: var(--washi-kinari);
  --color-washi-kinari-soft: var(--washi-kinari-soft);
  --color-washi-shu: var(--washi-shu);
  --color-washi-shu-soft: var(--washi-shu-soft);
  --color-washi-kasumi: var(--washi-kasumi);
  --color-washi-kasumi-sub: var(--washi-kasumi-sub);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

:root {
  --radius: 0.5rem;

  --washi-sumi: oklch(0.13 0.008 60);
  --washi-sumi-sub: oklch(0.22 0.012 60);
  --washi-kinari: oklch(0.95 0.012 85);
  --washi-kinari-soft: oklch(0.97 0.012 85);
  --washi-shu: oklch(0.48 0.14 35);
  --washi-shu-soft: oklch(0.60 0.12 35);
  --washi-kasumi: oklch(0.88 0.008 80);
  --washi-kasumi-sub: oklch(0.82 0.010 78);

  --background: var(--washi-kinari);
  --foreground: var(--washi-sumi);
  --card: var(--washi-kinari-soft);
  --card-foreground: var(--washi-sumi);
  --popover: var(--washi-kinari-soft);
  --popover-foreground: var(--washi-sumi);
  --primary: var(--washi-shu);
  --primary-foreground: var(--washi-kinari);
  --secondary: var(--washi-kasumi);
  --secondary-foreground: var(--washi-sumi-sub);
  --muted: var(--washi-kasumi);
  --muted-foreground: oklch(0.40 0.012 60);
  --accent: var(--washi-shu);
  --accent-foreground: var(--washi-kinari);
  --destructive: oklch(0.55 0.22 27);
  --border: var(--washi-kasumi-sub);
  --input: var(--washi-kasumi);
  --ring: var(--washi-shu);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  html {
    background-color: var(--washi-kinari);
    scroll-behavior: smooth;
  }
  body {
    @apply bg-background text-foreground font-sans antialiased;
    background-image:
      radial-gradient(circle at 15% 20%, oklch(0.93 0.013 80 / 0.5) 0%, transparent 40%),
      radial-gradient(circle at 85% 70%, oklch(0.90 0.010 78 / 0.4) 0%, transparent 45%);
    background-attachment: fixed;
  }
  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-shippori), serif;
    font-weight: 500;
    letter-spacing: 0.02em;
  }
}
```

保存したら dev サーバーを再起動します。`Ctrl + C` から `npm run dev`。

---

## 6-5. 各ブロックの読み解き

3 つのブロックに分けて解説します。

### 6-5-1. `@import "tailwindcss";`

```css
@import "tailwindcss";
```

Tailwind 本体を読み込みます。`flex`、`text-*`、`bg-*` などすべてのユーティリティがここから取り込まれます。v4 ではこれだけです。v3 の `@tailwind base; @tailwind components; @tailwind utilities;` は要りません。

### 6-5-2. `@theme inline { ... }` ブロック

登録しているのは 4 グループです。

1、フォント系。

```css
--font-sans: var(--font-zen-kaku);
--font-serif: var(--font-shippori);
```

Tailwind の `font-sans` と `font-serif` クラスが、step05 で定義した CSS 変数を参照するようにしています。

2、shadcn セマンティックカラー、`--color-background`、`--color-primary` など。

```css
--color-background: var(--background);
--color-primary: var(--primary);
// ...
```

shadcn が期待する意味名のついた色を Tailwind に登録します。Button の内部では `bg-primary` と書かれていて、これが `--color-primary` から `--primary` に、そして `--washi-shu`、つまり朱色に展開されます。

3、和紙パレット、`--color-washi-*`。

```css
--color-washi-sumi: var(--washi-sumi);
--color-washi-kinari: var(--washi-kinari);
// ...
```

独自の名前空間です。Tailwind で `bg-washi-kinari`、`text-washi-sumi` のように使えるようになります。

4、角丸トークン。

```css
--radius-sm: calc(var(--radius) - 4px);
--radius-lg: var(--radius);
// ...
```

`rounded-sm`、`rounded-lg` クラスが使う角丸の値です。

### 6-5-3. `:root { ... }` ブロック

ここで実際の値を定義します。

washi-* 8 色はこう。

| 変数 | 和名 | OKLCH | 用途 |
|---|---|---|---|
| `--washi-sumi` | 墨 | `oklch(0.13 0.008 60)` | 主な文字色、暗背景 |
| `--washi-sumi-sub` | 墨、サブ | `oklch(0.22 0.012 60)` | サブ文字 |
| `--washi-kinari` | 生成り | `oklch(0.95 0.012 85)` | 主な背景色 |
| `--washi-kinari-soft` | 生成り、柔らか | `oklch(0.97 0.012 85)` | カード背景、微妙に明るい |
| `--washi-shu` | 朱 | `oklch(0.48 0.14 35)` | アクセント、CTA |
| `--washi-shu-soft` | 朱、明るい | `oklch(0.60 0.12 35)` | ホバー時 |
| `--washi-kasumi` | 霞 | `oklch(0.88 0.008 80)` | 区切り、入力枠 |
| `--washi-kasumi-sub` | 霞、濃 | `oklch(0.82 0.010 78)` | ボーダー |

L、明度を `0.13`、`0.22`、`0.82`、`0.88`、`0.95`、`0.97` と刻んで、和紙の濃淡を表現しています。

セマンティック割り当てはこう。

```css
--background: var(--washi-kinari);  /* 背景 → 生成り */
--foreground: var(--washi-sumi);    /* 前景、文字 → 墨 */
--primary: var(--washi-shu);        /* 主要色 → 朱 */
--border: var(--washi-kasumi-sub);  /* 枠 → 霞サブ */
```

shadcn の Button、`bg-primary` を使うが、自動で朱色になる仕掛けがここです。`button.tsx` のコードは書き換えていないのに、CSS 変数の値を変えるだけで Button の色が切り替わります。

### 6-5-4. `@layer base { ... }` ブロック

Tailwind のベースレイヤーに追加ルールを差し込みます。

全要素のデフォルト枠、フォーカス。

```css
* {
  @apply border-border outline-ring/50;
}
```

全要素のデフォルト枠色を `--border` に、フォーカス時の outline を `--ring` の 50% 透明度に。shadcn の標準パターンです。

html 背景。

```css
html {
  background-color: var(--washi-kinari);
  scroll-behavior: smooth;
}
```

HTML 要素に直接背景色を当てます。スクロールバーの隙間の色を合わせるためです。アンカーリンクを滑らかスクロール。

body。

```css
body {
  @apply bg-background text-foreground font-sans antialiased;
  background-image:
    radial-gradient(circle at 15% 20%, oklch(0.93 0.013 80 / 0.5) 0%, transparent 40%),
    radial-gradient(circle at 85% 70%, oklch(0.90 0.010 78 / 0.4) 0%, transparent 45%);
  background-attachment: fixed;
}
```

body に和紙の不均一な風合いを `radial-gradient` 2 つ重ねで表現。`background-attachment: fixed` でスクロールしても位置が変わらないので、紙の上を歩く感覚を作れます。

見出し。

```css
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-shippori), serif;
  font-weight: 500;
  letter-spacing: 0.02em;
}
```

すべての見出しを Shippori Mincho、明朝体に。step05 で読み込んだフォントがここで全体に当たります。`letter-spacing: 0.02em` は、日本語の漢字間に紙 1 枚の余白を入れるためのわずかな調整。

---

## 6-6. 動かしてみよう、`bg-washi-sumi` を試す

### ブラウザで確認

http://localhost:3000 をリロードしてください。変化はこう。

- 背景が薄い黄色がかった生成り色。まさに和紙っぽい
- 見出し、こんにちは、民泊アプリが明朝体に。step05 のフォントが効く
- shadcn Button、shadcn ボタンが朱色に自動で切り替わる

DevTools の Elements から `<body>` を選択し、右側の Computed で `background-color` を見ると、`lab(94.2476 0.352293 4.58145)` のような値が表示されます。これは Chrome が `oklch(0.95 0.012 85)` を内部的に lab() に変換しているもので、値としては同等です。許容誤差 ± 0.5 以内。

### `bg-washi-sumi` を試してみる

`page.tsx` の既存ボタンの下あたりに、試しに墨色の箱を追加します。

```tsx
<Button>shadcn ボタン</Button>

{/* ↓ 追加 */}
<div className="bg-washi-sumi p-8 text-washi-kinari">
  {/*
    bg-washi-sumi: 背景を墨色に
    p-8: パディング 32px（4 × 8px）
    text-washi-kinari: 文字色を生成り色に
  */}
  墨色の箱に生成り色の文字
</div>
{/* ↑ 追加 */}
```

保存すると、ブラウザに暗い墨色の四角が追加され、その中に生成り色の文字が表示されます。

これは、`@theme inline { --color-washi-sumi: var(--washi-sumi); }` で登録した和紙パレットが Tailwind のクラス名として使えている証拠です。

動作確認が済んだら、この `<div>` は消しても残しても OK です。

---

## 6-7. Q&A

### Q1. OKLCH の L、C、H それぞれを動かすと何が起きる？

実験してみましょう。`:root` の `--washi-shu` を一時的に変えてみてください。

| 変更 | 結果 |
|---|---|
| `oklch(0.48 0.14 35)` 元 | 朱色 |
| `oklch(0.70 0.14 35)` L だけ上げる | 朱色のまま、明るくなる |
| `oklch(0.48 0.05 35)` C だけ下げる | 彩度が落ちて灰色寄りの朱 |
| `oklch(0.48 0.14 150)` H だけ変える | 明度と彩度はそのまま、緑系の色に |

確認したら元に戻してください。1 軸ずつ独立に動かせるのが OKLCH の強みです。

### Q2. `globals.css` を書き換えても背景色が変わらない。どこを疑う？

順番に確認します。

1. `@import "tailwindcss"` が残っているか。1 行目に必須
2. `@theme inline { ... }` ブロックが空じゃないか。中身が何も書かれていないと色変数が登録されない
3. `layout.tsx` が `import "./globals.css"` を持っているか。step05 で書いたはずなので抜けていないか確認
4. dev サーバーを再起動したか。CSS 変数の変更は HMR で即反映されることが多いですが、`@theme` ブロックの変更は再起動が確実
5. ブラウザのハードリロード、`Ctrl + F5`

### Q3. `--primary` を `--washi-shu` に紐付けたはずなのに、Button が灰色のまま

考えられる原因はこう。

1. `--washi-shu` の定義が抜けている。`:root` の中で `--washi-shu: oklch(...)` を書き忘れていないか
2. OKLCH の値が不正。`oklch(0.48 0.14)` のように H を忘れると、ブラウザが解釈に失敗して灰色になることがある。値は必ず 3 つ、`L C H`
3. `@theme inline` で `--color-primary: var(--primary)` が抜けている。Tailwind が `bg-primary` を解釈できなくなる
4. 別の `--primary` 定義が後ろに書かれて上書きされている。`Ctrl + F` で `--primary` を探して、1 箇所しかないことを確認

DevTools の Elements から `<html>` の Styles で、`--primary` の計算結果が `oklch(0.48 0.14 35)` と出れば OK。違う値が出ていれば上書きが起きています。

### Q4. なぜ DevTools の Computed で `oklch(...)` ではなく `lab(...)` で表示される？

Chrome は、`oklch()` で指定された色を内部的に Lab 色空間に変換して扱っています。`getComputedStyle()` が返す値は、仕様上正規化された形式で返されるので、`lab()` 形式で見える、という仕組みです。

変換はロスレスで、値としては完全に同等。

```
oklch(0.95 0.012 85) ≡ lab(94.2476 0.352293 4.58145)
```

気にしなくて OK です。ブラウザはちゃんと OKLCH を理解している、ということだけ覚えておけば、トラブルシュートのとき混乱しません。

> 💡 Chrome 111 以上で OKLCH 対応
> 古いブラウザ、Chrome 110 以下や Safari 15.3 以下では `oklch()` が認識されず、色が表示されません。本教材は Chrome と Edge の最新版前提。Mac Safari は 16.4 以上が必要です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/globals.css` が新しい内容で保存されている
- [ ] ブラウザの背景が生成り色、薄い黄色がかった色になっている
- [ ] 見出しが明朝体、Shippori Mincho のまま
- [ ] shadcn の Button が朱色になっている
- [ ] 試しに追加した `<div className="bg-washi-sumi text-washi-kinari">` が墨色の箱に生成り色の文字で表示される
- [ ] DevTools の Console にエラーが出ない

</details>

---

## よくあるつまずき

### 色が何も変わらない

Q2 を参照してください。`@import "tailwindcss"` の行が消えていないか、`@theme inline { ... }` の中身が空でないか、`layout.tsx` が `import "./globals.css"` を保持しているか。

### 文字が読めないくらい薄い、または見出しが消えた

`--foreground` が `--washi-kinari` のような明るい色になっていないか、本来は `--washi-sumi`。`:root` の `--foreground: var(--washi-sumi);` を確認してください。

### ボタンが朱色にならない、灰色のまま

Q3 を参照。`--primary: var(--washi-shu)` と `--color-primary: var(--primary)` の両方が必要です。

### `oklch()` が認識されない、色が黒い、または出ない

古いブラウザです。Chrome 110 以下。最新版にアップデートしてください。

### `tw-animate-css` が見つからないエラーが出る

本教材では `tw-animate-css` は使いません。もし `globals.css` のどこかに `@import "tw-animate-css"` が残っていたら、削除してください。

---

## pilot 完走おめでとう 🎉

ここまでで、v5-pilot の 6 step すべてを終えました。ふりかえるとこう。

| step | 何をした |
|---|---|
| step01 | Next.js プロジェクトを `create-next-app@15.5` で作った |
| step02 | 生成ファイルを見て回り、HMR を体験、Git init |
| step03 | shadcn/ui を入れ、`cn()` ヘルパーを作って Button 1 個を画面に |
| step04 | 残り 12 個の shadcn コンポーネントを追加、`button.tsx` で `cva`、`asChild`、`cn` を読んだ |
| step05 | Google Fonts、Shippori Mincho と Zen Kaku Gothic New を読み込んだ |
| step06 | OKLCH と `@theme inline` で和紙 8 色パレットを定義、Button が朱色に自動変換 |

あなたの `minpaku-app/` は今、和モダンな民泊アプリの土台ができています。背景は生成り、見出しは明朝体、Button は朱色。まだ物件データも予約機能もありませんが、見た目の方向性は本教材の最終形と同じラインに乗りました。

---

## 次のステップへ

Phase A 前半、Next.js から和モダンテーマまでが完成しました。次の step07 から、Phase A 後半のカスタム CSS utilities に入ります。

次は [step07 和紙テクスチャのユーティリティを自作する](./step07.md) へ。
