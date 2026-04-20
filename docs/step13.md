# step13 PaperVeil の演出（墨一滴広がりと fade）

> ゴール。PaperVeil がフェードアウトで消えるようになり、フォント読込完了と 700ms 待機の 2 条件 AND で消すタイミングを決める完成形になる。

> 前提条件。step12 まで完了していて、PaperVeil の骨格が動いていて、700ms で即隠す状態。

step12 では Veil がパッと消えていました。本物のスプラッシュ画面は滑らかにフェードするものです。この step では次の 4 つを行います。

1. `"fading"` 中間ステージを足して、`"shown"` から `"fading"` を経て `"hidden"` の 3 段階遷移にする
2. step09 で定義した `animate-veil-fade` を fading 中に適用する
3. `document.fonts.ready` と 700ms の 2 条件 AND で消すタイミングを決める
4. アニメが終わったら `onAnimationEnd` で `hidden` に自動遷移する

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `"fading"` ステージ | 消えつつある最中の状態 |
| `document.fonts.ready` | ブラウザ標準の API。Google Fonts を含むすべてのフォントが読込完了すると resolve する Promise |
| 2 条件 AND | 複数の条件を全部満たすまで待つパターン |
| `Promise.all()` | 複数 Promise を並列実行し、全部完了するのを待つ |
| `onAnimationEnd` | CSS アニメーションが完走したとき発火する React のイベント |
| `done` フラグ | Promise チェーンが後から解決したときの二重実行を防ぐガード |

---

## 13-1. 扉を閉じるときも、ゆっくり閉じる

step12 の Veil は `stage: "hidden"` に即切り替わることで、パッと消える仕様でした。これは暖簾に例えると、暖簾をポンと床に叩きつける感じ。和モダンな静けさとは合いません。

正しくは、扉をゆっくり閉めるように、Veil もゆっくり消えるべきです。

| | step12（骨格）| step13（完成）|
|---|---|---|
| 遷移 | shown から hidden へ即座 | shown から fading を経て hidden へ滑らかに |
| 消え方 | パッ | フェードアウトを 1.1 秒かけて |
| 待機条件 | 700ms タイマーのみ | 700ms とフォント読込完了の両方 |
| アニメ終了検知 | なし | `onAnimationEnd` イベント |

### なぜフォント読込も待つのか

明朝体（Shippori Mincho）を表示する前に Veil を消すと、次の順序になります。

1. Veil が消える
2. ゴシック体の「民泊」がチラッと見える
3. フォント読込完了で明朝体に入れ替わる

というちらつきが起きます。これを防ぐため、フォント読み込み完了 AND 700ms 以上経過の両方を満たすまで Veil を保持します。

> この比喩が対応する範囲。滑らかな退場（fade）と、複数条件を全部満たすまで待つ設計（AND）
>
> 対応しない範囲。OR、つまりどちらかが終わったら消す、ではない。たとえば 3 秒経ってもフォント読込が終わらなければ、Veil はずっと残る。現実にはほぼ問題ないが、タイムアウト設計を後から足す選択肢もある

---

## 13-2. 実際にやってみる。paper-veil.tsx を改修

step12 で作った `src/components/paper-veil.tsx` を以下に書き換えます。丸ごと差し替えです。

```tsx
"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/constants/copy";
import { ANIMATION_DURATION_MS, STORAGE_KEYS } from "@/constants/theme";

type Stage = "shown" | "fading" | "hidden";

const PaperVeil = () => {
  const [stage, setStage] = useState<Stage>("shown");

  useEffect(() => {
    const alreadyDismissed =
      sessionStorage.getItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED) === "true";
    if (alreadyDismissed) {
      setStage("hidden");
      return;
    }

    let done = false;
    const finalize = () => {
      if (done) {
        return;
      }
      done = true;
      sessionStorage.setItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED, "true");
      setStage("fading");
    };

    const fontsReady = document.fonts.ready.then(() => undefined);
    const minHold = new Promise<void>((resolve) =>
      window.setTimeout(resolve, ANIMATION_DURATION_MS.VEIL_MIN_HOLD),
    );

    Promise.all([fontsReady, minHold]).then(() => {
      finalize();
    });

    return () => {
      done = true;
    };
  }, []);

  if (stage === "hidden") {
    return null;
  }

  const handleAnimationEnd = () => {
    if (stage === "fading") {
      setStage("hidden");
    }
  };

  const fadingClass = stage === "fading" ? "animate-veil-fade" : "";

  return (
    <div
      aria-hidden
      onAnimationEnd={handleAnimationEnd}
      className={`fixed inset-0 z-1 flex items-center justify-center washi-texture ${fadingClass}`}
    >
      <div className="relative flex flex-col items-center justify-center gap-10 pointer-events-none">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <span className="block h-3 w-3 rounded-full bg-washi-sumi animate-veil-inkling" />
        </div>
        <span className="font-display text-2xl tracking-[0.35em] text-washi-sumi/80">
          {BRAND.NAME_JA}
        </span>
      </div>
    </div>
  );
};

export default PaperVeil;
```

