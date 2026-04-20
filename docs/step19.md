# step19 RootLayout で Header、Footer、PaperVeil、NavProgress を常駐化、Phase C 完成

> ゴール。`src/app/layout.tsx` に 4 つの常駐要素、PaperVeil、NavigationProgress、Header、Footer、が正しい位置で配置され、すべてのページで同じ枠組みが自動的に適用される。

> 前提条件。step18 まで完了していて、Header と Footer が作られている状態。

Phase C の最終 step です。これまで作ってきた 4 コンポーネントを `layout.tsx` にまとめて配置し、アプリの枠組みを完成させます。

この step が終わると次が揃います。

- すべてのページで自動的に Header と Footer が付く
- 初回訪問で PaperVeil スプラッシュ
- 内部リンク遷移で NavigationProgress の朱色バー
- `<main>` と `<footer>` の正しい HTML 構造

次の step20 以降は各ページの中身だけに集中できます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| RootLayout | `src/app/layout.tsx` で define する、すべてのページの外枠 |
| `<main>` タグ | HTML5 のセマンティックタグ。ページの主コンテンツを示す |
| `flex-1` | flex 親の残りの空間をすべて使う Tailwind クラス |
| `SITE_META` | step11 で定義した、サイトのタイトルと説明文の定数 |
| metadata export | Next.js の App Router で `<head>` を自動生成する仕組み |
| `Readonly<T>` | TypeScript のユーティリティ型。プロパティを読み取り専用に |

---

## 19-1. 店の建物を完成させる

この step を家を建てる例えで言うとこうなります。

| Phase | 状態 |
|---|---|
| step01-11、Phase A | 土地整備と基礎、CSS、定数、コンポーネント素材 |
| step12-16、Phase B | 部品、暖簾、看板、ロゴ、印章 |
| step17-18 | 屋根と入口、Header と Footer |
| step19、この step | 組み立て完了で家の完成 |

Phase D 以降は各部屋の中身を作る段階に入ります。

### 最終形の構造

```
<html lang="ja">
  <body flex flex-col min-h-screen>
    <PaperVeil />          ← 初回スプラッシュ、最上層、消える
    <NavigationProgress /> ← 画面上部の朱色バー、遷移時だけ
    <Header />             ← sticky header、常時
    <main flex-1>
      {children}           ← 各ページの中身
    </main>
    <Footer />             ← 画面下端の墨色帯
  </body>
</html>
```

> この比喩が対応する範囲。建物が完成すれば部屋の内装に集中できる、という流れ
>
> 対応しない範囲。実際の建築と違い、Next.js のレイアウトは動的に children を差し替えるので、物理的な建物とは違う

---

## 19-2. 実際にやってみる。layout.tsx を書き換える

`src/app/layout.tsx` を丸ごと以下に置き換えます。既存の PaperVeil と NavigationProgress だけの仮配置を上書きします。

```tsx
import type { Metadata } from "next";
import { Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PaperVeil from "@/components/paper-veil";
import NavigationProgress from "@/components/navigation-progress";
import { SITE_META } from "@/constants/copy";
import "./globals.css";

const fontDisplay = Shippori_Mincho_B1({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: true,
});

const fontBody = Zen_Kaku_Gothic_New({
  variable: "--font-zen-kaku",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: SITE_META.title,
  description: SITE_META.description,
};

type Props = Readonly<{
  children: React.ReactNode;
}>;

const RootLayout = ({ children }: Props) => {
  return (
    <html
      lang="ja"
      className={`${fontDisplay.variable} ${fontBody.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        {/*
          flex flex-col で縦並びの flexbox
          min-h-screen で画面高以上に確保
          antialiased でフォントのアンチエイリアス
        */}
        <PaperVeil />
        <NavigationProgress />
        <Header />
        <main className="flex-1">{children}</main>
        {/*
          flex-1 で親 flex の残りスペースを全部使う
          Footer を画面下端に押し出すための鍵
        */}
        <Footer />
      </body>
    </html>
  );
};

export default RootLayout;
```

主な変更点を並べます。

- Header と Footer の import 追加
- SITE_META を使って metadata を定義
- `<Header />` と `<Footer />` を body に配置
- `<main className="flex-1">` で children を包む

---

## 19-3. このコードのポイント

### 19-3-1. 4 要素の並び順とその理由

```tsx
<PaperVeil />              {/* 最上層、fixed、z-1 */}
<NavigationProgress />     {/* 画面上部バー、fixed、z-1 */}
<Header />                 {/* sticky、z-1 */}
<main>{children}</main>    {/* 主コンテンツ */}
<Footer />                 {/* 末尾 */}
```

DOM 順は視覚的重なりとタブキー移動順に影響します。

- DOM 順が後の要素は、z-index が同じなら前面。Tab キーの移動順も後
- PaperVeil と NavigationProgress は fixed で浮いているので、後ろの `<main>` や `<footer>` と物理的に重なる

`z-1` 指定で他より前に来るので、DOM 順は Tab 順の意味合いが大きい。Header、main、Footer と自然に移動できる並び。

### 19-3-2. flex flex-col と flex-1 で Footer の貼り付け

```tsx
<body className="flex min-h-screen flex-col">
  <Header />
  <main className="flex-1">{children}</main>
  <Footer />
