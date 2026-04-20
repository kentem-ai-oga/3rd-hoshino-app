# step12 PaperVeil の骨格、sessionStorage と初回訪問判定

> ゴール。初回訪問時だけ和紙色のスプラッシュが表示され、700ms 後に消える。再訪、同セッション内では表示されない。`src/components/paper-veil.tsx` ができて、`layout.tsx` に仮配置される。

> 前提条件。step11 まで完了、Phase A の土台一式完成。

Phase B の最初の step です。ここから React のコンポーネントを書いていきます。最初に作るのは PaperVeil、紙の覆い、つまりアプリを初めて開いたときに一瞬表示されるスプラッシュ画面です。

ただし、この step ではまだ fade アニメーションは付けません。まず骨格、つまり sessionStorage チェックに 700ms 待機、そして隠すを動かします。fade 演出は次の step13 で足します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| スプラッシュ画面 | アプリ起動時に一瞬出る、タイトルロゴ的な画面 |
| `sessionStorage` | ブラウザのタブ内で保持されるデータ。タブを閉じると消える |
| `"use client"` | Next.js の Client Component マーク。ブラウザで動かす |
| `useState`、`useEffect` | React のフック。状態管理と副作用 |
| Stage、ステージ | コンポーネントの状態を表す文字列 union 型 |
| z-index | CSS で要素の重なり順を決める値。本教材は最大 1 |

---

## 12-1. お店の入り口にかける暖簾

旅館やお店に入るとき、暖簾、のれんをくぐります。暖簾はこう働きます。

- 初めて来たお客さんに、この店はここから入ると告げる
- 一度入れば、あとは通り抜けるだけ

PaperVeil も同じ考え方です。

- 初回訪問は生成り色の和紙がパッと広がって民泊のロゴを掲げる
- 再訪、同セッション中は暖簾をくぐる必要なし、即中身

### 設計の中身

| | 初回訪問 | 再訪 |
|---|---|---|
| 表示 | ✓ Veil が出る | ✗ Veil は出ない |
| 動き | 700ms 後に消える | 即 `null`、何も描画しない |
| 判断材料 | `sessionStorage` に印がない | `sessionStorage` に印がある |

> この比喩が対応する範囲。初回だけの入り口演出と、セッション内の再訪スキップの考え方
>
> 対応しない範囲。画面遷移ごと、ページ切替ごとの出し分けは対象外。同じタブ内なら全部再訪扱い

### 今 step と次 step の役割分担

| step | 作るもの |
|---|---|
| step12、この step | sessionStorage 判定、墨色の粒、ブランド名表示、700ms 後に隠す |
| step13、次 step | fade アニメ、`animate-veil-fade`、`document.fonts.ready` との AND 待機 |

今 step では Veil がパッと出て 700ms 後にパッと消えます。不自然に見えますが、それが骨格。次 step で滑らかな消え方になります。

---

## 12-2. 実際にやってみる。`paper-veil.tsx` を書く

`src/components/` フォルダが無ければ作成します。

```powershell
mkdir src\components
```

`src/components/paper-veil.tsx` を新規作成します。

```tsx
"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/constants/copy";
import { ANIMATION_DURATION_MS, STORAGE_KEYS } from "@/constants/theme";

type Stage = "shown" | "hidden";

const PaperVeil = () => {
  const [stage, setStage] = useState<Stage>("shown");

  useEffect(() => {
    const alreadyDismissed =
      sessionStorage.getItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED) === "true";
    if (alreadyDismissed) {
      setStage("hidden");
      return;
    }

    const timer = window.setTimeout(() => {
      sessionStorage.setItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED, "true");
      setStage("hidden");
    }, ANIMATION_DURATION_MS.VEIL_MIN_HOLD);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  if (stage === "hidden") {
    return null;
  }

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-1 flex items-center justify-center washi-texture"
    >
      {/*
        fixed: 画面に固定
        inset-0: 上下左右 0（画面いっぱい）
        z-1: z-index 1（メインコンテンツの上）
        flex items-center justify-center: 中身を中央寄せ
        washi-texture: step07 で作った和紙風グラデ背景
      */}
      <div className="relative flex flex-col items-center justify-center gap-10 pointer-events-none">
        {/* pointer-events-none: クリックを下のレイヤーに素通しさせる */}
        <div className="relative flex h-28 w-28 items-center justify-center">
          {/* h-28 w-28: 112px 四方の箱（中央の墨の粒を置くホルダー） */}
          <span className="block h-3 w-3 rounded-full bg-washi-sumi animate-veil-inkling" />
          {/*
            h-3 w-3: 12px 四方
            rounded-full: 円形
            bg-washi-sumi: 墨色
            animate-veil-inkling: step09 で定義した「墨が広がる」1.2 秒アニメ
          */}
        </div>
        <span className="font-display text-2xl tracking-[0.35em] text-washi-sumi/80">
          {/*
            font-display: 明朝体
            tracking-[0.35em]: 文字間隔を 0.35em 広げる（和風の余白感）
            text-washi-sumi/80: 墨色の 80% 不透明（少し柔らかく）
          */}
          {BRAND.NAME_JA}
        </span>
      </div>
    </div>
  );
};

export default PaperVeil;
```