主な変更点を並べます。

| 行 | 変更 |
|---|---|
| `type Stage` | `"fading"` を追加して 3 段階に |
| `useEffect` 内 | `setTimeout` を廃止、代わりに `Promise.all` で 2 条件 AND |
| `done` フラグ | Promise チェーンの二重実行防止 |
| `handleAnimationEnd` | fading 中に `animationend` が来たら hidden に |
| `fadingClass` | fading のときだけ `animate-veil-fade` を当てる |
| `<div onAnimationEnd={...} className={...${fadingClass}}>` | イベントとクラスを反映 |

---

## 13-3. このコードのポイント

### 13-3-1. type Stage = "shown" | "fading" | "hidden" の 3 段階

```ts
type Stage = "shown" | "fading" | "hidden";
```

状態遷移は一方向です。

```
shown ──────→ fading ──────→ hidden
(初期)      (finalize 後)    (onAnimationEnd 後)
```

2 本線で表すとこうなります。

- shown は Veil 表示中で、墨一滴が広がっている
- fading は Veil が上に流れて薄くなっていく最中で、1.1 秒かかる
- hidden は DOM から完全消去した状態で、`return null`

逆方向の遷移はないので、コードがシンプルになります。

### 13-3-2. document.fonts.ready とは

```ts
const fontsReady = document.fonts.ready.then(() => undefined);
```

`document.fonts.ready` はブラウザ標準の Promise です。現在ページで必要とされるすべてのフォントが読込完了したときに resolve します。

本教材では次のフォントの読込完了を待ちます。

- Shippori Mincho B1 の 400、500、700
- Zen Kaku Gothic New の 300、400、500

読込速度はネットワーク状況次第で、高速な回線なら 100ms 以下、遅い回線なら数秒かかります。

`.then(() => undefined)` は Promise の返り値を `undefined` 型に揃えるための整形です。`Promise.all` で並べる 2 つの Promise の戻り値型を合わせる、TypeScript の都合です。

### 13-3-3. Promise.all([fontsReady, minHold]) の AND

```ts
const minHold = new Promise<void>((resolve) =>
  window.setTimeout(resolve, ANIMATION_DURATION_MS.VEIL_MIN_HOLD),
);

Promise.all([fontsReady, minHold]).then(() => {
  finalize();
});
```

`Promise.all` は配列で渡したすべての Promise が resolve されたときに resolve します。1 つでも reject すると全体が reject。

- fontsReady はフォント読込完了
- minHold は 700ms の setTimeout を Promise 化したもの

両方が完了するのを待ってから `finalize` を呼ぶので 2 条件 AND となります。

> 💡 なぜ setTimeout を Promise 化するのか
> `setTimeout(callback, 700)` だと `Promise.all` と組み合わせにくいので、`new Promise` で包んで 700ms 後に resolve する Promise を作っています。これは JS のプロミス化パターンの定石です。

### 13-3-4. done フラグの役割

```ts
let done = false;
const finalize = () => {
  if (done) return;
  done = true;
  // ... actual finalize logic
};

// ...

return () => {
  done = true;  // cleanup: effect 停止時に done を true に
};
```

`done` フラグは二重実行防止のガードです。以下のような状況で起こる問題を防ぎます。

1. React StrictMode。開発モードで useEffect が 2 回走るので finalize が 2 回呼ばれる可能性
2. 画面遷移。コンポーネントが unmount した後に Promise チェーンが完了してしまうと、すでに unmount された `setStage` を呼んでしまう

`done = true` の時点で `finalize` は no-op になり、安全です。`setTimeout` なら `clearTimeout` で止められましたが、`Promise.all` は途中で止められないので、フラグで呼ばれても何もしない状態にするのが正解です。

### 13-3-5. onAnimationEnd と handleAnimationEnd

```tsx
const handleAnimationEnd = () => {
  if (stage === "fading") {
    setStage("hidden");
  }
};

// ...

<div
  onAnimationEnd={handleAnimationEnd}
  className={`... ${fadingClass}`}
>
```

CSS アニメーションが完走した瞬間、React が `animationend` イベントを発火します。`onAnimationEnd` で受けて、`stage === "fading"` ならば hidden へ遷移します。

これによって次のようになります。

- JS 側でアニメ時間、1.1 秒、を知る必要がない
- CSS のアニメ時間を変えても JS は追従する
- タイミングのズレなし

動きの完了検知は CSS に任せる、の実例です。

### 13-3-6. fadingClass の条件付き CSS

```ts
const fadingClass = stage === "fading" ? "animate-veil-fade" : "";
```

3 段階のステージに応じて、動きのクラスだけを切り替えます。

- shown のとき、fadingClass は空文字で装飾なし。墨一滴広がりは `animate-veil-inkling` で中の粒に当たっている
- fading のとき、fadingClass は `animate-veil-fade` で Veil 全体が上にスライドして消える
- hidden のとき、`return null` で DOM なし

---

## 13-4. 動かしてみよう

サンドボックスの `paper-veil.tsx` を書き換えたら、ブラウザをリロード。

