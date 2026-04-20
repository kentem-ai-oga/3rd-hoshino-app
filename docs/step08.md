# step08 Hero と仕草のユーティリティを足す

> ゴール。Hero セクション向けの `hero-viewport`、`hero-scrim`、`hero-image-treatment`、装飾線の `ink-rule` と `shu-rule`、縦書きの `vertical-ja`、アニメーションクラス名の `animate-*` 系をまとめて追加する。

> 前提条件。step07 まで完了。`@layer utilities` に `font-display` など 4 クラスが入っている。

step07 で和紙の背景クラスができました。このアプリには他にも Hero セクション専用のサイズ、暗い膜、画像フィルタ、アクセント線、アニメーションの命令など、独自の振る舞いがあります。この step では、それらを一気にユーティリティ化します。

ただし注意があります。`animate-*` クラスは、このアニメーションで動け、という命令ですが、肝心の keyframe、つまり具体的な動きの定義は次の step09 で作ります。この step は使う側の宣言だけを用意する役割です。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `hero-viewport` | Hero セクションの高さを決めるサイズクラス、`88svh` 基準 |
| `hero-scrim` | Hero 画像の上に被せる暗い膜。文字を読みやすくする |
| `hero-image-treatment` | Hero 画像を少し落ち着かせるフィルタ、saturate、contrast、brightness |
| `vertical-ja` | 日本語の縦書き。MD+ の画面サイズだけで有効化 |
| `ink-rule`、`shu-rule` | 両端がフワッと消える 1px の区切り線。墨色と朱色 |
| `svh` | Small Viewport Height。モバイルのアドレスバーを含む安定した画面高 |
| `animate-*` | アニメーションの命令を出すクラス。実体の keyframe は step09 で |
| `writing-mode` | 文字の書字方向を決める CSS プロパティ |

---

## 8-1. 舞台装置と演出家を並べる

step07 で背景、和紙テクスチャは用意しました。ここからはアプリの舞台装置と演出を足していきます。

- 舞台装置系は `hero-viewport`、舞台の広さ、`hero-scrim`、暗幕、`hero-image-treatment`、照明フィルタ
- 装飾系は `ink-rule` と `shu-rule`、紙面の区切り、`vertical-ja`、縦書き
- 演出家系は `animate-*`、動け、の命令

舞台の例えで整理します。

| | 舞台のパーツ | このアプリ |
|---|---|---|
| 大道具 | 背景セット、床 | `washi-texture`、step07 |
| 舞台サイズ | 間口と奥行 | `hero-viewport` |
| 暗幕 | スポットライトを浮き上がらせる影 | `hero-scrim` |
| 照明フィルタ | ウォームに、クールに | `hero-image-treatment` |
| 舞台小物 | 屏風、掛け軸、墨絵 | `ink-rule`、`shu-rule`、`vertical-ja` |
| 演出家の指示 | 役者、動け | `animate-*`、中身は step09 |

> この比喩が対応する範囲。1 つのクラスは 1 つの責務だけを持つ、というユーティリティの設計思想
>
> 対応しない範囲。実際の舞台とは違い、CSS ユーティリティは重ねて使える。1 つの要素に 10 個のクラスを当てても OK

---

## 8-2. 実際にやってみる。`@layer utilities` に追記

step07 で作った `@layer utilities { ... }` ブロックの中、既存の 4 クラスの下に以下を追加します。既存部分は消さない。