</body>
```

これが Footer を画面下端に貼り付けるモダン CSS の定番です。

1. `<body>` を `flex flex-col min-h-screen`、縦並びと画面高以上の高さを確保
2. `<main>` に `flex-1`、残りの縦空間を全部使う

結果。

- コンテンツが短いページは `<main>` が伸びて Footer が下端に
- コンテンツが長いページは `<main>` が必要分だけ、Footer は下に続く

どちらも自然。`position: absolute` や sticky footer ハックを使わず綺麗に仕上がります。

### 19-3-3. main タグのセマンティック

```tsx
<main className="flex-1">{children}</main>
```

`<main>` は HTML5 のセマンティックタグでページの主コンテンツを示します。

| 利点 | 効果 |
|---|---|
| スクリーンリーダー | メインコンテンツにスキップボタンを自動提供 |
| ブラウザのリーダービュー | `<main>` を認識して本文抽出 |
| SEO | 検索エンジンが、ここが主コンテンツ、と認識 |

`<div>` でも見た目は同じですが、意味論が違います。アクセシビリティと SEO の両面で `<main>` が正解。

### 19-3-4. metadata の export

```tsx
export const metadata: Metadata = {
  title: SITE_META.title,
  description: SITE_META.description,
};
```

Next.js App Router の機能。

- `layout.tsx` や `page.tsx` から metadata を export すると
- Next.js が自動で `<head>` に `<title>` と `<meta name="description">` を挿入

`SITE_META.title` は「民泊 / minpaku ── 日本の、余白を旅する。」、step11 で定義、で、ブラウザのタブタイトルに反映されます。

> 💡 ページ固有の title
> 将来 `/listings/[id]/page.tsx` で個別の物件名をタブに出したくなったら、そこで `export const metadata = { title: "...個別タイトル..." }` と書けば layout の設定を上書きできます。

### 19-3-5. Readonly T の意味

```tsx
type Props = Readonly<{
  children: React.ReactNode;
}>;
```

`Readonly<T>` は TypeScript のユーティリティ型です。

- プロパティを読み取り専用にする
- `props.children = "別のもの"` のような代入を型エラーに

RootLayout は children を改変しないので、型で意図を明示します。Next.js のドキュメントもこのパターンを推奨しています。

### 19-3-6. lang="ja" とフォント CSS 変数

```tsx
<html lang="ja" className={`${fontDisplay.variable} ${fontBody.variable}`}>
```

- `lang="ja"` はスクリーンリーダー、自動翻訳、SEO で重要
- `className={...variable}` で `<html>` に CSS 変数を登録するので、子孫全部で `var(--font-shippori)` 等が使える

step05 で書いた構造と同じ。最上位でフォント変数をばらまいています。

---

## 19-4. page.tsx の動作確認コードを整理

step12〜16 で動作確認のため page.tsx にいろいろ仮コードを入れてきました。step20 で Hero セクションとして本格的に書き直しますが、今 step19 では Footer 重複を避ける整理だけやります。

### 今 page.tsx にあるもの、確認

```tsx
// src/app/page.tsx、step16 時点
import Image from "next/image";
import { Button } from "@/components/ui/button";
import SplitText from "@/components/split-text";
import InkStamp from "@/components/ink-stamp";
import InkBrushLoader from "@/components/ink-brush-loader";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] ...">
      <main className="flex flex-col gap-[32px] ...">
        {/* 動作確認用のブロックが並ぶ */}
        <h1><SplitText>静けさに、泊まる。</SplitText></h1>
        <Button>shadcn ボタン</Button>
        <div className="flex items-center gap-6 p-4">
          <InkStamp label="結" delaySeconds={0.3} />
          <InkBrushLoader className="text-washi-shu" ariaLabel="読み込み中" />
        </div>
        <div className="bg-washi-sumi p-8 text-washi-kinari">墨色の箱</div>
        <div className="washi-texture p-10 my-4">
          <p className="font-display text-2xl">和紙の背景</p>
          <p className="font-body text-sm mt-4">サブ</p>
        </div>
        <Image src="/next.svg" ... />
        {/* Deploy now、Read our docs ボタンのリンク */}
        <ol>...</ol>
      </main>
      <footer>...</footer>  {/* create-next-app のデフォルト */}
    </div>
  );
}
```

### 整理のポイント

`<main>` が重複しています、layout.tsx の `<main>` と page.tsx の `<main>`。これは意味論的に不正です、複数の `<main>` は HTML 仕様違反。

ただし step19 で本格的に書き直すのは手間なので、step20、Hero 実装、まで仮の状態で置いておく方針にします。動作は問題ない、HTML 仕様違反はブラウザが寛容。

今 step19 でやるべき整理は、page.tsx 末尾の `<footer>` を削除することです。layout.tsx の Footer と重複するためです。

```tsx
// 削除対象、create-next-app デフォルトの <footer>
<footer className="row-start-3 flex gap-[24px] ...">
  <a href="...">Learn</a>
  <a href="...">Examples</a>
  <a href="...">Go to nextjs.org →</a>
