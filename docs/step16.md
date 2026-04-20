# step16 InkStamp の押印演出と InkBrushLoader、Phase B 完成

> ゴール。朱色の印章風 SVG、`<InkStamp label="結" />`、が押印演出で登場する。細い毛筆線がサラサラ描かれるローディング UI `<InkBrushLoader />` の 2 コンポーネントが作られる。

> 前提条件。step15 まで完了していて、GSAP インストール済み、SplitText が動作する状態。

Phase B の最終 step です。2 つのコンポーネントを一気に作ります。

- InkStamp。朱色の印章、「結」「解」などの漢字 1 文字、が、スケール 1.4 から 1 へ、回転 -8° から 0° へ、不透明度 0 から 1 への押印で登場
- InkBrushLoader。毛筆のような曲線がループで描かれては消えるローディング UI

どちらも step52、予約完了モーダル、と step55、キャンセル、で使います。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| SVG | ベクター形式の画像を XML で書ける HTML 要素 |
| `viewBox` | SVG の内部座標系を定める属性 |
| `back.out(1.6)` | GSAP のイージング。行き過ぎて戻るバネのような動き |
| `stroke-dasharray` と `stroke-dashoffset` | SVG のパスを破線として扱い、描画進捗を制御 |
| `pathLength` | SVG パスの仮想的な長さを正規化する属性 |
| `currentColor` | CSS の color プロパティを SVG から参照する値 |
| `role="status"` | ARIA 属性。動的更新領域として支援技術に通知 |

---

## 16-1. ハンコを押す瞬間と、毛筆の動き

### InkStamp、ハンコを押す

朱肉のハンコを紙に「ぺたっ」と押す瞬間。ハンコはこう動きます。

1. 少し大きめに見える、腕が紙に近づいている
2. 紙に触れた瞬間に本来の大きさと角度に戻る
3. 圧力がかかって一瞬行き過ぎて戻る、バネ現象

これを GSAP の `back.out(1.6)` イージングで再現。

### InkBrushLoader、毛筆で線を引く

毛筆で紙に細い横線を引く。筆先が動いて線が伸びていき、完成して、消えていく。これを次の組み合わせで作ります。

- SVG の `<path>` で曲線を定義
- CSS の `stroke-dasharray` と `stroke-dashoffset` で描画進捗を制御
- step09 で定義した `ink-brush-draw` keyframe でループ

> この比喩が対応する範囲。日常の動作、押印、毛筆、を JS や CSS の細かい制御で再現する
>
> 対応しない範囲。実際の朱肉の風合いや墨のかすれまでは再現しない。雰囲気だけで十分

### 1 step で 2 コンポーネントを作る理由

どちらも次の共通点があります。

- SVG を JSX で書く練習になる
- GSAP か CSS 1 つで完結する小さいコンポーネント
- step52 と step55 で同じ場面、予約完了、キャンセル、で使う

セットで覚えた方が効率的なので、1 step にまとめます。

---

## 16-2. 実際にやってみる。ink-stamp.tsx

`src/components/ink-stamp.tsx` を新規作成します。

```tsx
"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { ANIMATION_DURATION_MS } from "@/constants/theme";

type Props = {
  label: string;
  className?: string;
  delaySeconds?: number;
};

const MILLISECONDS_PER_SECOND = 1000;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const IMPRINT_SCALE_FROM = 1.4;
const IMPRINT_ROTATE_FROM = -8;

const InkStamp = ({ label, className = "", delaySeconds = 0 }: Props) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (prefersReduced) {
      gsap.set(el, { scale: 1, rotate: 0, opacity: 1 });
      return;
    }
    gsap.set(el, {
      scale: IMPRINT_SCALE_FROM,
      rotate: IMPRINT_ROTATE_FROM,
      opacity: 0,
    });
    gsap.to(el, {
      scale: 1,
      rotate: 0,
      opacity: 1,
      delay: delaySeconds,
      duration:
        ANIMATION_DURATION_MS.STAMP_IMPRINT / MILLISECONDS_PER_SECOND,
      ease: "back.out(1.6)",
    });
  }, [delaySeconds]);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`inline-flex items-center justify-center opacity-0 ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        className="h-16 w-16"
      >
        <rect
          x="6"
          y="6"
          width="88"
          height="88"
          fill="none"
          stroke="var(--washi-shu)"
          strokeWidth="5"
        />
        <text
          x="50%"
          y="58%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-shippori), serif"
          fontSize="48"
          fontWeight="700"
          fill="var(--washi-shu)"
        >
          {label}
        </text>
      </svg>
    </span>
  );
};

