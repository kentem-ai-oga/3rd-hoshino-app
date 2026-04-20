# step18 Footer を作る

> ゴール。画面下部に墨色の重厚な 3 カラム Footer が描画できる。ブランド名、サイトマップ、朱色区切り線、年号自動更新のコピーライト。

> 前提条件。step17 まで完了していて、Header 骨格が作られている状態。

Phase C の 2 つ目。Footer は Header と対になるコンポーネントで、サイトの締めを担当します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| 3 カラムグリッド | `md:grid-cols-3` で画面幅に応じて 3 列並び |
| `washi-texture-sumi` | step07 で作った墨色の和紙テクスチャ |
| `shu-rule` | step08 で作った朱色のフェード区切り線 |
| `new Date().getFullYear()` | コピーライト年号を動的に取得する JS |
| `aria-label` on `<nav>` | スクリーンリーダー向けに nav の役割を伝える |
| `<ul>` と `<li>` | リンクの集合をリストとして意味論的に表現 |

---

## 18-1. 暖簾と屋号と祝い線

日本家屋の入り口にはこういうものがあります。

- 暖簾は店の顔、Header
- 屋号はブランド名、染め抜き
- 祝い線は細い朱色のアクセント

逆に店の奥、締めの場所には次のものがあります。

- 屋号の再掲
- お知らせ書き
- 暖簾に込められた想い

Footer はこの店の締めに相当します。Header より情報量は多いが、視覚的には静かに仕上げるのが和モダンの Footer デザイン。

> この比喩が対応する範囲。ページの終わりを締める役割としての Footer
>
> 対応しない範囲。日本の店に Footer に相当する場所があるわけではなく、あくまで Web の UI パターンの一種

### 3 カラムの中身

| カラム | 内容 |
|---|---|
| 1 | ブランド名とキャッチコピー |
| 2 | サイトマップ、4 リンク |
| 3 | 朱色の区切り線とコピーライト |

モバイル、MD 未満、では縦に 3 ブロック積むレイアウト。

---

## 18-2. 実際にやってみる。footer.tsx を書く

`src/components/footer.tsx` を新規作成します。

```tsx
import Link from "next/link";
import { BRAND, FOOTER_COPY, NAV_COPY } from "@/constants/copy";
import { ROUTES } from "@/constants";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="washi-texture-sumi border-t border-washi-sumi-sub">
      {/*
        washi-texture-sumi で墨色の和紙テクスチャ、step07
        border-t border-washi-sumi-sub で上端に少し明るめの墨色ボーダー
      */}
      <div className="container mx-auto grid gap-12 px-4 py-16 md:grid-cols-3 md:px-6">
        {/*
          container mx-auto で最大幅と中央寄せ
          grid で CSS Grid レイアウト
          gap-12 でセル間 48px
          px-4 py-16 で横 16px、縦 64px パディング
          md:grid-cols-3 で MD+ で 3 カラム、未満は 1 カラムで縦積み
        */}
        <div className="space-y-4">
          {/* space-y-4 で子要素の縦間隔 16px */}
          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl tracking-[0.18em] text-washi-kinari">
              {/* text-washi-kinari で生成り色、墨背景に対して明るい文字 */}
              {BRAND.NAME_JA}
            </span>
            <span className="font-body text-xs uppercase tracking-[0.5em] text-washi-kinari/60">
              {/* text-washi-kinari/60 で 60% 不透明で薄く */}
              {BRAND.NAME_EN}
            </span>
          </div>
          <p className="max-w-xs font-body text-sm leading-relaxed text-washi-kinari/70">
            {/* max-w-xs で最大幅 320px、leading-relaxed で行間 1.625 */}
            {FOOTER_COPY.claim}
          </p>
        </div>

        <nav aria-label={FOOTER_COPY.navLabel} className="space-y-4">
          {/* aria-label は Header と区別するために明示 */}
          <h3 className="font-display text-sm tracking-[0.35em] text-washi-kinari/80">
            {FOOTER_COPY.navLabel}
          </h3>
          <ul className="space-y-2 font-body text-sm text-washi-kinari/60">
            {/* ul と li でリンクの集合を意味論的に表現 */}
            <li>
              <Link href={ROUTES.HOME} className="transition-colors hover:text-washi-kinari">
                {NAV_COPY.home}
              </Link>
            </li>
            <li>
              <Link href={ROUTES.LISTINGS} className="transition-colors hover:text-washi-kinari">
                {NAV_COPY.listings}
              </Link>
            </li>
            <li>
              <Link href={ROUTES.DASHBOARD} className="transition-colors hover:text-washi-kinari">
                {NAV_COPY.dashboard}
              </Link>
            </li>
            <li>
              <Link href={ROUTES.HOST_DASHBOARD} className="transition-colors hover:text-washi-kinari">
                {NAV_COPY.hostDashboard}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex flex-col justify-between gap-8">
          {/* flex-col で縦並び、justify-between で上下端に寄せる */}
          <div className="shu-rule" />
          {/* shu-rule で朱色のフェード区切り線、step08 */}
          <p className="font-body text-xs tracking-[0.25em] text-washi-kinari/50">
            {FOOTER_COPY.copyrightPrefix}
            {year}
            {FOOTER_COPY.copyrightSuffix}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
```

---

## 18-3. このコードのポイント

### 18-3-1. new Date().getFullYear() で年号を自動化

```ts
const year = new Date().getFullYear();
```

コピーライト表記 `© 2026 ...` に使います。ソースに年をハードコードすると年越しの瞬間から表示が古くなる。動的に取ればメンテ不要。

Server Component 内で書くと次のような挙動。

