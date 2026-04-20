# step07 和紙テクスチャのユーティリティを自作する

> ゴール。`<div className="washi-texture">` と書くだけで和紙風の背景が出せるようになる。4 クラス追加で `font-display`、`font-body`、`washi-texture`、`washi-texture-sumi`。

> 前提条件。step06 まで完了。`globals.css` に `@theme inline`、`:root`、`@layer base` が入り、背景が生成り色、Button が朱色。

step06 で和紙 8 色パレットが定義できました。このあと step20 以降で、Hero セクション、物件カード、コンセプトセクションなど、アプリのあちこちで和紙の背景や明朝体、ゴシック体の明示指定が必要になります。

毎回長い Tailwind クラスを並べるのは疲れるので、よく使う組み合わせに名前をつけて再利用可能にするのがこの step の仕事です。Tailwind の `@layer utilities` を使います。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `@layer utilities` | Tailwind のユーティリティ層。自分で足したいクラスの置き場所 |
| `washi-texture` | 和紙風の背景、`radial-gradient` を 2 つ重ね、を出すクラス |
| `washi-texture-sumi` | 和紙テクスチャの墨色版。暗い背景に明るい文字 |
| `font-display`、`font-body` | それぞれ明朝体、丸ゴシック体を明示的に当てるクラス |
| `radial-gradient` | 円形のグラデーション。中心から外に向かって色が変わる |

---

## 7-1. よく使う呪文に名前をつける

Tailwind には最初から `bg-red-500` や `p-4` のような便利な部品、ユーティリティがたくさんあります。ただ、このアプリ独自の表現、たとえば和紙の不均一な風合いは、毎回同じ Tailwind クラスの組み合わせを並べるのは面倒です。

そこで、よく使う呪文に自前の名前をつけて、Tailwind に登録することができます。それが `@layer utilities` の役割です。

### 料理レシピに例えると

| | 毎回呪文を書く | `@layer utilities` で登録 |
|---|---|---|
| 例え | 毎回、塩、コショウ、にんにく、醤油と書く | 定番タレと名前をつけておいて、タレと呼ぶ |
| 書き方 | `<div className="bg-[oklch(0.95 0.012 85)] bg-[radial-gradient(...)] ...">` | `<div className="washi-texture">` |
| 変更の影響 | 100 箇所に同じ呪文が散らばると、全部直す必要あり | 定義 1 箇所を直すだけで 100 箇所が変わる |

> この比喩が対応する範囲。繰り返し使う CSS をクラス名に凝縮して再利用する、という基本発想
>
> 対応しない範囲。複雑なロジック、条件分岐、状態管理はユーティリティでは扱えない。そういうのは React コンポーネントに任せる

---

## 7-2. 実際にやってみる。`globals.css` にユーティリティを追記

`src/app/globals.css` を開いてください。step06 で書いた `@layer base { ... }` の閉じ括弧の直後に、以下の `@layer utilities { ... }` ブロックを追記します。既存部分は消さない。

```css
@layer utilities {
  .font-display {
    font-family: var(--font-shippori), serif;
    /* --font-shippori は step05 で layout.tsx に載せた CSS 変数 */
  }
  .font-body {
    font-family: var(--font-zen-kaku), sans-serif;
  }

  .washi-texture {
    background-color: var(--washi-kinari);
    background-image:
      radial-gradient(circle at 15% 20%, oklch(0.93 0.013 80 / 0.5) 0%, transparent 40%),
      radial-gradient(circle at 85% 70%, oklch(0.90 0.010 78 / 0.4) 0%, transparent 45%);
  }

  .washi-texture-sumi {
    background-color: var(--washi-sumi);
    background-image:
      radial-gradient(circle at 10% 30%, oklch(0.22 0.012 60 / 0.8) 0%, transparent 50%),
      radial-gradient(circle at 80% 80%, oklch(0.18 0.010 60 / 0.6) 0%, transparent 55%);
    color: var(--washi-kinari);
  }
}
```

保存したら、dev サーバーが動いていればそのまま反映されます、HMR。もし動いていなければ `npm run dev` で起動してください。

---

## 7-3. このコードのポイント

### 7-3-1. `@layer utilities` と普通の `.class { ... }` の違い

普通の CSS では `.washi-texture { ... }` と書いても動きます。でも `@layer utilities` の中に入れると、Tailwind のレイヤー優先順に従うようになります。

Tailwind v4 のレイヤー順、下ほど優先度高はこう。

1. `base`、リセット、html、body、h1 などのデフォルト
2. `components`、再利用可能な部品
3. `utilities`、この step で足すもの