### 動作確認、sessionStorage 削除から

1. DevTools から Application、Session Storage、`paperVeilDismissed` を削除
2. ページをリロード
3. 和紙色の Veil が現れる
4. 中央の墨一滴が 1.2 秒かけて広がる
5. フォント読込完了 AND 700ms 満たされると、Veil が上にフワッと流れて消える、1.1 秒かかる
6. メインコンテンツが見える

### 回線を遅くして観察

DevTools から Network、Throttling、`Slow 3G` を選びます。

この状態でリロードすると、フォント読込に数秒かかるので、Veil が長めに表示されます。フォントが読込完了した瞬間に fade が始まるのを確認できます。

### reduce-motion を有効化して確認

step09 で入れた `prefers-reduced-motion: reduce` が効くと、アニメが止まるはずです。

1. DevTools から Rendering、`Emulate CSS media feature prefers-reduced-motion: reduce` を選ぶ
2. sessionStorage をクリア
3. リロード

動きがすべて止まり、Veil が即消える挙動になります。アクセシビリティ配慮の動作確認です。

---

## 13-5. Q&A

### Q1. なぜ setState("fading") の直後ではなく onAnimationEnd で hidden にするのか

`setState("fading")` 直後に `setState("hidden")` すると、fading クラスが DOM に適用される時間がなく、アニメーションが見えません。

代わりに次の順序で進みます。

1. `setState("fading")` で Veil に `animate-veil-fade` クラスが付く
2. CSS アニメが 1.1 秒走る
3. `animationend` イベント発火
4. `setState("hidden")` で DOM から消す

CSS の完走を待ってから次のステージへ、が鉄則です。

### Q2. document.fonts.ready はいつ resolve するのか

すべてのフォントファイル、つまり woff2、のダウンロード完了と、フォントのデコード完了、の両方を満たしたとき。高速回線ならほぼ即 resolve、遅い回線なら数秒かかります。

注意として、ページに存在しないフォントを `font-family` で指定しても、それは無視されます。つまり、使うフォントが `layout.tsx` で読み込まれていれば OK です。

### Q3. Promise.all で 1 つでも失敗したら Veil が消えなくなる？

理論上はそうですが、実際には滅多に起きません。

- fontsReady はフォントが取得できなくても、404 などでも、ブラウザはフォールバックして resolve する
- minHold は単なる setTimeout で失敗しない

万全を期すなら `Promise.all` の代わりに `Promise.allSettled` を使う手もありますが、本教材では不要と判断。もしこれが本番で問題になったら、タイムアウトを使って 5 秒で強制 finalize するのが現実的な対応です。

### Q4. Safari の document.fonts.ready の挙動差は？

Chrome、Firefox、Edge、Safari すべてで動作します。ただし、古い iOS Safari、14 以前、は一部のフォント読込検知が甘く、完了前に resolve することがあります。モバイル Chrome は、ごく稀にネットワーク状況で 10 秒以上かかることも。

本教材では 2026 年現在の主要ブラウザで問題なく動作する想定で進めます。本番運用では監視データで判断してください。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `paper-veil.tsx` の `type Stage` が `"shown" | "fading" | "hidden"` の 3 段階
- [ ] `Promise.all([fontsReady, minHold])` で 2 条件 AND を実現している
- [ ] `done` フラグで二重実行防止している
- [ ] `onAnimationEnd` で fading から hidden に遷移する
- [ ] リロードで Veil がフェードアウトする
- [ ] reduce-motion 有効時はアニメが止まる

</details>

---

## よくあるつまずき

### Veil が消えない、fade が動かない

`fadingClass` が className に正しく差し込まれているか確認。DevTools で `<div class="fixed inset-0 ... animate-veil-fade">` になっていれば OK。なっていなければ `stage === "fading"` になっていない可能性があります。

### Veil が一瞬で消える、fade 見えない

step12 と同じく回線速度の問題。DevTools の Network タブで `Slow 3G` にして観察してみてください。

### `document.fonts is not defined` エラー

古いブラウザです。Chrome、Firefox、Safari の最新版なら対応しています。Edge も現代は Chromium ベースなので OK。

### onAnimationEnd が 2 回発火する

Veil 内の子要素、つまり墨の粒、も `animate-veil-inkling` で動くので、そちらの `animationend` イベントも発火します。React 側で `if (stage === "fading")` で絞っているので、問題なし。もし気になるなら `event.target === event.currentTarget` で親だけに絞るチェックを足せます。

### StrictMode で 2 回レンダリングされて finalize が 2 回呼ばれる

`done` フラグで 2 回目は no-op。`console.log` で確認できますが、実害はありません。

---

## 次のステップへ

PaperVeil は完成です。Phase B の 2 つ目として、次の step14 では NavigationProgress を作ります。ページ遷移中に画面上部に細い朱色の線がスーッと伸びる UI で、`<Link>` のクリックを捕まえて、`usePathname` の変化を待ち、完了アニメを見せる、という連動が見どころです。

次は [step14 NavigationProgress、ページ遷移の朱色バー](./step14.md) へ。