export default InkStamp;
```

---

## 16-3. このコードのポイント、InkStamp 側

### 16-3-1. back.out(1.6) の行き過ぎて戻る

```ts
ease: "back.out(1.6)",
```

GSAP のイージング関数の 1 つ。通常の ease-out が減速して停止するのに対し、back.out は次のように動きます。

```
位置: 0 → 100% → 103% → 98% → 100%、一度行き過ぎて戻る
```

数字 1.6 は行き過ぎの強さ、デフォルト 1.7、小さいほど控えめ。ハンコを押したとき一瞬強く押しすぎて戻る人間らしい動きを再現します。

### 16-3-2. scale: 1.4 と rotate: -8 の初期状態

```ts
gsap.set(el, {
  scale: 1.4,      // 1.4 倍に拡大
  rotate: -8,      // 左に 8 度傾き
  opacity: 0,      // 完全透明
});
```

ハンコを紙に当てる前の状態を再現します。

- 大きめに見える、腕が近い
- 少し傾いている、手の角度
- まだ紙に当たっていない、透明

そこから `gsap.to` で本来の姿、scale 1、rotate 0、opacity 1、に押印します。

### 16-3-3. SVG の viewBox と実描画サイズ

```tsx
<svg viewBox="0 0 100 100" className="h-16 w-16">
```

- `viewBox="0 0 100 100"` で SVG の内部座標系が 100 × 100
- `h-16 w-16` で実際のサイズは 64px × 64px、Tailwind の h-16 は 4rem

この分離により、viewBox の数値で rect や text の位置を書いて、表示サイズは自由という設計ができます。

### 16-3-4. rect と text の配置

```tsx
<rect x="6" y="6" width="88" height="88" fill="none" stroke="var(--washi-shu)" strokeWidth="5" />
```

- `x=6 y=6` は左上から 6 単位離れた位置
- `width=88 height=88` は幅と高さ 88 単位、100 から 6 を 2 回引いた値で端から均等
- `fill="none"` で塗りつぶしなし
- `stroke="var(--washi-shu)"` で線を朱色に、CSS 変数を SVG から参照できる
- `strokeWidth="5"` で線の太さ 5 単位

```tsx
<text x="50%" y="58%" textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-shippori), serif" fontSize="48">
  {label}
</text>
```

- `x="50%" y="58%"` で中央寄せ。y を 58% にして視覚重心を箱の中央に
- `textAnchor="middle"` で横中央寄せ。SVG の text-anchor は JSX では camelCase
- `dominantBaseline="middle"` でベースライン中央
- `fontFamily="var(--font-shippori), serif"` は step05 で読み込んだ明朝体

### 16-3-5. aria-hidden の理由

```tsx
<span ref={ref} aria-hidden ...>
```

InkStamp は装飾。隣接する見出し、たとえば「静けさに、送りました。」、がすでに意味を伝えているので、スクリーンリーダーには読ませない。`aria-hidden` で支援技術から完全に隠します。

### 16-3-6. 使い分けの基本

```tsx
<InkStamp label="結" delaySeconds={0.3} />  // 予約完了時
<InkStamp label="解" />                      // キャンセル時
```

- label は常に 1 文字前提。複数文字も動きますが、SVG の文字サイズではみ出します
- delaySeconds で他のアニメと同期、たとえばモーダル背景が出てから押印

---

## 16-4. 実際にやってみる。ink-brush-loader.tsx

`src/components/ink-brush-loader.tsx` を新規作成します。

```tsx
type Props = {
  className?: string;
  ariaLabel?: string;
};

const InkBrushLoader = ({ className = "", ariaLabel }: Props) => (
  <span
    role={ariaLabel ? "status" : undefined}
    aria-label={ariaLabel}
    className={`inline-flex items-center justify-center ${className}`}
  >
    <svg
      viewBox="0 0 100 20"
      xmlns="http://www.w3.org/2000/svg"
      className="h-3 w-20"
      aria-hidden
    >
      <path
        d="M 4 12 C 20 6, 38 16, 56 10 S 84 14, 96 8"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        pathLength={100}
        className="ink-brush-stroke"
      />
    </svg>
  </span>
);

