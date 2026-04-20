# step09 CSS keyframes でアニメーションを定義

> ゴール。9 個の `@keyframes` が `globals.css` に定義され、step08 で宣言した `animate-*` クラスが実際に動くようになる。加えて動きを控えめにを選んだユーザーのための `prefers-reduced-motion` 対応を入れる。

> 前提条件。step08 まで完了。`@layer utilities` に `animate-veil-inkling` などの宣言が入っている。

step08 で踊れという命令、`animate-*` は用意しました。この step では、その命令に応じた具体的な動きを `@keyframes` として定義します。

もう 1 つ、アクセシビリティの配慮として `prefers-reduced-motion` も足します。OS 設定で動きを減らすを選んだユーザーには、すべての `animate-*` を無効化する対応です。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `@keyframes` | CSS アニメーションのタイムライン。0%、50%、100% のそれぞれでプロパティをどうするか書く |
| `animation` プロパティ | 誰が、何秒で、どの keyframe を使うかの宣言。step08 で書いた |
| `prefers-reduced-motion` | OS やブラウザ設定で動きを減らすを選んだユーザーを検出するメディアクエリ |
| `forwards` | アニメーション終了後、最終状態を保つフラグ |
| `transform`、`opacity`、`filter` | アニメーションでよく変化させるプロパティ |

---

## 9-1. 踊り方のレシピを書く

step08 で書いた `animate-veil-inkling` は踊れという指示でした。実際にどう踊るかは `@keyframes` で書きます。

料理に例えると。

| | step08 の `animate-*` | step09 の `@keyframes` |
|---|---|---|
| 例え | 料理を作れ、の指示 | 具体的なレシピ。塩少々、火加減中火、5 分 |
| 役割 | アニメの起動 | アニメの内容 |
| 両方必要 | ✓ | ✓ |

> この比喩が対応する範囲。動きの起動と内容の分離。`animation` と `@keyframes` の分業
>
> 対応しない範囲。起動と内容を別々に書くのが常にベスト、とは限らない。軽微なフェードなら `transition` 1 行で済む場合も多い。本教材は複数の `animate-*` を複数の要素から呼ぶため、分離している

### CSS アニメーションの仕組み

```css
/* 1. タイムライン定義 */
@keyframes fade-in {
  0%   { opacity: 0; }
  100% { opacity: 1; }
}

/* 2. どの要素にどう適用するか */
.my-box {
  animation: fade-in 1s ease-in forwards;
}
```

この step ではタイムライン 9 個をまとめて書きます。

---

## 9-2. 実際にやってみる。9 個の `@keyframes` を追加

`src/app/globals.css` を開いて、step08 で書いた `@layer utilities { ... }` の閉じ括弧の後に、以下をまとめて追加します。

```css
@keyframes veil-inkling {
  0%   { opacity: 0; transform: scale(0.1); }
  30%  { opacity: 0.55; transform: scale(0.55); }
  100% { opacity: 0.85; transform: scale(1.25); }
}

@keyframes veil-fade {
  0%   { opacity: 1; transform: translateY(0) rotate(0deg); }
  60%  { opacity: 0.6; transform: translateY(-2%) rotate(-0.4deg); }
  100% { opacity: 0; transform: translateY(-6%) rotate(-1.2deg); }
}

@keyframes hero-ken-burns {
  0%   { transform: scale(1.06) translate3d(0, 0, 0); }
  100% { transform: scale(1) translate3d(-0.8%, 0.4%, 0); }
}

@keyframes washi-shimmer {
  0%, 100% { background-position: 0% 50%; }
  50%      { background-position: 100% 50%; }
}

@keyframes ink-brush-draw {
  0%   { stroke-dashoffset: 100; opacity: 0.2; }
  40%  { opacity: 0.95; }
  50%  { stroke-dashoffset: 0; opacity: 1; }
  60%  { opacity: 0.9; }
  100% { stroke-dashoffset: -100; opacity: 0.2; }
}

@keyframes card-dissolve {
  0%   { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); filter: blur(0); }
  40%  { opacity: 0.75; transform: translate3d(-1.5%, 0.3%, 0) rotate(-0.8deg); }
  100% { opacity: 0; transform: translate3d(6%, -1.2%, 0) rotate(-2deg); filter: blur(2px); }
}

@keyframes solve-float {
  0%   { opacity: 0; transform: translate3d(-50%, -40%, 0) scale(0.8); }
  30%  { opacity: 1; transform: translate3d(-50%, -50%, 0) scale(1); }
  100% { opacity: 0; transform: translate3d(-50%, -70%, 0) scale(1.05); }
}

@keyframes celebration-backdrop {
  0%   { opacity: 0; }
  15%  { opacity: 1; }
  78%  { opacity: 1; }
  100% { opacity: 0; }
}

@keyframes celebration-line {
  0%   { transform: scaleX(0); }
  40%  { transform: scaleX(1); }
  78%  { transform: scaleX(1); }
  100% { transform: scaleX(0); }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  .animate-veil-inkling,
  .animate-veil-fade,
  .animate-hero-ken-burns,
  .washi-shimmer,
  .washi-shimmer-sumi,
  .ink-brush-stroke,
  .animate-card-dissolve,
  .animate-solve-float,
  .animate-celebration-backdrop,
  .animate-celebration-line {
    animation: none;
    transition: none;
  }
}
```

