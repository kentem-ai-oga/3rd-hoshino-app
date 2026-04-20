# step20 Hero セクション、HeroSlideshow、SplitText、2 CTA

> ゴール。トップページ上部に画面いっぱいの Hero、5 枚画像スライドショー、Ken Burns、見出しフェードイン、2 CTA、が完成する。

> 前提条件。step19 まで完了していて、RootLayout 統合が完了している状態。

Phase D の最初。トップページの顔となる Hero セクションを作ります。5 枚の風景画像を 6 秒間隔でクロスフェードし、ゆっくりズーム、Ken Burns、しながら、左下に見出しとボタン 2 つを配置。

> 💡 ログイン状態の切替は step64 で
> この step では `HERO_COPY.guest`、未ログイン向け、だけ。ログイン中の表示切替は Phase L で実装します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| HeroSlideshow | 複数画像を useState と setInterval でクロスフェードする Client Component |
| Ken Burns 効果 | 静止画をゆっくりズームとパンで動画風に見せる技術、step09 で定義済み |
| Next.js `<Image>` | 自動画像最適化、WebP/AVIF 変換、遅延読込、の画像コンポーネント |
| fill と sizes | Image を親要素いっぱいに広げる設定 |
| priority | 最初の画像だけ即時読込、LCP 改善 |
| `hero-scrim` | 下半分を暗くするグラデ、step08 で定義 |
| 3 層の重ね | 背景、暗いオーバーレイ、テキストの重ね構造 |

---

## 20-1. 和の街角を静かに巡る映写機

Hero はアプリの第一印象。5 枚の風景写真を 6 秒ごとにゆっくり切替、各写真は 14 秒かけてじわじわズームします。動いているとも気づかないくらいの静かな変化。

映写機やスライドプロジェクターに例えるとこうなります。

| | 普通のスライド | Hero |
|---|---|---|
| 切替 | パチッと瞬間切替 | 2 秒かけてクロスフェード |
| 単画像 | 止まっている | Ken Burns でゆっくりズーム |
| 暗さ | 全体均一 | 下から上へ暗くなる、scrim |
| 文字 | 画像の上にベタ置き | SplitText で 1 文字ずつ登場 |

> この比喩が対応する範囲。動きを強調しない、静かな映写という演出意図
>
> 対応しない範囲。実際の映写機と違い、ループ再生と任意時点に割り込める、CTA クリックで遷移、点

---

## 20-2. 画像を配置する

Hero には 5 枚の画像が必要です。本教材本体 repo から `public/` にコピーしてください。

```powershell
# PowerShell
Copy-Item "<本体 repo>\public\hero.jpg" ".\public\hero.jpg"
Copy-Item "<本体 repo>\public\kyoto.jpg" ".\public\kyoto.jpg"
Copy-Item "<本体 repo>\public\enoshima.jpg" ".\public\enoshima.jpg"
Copy-Item "<本体 repo>\public\shibuya.jpg" ".\public\shibuya.jpg"
Copy-Item "<本体 repo>\public\shirakawa.jpg" ".\public\shirakawa.jpg"
```

> 💡 自分で画像を用意する場合
> 横長の風景写真、1920×1080 以上推奨。和の景色、京都、奈良など、が雰囲気に合います。枚数は最低 1 枚、2 枚以上でスライドショー発火。

---

## 20-3. 実際にやってみる。hero-slideshow.tsx を書く

`src/components/hero-slideshow.tsx` を新規作成します。

```tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { HERO_SLIDESHOW_INTERVAL_MS } from "@/constants/theme";

type Props = {
  images: readonly string[];
  alt: string;
};

const HeroSlideshow = ({ images, alt }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, HERO_SLIDESHOW_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {images.map((src, index) => (
        <Image
          key={src}
          fill
          priority={index === 0}
          src={src}
          alt={alt}
          sizes="100vw"
          className={`hero-image-treatment animate-hero-ken-burns h-full w-full object-cover transition-opacity duration-[2000ms] ease-in-out ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
};

