# step15 SplitText で文字単位フェードイン、GSAP 入門

> ゴール。`<SplitText>静けさに、泊まる。</SplitText>` と書くと、その文字が 1 文字ずつ、下からふわっと現れるアニメーションで表示される。gsap ライブラリを初めて導入する。

> 前提条件。step14 まで完了していて、NavigationProgress が動作する状態。

Phase B の 3 つ目。このアプリの見出しの動きを担うコンポーネントを作ります。Hero の「静けさに、泊まる。」のような文が、文字ごとに 60ms ずつずれて下からふわっと浮かび上がる演出です。

CSS だけではこの波のような文字出現、stagger と呼びます、が綺麗に書けないので、GSAP、GreenSock Animation Platform、というアニメーション専用ライブラリを使います。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| GSAP | Web アニメーションの定番ライブラリ、gsap パッケージ |
| `gsap.to()` | 対象のプロパティをアニメで変化させる関数 |
| stagger | 複数要素を時間差でアニメさせるオプション、波状効果 |
| ease、`"power3.out"` など | アニメの緩急カーブ。CSS の ease-out と同類 |
| `useRef` | React のフック。DOM 要素への参照を保持する |
| `Array.from(string)` | 文字列を絵文字対応で 1 文字ずつ配列にする |
| サロゲートペア | UTF-16 で 2 つの code unit で 1 文字を表す仕組み、絵文字など |

---

## 15-1. 波のように文字が現れる演出を作る

「静けさに、泊まる。」という見出しを、次のように表示したい。

```
時刻 0ms:   [静]
時刻 60ms:  [静][け]
時刻 120ms: [静][け][さ]
時刻 180ms: [静][け][さ][に]
...
```

各文字が 60ms 遅れで次々と現れるので、波のような効果になります。これを stagger と呼びます。

### CSS と GSAP の比較

| | CSS アニメ | GSAP |
|---|---|---|
| 発火タイミング | ページ読込や class 切り替え | JS から任意のタイミング |
| 子要素の時間差 | 困難、`animation-delay` を個別指定するしかない | stagger 一発で全要素 |
| イージング | 5 種、linear、ease など | 50+ 種、back.out、elastic、power3.out など |
| 進捗取得や巻き戻し | ほぼ不可 | `tween.progress()` や `reverse()` |

> この比喩が対応する範囲。GSAP は JS から細かく制御できるアニメライブラリ、という程度の理解
>
> 対応しない範囲。GSAP の全機能、ScrollTrigger、Morph、Draggable など、は本教材では使わない。基本的な `gsap.to()` と stagger だけで十分

### 本教材で GSAP を使う場所

| step | 用途 |
|---|---|
| step15（今） | SplitText、文字単位フェードイン |
| step16 | InkStamp、朱色の印を押す演出 |
| step52 | ReservationCelebration、予約完了の祝福 |

---

## 15-2. 実際にやってみる。GSAP を入れて SplitText を書く

### GSAP をインストール

サンドボックスで次を実行します。

```powershell
npm install gsap
```

現時点で最新は `gsap@3.15` 系。本教材はこの世代を前提にしています。

> 💡 有料プラグインは不要
> GSAP には SplitText や ScrollTrigger などの有料プラグイン、Club GSAP、がありますが、本教材では使いません。同名の SplitText を自作するので、名前がかぶっていますが別物です。

### `src/components/split-text.tsx` を新規作成

```tsx
"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { ANIMATION_DURATION_MS } from "@/constants/theme";

type Props = {
  children: string;
  className?: string;
  delaySeconds?: number;
};

const MILLISECONDS_PER_SECOND = 1000;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const NON_BREAKING_SPACE = " ";
const CHAR_ATTR = "data-split-char";

const SplitText = ({ children, className = "", delaySeconds = 0 }: Props) => {
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) {
      return;
    }
    const chars = el.querySelectorAll<HTMLElement>(`[${CHAR_ATTR}]`);
    if (chars.length === 0) {
      return;
    }
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (prefersReduced) {
      gsap.set(chars, { opacity: 1, y: 0 });
      return;
    }
    gsap.set(chars, { opacity: 0, y: "1em" });
    gsap.to(chars, {
      opacity: 1,
      y: 0,
      delay: delaySeconds,
      duration:
        ANIMATION_DURATION_MS.SPLIT_TEXT_DURATION / MILLISECONDS_PER_SECOND,
      ease: "power3.out",
      stagger:
        ANIMATION_DURATION_MS.SPLIT_TEXT_STAGGER / MILLISECONDS_PER_SECOND,
    });
  }, [delaySeconds, children]);

  const glyphs = Array.from(children);

  return (
    <span ref={rootRef} className={className}>
      {glyphs.map((glyph, index) => (
        <span
          key={`${glyph}-${index}`}
          data-split-char
          className="inline-block opacity-0"
        >
          {glyph === " " ? NON_BREAKING_SPACE : glyph}
        </span>
      ))}
    </span>
  );
};

export default SplitText;
```