保存してください。これで step08 で宣言した `animate-*` クラスが実際に動くようになります。

---

## 9-3. このコードのポイント。9 個の keyframe を整理する

全 9 個を用途別にグループ分けして覚えましょう。

### 9-3-1. スプラッシュ系、PaperVeil

| keyframe | 用途 | 再生時間 |
|---|---|---|
| `veil-inkling` | 墨一滴が広がる。scale 0.1 から 1.25 | 1.2 秒 |
| `veil-fade` | 和紙が上に流れて消える | 1.1 秒 |

初回訪問時のスプラッシュ画面で朱の印が広がって消える演出。step12 から 13 で実際に使います。

### 9-3-2. Hero 系

| keyframe | 用途 | 再生時間 |
|---|---|---|
| `hero-ken-burns` | Hero 画像がゆっくりズームインしながらパン | 14 秒 |

Ken Burns 効果はドキュメンタリー映画で使われる手法で、静止画をゆっくりズームとパンで動画っぽく見せる技術。14 秒かけて `scale(1.06)` から `scale(1)` とゆっくり引いていきます。step20、Hero 実装で使用します。

### 9-3-3. シマー系、ローディング中

| keyframe | 用途 | 再生時間 |
|---|---|---|
| `washi-shimmer` | 背景位置が左右に揺れる。2 つのクラスの `washi-shimmer` と `washi-shimmer-sumi` で共有 | 2.8 秒ループ |

データ読み込み中のスケルトン UI で使う待機中のキラキラ。`background-position` が 0%、100%、0% と往復します。

### 9-3-4. SVG ストローク系、毛筆ローダー

| keyframe | 用途 | 再生時間 |
|---|---|---|
| `ink-brush-draw` | SVG のパスが毛筆で描き出されたり消えたり | 1.8 秒ループ |

`stroke-dasharray` と `stroke-dashoffset` をアニメ化することで、線が描かれていくアニメを作れます。step16、InkBrushLoader で使用。

### 9-3-5. 予約キャンセル系

| keyframe | 用途 | 再生時間 |
|---|---|---|
| `card-dissolve` | 予約カードが blur と透明化して消える | 600ms |
| `solve-float` | 解の印が浮かび上がって消える | 600ms |

step55、予約キャンセルで使う演出。カードが消えていくのと解の朱印が浮くの 2 段階です。

### 9-3-6. 予約完了系

| keyframe | 用途 | 再生時間 |
|---|---|---|
| `celebration-backdrop` | 画面全体がうっすら暗くなってから戻る | 2.4 秒 |
| `celebration-line` | 朱色の横線が伸びてから縮む | 2.4 秒 |

step52、ReservationCelebration の予約完了モーダルで使用。2.4 秒という長めの演出で予約が成立した感を出します。

---

## 9-4. `prefers-reduced-motion` でアクセシビリティ対応

`@media (prefers-reduced-motion: reduce) { ... }` は、ユーザーが OS 設定で視覚的な動きを減らすを選んだときに発動するメディアクエリです。

### 対象ユーザー

- 乗り物酔いしやすいユーザー
- 前庭障害のあるユーザー、動きで気分が悪くなる
- 光過敏性のあるユーザー
- 集中力を乱されたくないユーザー、注意欠陥など

### 設定場所

- macOS ではシステム環境設定からアクセシビリティ、ディスプレイ、視差効果を減らす
- iOS では設定からアクセシビリティ、動作、視差効果を減らす
- Windows では設定からアクセシビリティ、視覚効果、アニメーションエフェクトをオフ
- Android では設定からユーザー補助、アニメーションを削除

これがオンになっているユーザーには、CSS の以下が効いて、すべてのアニメーションが止まります。

```css
@media (prefers-reduced-motion: reduce) {
  .animate-xxx { animation: none; transition: none; }
}
```

本教材ではこの対応を入れるのが当たり前の選択です。

### 注意、`html { scroll-behavior: auto; }` も入れる

```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  ...
}
```

step06 で `html { scroll-behavior: smooth; }` を書いた分も、ここで無効化します。ページ内リンクを瞬間ジャンプに戻すのが親切です。

---

## 9-5. 動かしてみよう

dev サーバーをリロードして http://localhost:3000 を見ると、step08 で作った試し置き `<div className="washi-texture">` の周辺には動きはありません。`animate-*` を付けてないから。動きを確認するには、次のどれかを試してみてください。

### 動作確認、任意

