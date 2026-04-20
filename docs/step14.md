# step14 NavigationProgress、ページ遷移の朱色バー

> ゴール。ヘッダーや内部リンクをクリックすると、画面最上部に朱色の 2px の線が左から伸び、遷移完了で右端まで達して消える。同一 URL や外部リンクでは反応しない。

> 前提条件。step13 まで完了していて、PaperVeil が完成している状態。

Phase B の 2 つ目です。ブラウザでリンクをクリックしたとき、遷移中かどうかを教えてくれる小さな UI を作ります。YouTube や GitHub の画面上端で見かけるあの薄い進捗バーです。

ただし、クリックのどれが遷移の開始かを正確に判断するのが難しいのがこの機能の面白いところ。`Ctrl + クリック` で新規タブを開く操作、外部リンク、同じページへのクリック、メーリンクなどは除外する必要があります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| NavigationProgress | ページ遷移中の進捗を示すバー UI |
| `usePathname` | Next.js のフック。現在の URL パスを返し、変化で再レンダーする |
| キャプチャフェーズ | DOM イベントの 2 つのフェーズの 1 つ。外側から内側へ流れる |
| グローバルクリックリスナー | `document` 全体でクリックを拾う仕組み |
| モディファイアキー | Cmd、Ctrl、Shift、Alt などの修飾キー |
| `closest()` | 要素から最も近い祖先、たとえば `<a>` など、を探す DOM API |
| 3 段階ステートマシン | idle、pending、done、idle と循環する状態 |

---

## 14-1. 信号の秒読みカウンター

交差点の信号には、秒読みカウンターが付いているものがあります。青信号が何秒残っているか、歩行者は信号に近づきながら確認できます。

NavigationProgress はそれと似ています。

- リンクをクリックしたらスーッと線が伸び始める。今遷移中です、という合図
- 遷移が完了したら右端まで達して消える。着きました、という合図

ただし、この設計には罠があります。100% まで伸ばしきってしまうと、もし遷移が失敗したとき完了した風に見えるのが嘘になります。88% で止めておくのが正解。

| | 88% で止める | 100% まで伸ばす |
|---|---|---|
| 遷移成功 | 88% から一気に 100% になり消える | 100% で停止してから消える |
| 遷移失敗 | 88% で止まったまま、正直 | 100% に達して完了風、嘘 |

> この比喩が対応する範囲。進捗を示す UI の設計。完璧に見せるより正直に見せる
>
> 対応しない範囲。実際の信号機のカウンターは正確な時間だが、本 UI は推定、1.4 秒、のみ。実際の遷移時間と一致する保証はない

### 3 段階ステートマシン

```
idle ──(リンククリック)──→ pending ──(URL 変化)──→ done ──(250ms)──→ idle
```

| stage | 見た目 | 条件 |
|---|---|---|
| idle | 幅 0% と不透明度 0 で見えない | 初期状態 |
| pending | 幅 88% と不透明度 100% で 1.4 秒で伸びる | リンククリック後 |
| done | 幅 100% と不透明度 0 で 300ms でフェード | URL 変化検出後 |

---

## 14-2. 実際にやってみる。navigation-progress.tsx を書く

`src/components/navigation-progress.tsx` を新規作成します。

```tsx
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type Stage = "idle" | "pending" | "done";

const DONE_HOLD_MS = 250;
const INTERNAL_PROTOCOLS = ["http:", "https:"];

const NavigationProgress = () => {
  const pathname = usePathname();
  const [stage, setStage] = useState<Stage>("idle");

  useEffect(() => {
    if (stage !== "pending") {
      return;
    }
    setStage("done");
    const timer = window.setTimeout(() => setStage("idle"), DONE_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, stage]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const element =
        event.target instanceof Element ? event.target : null;
      const anchor = element?.closest("a");
      if (!anchor) {
        return;
      }
      if (anchor.hasAttribute("download")) {
        return;
      }
      const target = anchor.getAttribute("target");
      if (target && target !== "_self") {
        return;
      }
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      let destination: URL;
      try {
        destination = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }
      if (!INTERNAL_PROTOCOLS.includes(destination.protocol)) {
        return;
      }
      if (destination.origin !== window.location.origin) {
        return;
      }
      if (
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }
      setStage("pending");
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  const widthClass =
    stage === "pending" ? "w-[88%]" : stage === "done" ? "w-full" : "w-0";
  const opacityClass =
    stage === "idle" ? "opacity-0" : stage === "done" ? "opacity-0" : "opacity-100";
  const durationClass =
    stage === "pending"
      ? "duration-[1400ms]"
      : stage === "done"
        ? "duration-300"
        : "duration-0";

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-1 h-[2px] bg-washi-shu transition-all ease-out ${widthClass} ${opacityClass} ${durationClass}`}
    />
  );
};