```css
/* step07 の 4 クラスの続き、同じ @layer utilities の中に書く */

.vertical-ja {
  writing-mode: horizontal-tb;
}
@media (min-width: 768px) {
  .vertical-ja {
    writing-mode: vertical-rl;
  }
}

.ink-rule {
  background-image: linear-gradient(to right, transparent, var(--washi-sumi-sub) 20%, var(--washi-sumi-sub) 80%, transparent);
  height: 1px;
}
.shu-rule {
  background-image: linear-gradient(to right, transparent, var(--washi-shu) 30%, var(--washi-shu) 70%, transparent);
  height: 1px;
}

.animate-veil-inkling {
  animation: veil-inkling 1.2s ease-out forwards;
}
.animate-veil-fade {
  animation: veil-fade 1.1s ease-in forwards;
}
.animate-hero-ken-burns {
  animation: hero-ken-burns 14s cubic-bezier(0.2, 0, 0.2, 1) both;
  transform-origin: 50% 55%;
  will-change: transform;
}

.hero-viewport {
  height: 88svh;
  min-height: 640px;
}
@media (min-width: 768px) {
  .hero-viewport {
    min-height: 720px;
  }
}

.hero-scrim {
  background-image:
    linear-gradient(
      to top,
      oklch(0.13 0.008 60 / 0.55) 0%,
      oklch(0.13 0.008 60 / 0.25) 35%,
      oklch(0.13 0.008 60 / 0.05) 60%,
      transparent 85%
    ),
    linear-gradient(
      to right,
      oklch(0.13 0.008 60 / 0.25) 0%,
      transparent 45%
    );
}

.hero-image-treatment {
  filter: saturate(0.92) contrast(1.02) brightness(0.97);
}

.washi-shimmer {
  background-image: linear-gradient(
    100deg,
    var(--washi-kasumi) 0%,
    var(--washi-kasumi-sub) 45%,
    var(--washi-kasumi) 90%
  );
  background-size: 220% 100%;
  animation: washi-shimmer 2.8s ease-in-out infinite;
}
.washi-shimmer-sumi {
  background-image: linear-gradient(
    100deg,
    oklch(0.22 0.012 60 / 0.35) 0%,
    oklch(0.28 0.012 60 / 0.45) 45%,
    oklch(0.22 0.012 60 / 0.35) 90%
  );
  background-size: 220% 100%;
  animation: washi-shimmer 2.8s ease-in-out infinite;
}

.ink-brush-stroke {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: ink-brush-draw 1.8s ease-in-out infinite;
}

.animate-card-dissolve {
  animation: card-dissolve 600ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
  pointer-events: none;
}
.animate-solve-float {
  animation: solve-float 600ms cubic-bezier(0.2, 0, 0, 1) forwards;
}
.animate-celebration-backdrop {
  animation: celebration-backdrop 2400ms ease-in-out forwards;
}
.animate-celebration-line {
  animation: celebration-line 2400ms ease-in-out forwards;
}
```

保存してください。まだ `@keyframes veil-inkling` などの実体は定義していないので、dev server のコンソールに `Unknown at-rule` などのエラーが出る可能性があります。気にせず進めてください。step09 で keyframe を定義すればエラーは消えます。

> 💡 なぜ順序を、使う側から定義、の逆にする？
> 本来なら先に `@keyframes` を定義してから `animate-*` クラスで使う方が自然です。でも、本教材では 1 step あたりの認知負荷を均等化するため、ユーティリティクラスを全部この step で書き切り、keyframe 群を次 step にまとめています。CSS の評価順では `@keyframes` がどこにあっても問題なく解決されるので、動作上は同じです。

---

## 8-3. このコードのポイント

### 8-3-1. `.vertical-ja`、日本語の縦書き

```css
.vertical-ja {
  writing-mode: horizontal-tb;
}
@media (min-width: 768px) {
  .vertical-ja {
    writing-mode: vertical-rl;
  }
}
```

`writing-mode` は文字の進む方向を決める CSS プロパティです。

- `horizontal-tb` は通常の横書き。左から右、上から下。これがデフォルト
- `vertical-rl` は縦書きで、行は右から左へ進む。和書の伝統的スタイル

モバイル、768px 未満では横書き、MD+、768px 以上では縦書きに自動切り替えされます。理由はスマホで縦書きにすると 1 行が画面から溢れるため。大画面だけで有効化します。

使用例、step21 の間セクションで登場予定です。

```tsx
<p className="vertical-ja">町を歩くこと、そこに泊まること。</p>
```

### 8-3-2. `.ink-rule` と `.shu-rule`、和装の 1px 線

```css
.ink-rule {
  background-image: linear-gradient(to right, transparent, var(--washi-sumi-sub) 20%, var(--washi-sumi-sub) 80%, transparent);
  height: 1px;
}
```

通常の `<hr>` や `border` だと両端まで線が伸び切るのに対し、和装では両端がフワッと消えるのが美しい。

`linear-gradient` を使って次のようにします。