export default HeroSlideshow;
```

---

## 20-4. このコードのポイント

### 20-4-1. Server と Client 境界を引く

Hero が置かれる `page.tsx`、Server Component、後で Supabase を await で取る、から、Client Component である HeroSlideshow に images と alt を渡す構造。

Server と Client の境界はここ。

- Server 側は画像 URL 配列と alt 文字列を用意、DB から取る可能性もあり、Phase L
- Client 側はタイマーと opacity 切替を担当

useState、useEffect、setInterval はブラウザでしか動かないので、HeroSlideshow に `"use client"` が必須です。

### 20-4-2. (prev + 1) % images.length で巡回

モジュロ演算で、最後の画像の次は再び 0 番目に戻ります。

```
images = ["hero", "kyoto", "enoshima", "shibuya", "shirakawa"]
0 → 1 → 2 → 3 → 4 → 0 → 1 → ...
```

配列の長さが変わっても自動で対応する安全な書き方。

### 20-4-3. images.length <= 1 で早期 return

画像 1 枚なら切り替えるものがないのでタイマーを起動しない。setInterval の空回し防止。

### 20-4-4. clearInterval クリーンアップの重要性

```tsx
return () => window.clearInterval(timer);
```

コンポーネントがアンマウントか依存配列が変化した時に `clearInterval` が呼ばれる。書き忘れるとページ遷移後もタイマーが残り、メモリリークや暴走の原因になります。副作用のある useEffect には必ずクリーンアップ、が鉄則です。

### 20-4-5. transition-opacity duration-[2000ms] のクロスフェード

```tsx
className={`... transition-opacity duration-[2000ms] ${
  index === activeIndex ? "opacity-100" : "opacity-0"
}`}
```

Tailwind の任意値クラスで CSS の `transition: opacity 2000ms ease-in-out` を指定。React が activeIndex 変化時に className を書き換えると、現在の画像は 100 から 0 へ、次の画像は 0 から 100 へ 2 秒で遷移、クロスフェード完成。

### 20-4-6. priority={index === 0} で LCP 改善

1 枚目だけ priority 付与で即時読込。2 枚目以降は lazy で、6 秒後の切替タイミングまでに読み込み終わる。

priority を複数付けるとブラウザが全部最優先、と解釈して逆に遅くなるので最初だけが定石。

### 20-4-7. animate-hero-ken-burns、全画像に適用

step08 で定義したこのクラスが、各画像に 14 秒かけてゆっくりズームするアニメを適用。クロスフェードと Ken Burns が重なって、じわっと拡大して次の写真に溶けるという動きになります。

---

## 20-5. 実際にやってみる。page.tsx の Hero セクション

`src/app/page.tsx` を丸ごと以下に置き換えます。

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import { HERO_IMAGE_SRCS } from "@/constants/theme";
import { HERO_COPY } from "@/constants/copy";
import SplitText from "@/components/split-text";
import HeroSlideshow from "@/components/hero-slideshow";

const HomePage = () => {
  const eyebrow = HERO_COPY.guest.eyebrow;
  const heroCopy = HERO_COPY.guest;
  const secondaryHref = "#concept";

  return (
    <div className="flex flex-col">
      <section className="hero-viewport relative overflow-hidden">
        {/*
          hero-viewport で高さ 88svh と min-height 640/720px、step08
          relative で中の absolute を受け止める
          overflow-hidden で画像のはみ出し防止
        */}
        <HeroSlideshow
          images={HERO_IMAGE_SRCS}
          alt={HERO_COPY.guest.headline}
        />

        <div className="pointer-events-none absolute inset-0 hero-scrim" />
        {/* hero-scrim は下半分が暗くなるグラデ、pointer-events-none でクリック素通し */}

        <div className="container relative mx-auto flex h-full flex-col justify-end px-4 pb-14 md:px-8 md:pb-24">
          {/*
            container mx-auto で最大幅と中央寄せ
            relative で上の absolute 層より前に
            flex-col justify-end で縦並びと下端寄せ
            pb-14 md:pb-24 で下余白 56px か 96px
          */}
          <div className="max-w-2xl">
            <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-washi-kinari/85">
              {eyebrow}
            </span>
            <h1 className="mt-6 font-display text-4xl leading-[1.15] tracking-[0.08em] text-washi-kinari md:text-6xl">
              {/* mt-6 で 24px 上マージン、text-4xl md:text-6xl で 36px か 60px */}
              <SplitText delaySeconds={0.25}>{heroCopy.headline}</SplitText>
            </h1>
            <p className="mt-8 max-w-md font-body text-base leading-relaxed text-washi-kinari/85">
              {heroCopy.body}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                asChild
                className="rounded-none bg-primary px-8 py-6 font-body tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
              >
                <Link href={ROUTES.LISTINGS}>{heroCopy.ctaPrimary}</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-none border-washi-kinari/70 bg-transparent px-8 py-6 font-body tracking-[0.25em] text-washi-kinari hover:bg-washi-kinari/10 hover:text-washi-kinari"
              >
                <Link href={secondaryHref}>{heroCopy.ctaSecondary}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* step21-23 で以下に「間」「庭」「暮」を追加 */}
    </div>
  );
};

export default HomePage;
```