export default InkBrushLoader;
```

---

## 16-5. このコードのポイント、InkBrushLoader 側

### 16-5-1. "use client" が不要

```tsx
// ファイル先頭に "use client" なし
type Props = { ... };
const InkBrushLoader = ({ ... }) => ( ... );
```

このコンポーネントは次の特徴を持ちます。

- useState や useEffect を使わない
- sessionStorage や window などブラウザ API を使わない
- ただの SVG と CSS アニメーションだけ

なので Server Component のままで OK。Client Component 化すると bundle size が大きくなるので、必要ない限り Server に保つのが原則です。

### 16-5-2. ariaLabel の条件付き role

```tsx
<span
  role={ariaLabel ? "status" : undefined}
  aria-label={ariaLabel}
>
```

- ariaLabel ありのとき、このローダーに「読み込み中…」などのラベルが付くので、`role="status"` でスクリーンリーダーに通知
- ariaLabel なしのとき、純粋な装飾なので、role も aria-label も付けない、重複通知を避ける

React では `{undefined}` を渡すと属性自体が出力されません。`{""}` だと空文字の属性が出るので微妙な差。

### 16-5-3. SVG の path d のベジェ曲線

```
d="M 4 12 C 20 6, 38 16, 56 10 S 84 14, 96 8"
```

バラして読むとこうなります。

| コマンド | 意味 |
|---|---|
| `M 4 12` | Move to、(4, 12) にペンを置く |
| `C 20 6, 38 16, 56 10` | Cubic bezier、制御点 1 が (20, 6)、制御点 2 が (38, 16)、終点が (56, 10) |
| `S 84 14, 96 8` | Smooth cubic、前の制御点の鏡像と新制御点 (84, 14)、終点 (96, 8) |

曲線を 2 つ繋げて、毛筆のうねりを作っています。

### 16-5-4. stroke="currentColor" の柔軟性

```tsx
<path stroke="currentColor" ...>
```

`currentColor` は親要素の CSS color プロパティを参照します。使用するときはこう書きます。

```tsx
<InkBrushLoader className="text-washi-shu" />
{/* text-washi-shu → color: var(--washi-shu) → currentColor が朱色 */}

<InkBrushLoader className="text-washi-sumi" />
{/* currentColor が墨色 */}
```

外から色を差し替えられる柔軟さ。SVG の基本テクニックです。

### 16-5-5. pathLength={100} の正規化

```tsx
<path pathLength={100} ...>
```

SVG の `<path>` には実際のピクセル長があります。このベジェ曲線は約 105 単位。`pathLength={100}` と宣言すると、仮想的な長さが 100 として扱われます。

これによって次のことが実現できます。

- `stroke-dasharray: 100` で破線の 1 セグメントの長さが path 全体
- `stroke-dashoffset: 100` で破線を完全にずらす、見えない
- `stroke-dashoffset: 0` で破線の位置が合う、完全表示

path の形を変えても animation 値を直す必要がない設計。

### 16-5-6. ink-brush-stroke クラスで動かす

path に付けた `className="ink-brush-stroke"`、step08 で定義済み、が以下の CSS を適用します。

```css
.ink-brush-stroke {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: ink-brush-draw 1.8s ease-in-out infinite;
}
```

そして `@keyframes ink-brush-draw`、step09、はこうです。

```css
@keyframes ink-brush-draw {
  0%   { stroke-dashoffset: 100; opacity: 0.2; }   /* 見えない */
  50%  { stroke-dashoffset: 0;   opacity: 1; }      /* 完成 */
  100% { stroke-dashoffset: -100; opacity: 0.2; }  /* 裏側に流れて消える */
}
```

これで描かれる、完成、消える、を 1.8 秒で繰り返します。

---

## 16-6. 両方を動作確認

`src/app/page.tsx` に動作確認用のブロックを追加します。

```tsx
import InkStamp from "@/components/ink-stamp";
import InkBrushLoader from "@/components/ink-brush-loader";
// 追加