試しに `<h1>` に `animate-veil-inkling` を足してみます。

```tsx
<h1 className="text-3xl font-bold animate-veil-inkling">
  こんにちは、民泊アプリ
</h1>
```

保存すると、ページロード時に見出しが一瞬で拡大しながらフェードインします。確認したら元に戻してください。step20 の Hero 実装で本格的に使います。

### DevTools で keyframe を確認

F12、Elements タブから適当な要素を選択、Styles タブの横にある `::before ::after …animation` セクション、Chrome の場合、で keyframe 内容が確認できます。

### `prefers-reduced-motion` の動作確認

Chrome DevTools の Rendering タブから `Emulate CSS media feature prefers-reduced-motion` を `reduce` に選択。動きが全部止まることを確認できます。

---

## 9-6. Q&A

### Q1. 9 個も keyframe があるけど、共通化できる？

できるけど、しない方が読みやすいです。例えば `veil-inkling` と `veil-fade` は似ているけど用途、スプラッシュの出現と退場、が違うので、別 keyframe にする方が後で見て意図が分かる。

共通化で節約できるのはファイルサイズ、数 KB だけで、保守性は落ちます。9 個を並べておく方が、後で、あの予約完了の線はこれか、と探しやすい。

`washi-shimmer` だけは、`washi-shimmer` と `washi-shimmer-sumi` の 2 ユーティリティから同じ keyframe を参照しています。これは明度違いの同じ演出だから共有しているパターン。意味が同じなら共有、違うなら分離が原則です。

### Q2. アニメが始まらない、または途中で止まる

順番に確認します。

1. keyframe 名の typo。`animation: veil-inkking` のように綴りミスすると無視される。エラーも出ない
2. `animation-fill-mode` 忘れ。step08 で `forwards` を付けた `animate-*` は終了後に最終状態を保ちますが、付け忘れると元の状態に戻るように見える
3. `prefers-reduced-motion: reduce` が効いている。OS 設定を確認
4. 親要素に `display: none`。アニメは効かない

### Q3. `animation-iteration-count` を足したい場面、ループさせたり、させなかったり

step08 の `animation` 省略記法の中に iteration count も入れられます。

```css
.animate-xxx {
  animation: keyframe-name 1s ease-in-out 0s 3 forwards;
  /*                              ↑ ↑
                       delay ここ  回数 3 回 */
}
```

もしくは分けて書きます。

```css
.animate-xxx {
  animation: keyframe-name 1s ease-in-out forwards;
  animation-iteration-count: infinite;
}
```

`washi-shimmer` は `infinite` を省略記法の中で指定しています。

### Q4. Chrome と Safari で `animation-fill-mode: forwards` の挙動差

基本的には同じ動作です。ごく稀に、アニメの最終 keyframe と普段のスタイル、`:hover` などが衝突したときの扱いが違うことがあります。

回避策は、アニメの最終状態と、それ以後の静的なスタイルを別々に書くこと。

```css
.my-box {
  opacity: 1;
  /* アニメ前 + アニメ後の最終状態、両方に適用される */
}
.animate-xxx {
  animation: fade-in 1s forwards;
}
```

本教材ではこの種の衝突は発生しないので気にしなくて OK。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `globals.css` の末尾に 9 個の `@keyframes` が書かれている
- [ ] `@media (prefers-reduced-motion: reduce) { ... }` ブロックで 10 個の `animate-*`、`washi-shimmer` 系、`ink-brush-stroke` が `animation: none` にされている
- [ ] 試しに `<h1 className="animate-veil-inkling">` を付けると、ロード時に拡大フェードインする
- [ ] DevTools の Rendering タブで `prefers-reduced-motion: reduce` を有効にすると動きが全部止まる

</details>

---

## よくあるつまずき

### dev server に `Unknown keyframe name` は出ない

CSS では keyframe 名が解決できなくても警告しません。動かなければ keyframe を書き忘れたと疑うのが最短。

### アニメが 1 回だけしか再生されない

`animation-iteration-count: infinite` を付けるか、`animation` 省略記法の中に `infinite` を入れます。`washi-shimmer` の書き方を参考に。

### reduce-motion で止めたのに Hero 画像がジワジワ動く

`.animate-hero-ken-burns` セレクタが `prefers-reduced-motion` ブロックに含まれているかチェックしてください。

### iOS Safari で `animation` が効かない要素がある

一部の要素、特に `position: fixed` と `transform` の組み合わせで iOS Safari が意図しない描画をすることがあります。`will-change: transform` を付けると改善する場合があります。

---

## 次のステップへ

アニメの下地はすべて揃いました。次の step10 では視点を変え、アプリ全体の定数、URL ルート、カテゴリ一覧を `src/constants/index.ts` に集約します。文字列をハードコードしない、マジックナンバーを避けるという本教材の規約の土台づくりです。

次は [step10 定数を一か所に集める、ROUTES と CATEGORIES](./step10.md) へ。