| 位置 | 色 | 効果 |
|---|---|---|
| 0% | `transparent` | 左端は透明 |
| 20% | `--washi-sumi-sub` | ここから墨色 |
| 80% | `--washi-sumi-sub` | ここまで墨色 |
| 100% | `transparent` | 右端は透明 |

これで両端 20% がフェードで消える 1px の横線ができます。`shu-rule` は朱色版で、0% から 30% で色始まり、70% から 100% で色終わり、としています。

使用例はこう。

```tsx
<div className="ink-rule w-40" />
{/* w-40: 幅 160px（10rem） */}
```

### 8-3-3. `.hero-viewport`、Hero の高さ

```css
.hero-viewport {
  height: 88svh;
  min-height: 640px;
}
@media (min-width: 768px) {
  .hero-viewport {
    min-height: 720px;
  }
}
```

- `88svh` は画面高の 88%。`svh` は Small Viewport Height で、モバイルのアドレスバーを考慮した安定値
- `min-height: 640px` で画面が小さくても最低 640px 確保
- MD+ で `min-height: 720px`。大きい画面ではより広く

`svh` と `vh` の違いはこう。

| | `vh` | `svh` |
|---|---|---|
| 意味 | 従来の viewport 高さ | アドレスバー展開時の、小さい方の viewport |
| iOS Safari の問題 | アドレスバーが閉じると画面が急に長くなってガタつく | アドレスバーの状態に関わらず安定 |

モバイルのアドレスバー挙動に悩まされないための新しい単位で、Chrome 108 以降、Safari 15.4 以降で利用可能です。

### 8-3-4. `.hero-scrim`、Hero 画像の上に被せる暗幕

```css
.hero-scrim {
  background-image:
    linear-gradient(to top, /* 下端から上へ墨色グラデ */ ...),
    linear-gradient(to right, /* 左端から右へ墨色グラデ */ ...);
}
```

2 つの `linear-gradient` を重ねて、Hero 画像の左下を特に暗くします。これで次の 2 つが実現します。

- 下端の白い文字、見出しが読みやすくなる
- 左下の CTA ボタンが目立つ

scrim は舞台用語で薄い幕。日本語だと暗幕が近い。Hero で画像の上に大きな文字を載せるときの定番技術です。

### 8-3-5. `.hero-image-treatment`、画像フィルタ

```css
.hero-image-treatment {
  filter: saturate(0.92) contrast(1.02) brightness(0.97);
}
```

Hero の背景画像を次のように調整します。

- 彩度 92%、派手さを少し落とす
- コントラスト 102%、締める
- 明度 97%、ほんの少し暗く

派手な旅行写真でも、これを通すと和モダンな落ち着いた印象に統一されます。

### 8-3-6. `.animate-*` 系、命令だけ

```css
.animate-veil-inkling {
  animation: veil-inkling 1.2s ease-out forwards;
}
```

`animation` プロパティは 4 つの要素の組み合わせです。

| 要素 | 意味 |
|---|---|
| `veil-inkling` | 使う `@keyframes` の名前。step09 で定義予定 |
| `1.2s` | 再生時間、1.2 秒 |
| `ease-out` | 緩急カーブ、最初早く、後半ゆっくり |
| `forwards` | 終わったら最終状態を保つ、戻らない |

つまりこのクラスは、veil-inkling というアニメを 1.2 秒、ease-out で再生、終わったら止まる、という命令です。何を動かすか、keyframe の中身は step09 で決めます。

### 8-3-7. `.washi-shimmer`、スケルトン用のキラキラ

```css
.washi-shimmer {
  background-image: linear-gradient(100deg, ...);
  background-size: 220% 100%;
  animation: washi-shimmer 2.8s ease-in-out infinite;
}
```

- `linear-gradient(100deg, ...)` は左下から右上へわずかに傾いたグラデ
- `background-size: 220% 100%` は背景画像を幅 220% に拡大、画面より大きい
- `animation: infinite` は無限ループで流れ続ける

これはデータ読み込み中のスケルトン UI に使う待機中のキラキラです。`washi-shimmer-sumi` は墨色版。

---

## 8-4. Q&A

### Q1. `svh` と `vh` の違いが分かりにくい。本当に使う必要ある？

モバイル Safari で開発するなら使った方がいいです。理由はこう。