- dev や通常デプロイではリクエストごとに現在の年で再評価、常に最新
- 静的エクスポートではビルド時点の年で固定

本教材は Vercel SSR 前提なので前者です。

### 18-3-2. md:grid-cols-3 のレスポンシブグリッド

```tsx
<div className="grid gap-12 md:grid-cols-3">
```

Tailwind の挙動。

- デフォルト、MD 未満、は `grid-cols-1` 相当で縦に 3 ブロック積む
- MD+、768px 以上、は `grid-cols-3` で横に 3 列並ぶ

モバイルファーストの定石。小さい画面ではシンプルに積み、大きい画面で 3 列に展開。

### 18-3-3. washi-kinari/60 の不透明度を段階的に

Footer 全体で文字の不透明度を情報優先度に応じて変えています。

| 要素 | 不透明度 |
|---|---|
| ブランド名 | 100% |
| キャッチコピー | 70% |
| サイトマップ見出し | 80% |
| リンク項目 | 60% |
| コピーライト | 50% |

太さや大きさより不透明度で階層を作るのが和モダンの妙。上品に整います。

### 18-3-4. nav aria-label と ul/li

```tsx
<nav aria-label={FOOTER_COPY.navLabel}>
  <ul>
    <li><Link ...></Link></li>
    ...
  </ul>
</nav>
```

- `<nav aria-label>` でスクリーンリーダーがサイトマップと読み上げる。Header の `<nav>` と区別できる
- `<ul>` と `<li>` で、これはリンクの集合、と意味論的に伝わる

単なる `<div>` の連続でも見た目は同じですが、支援技術的に正しいのは `<ul><li>`。アクセシビリティの基本です。

### 18-3-5. 3 カラム目の余白を活かす

```tsx
<div className="flex flex-col justify-between gap-8">
  <div className="shu-rule" />        {/* 上に置く */}
  <p>© {year} ...</p>                  {/* 下に置く */}
</div>
```

`flex flex-col justify-between` でこうなります。

- 朱色線は上端
- コピーライトは下端
- 間は意図的な余白

空白を詰めず、意匠として活かすのが和モダンの本質。

---

## 18-4. まだ layout.tsx に入れない

Footer も作ったが、まだ `layout.tsx` には配置しません。step19 で Header、Footer、PaperVeil、NavigationProgress を同時に本配置します。

今は TypeScript コンパイルが通れば OK。

---

## 18-5. Q&A

### Q1. ul/li ではなく div で並べる方が楽では？

見た目は同じですが、意味論、semantics、が違います。

```tsx
{/* div の連続 */}
<div>
  <Link>ホーム</Link>
</div>
<div>
  <Link>物件一覧</Link>
</div>

{/* ul と li */}
<ul>
  <li><Link>ホーム</Link></li>
  <li><Link>物件一覧</Link></li>
</ul>
```

スクリーンリーダーは `<ul>` を読むとき「4 項目のリストです」と宣言し、項目間をジャンプできるショートカットを提供します。`<div>` の連続はただ読み上げるだけ。

アクセシビリティ観点では `<ul><li>` が正しい。見た目が同じなら常に意味論を優先。

### Q2. new Date().getFullYear() でタイムゾーンの心配は？

`getFullYear()` はサーバーのシステム時刻を基準にします。

- Vercel は UTC で実行
- ローカル dev はマシンのタイムゾーン

ユーザーのブラウザでクライアント側で取ったら UTC と日本時間で 1 日ずれる可能性もありますが、年単位の粒度なら 12/31 23:00 UTC でも日本時間は 1/1 8:00 なので致命的でない。本教材では気にしません。

### Q3. shu-rule が高さ 0 で見えない

`shu-rule` は `height: 1px` の `<div>`、step08。親要素に高さの余裕があり、`<div>` が描画される領域があれば見えます。

もし見えないなら次を確認。

- 親の flex-col で潰れていないか
- height: 1px は小さい値だが、backgroundImage の linear-gradient は両端フェードなので中央部分のみ色が乗る
- 画面拡大、Ctrl+、して確認

本教材の `flex flex-col justify-between gap-8` 配置なら問題なく描画されます。

### Q4. Windows と Mac で Intl.DateTimeFormat 的な差は？

年号取得 `getFullYear()` はどの環境でも同じ。4 桁の数値を返すだけ。タイムゾーン差は 1 日ズレ程度。

フォーマット、yyyy年M月d日 などの表示、は step25 や step37 で `date-fns` を使う時に詳しく扱います。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/components/footer.tsx` が Server Component として作られた
- [ ] `new Date().getFullYear()` で年が動的計算
- [ ] 3 カラムグリッドが MD+ で効き、モバイルでは 1 カラム
- [ ] 墨色背景と生成り色の文字
- [ ] `<nav aria-label="サイトマップ">` が付与されている

</details>

---

## よくあるつまずき

### `Cannot find module '@/constants/copy'`

step11 で `FOOTER_COPY` を定義したか確認。

### 年が古い表示になる

Q2 参照。サーバーのタイムゾーン。Vercel は UTC なので日本より少し早く年越す。許容範囲です。

### 朱色の線が見えない

Q3 参照。親の高さと flex 配置を確認。

### フォント適用されない

`layout.tsx` で `fontDisplay.variable` が `<html>` に付いているか確認、step05。

---

## 次のステップへ

次の step19 では、これまで作った 4 つの常駐コンポーネント、PaperVeil、NavigationProgress、Header、Footer、を `src/app/layout.tsx` に正しい位置で統合します。`<main>` と `<footer>` の正しい HTML 構造を整えて、Phase C、レイアウト、完了です。

次は [step19 RootLayout で Header、Footer、PaperVeil、NavProgress を常駐化](./step19.md) へ。