保存して `http://localhost:3000` をリロード。Hero が画面いっぱいに。

---

## 20-6. レイヤー構造を理解する

Hero は 3 層の重ねです、後ろの方が前面。

```
z 順、DOM 順:
  [0] HeroSlideshow       ← 背景画像と Ken Burns
  [1] hero-scrim           ← 下半分を暗くする overlay
  [2] <div container>      ← テキストと CTA、最前
```

すべて `<section className="hero-viewport relative">` の中に `absolute inset-0` で広がる。DOM 順が後の要素が前面に来るので、テキストが最後尾に書かれていて一番上に。

`hero-scrim` は `pointer-events-none` でクリックを素通しさせ、CTA ボタンが押せなくなるのを防いでいます。

---

## 20-7. Q&A

### Q1. 画像が表示されない、白いままか黒いまま

確認順はこちら。

1. `public/hero.jpg` が存在する。`ls public/hero.jpg`
2. HERO_IMAGE_SRCS が正しい値。`src/constants/theme.ts`
3. 親に `position: relative` がある。`<section className="hero-viewport relative">`
4. `<Image fill>` は親が relative でないと動かない

### Q2. スライドショーが切り替わらない

- HERO_IMAGE_SRCS が 1 枚しかない。`images.length <= 1` で early return する設計
- HERO_SLIDESHOW_INTERVAL_MS が大きすぎる。デフォルト 6000 ms、つまり 6 秒、待つ必要あり

### Q3. 切替の瞬間パッと白くなる、黒くなる

`transition-opacity duration-[2000ms]` が効いていません。

- className から `transition-opacity` が抜けていないか
- Tailwind JIT で `duration-[2000ms]` が検出できているか、静的文字列で書いているので OK のはず

### Q4. iPhone Safari で 88svh が効かない

svh は Safari 15.4+ で対応。古い Safari では vh にフォールバックする挙動になります、Tailwind の `h-[88svh]` と書けば auto fallback。本教材は modern Safari 前提です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `public/` 配下に hero.jpg など 5 枚の画像
- [ ] `src/components/hero-slideshow.tsx` が `"use client"` 付き
- [ ] Hero が画面上部に 88svh の高さで表示
- [ ] 6 秒ごとに画像がクロスフェード、各画像は Ken Burns でゆっくりズーム
- [ ] 「minpaku」、SplitText の見出し、本文、2 CTA が左下に配置
- [ ] Console エラー 0

</details>

---

## よくあるつまずき

### `<Image fill>` で parent with position relative required

親 `<section>` に relative が必要です。

### animate-hero-ken-burns が動かない

step09 の keyframes が未定義。globals.css で `@keyframes hero-ken-burns` を確認。

### Console に 404、next/static/media

public 配下の画像が 1 枚でも欠けていると出ます。`ls public/*.jpg` で 5 枚確認。

### モバイルでヒーロー文字がはみ出る

`text-4xl md:text-6xl` でモバイル時 36px に落ちるはずですが、`tracking-[0.08em]` で膨らむ場合あり。実機で確認。

---

## 次のステップへ

Hero ができました。次の step21 では「間」セクションを作ります。物件カードのダミー 4 枚を `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` で並べ、ListingCard コンポーネントを新規作成します。`/listings` 一覧、step40、と DB 接続、step64、で再利用します。

次は [step21 「間」セクション、物件カード 4 枚](./step21.md) へ。