---

## 15-3. このコードのポイント

### 15-3-1. Props の設計思想

```ts
type Props = {
  children: string;
  className?: string;
  delaySeconds?: number;
};
```

- `children: string` は文字列のみ許容。`<SplitText><strong>太字</strong></SplitText>` のような JSX を拒否します。理由として、分解できるのは文字列だけだから
- `className` は親からのスタイル追加用、任意
- `delaySeconds` は全体の開始を遅らせる。たとえば PaperVeil が消えた後に動かしたい場合

### 15-3-2. Array.from(children) の重要性

```ts
const glyphs = Array.from(children);
```

`children.split("")` でも日本語だけなら動きますが、絵文字を壊します。

```ts
"🌸".split("")           // ["\uD83C", "\uDF38"]  壊れる
Array.from("🌸")         // ["🌸"]               正しい

"静けさ".split("")        // ["静", "け", "さ"]  動く
"I'm 👍".split("")        // ["I", "'", "m", " ", "\uD83D", "\uDC4D"]  絵文字壊れる
Array.from("I'm 👍")      // ["I", "'", "m", " ", "👍"]  正しい
```

理由。絵文字は UTF-16 のサロゲートペアで 2 つの code unit を使って 1 文字を表すため。`split("")` は code unit 単位で分割するので絵文字を破壊。`Array.from` は ES2015 のイテレータプロトコルで Unicode コードポイント単位で分解できる。

日本語だけなら実用上困りませんが、将来絵文字や特殊記号が入っても耐えるよう、本教材は `Array.from` 固定です。

### 15-3-3. 空白を &nbsp; で守る

```tsx
{glyph === " " ? NON_BREAKING_SPACE : glyph}
```

普通の半角スペース `" "` を `<span>` に入れると、ブラウザがホワイトスペース正規化で消すことがあります。

```
NON_BREAKING_SPACE = " "  //  
```

ノンブレーキングスペース、いわゆる `&nbsp;`、に変換すれば、1 文字分の幅を確実に確保できます。

### 15-3-4. inline-block の必要性

```tsx
<span data-split-char className="inline-block opacity-0">
```

デフォルトの `<span>` は `display: inline` で、transform が効きません。`y: "1em"`、つまり `transform: translateY(1em)`、が無効になるので、`inline-block` にして transform を効かせます。

### 15-3-5. opacity-0 の二重化

```tsx
className="... opacity-0"  // Tailwind
```
```ts
gsap.set(chars, { opacity: 0, y: "1em" });  // GSAP
```

両方で最初は透明を指定している理由。

1. Tailwind の opacity-0 は SSR HTML がすでに透明状態でブラウザに届くので、JavaScript がまだロードされていない一瞬もちらつかない
2. GSAP の `gsap.set` はアニメーションの確実な開始状態をセット。Tailwind の class は GSAP が inline style で上書きする

二段構えで完全なちらつき防止。

### 15-3-6. gsap.to(chars, { ... }) の各パラメータ

```ts
gsap.to(chars, {
  opacity: 1,       // 到達値
  y: 0,             // 到達値
  delay: 0.2,       // 全体の開始遅延、秒
  duration: 0.9,    // 各文字のアニメ時間、秒
  ease: "power3.out",  // 3 次曲線の ease-out
  stagger: 0.06,    // 各文字の開始をずらす、秒
});
```

文字数かける stagger プラス duration が全体の所要時間になります。

```
10 文字 × 60ms（stagger） + 900ms（duration） = 1500ms
```

最後の文字が開始する 600ms 時点から 900ms 再生されるので、最後は 1500ms で完走。

### 15-3-7. useRef で DOM 参照を取得

```ts
const rootRef = useRef<HTMLSpanElement>(null);
// ...
<span ref={rootRef}>...</span>
```

GSAP に渡す要素の DOM 参照を取るには useRef が定石です。

- useState は再レンダーをトリガーするので、DOM 参照用途には不向き
- useRef は参照を保持するだけで再レンダーしない

DOM の属性、たとえば `querySelectorAll` など、にアクセスしたい場面では常に useRef です。

### 15-3-8. prefers-reduced-motion の JS ガード

```ts
const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
if (prefersReduced) {
  gsap.set(chars, { opacity: 1, y: 0 });  // 即表示
  return;
}
```

step09 で CSS の `@media (prefers-reduced-motion: reduce)` を書きましたが、GSAP は CSS ではないので JavaScript で明示的にガードが必要。reduce 環境ではアニメなしで即表示します。

`window.matchMedia(query).matches` は現在の OS やブラウザ設定が query に合致するかを返す定番 API です。

### 15-3-9. data-split-char 属性で探す

```tsx
<span data-split-char className="inline-block opacity-0">
```

```ts
const chars = el.querySelectorAll<HTMLElement>(`[${CHAR_ATTR}]`);
```

アニメ対象をクラス名より属性名で探すほうが安全。