- iOS Safari は、アドレスバーがスクロールで消えたり出たりする
- `100vh` を指定すると、アドレスバー表示時の高さを基準にするので、アドレスバーが消えた瞬間に要素が急に伸びて画面がガタつく
- `svh` はアドレスバーがある状態の画面高で常に安定

PC だけ、または Android だけで開発するなら `vh` でも問題ありません。本教材は iOS ユーザーも想定するので `svh` を採用しています。

### Q2. `animate-veil-inkling` を要素に付けたけど動かない

正常です。この step では `@keyframes veil-inkling` の中身をまだ定義していません。step09 で定義すると動き出します。

もし step09 完了後に動かない場合は次を確認してください。

- keyframe 名のスペルを確認。`veil-inkling` や `veil-fade` など
- `animation` 省略記法を直接書いていないか確認
- `prefers-reduced-motion: reduce` が効いている、step09 で追加する部分、場合、OS のアクセシビリティ設定を確認

### Q3. `vertical-ja` を `<input>` や `<select>` に付けても縦書きにならない

`writing-mode` はテキストを含む一部の要素にしか効きません。`<input>` や `<select>` はブラウザのネイティブ UI なので、`writing-mode` を付けても無視されることがあります。ブラウザによって異なります。

確実に縦書きにしたいなら `<p>`、`<span>`、`<div>` に付けてください。フォーム要素を縦書きにしたいなら、`<textarea>` なら効きますが UX は悪いです。

### Q4. Safari でグラデの端がくっきり出る、Chrome ではフワッと消えるのに

ブラウザのグラデ補間アルゴリズムの差です。とくに透明色 `transparent` を両端に入れる場合、Safari は透明な黒として補間するため、グラデの端に黒っぽい帯が見える時があります。

Chrome は各色成分を独立に補間するので、`transparent` でも綺麗に消えます。

回避策は、`transparent` の代わりに、同じ色相で alpha=0 を使うこと。

```css
/* Safari でもっと綺麗に消したい場合 */
linear-gradient(to right, oklch(0.22 0.012 60 / 0), oklch(0.22 0.012 60 / 1) 20%, ...)
```

本教材ではそこまでの違いは気にせず、`transparent` のままでいきます。Safari でも十分美しい見た目になります。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `@layer utilities` に 16 個以上のクラスが追加された。`vertical-ja`、`ink-rule`、`shu-rule`、`hero-viewport`、`hero-scrim`、`hero-image-treatment`、`washi-shimmer`、`washi-shimmer-sumi`、`ink-brush-stroke`、`animate-*` 6 個
- [ ] DevTools Elements で `<div className="ink-rule w-40">` を選ぶと、`background-image: linear-gradient(...)` と `height: 1px` が Computed に出る
- [ ] `hero-viewport` を付けた要素が、画面高の 88% の高さになる
- [ ] `animate-veil-inkling` を付けた要素はまだ動かない。step09 で動くようになる

</details>

---

## よくあるつまずき

### dev サーバーに `@keyframes "veil-inkling" is not defined` 風のワーニング

step09 で keyframe を定義すれば消えます。今は無視して OK。

### `hero-viewport` のクラスを付けても高さが変わらない

親要素に `height: ...` が指定されていて、子の `height: 88svh` が無視されているかも。または `svh` 単位をサポートしないブラウザ、Chrome 107 以下。ブラウザのバージョンを確認してください。

### `hero-scrim` で画像が真っ暗になる

`hero-scrim` は単独で使うと黒いグラデが全面を覆います。画像の上に重ねるのが正しい使い方です。step20、Hero 実装で実際の使い所が出てきます。

### `animate-celebration-*` が 2400ms も続く

仕様です。step52、予約完了モーダルで使う演出で、ユーザーに予約できた感を与えるために 2.4 秒続きます。

---

## 次のステップへ

ユーティリティの宣言側は揃いました。次の step09 では、`animate-*` 系が参照する `@keyframes` を 9 個まとめて定義します。さらに、動きを控えめに好むユーザー向けの `prefers-reduced-motion: reduce` 対応も入れて、アクセシビリティの観点を仕込みます。

次は [step09 CSS keyframes でアニメーションを定義](./step09.md) へ。