---

## 12-3. このコードのポイント

### 12-3-1. `"use client"` が必要な理由

```tsx
"use client";
```

本教材の 1 行目の魔法の呪文。Next.js の App Router では、何もつけないコンポーネントは Server Component、サーバーで事前レンダリングになります。しかし次の事情があります。

- `useState` や `useEffect` はブラウザでしか動かない
- `sessionStorage` もブラウザ API
- `setTimeout` もブラウザで動く

Server Component だと上記はすべてエラー。ブラウザで動く Client Component 化するために `"use client"` が必要です。

### 12-3-2. Stage の `"shown" | "hidden"` の状態遷移

```tsx
type Stage = "shown" | "hidden";

const [stage, setStage] = useState<Stage>("shown");
```

PaperVeil の状態を 2 つに限定します。

| stage | 意味 |
|---|---|
| `"shown"` | Veil が表示されている |
| `"hidden"` | Veil が非表示。DOM から消える |

TypeScript の union 型、`"shown" | "hidden"` で、取りうる値を縛ります。タイポで `"showN"` と書いても、型エラーで即バレます。

> 💡 次 step で 1 つ増える
> step13 で fade アニメを入れるとき、中間状態の `"fading"` が追加されて 3 ステージになります。今は 2 つで十分。

### 12-3-3. `useEffect` の 2 つの役割

```tsx
useEffect(() => {
  // ① sessionStorage チェック（再訪なら即隠す）
  const alreadyDismissed =
    sessionStorage.getItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED) === "true";
  if (alreadyDismissed) {
    setStage("hidden");
    return;
  }

  // ② 初回訪問: 700ms 後に flag を立てて隠す
  const timer = window.setTimeout(() => {
    sessionStorage.setItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED, "true");
    setStage("hidden");
  }, ANIMATION_DURATION_MS.VEIL_MIN_HOLD);

  // ③ クリーンアップ: コンポーネントが消えたらタイマー取消
  return () => {
    window.clearTimeout(timer);
  };
}, []);
```

3 つの処理が入っています。

1. 再訪チェック。sessionStorage に `paperVeilDismissed = "true"` があれば即 `hidden`
2. 初回タイマー。700ms 後に flag を立てて `hidden` に遷移
3. クリーンアップ。React の StrictMode や画面遷移でコンポーネントが unmount されたとき、タイマーを消す

最後の 3 番はメモリリーク対策です。timer 残したままコンポーネントが消えると、後から `setStage` を呼ぼうとして、存在しないコンポーネントにエラーを出すことがあります。`clearTimeout` で止めます。

### 12-3-4. `if (stage === "hidden") return null` の意味

```tsx
if (stage === "hidden") {
  return null;
}
```

`hidden` のときは `null` を返します。何も描画しない、という意味です。`display: none` とは違って DOM から完全に消えるので、次の利点があります。

- アニメーションがリセットされる
- 下のメインコンテンツにクリックが届く
- スクリーンリーダーが、存在する要素として読まない

シンプルです。

### 12-3-5. CSS クラスの組み合わせ

最外の `<div>` のクラスはこう。

```
fixed inset-0 z-1 flex items-center justify-center washi-texture
```

| クラス | 意味 |
|---|---|
| `fixed` | 画面に固定、スクロールしても動かない |
| `inset-0` | `top: 0, right: 0, bottom: 0, left: 0`、画面全体 |
| `z-1` | z-index: 1 |
| `flex items-center justify-center` | 子要素を中央寄せ |
| `washi-texture` | step07 で作った和紙風グラデ背景 |

この 6 クラスの組み合わせで画面を覆う和紙が完成します。

### 12-3-6. `z-index` は最大 1 だけ

```tsx
className="... z-1 ..."
```

CLAUDE.md のルールに、CSS について、z-index は必ず 1 まで。それ以上の値にしない。important や ! も絶対に使わない、とあります。

PaperVeil は `z-1` で他の UI より前に出れば十分。メインコンテンツ、`z-0` または未指定は裏に引っ込みます。z-index を 50、999 などにインフレさせないためのルールです。

---

## 12-4. `layout.tsx` に仮配置して動かしてみる

実際の本配置は step19、RootLayout 統合でまとめてやりますが、今は動作確認のために一時的に置きます。

`src/app/layout.tsx` を開いて、以下の変更を加えてください。