</footer>
```

この `<footer>` だけ削除すれば、step20 まで仮の状態で持ち堪えられます。

---

## 19-5. 動作確認

`npm run dev` で `http://localhost:3000` を開き、次を確認します。

1. ページ上部に Header、ロゴ「民泊」とナビ 2 項目、ログインと無料ではじめる
2. 中央にこれまでの動作確認コード、SplitText、Button、InkStamp、InkBrushLoader、washi-texture、bg-washi-sumi
3. ページ下部に Footer、墨色の 3 カラム、ブランド名、サイトマップ、朱色線、コピーライト
4. 初回訪問では PaperVeil が一瞬見えて消える
5. Header のログインボタンをクリックすると画面上部に朱色の線が伸びて 404 ページへ遷移
6. スクロールすると Header が上端に sticky で貼り付く
7. ブラウザタブに「民泊 / minpaku ── 日本の、余白を旅する。」と表示

---

## 19-6. Q&A

### Q1. なぜ PaperVeil を main の外、body 直下、に置くのか

PaperVeil は画面全体を覆うため、`<main>` の内側に置くと `<main>` の制約、flex-1 の幅など、に影響されてしまいます。

また、意味論的にも次のとおり。

- `<main>` はページの主コンテンツ
- PaperVeil はページロード時の装飾、コンテンツではない

なので body 直下が正解。fixed で画面を覆うので、DOM 上の位置は基本的に関係ないのですが、意味論的に外が適切です。

### Q2. main が 2 つある、layout.tsx と page.tsx、これは問題？

HTML 仕様上は `<main>` は 1 ページに 1 つだけが正しい。

本教材の step19 時点では次の状態。

- layout.tsx の `<main className="flex-1">{children}</main>` が 1 つ
- page.tsx の `<main className="...">` が 1 つ

重複しています。step20 で page.tsx を完全に書き直すときに page.tsx 側の `<main>` を削除して `<div>` か `<section>` に置き換えます。

現時点では動作問題なしだが、step20 で必ず解消します。

### Q3. Header の sticky が効かない、上端に来ない

`<body>` に overflow 制約や height 制約がないか確認。`flex min-h-screen flex-col` で OK のはずです。

もし sticky の `top-0` が Header の下端基準になっていたら、`top-0` の仕様を確認。Header の `top-0` は要素の上端が画面の上 0px、で固定、という意味。正しく機能するはずです。

### Q4. Vercel にデプロイしたときも metadata は効く？

はい、同様に効きます。Next.js App Router の metadata export は、Vercel の SSR、静的エクスポート、SSG のすべてで `<head>` に反映されます。

step67 で Vercel デプロイを扱うときに再確認します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/layout.tsx` に PaperVeil、NavigationProgress、Header、Footer がすべて揃っている
- [ ] Header が画面上部に sticky で貼り付き、Footer が画面下端に貼り付いている
- [ ] 初回訪問で PaperVeil が動き、2 回目以降はスキップ
- [ ] Header のログインリンクをクリックで NavigationProgress が動く
- [ ] `<main>` タグが children を包んでいる
- [ ] ブラウザタブのタイトルが SITE_META の値に変わっている
- [ ] console エラー 0

</details>

---

## よくあるつまずき

### Footer が画面中央に来てしまう

`<body>` の `min-h-screen` か `<main>` の `flex-1` のどちらかが欠けている。両方必要です。

### Header が他の要素と重なる、透明背景

`bg-background/85 backdrop-blur-md` は正常動作。後ろに色の強い要素があると透けて見える、意図した挙動です。

### PaperVeil が永久に消えない

`document.fonts.ready` が resolve しない。Google Fonts の読込失敗。Network タブで確認。step13 の Q 参照。

### children が表示されない

`<main>{children}</main>` の中で渲染されているか確認。

### ブラウザタブのタイトルが Create Next App のまま

layout.tsx の metadata export が書き換わっているか確認。dev サーバーを再起動すると確実です。

---

## 🎉 Phase C 完了

Phase C、レイアウト、の 3 step が完了しました。これでアプリの枠組みが確立。

| step | コンポーネント |
|---|---|
| step17 | Header 骨格、sticky と backdrop-blur |
| step18 | Footer、3 カラムと動的年号 |
| step19 | RootLayout 統合 |

次の Phase D から、各ページの中身を作る段階に入ります。

---

## 次のステップへ

次の step20 から Phase D、LP 構築、に入ります。トップページ、`/`、を 4 セクションで組み立てていきます。

- step20 は Hero、HeroSlideshow、SplitText、2 CTA
- step21 は「間」セクション、物件カード 4 枚
- step22 は「庭」セクション
- step23 は「暮」セクション、3 エッセイと結び

step14-16 で仮に置いていた動作確認コードは、step20 で完全に書き直されます。

次は [step20 Hero セクション、HeroSlideshow、SplitText、2 CTA](./step20.md) へ。