export default NavigationProgress;
```

---

## 14-3. このコードのポイント

### 14-3-1. usePathname がページ遷移検知の要

```tsx
const pathname = usePathname();
```

Next.js の App Router 専用フックです。現在の URL パス、たとえば `/listings`、`/dashboard` など、を返します。

重要なのは、pathname が変わるとこのコンポーネントが再レンダーされることです。つまり `pathname` を `useEffect` の依存配列に入れれば、ページ遷移完了のタイミングを検知できます。

```tsx
useEffect(() => {
  if (stage !== "pending") return;
  setStage("done");  // pathname 変化 + pending 中 = 遷移完了
}, [pathname, stage]);
```

pathname が変わって、まだ pending 中なら done に遷移、250ms 後に idle に戻ります。

### 14-3-2. 2 つの useEffect を分ける理由

```tsx
// 1 つ目。stage と pathname 変化を監視
useEffect(() => { ... }, [pathname, stage]);

// 2 つ目。マウント時に click listener を張る
useEffect(() => { ... }, []);
```

依存配列が違うので分けています。

- 1 つ目は pathname、stage の変化のたびに再実行
- 2 つ目はマウント時 1 回だけで、click listener は 1 度張れば十分

同じ useEffect にまとめると、pathname 変化のたびに listener が再登録されてしまいます。リークはないが不必要です。

### 14-3-3. capture: true のキャプチャフェーズ

```tsx
document.addEventListener("click", handleClick, { capture: true });
```

DOM イベントには 2 つのフェーズがあります。

```
(1) キャプチャフェーズ:   document → html → body → ... → 実要素
(2) バブリングフェーズ:   実要素 → ... → body → html → document
```

デフォルトはバブリングフェーズで実行。`capture: true` を付けるとキャプチャフェーズで実行されます。

なぜキャプチャで拾うのか。

- 他の内側のハンドラが `event.preventDefault()` する前に先に拾いたい
- このクリックは遷移になるか、を一番最初に判定したい

ただし `event.defaultPrevented` を最初にチェックしているので、万が一 capture より先に preventDefault されても弾けます。二重安全です。

### 14-3-4. モディファイアキーの除外

```tsx
if (
  event.button !== 0 ||  // 左クリック以外
  event.metaKey ||        // Mac の Cmd
  event.ctrlKey ||        // Win/Linux の Ctrl
  event.shiftKey ||       // Shift
  event.altKey            // Alt
) {
  return;
}
```

これらのキーを押しながらクリックすると、ブラウザは遷移ではない動作を実行します。

| キー | 挙動 |
|---|---|
| `Cmd / Ctrl + クリック` | 新しいタブで開く |
| `Shift + クリック` | 新しいウィンドウで開く |
| `Alt + クリック` | ダウンロード |
| 右クリックや中クリック | メニュー表示や新しいタブ |

これらで進捗バーを出すと嘘になるので全部除外します。

### 14-3-5. closest("a") でアンカーを探す

```tsx
const anchor = element?.closest("a");
```

`closest()` は、クリックされた要素から祖先を辿って最も近い `<a>` を探す DOM API。

```
<a href="/listings">
  <span>宿</span>
  <img src="..." />
</a>
```

この `<span>` や `<img>` をクリックしても、`closest("a")` で親の `<a>` が取れます。ヘッダーやカードでリンク内部に複数要素がある構造でも動作します。

### 14-3-6. 外部リンクや特殊 URL の除外

```tsx
if (anchor.hasAttribute("download")) return;  // ダウンロードリンク
const target = anchor.getAttribute("target");
if (target && target !== "_self") return;  // target="_blank" など
const href = anchor.getAttribute("href");
if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
  return;  // ページ内アンカー、メール、電話
}
```

順番に見ていきます。

- `download` 属性だとブラウザがファイル保存ダイアログを出す
- `target="_blank"` は新規タブ
- `#section` ハッシュはページ内スクロールで遷移ではない
- `mailto:` や `tel:` はメールアプリや電話アプリを開く