```tsx
import type { Metadata } from "next";
import { Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";
import PaperVeil from "@/components/paper-veil";
// ↑ 追加
import "./globals.css";

// フォント定義と Metadata はそのまま

const RootLayout = ({ children }: Props) => {
  return (
    <html lang="ja" className={`${fontDisplay.variable} ${fontBody.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <PaperVeil />
        {/* ↑ 追加 */}
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
};
```

保存して http://localhost:3000 をリロード。

### 動作確認の流れ

1. 初回。ページをリロードすると、和紙色の画面に民泊のロゴが一瞬見えて、700ms 後にパッと消えてメインコンテンツが現れる
2. 再訪。もう一度リロードすると、Veil は出ません。sessionStorage が効いている
3. 再度試す。DevTools から Application、Session Storage、`paperVeilDismissed` を削除してリロード。Veil が出る

### 見づらい場合

Veil の表示時間が 700ms、0.7 秒と短いため、一瞬で終わります。もし、Veil 見えなかった、と感じたらこう。

- Chrome DevTools の Network タブから Throttling を `Slow 3G` に設定
- リロードしてゆっくり観察

または `ANIMATION_DURATION_MS.VEIL_MIN_HOLD` の値を一時的に 3000、3 秒に上げて試す手もあります。

---

## 12-5. Q&A

### Q1. `sessionStorage` と `localStorage` の違いは？

両方ともブラウザにデータを保存する API ですが、保持期間が違います。

| | `sessionStorage` | `localStorage` |
|---|---|---|
| 保持期間 | タブを閉じるまで | ブラウザを閉じても残る |
| スコープ | 同じタブ内のみ | 同じブラウザで同じドメイン |
| 本教材の使用 | PaperVeil、セッション中の再訪スキップ | 使わない |

PaperVeil は新しいタブを開いたら再度見せたいので sessionStorage が正解。`localStorage` だと、1 回見たら永久に出ない、になってしまい、教材としては確認しにくい。

### Q2. `useEffect(() => ..., [])` の `[]` が無いと何が起きる？

依存配列なし、`useEffect(() => ...)` だけだと、毎レンダリングごとに useEffect が走ります。

```tsx
// ❌ 依存配列なし（毎回走る）
useEffect(() => {
  const timer = setTimeout(...);
});

// ✓ 依存配列 空（初回マウント時のみ）
useEffect(() => {
  const timer = setTimeout(...);
}, []);
```

PaperVeil はマウント時 1 回だけタイマーを仕込めばいいので、`[]`、空配列で初回のみに固定します。

### Q3. clearTimeout を入れ忘れたら何が壊れる？

開発時は大抵動きますが、以下の状況でバグが出る可能性があります。

1. React StrictMode。開発時のみ useEffect が 2 回呼ばれる。タイマーが 2 つ動く
2. 画面遷移。PaperVeil が unmount された後に `setStage("hidden")` が呼ばれ、存在しないコンポーネント警告
3. メモリリーク。長時間動いているアプリで無数のタイマーが溜まる

本教材では念のため `clearTimeout` を入れます。副作用を持つ useEffect は必ずクリーンアップを書く、と覚えておくと安全です。

### Q4. Windows と Mac で `sessionStorage` の挙動は変わる？

変わりません。ブラウザ依存で、OS は関係なし。ただし次の事情があります。

- プライベートブラウジング。ブラウザを閉じると永遠に消える
- Chrome の incognito。タブを閉じるとクリア
- iPhone Safari ですべての Cookie をブロック。sessionStorage も保存されない、エラーにはならないが、常に空が返る

本教材では通常のブラウジングモードを前提にしています。プライベートモードで開発する場合、毎回 Veil が出ることに注意してください。というより PaperVeil の意図する挙動にはなります。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/components/paper-veil.tsx` が `"use client"` 付きで作られた
- [ ] `layout.tsx` に `<PaperVeil />` を仮配置した
- [ ] 初回リロードで Veil が 700ms 見えて消える
- [ ] 2 回目以降のリロードでは Veil が出ない
- [ ] DevTools の Application、Session Storage に `paperVeilDismissed: "true"` が確認できる

</details>

---

## よくあるつまずき

### Veil が表示されない、一瞬も見えない

sessionStorage に古い `paperVeilDismissed` が残っている可能性があります。DevTools の Application、Session Storage から削除してリロードしてください。

### Veil が永遠に消えない

`setTimeout` のコールバックの中で `setStage("hidden")` を呼んでいるか確認してください。タイポで `setStage("hiddenn")` のようになっていると型エラーが出ているはず。

### `"use client"` を忘れてエラー

`useEffect is not a function` や `useState must be called from a Client Component` のエラーが出ます。ファイル先頭に `"use client";` を追加して保存。

### `sessionStorage is not defined` エラー

`"use client"` が正しく付いていれば起きないはずです。もし SSR、サーバー側で誤って実行されるとエラー。`"use client"` と useEffect 内で使う徹底を確認してください。

### Next.js HMR で sessionStorage の挙動が変わる

ファイル保存で HMR が走ると、コンポーネントが unmount から remount されることがあります。そのタイミングで Veil が再表示されるかもしれませんが、次のリロード以降は通常通り。気にしなくて OK。

---

## 次のステップへ

Veil の骨格ができました。でも今は 700ms 後にパッと消える不自然な挙動です。次の step13 で fade アニメーションを導入し、フォント読込完了との 2 条件 AND にアップグレードします。滑らかに消えて、明朝体のちらつきも防ぐ完成形にします。

次は [step13 PaperVeil の演出、墨一滴広がりと fade](./step13.md) へ。