つまり `@layer utilities` に入れた自作クラスは、`@layer base` の h1 スタイルより後に評価されるので、他のクラスと衝突した時に優先される、という安全な場所です。

> 💡 なぜ優先されるが大事？
> `<h1 className="washi-texture">` と書いたとき、`h1` への base 設定、明朝体と `washi-texture` の設定が衝突しないように配慮されます。`@layer utilities` なら、意図した上書きが効きます。

### 7-3-2. `radial-gradient(circle at 15% 20%, ...)` の読み方

```css
radial-gradient(circle at 15% 20%, oklch(0.93 0.013 80 / 0.5) 0%, transparent 40%)
```

バラして読むとこう。

| 部分 | 意味 |
|---|---|
| `circle` | 円形のグラデーション。`ellipse`、楕円も可 |
| `at 15% 20%` | 円の中心を要素の左から 15%、上から 20% に置く |
| `oklch(0.93 0.013 80 / 0.5)` | 色は OKLCH の薄いクリーム色。末尾の `/ 0.5` は不透明度 50% |
| `0%` | その色を中心から 0% の距離、つまり中心から開始 |
| `transparent 40%` | 40% の距離で完全透明に消える |

つまり、左上に半透明の白い円がぼやっと広がり、端が透明になる、というグラデーションです。

### 7-3-3. なぜ `radial-gradient` を 2 つ重ねる？

```css
background-image:
  radial-gradient(circle at 15% 20%, oklch(0.93 0.013 80 / 0.5) 0%, transparent 40%),
  radial-gradient(circle at 85% 70%, oklch(0.90 0.010 78 / 0.4) 0%, transparent 45%);
```

カンマで区切って 2 つのグラデーションを重ねることで、和紙の光が当たる場所と影を暗示しています。

- 1 つ目は左上、15% と 20% に薄いクリーム色の円
- 2 つ目は右下、85% と 70% にもう少し濃いクリーム色の円

これで背景色の `--washi-kinari` の上に、不均一なムラが乗った本物の和紙っぽい見た目になります。

### 7-3-4. `washi-texture-sumi` は夜のシーン用

```css
.washi-texture-sumi {
  background-color: var(--washi-sumi);
  background-image: ...  /* 同じ手法で墨色のムラ */
  color: var(--washi-kinari);  /* ← 文字色も暗く反転 */
}
```

`washi-texture` は明るい生成り、`washi-texture-sumi` は暗い墨色。後者には `color: var(--washi-kinari)` も入っていて、文字色も生成り色に切り替わります。暗い背景に明るい字になります。

このクラスは step23 の暮セクションの結びや Footer で使います。

### 7-3-5. `font-display` と `font-body` の使い所

step06 で `@layer base` に、h1 から h6 は Shippori Mincho と書いたので、見出しは自動で明朝体になります。でも、`<span>` や `<p>` の中でここだけ明朝体、ここだけゴシックを明示したい場面があります。

```tsx
<span className="font-display text-6xl">間</span>
{/* font-display: 明朝体を明示 */}

<p className="font-body text-sm">サブテキスト（ゴシック）</p>
{/* font-body: 丸ゴシックを明示 */}
```

これで OK です。

---

## 7-4. 試しに呼び出してみる

`src/app/page.tsx` の `</main>` の直前あたりに、動作確認用のブロックを追加します。

```tsx
<div className="washi-texture p-10 my-8">
  {/*
    washi-texture: 和紙風の生成り背景
    p-10: パディング 40px
    my-8: 上下マージン 32px
  */}
  <p className="font-display text-2xl">和紙の背景、明朝体の文字</p>
  {/*
    font-display: 明朝体
    text-2xl: フォントサイズ 24px
  */}
  <p className="font-body text-sm text-muted-foreground mt-4">
    {/* font-body: 丸ゴシック、text-sm: 14px、text-muted-foreground: 薄文字色、mt-4: 上マージン 16px */}
    こっちは丸ゴシックのサブテキスト
  </p>
</div>
```

保存すると、生成り色のぼわっとしたムラ入り背景のブロックに、明朝体の大きな文字と、下に小さなゴシック体のサブテキストが表示されます。

`washi-texture-sumi` も試すなら別ブロックを足します。

```tsx
<div className="washi-texture-sumi p-10 my-8">
  <p className="font-display text-2xl">墨色の夜に、明朝体の白文字</p>
</div>
```

動作確認が済んだら、この試し置き `<div>` は消しても残しても OK です。

---

## 7-5. Q&A

### Q1. `@layer utilities` を使わずに普通の `.class { ... }` で書いたらダメ？