続いて次のチェック。

```tsx
if (!INTERNAL_PROTOCOLS.includes(destination.protocol)) return;
if (destination.origin !== window.location.origin) return;
```

- `javascript:` や `data:` プロトコルを弾く
- 外部ドメイン、たとえば `https://github.com/...`、を弾く

### 14-3-7. 同一 URL クリックの除外

```tsx
if (
  destination.pathname === window.location.pathname &&
  destination.search === window.location.search
) {
  return;
}
```

今開いているページと同じ URL をクリックしても、実質的には何も遷移しないので進捗バーを出さない。たとえばヘッダーのホームリンクを、`/` ページで押しても遷移しません。

### 14-3-8. Tailwind 動的クラスの書き方

```tsx
const widthClass =
  stage === "pending" ? "w-[88%]" : stage === "done" ? "w-full" : "w-0";
```

3 つの状態それぞれで静的な文字列を返す三項演算子。

> ⚠️ Tailwind JIT の注意
> Tailwind はビルド時にクラス名を検出してビルドに含めます。以下のような書き方は検出できません。
> ```tsx
> className={`w-[${percent}%]`}  // 動的文字列連結、NG
> ```
> 実行時には `w-[88%]` と解釈されても、ビルド時の検出に失敗するとその CSS が含まれずクラスが効きません。三項演算子で静的文字列を列挙する方式が安全です。

### 14-3-9. duration-[1400ms] の遅延調整

```tsx
const durationClass =
  stage === "pending"
    ? "duration-[1400ms]"  // 1.4 秒でゆっくり
    : stage === "done"
      ? "duration-300"     // 0.3 秒で急加速
      : "duration-0";      // 即時
```

- pending は 1.4 秒かけて 88% まで。遅めの方がリアルに見える
- done は 0.3 秒で 100% に決着。早い方が気持ちいい
- idle は 0 秒で瞬時に元に戻る

アニメ時間の使い分けで進捗バーのリアル感を演出します。

---

## 14-4. layout.tsx に仮配置

PaperVeil の下に追加します。

```tsx
import PaperVeil from "@/components/paper-veil";
import NavigationProgress from "@/components/navigation-progress";
// 追加

const RootLayout = ({ children }: Props) => {
  return (
    <html lang="ja" className={...}>
      <body className="flex min-h-screen flex-col antialiased">
        <PaperVeil />
        <NavigationProgress />
        {/* 追加 */}
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
};
```

---

## 14-5. 動作確認のテクニック

dev サーバーで `http://localhost:3000` を開きます。でも、トップページの既存リンクはすべて外部リンク（vercel.com、nextjs.org）なので、NavigationProgress は動きません。

### 一時リンクを追加

`page.tsx` の `<h1>` の下あたりに追加します。

```tsx
import Link from "next/link";
// ...

<Link href="/listings" className="underline text-washi-shu">
  /listings へ、遷移テスト
</Link>
```

> 💡 `/listings` はまだ存在しない
> step40 で作る予定です。今クリックすると 404 ページに飛びますが、それで OK。遷移自体は始まるので NavigationProgress は動作します。

### 観察ポイント

1. `/listings` リンクをクリックすると画面上部に朱色の細い線が左から伸び始める。約 1.4 秒で 88%
2. 404 ページに遷移すると、線が一気に 100% まで達し、300ms で消える
3. `Ctrl + クリック`、新規タブ、では進捗バーは出ない。他のタブが開くだけ
4. 外部リンクの Deploy now では進捗バーは出ない
5. 同じ `/listings` に遷移後、もう一度 `/listings` リンクをクリックすると変化なし

確認できたら一時リンクは消しても残しても OK。step21 以降で本格的にリンクを作るので、残してもそのうち使います。

---

## 14-6. Q&A

### Q1. なぜ document.addEventListener でグローバルに拾うのか。Next.js の `<Link>` のイベントではダメなのか