- `.opacity-0` は別用途でも使うので、他要素の opacity-0 を誤検出する可能性
- `data-split-char` は SplitText 専用と一目で分かる

---

## 15-4. 動作確認

`src/app/page.tsx` の既存 `<h1>` を SplitText に差し替えます。

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import SplitText from "@/components/split-text";
// 追加

export default function Home() {
  return (
    <div className="font-sans grid ...">
      <main className="flex flex-col gap-[32px] ...">
        <h1 className="text-4xl font-display">
          <SplitText delaySeconds={0.2}>静けさに、泊まる。</SplitText>
        </h1>
        <Button>shadcn ボタン</Button>
        {/* 以下、既存 */}
      </main>
    </div>
  );
}
```

### 観察ポイント

1. sessionStorage の `paperVeilDismissed` を削除してリロード
2. PaperVeil が fade out
3. その 0.2 秒後、「静けさに、泊まる。」の各文字が 1 文字ずつ下からふわっと現れる
4. DevTools から Elements で `<h1>` の中を見ると、9 個の `<span data-split-char>`、つまり「静」「け」「さ」「に」「、」「泊」「ま」「る」「。」

### Network Slow 3G でゆっくり観察

DevTools から Network、Throttling、Slow 3G にすると、stagger の波をじっくり観察できます。

---

## 15-5. Q&A

### Q1. なぜ split("") ではなく Array.from なのか。日本語しか使わないなら困らない？

日本語だけ、ひらがな、カタカナ、漢字、なら `split("")` でも動きます。ただし次の理由で `Array.from` が安全です。

- 将来、タグラインに絵文字や特殊記号が入る可能性
- 一度 split にしておいて後から絵文字対応したいと思ったとき、全部書き直しが必要になる
- `Array.from` ならすべての Unicode 文字を正しく処理できるので事故リスクゼロ

1 文字増やすための保険として `Array.from` を使う方が安全です。

### Q2. `<SplitText>` に JSX を入れたらエラーになった

```tsx
<SplitText>
  <strong>太字部分</strong> と普通の文字
</SplitText>
```

これは TypeScript が children は `string` のみと制約しているので拒否されます。

対応。

- 全体を 1 つの文字列に統一して渡す
- もしくは SplitText の Props を `children: string | ReactNode` に拡張、ただし分解ロジックが複雑化、本教材では未対応

本教材では見出し全体を単純文字列にする方針なので問題なし。

### Q3. アニメが一瞬で終わる。全文字が同時に出る

考えられる原因を並べます。

1. stagger を渡せていない。`stagger: "0.06"` のような文字列だと 0 として扱われる
2. duration が極端に短い。`duration: 0.09` のようにタイポしていないか確認
3. `prefers-reduced-motion` が効いている。OS 設定を確認

`console.log` を仕込むか、GSAP DevTools、ブラウザ拡張、で時系列を見るのが確実。

### Q4. Safari で SplitText が縦書きされて崩れる

`<SplitText>` の親要素に `vertical-ja` クラスが付いていないか確認。`writing-mode: vertical-rl` だと transform の y 方向が変わり、期待と違う動きに。

本教材では SplitText は横書き見出し専用想定。縦書き見出しには使いません。step21 の「間」セクションで `vertical-ja` が出てきますが、そこは SplitText ではなく静的テキストです。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `npm install gsap` でインストール完了、package.json に `"gsap": "^3.15..."` が増える
- [ ] `src/components/split-text.tsx` が `"use client"` 付きで作られた
- [ ] `<SplitText>静けさに、泊まる。</SplitText>` が 1 文字ずつ波状に現れる
- [ ] DevTools で `<span data-split-char>` が 9 個並ぶ
- [ ] Console でエラー 0

</details>

---

## よくあるつまずき

### `Cannot find module 'gsap'`

インストール失敗。もう一度 `npm install gsap`。`node_modules/gsap/` があるか確認。

### `<SplitText>` の中に JSX を入れてエラー

Q2 参照。`children: string` 制約に従います。

### アニメが開始しない

`useRef` の値が null のまま、ref が DOM に紐付いていない状態。`<span ref={rootRef}>` になっているか確認。

### 文字間のスペースが消える

`NON_BREAKING_SPACE` 変換が効いていない。`glyph === " "` の判定、半角スペース、で拾えているか確認。

### 全文字が同じタイミングで出る

stagger 値が 0 か、引数名の typo。`stagger` を `stager` と書くと GSAP は警告なく無視します。

---

## 次のステップへ

文字単位のアニメができました。次の step16 では InkStamp と InkBrushLoader を作ります。InkStamp は SVG 製の朱色の印を GSAP で scale 1.4 から 1 へ、rotate -8° から 0° へ、opacity を足す、押印演出。InkBrushLoader は step09 の `ink-brush-stroke` keyframe を使った毛筆ローダー。どちらも step52、予約完了モーダル、と step55、キャンセル、で使います。

次は [step16 InkStamp の押印演出と InkBrushLoader](./step16.md) へ。