動きます。ただし、他のクラスと衝突したときに想定通り上書きされる保証がなくなります。

具体例として、`<h1 className="washi-texture">` と書いたとき、

- `@layer base` で `h1 { font-family: var(--font-shippori); }` が定義済み
- `washi-texture` をただの `.washi-texture { background-image: ... }` として書くと、h1 のデフォルトとの衝突解決が CSS のソース順や特異度、specificity に依存する

`@layer utilities` に入れると、ユーティリティは base より後で評価、という Tailwind レイヤーの順序ルールが効くので、期待通りに動きます。本教材を含め、多くの Tailwind プロジェクトがこの書き方を採用しています。

### Q2. `washi-texture` クラスを付けたのに背景が変わらない。どこを疑う？

順番に確認します。

1. `@layer utilities { ... }` の外に書いていないか。閉じ括弧 `}` の位置を確認。`@layer base { ... }` の外側、かつ `@layer utilities { ... }` の内側が正解
2. `globals.css` を保存したか。`Ctrl+S` 忘れ
3. dev サーバーが動いているか。HMR 反映のため
4. ブラウザのハードリロード、`Ctrl + F5`
5. `class` ではなく `className` を使っているか。JSX では `class` ではなく `className` が正しい

### Q3. `radial-gradient` の位置がずれる、または意図した場所に円が出ない

`circle at X% Y%` の `X%` と `Y%` は要素の左からと上からの位置です。

- `circle at 15% 20%` は要素の左 15%、上 20% に中心
- `circle at 85% 70%` は要素の右 15%、下 30% に中心。15 と 85 を足すと 100、20 と 80 を足すと 100 のため

意図した場所に出ない場合、要素のサイズを確認してください。`p-10` などのパディングがあると、背景は padding 含む全体に描画されます。box-sizing が border-box の挙動です。`background-clip: content-box` を足すと padding を除外できますが、本教材では不要。

### Q4. Firefox と Chrome で `radial-gradient` の見え方が違う？

現代のブラウザではほぼ同じです。OKLCH の色が正しく解釈されていれば、Firefox、Chrome、Edge、Safari で同一の見た目になります。

ただし次のケースでは違いが出ます。

- 古い Safari、15.3 以下は `oklch()` 非対応。色が出ない、または黒になる
- 古い Firefox、112 以下は `oklch()` 非対応

本教材は Chrome や Edge 111 以降、Safari 16.4 以降、Firefox 113 以降を前提としています。2026 年現在はほぼ全ユーザーが対応済みのバージョン。

ブラウザ差でわずかに色が違って見えるケースは、モニターのカラープロファイル、sRGB や P3 ディスプレイなどの影響が大きいです。これは CSS 側では制御しきれない領域。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `globals.css` の `@layer base { ... }` の直後に `@layer utilities { ... }` ブロックが追記されている
- [ ] `@layer utilities` の中に `.font-display`、`.font-body`、`.washi-texture`、`.washi-texture-sumi` の 4 クラスがある
- [ ] 試し置きの `<div className="washi-texture">` が、和紙風の背景と明朝体で描画される
- [ ] DevTools Console にエラーが出ない

</details>

---

## よくあるつまずき

### `washi-texture` を付けても何も変わらない

Q2 を参照してください。`@layer utilities { ... }` の内側に書かれているかを確認。

### 背景色が意図した生成り色ではなく白っぽい灰色に見える

`:root` の `--washi-kinari` が step06 で正しく定義されているか確認してください。`oklch(0.95 0.012 85)` が本来の値。DevTools で `<body>` の computed を見ると `lab(94.2476 ...)` あたりが出れば OK。

### Tailwind の既存クラス、`p-4` や `text-3xl` と一緒に使うと効かない

通常は両立するはずです。もし片方しか効かない場合、ソース順を確認してください。Tailwind 本体の `@import "tailwindcss"` が `@layer utilities { ... }` より前にあるか。

### `oklch()` が認識されず背景色が黒、または白になる

古いブラウザです。Chrome や Edge 111 以降、Safari 16.4 以降、Firefox 113 以降にアップデートしてください。

---

## 次のステップへ

和紙の背景と明朝体、ゴシックの切り替えができるようになりました。次の step08 では、同じ `@layer utilities` ブロックに Hero セクション専用のユーティリティ、`hero-viewport`、`hero-scrim`、`hero-image-treatment` など、と区切り線、`ink-rule` と `shu-rule`、縦書き、`vertical-ja`、アニメーション宣言、`animate-*` 系を追加します。

次は [step08 Hero と仕草のユーティリティを足す](./step08.md) へ。