`<Link>` コンポーネントの `onClick` を拾う方法もありますが、次の問題があります。

- `<Link>` 以外の `<a>` タグ、たとえば手書きや shadcn 内部、を拾えない
- 全 `<Link>` に手を入れる必要があり、コード分散

`document` レベルで一括捕捉すれば、どんな `<a>` でも動きます。メンテナンスも 1 箇所です。

### Q2. 遷移が途中で失敗したとき、404 以外のエラー、線は消えるのか

Next.js の App Router は、404 や 500、クライアント例外など何かしらの画面に遷移します。遷移すれば pathname が変わって done から idle の流れで線が消えます。

ただし完全にリクエストが止まった場合、たとえばブラウザの Stop ボタン押下、は pathname が変わらないので線が出っぱなしになります。

対策として、pending 状態が長く続くときのタイムアウト、たとえば 10 秒、を足すことが可能ですが、本教材では不要とします。現実的にはほぼ発生しません。

### Q3. Tailwind の任意値クラス w-[88%] や duration-[1400ms] が効かない

ビルド時の検出失敗です。三項演算子で静的文字列として列挙しているので、Tailwind JIT が認識できる書き方になっています。以下の書き方は NG。

```tsx
// 動的連結、Tailwind 検出不能
const width = percent + "%";
className={`w-[${width}]`}
```

```tsx
// 静的列挙、検出される
const widthClass = stage === "pending" ? "w-[88%]" : "w-full";
```

本教材のコード、三項演算子、は問題なく動くはずです。もし効かないなら、コードをそのまま貼り付けたか確認してください。

### Q4. Safari と Chrome で capture: true の挙動差は？

基本的には同じです。ただし古い Safari、14 以前、では `capture: true` の指定が options オブジェクトではなく boolean で `true` を直接渡す形式しか対応していません。

```ts
// Modern (Chrome/Safari 14+/Firefox)
addEventListener("click", handler, { capture: true });

// Legacy-safe
addEventListener("click", handler, true);
```

本教材では現代ブラウザ前提なので、`{ capture: true }` 形式で OK。古い Safari サポートが必要なら `true` 直指定に変更します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/components/navigation-progress.tsx` が `"use client"` 付き
- [ ] `layout.tsx` に `<NavigationProgress />` を仮配置
- [ ] 内部リンクをクリックすると画面上部に朱色の線が伸びる
- [ ] 同一 URL のリンクをクリックしても線は出ない
- [ ] `Ctrl + クリック` では線は出ない
- [ ] 遷移完了後 250ms ほどで線が消える
- [ ] console にエラー 0

</details>

---

## よくあるつまずき

### 線が出ない

2 つ考えられます。

1. リンクが外部、同一 URL、除外条件に該当している
2. Tailwind JIT が `w-[88%]` 等を検出できていない

1 の確認。`<Link href="/listings">` のような内部パスで試す。2 の確認。DevTools の Styles で `width: 88%` が当たっているか見ます。

### 線が左ではなく右から出る

`inset-x-0` と `w-0 から w-[88%]` でデフォルト左基準になるはずです。もし `ml-auto` のような右寄せが入っていたら外します。

### 線が消えずに残る

pathname が変わっていません。遷移先と元が同一 URL になっていないか確認。DevTools Console で `console.log(usePathname())` を仕込んで観察してください。

### 遷移後にバーが 100% から 0% に戻るアニメが気になる

done から idle の遷移時に `duration-0` で瞬時に 0% に戻しているので、見えないはずです。もし見えるなら durationClass の条件を再確認してください。

### PaperVeil と重なる

両方 `z-1` ですが、DOM 順で NavigationProgress が後なので上に来ます。両方消えるタイミングも異なるので実質問題なし。

---

## 次のステップへ

遷移演出ができました。次の step15 では SplitText を作ります。Hero の見出し「静けさに、泊まる。」を一文字ずつふわっと現れるアニメーションで、GSAP というアニメーションライブラリを初めて使います。`children: string` を受け取って内部で文字列を分解し、各文字を `<span>` でラップして stagger 付きフェードインさせる、教材的にも面白い回です。

次は [step15 SplitText で文字単位フェードイン、GSAP 入門](./step15.md) へ。