export default function Home() {
  return (
    <div className="font-sans grid ...">
      <main className="flex flex-col gap-[32px] ...">
        <h1 className="text-4xl font-display">
          <SplitText delaySeconds={0.2}>静けさに、泊まる。</SplitText>
        </h1>
        <Button>shadcn ボタン</Button>
        <div className="flex items-center gap-6 p-4">
          <InkStamp label="結" delaySeconds={0.3} />
          <InkBrushLoader className="text-washi-shu" ariaLabel="読み込み中" />
        </div>
        {/* 以下、既存 */}
      </main>
    </div>
  );
}
```

### 観察ポイント

1. ページリロード
2. PaperVeil が消える
3. SplitText が 1 文字ずつ出現
4. InkStamp が 0.3 秒遅れで大きく傾いた状態から押印、`back.out(1.6)` で行き過ぎて戻る
5. InkBrushLoader が横に細い朱色の曲線を描いては消す、で無限ループ
6. DevTools で次を確認できる
   - InkStamp は `<svg>` に `<rect>` と `<text>` が 1 つずつ
   - InkBrushLoader は `<svg>` に `<path class="ink-brush-stroke">`、外側 `<span>` に `role="status" aria-label="読み込み中"`

---

## 16-7. Q&A

### Q1. なぜ InkBrushLoader は "use client" 不要で、InkStamp には要るのか

useState、useEffect、window、matchMedia などブラウザ API を使うかどうかで決まります。

| | InkStamp | InkBrushLoader |
|---|---|---|
| useState や useEffect | 使う | 使わない |
| matchMedia | 使う、prefers-reduced-motion 検出 | 使わない、CSS 側で対応 |
| gsap | 使う | 使わない |
| `"use client"` | 必須 | 不要 |

Server Component の方が bundle size が小さく、初期描画が早いので、必要ない限り Server に保ちます。

### Q2. InkStamp が透明のまま出てこない

原因の順に。

1. `gsap.to` が呼ばれていない。useEffect の依存配列や条件分岐を確認
2. `ref.current` が null。`<span ref={ref}>` になっているか確認
3. `back.out(1.6)` がタイポ。`back.out(1,6)`、カンマ、ではエラー

### Q3. pathLength で TypeScript エラー

`pathLength={100}` のように数値で渡すと警告なく通りますが、`pathLength="100"` の文字列でも OK。React の SVG props は両方を許容します。

### Q4. Firefox と Safari で SVG の挙動差

基本同じです。ただし次の点に注意。

- 古い Safari、14 以前、は `var(--washi-shu)` を SVG の stroke や fill で使えない、CSS 変数参照非対応
- 古い Firefox は `dominantBaseline` の一部値、middle など、がずれる

本教材は Chrome、Edge、Firefox、Safari の 2023 年以降のバージョン前提。旧バージョンでの崩れは想定外。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/components/ink-stamp.tsx` が `"use client"` 付きで作られた
- [ ] `src/components/ink-brush-loader.tsx` が `"use client"` なしで作られた
- [ ] `<InkStamp label="結" />` が SVG で朱色の印章を表示し、GSAP で押印アニメ
- [ ] `<InkBrushLoader />` が朱色の曲線をループ描画
- [ ] InkBrushLoader に ariaLabel を渡すと `role="status"` が付く
- [ ] Console エラー 0

</details>

---

## よくあるつまずき

### InkStamp が表示されない

Q2 参照。大半は `gsap.to` のチェーンが途切れている。

### back.out(1.6) が認識されない

GSAP のバージョンが古い。`gsap@3.15` 系であれば問題なし。`npm list gsap` で確認。

### SVG 内の fontFamily が効かない、明朝体にならない

`var(--font-shippori)` は `<html>` に class が付いている前提。step05 で layout.tsx に変数を載せているか確認。

### InkBrushLoader の曲線が見えない

親に color クラス、たとえば `text-washi-shu`、が付いていない。`currentColor` が何も指していない状態。

### 縦書き親要素の中で SVG 方向が変わる

SVG 自体は `writing-mode` の影響を受けませんが、外側 `<span>` が影響を受ける場合があります。`display: inline-flex` を明示済みなので通常問題なし。

---

## 🎉 Phase B 完了

この step で Phase B、演出コンポーネント、が完了しました。4 step で 5 コンポーネントを揃えた内容を振り返ります。

| step | コンポーネント | 主な技術 |
|---|---|---|
| step12-13 | PaperVeil | useState、sessionStorage、Promise.all、onAnimationEnd |
| step14 | NavigationProgress | usePathname、capture-phase click listener、3-stage state |
| step15 | SplitText | GSAP、Array.from、stagger、prefers-reduced-motion |
| step16 | InkStamp と InkBrushLoader | SVG と GSAP、back.out、ink-brush-stroke CSS |

CSS keyframes、GSAP、`prefers-reduced-motion`、sessionStorage、click event handling と、本教材の演出基礎セットがここで完成です。

---

## 次のステップへ

次は Phase C、レイアウト、に入ります。

- step17 は Header、ロゴと、ナビと、ログインボタンの sticky ヘッダー
- step18 は Footer、墨色の重厚な 3 カラムフッター
- step19 は RootLayout で PaperVeil、NavigationProgress、Header、Footer を全ページ常駐に統合

ここまでで「アプリの枠組み」が固まり、以降の step では各ページ、`/`、`/listings`、`/dashboard` など、の中身に集中できるようになります。

次は [step17 Header の骨格、Server Component 版](./step17.md) へ。
