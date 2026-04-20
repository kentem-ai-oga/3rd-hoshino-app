# step17 Header の骨格、Server Component 版

> ゴール。`src/components/header.tsx` が作られて、ロゴ、ナビ、ログインボタン、無料ではじめるボタンの 4 要素が sticky で画面上部に張り付く未ログイン Header ができる。

> 前提条件。step16 まで完了していて、Phase B 演出コンポーネントが完備されている状態。

Phase C、レイアウト、の最初の step です。ここから 3 step で Header、Footer、RootLayout 統合を作り、アプリの枠組みを固めます。

Header は未ログイン状態の静的な Server Component として骨格だけ作ります。Supabase Auth と連動した、ログイン中ならアバターとマイページ、未ログインならログインと登録、という動的切替は、step44、Header auth 連動、で Client Component 化します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Server Component | サーバーで事前レンダーされる React コンポーネント、`"use client"` なし |
| `sticky` | スクロールが指定位置に達したら固定される CSS position 値 |
| `backdrop-blur-md` | 背景の自分の真後ろをぼかす効果、磨りガラス風 |
| container クラス | Tailwind の最大幅制限と中央寄せを一括設定 |
| 2 種類の CTA | ログイン、サブ、と無料ではじめる、メイン、の視覚的優先順位 |
| `asChild` | Button の代わりに子要素をレンダーする shadcn の機能、step04 で学習 |

---

## 17-1. 店の看板と案内板

店の入り口には看板、ブランド名、と案内板、どこに何があるか、があります。お客さんは入店時も移動中も、これらを目で拾います。

Header はそれと同じです。

- 看板は「民泊 / minpaku」ブランドロゴ
- 案内板はナビゲーション、ホームや物件一覧
- 接客はログインや無料登録ボタン

### sticky の意味

店の看板は入り口から見える位置に付けっぱなし。Header も常に画面上端に貼り付いていて、スクロールしても見え続けるので sticky。

```
通常（static）:              sticky:
┌──────────┐                ┌──────────┐
│ Header   │  スクロールで    │ Header   │ 貼り付く
├──────────┤     消える       ├──────────┤
│ コンテンツ  │                 │ Content   │ スクロール
│          │                 │          │
│ ...      │                 │ ...      │
└──────────┘                 └──────────┘
```

> この比喩が対応する範囲。常に見えるロゴとナビとしての Header の役割
>
> 対応しない範囲。実際の店の看板は物理的で動かないが、Web の sticky はスクロールとの動的関係。同じではない

### 2 段階式の実装理由

| 段階 | step | 目的 |
|---|---|---|
| 今、step17 | 静的骨格 | ナビとロゴの見た目を確立、Server Component のまま |
| step44 | Client 化 | Supabase Auth と連動、ログイン状態で切替、モバイルハンバーガー |

なぜ 2 段階にするのか。step17 時点で Supabase はまだ入っていないからです。認証基盤、step24 以降、ができる前に Header を完成させたいなら、静的な骨組みだけ作るのが合理的。

---

## 17-2. 実際にやってみる。header.tsx を書く

`src/components/header.tsx` を新規作成します。

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND, NAV_COPY } from "@/constants/copy";
import { ROUTES } from "@/constants";

const navLinks = [
  { name: NAV_COPY.home, href: ROUTES.HOME },
  { name: NAV_COPY.listings, href: ROUTES.LISTINGS },
] as const;

const Header = () => {
  return (
    <header className="sticky top-0 z-1 border-b border-border/60 bg-background/85 backdrop-blur-md">
      {/*
        sticky でスクロールしても画面上部に張り付く
        top-0 で上端から 0px で固定
        z-1 は z-index 1、CLAUDE.md ルール
        border-b は下側にボーダー
        border-border/60 で枠色を 60% 透明
        bg-background/85 で背景色を 85% 不透明、15% 透ける
        backdrop-blur-md で自分の背後を中程度ぼかす、磨りガラス効果
      */}
      <div className="container mx-auto px-4 md:px-6">
        {/*
          container で最大幅を画面サイズに応じて制限
          mx-auto で左右マージン auto で中央寄せ
          px-4 md:px-6 で横パディング 16px、MD+ で 24px
        */}
        <div className="flex h-20 items-center justify-between">
          {/*
            flex で横並び
            h-20 で高さ 80px
            items-center で縦中央揃え
            justify-between で子要素を両端に、ロゴ左、ナビ右
          */}
          <Link href={ROUTES.HOME} className="flex items-baseline gap-3">
            {/*
              items-baseline でベースライン揃え、日本語ロゴと英語ロゴが綺麗に並ぶ
              gap-3 で子要素間 12px
            */}
            <span className="font-display text-2xl tracking-[0.18em] text-foreground">
              {/*
                font-display で明朝体、Shippori Mincho
                text-2xl で 24px
                tracking-[0.18em] で文字間隔を広く、和モダン
                text-foreground で墨色
              */}
              {BRAND.NAME_JA}
            </span>
            <span className="hidden font-body text-[10px] uppercase tracking-[0.5em] text-muted-foreground sm:inline">
              {/*
                hidden sm:inline で SM+ で表示、モバイルでは非表示
                font-body で丸ゴシック
                text-[10px] で 10px
                uppercase で大文字
                tracking-[0.5em] で文字間隔 0.5em
                text-muted-foreground で薄い墨色
              */}
              {BRAND.NAME_EN}
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {/*
              hidden md:flex で MD 未満では非表示、MD+ で flex 横並び
              gap-8 で項目間 32px
            */}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-body text-sm tracking-[0.2em] text-foreground/75 transition-colors hover:text-primary"
              >
                {/*
                  text-foreground/75 で墨色の 75% 不透明、少し薄め
                  transition-colors でホバー時の色変化を滑らかに
                  hover:text-primary でホバーで朱色に
                */}
                {link.name}
              </Link>
            ))}

            <div className="flex items-center gap-4 border-l border-border pl-6">
              {/*
                border-l と pl-6 で左側にボーダー、24px パディング、ナビと CTA の区切り
              */}
              <Button
                asChild
                variant="ghost"
                className="font-body tracking-[0.2em]"
              >
                {/*
                  asChild で Button は自分の要素を出さず、子の `<Link>` を使う
                  variant="ghost" で背景なしのスタイル、サブ CTA
                */}
                <Link href={ROUTES.LOGIN}>{NAV_COPY.login}</Link>
              </Button>
              <Button
                asChild
                className="rounded-none bg-primary font-body tracking-[0.2em] text-primary-foreground hover:bg-primary/90"
              >
                {/*
                  rounded-none で角を四角く、和モダン
                  bg-primary で朱色背景、主 CTA
                  hover:bg-primary/90 でホバーで 90% 透明度に、ほんの少し明るく
                */}
                <Link href={ROUTES.LOGIN}>{NAV_COPY.register}</Link>
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
```

---

## 17-3. このコードのポイント

### 17-3-1. sticky top-0 で画面上部に貼り付く

```tsx
<header className="sticky top-0 z-1 ...">
```

sticky は通常のスクロールと指定位置で固定の組み合わせです。

- 初期状態は通常通りドキュメントフローに配置
- スクロールが進んで要素が `top: 0` に達するとそこで固定
- スクロールを戻すと固定を解除して元の位置に戻る

`top-0` は画面の上端、0px、で固定を指定。`top-10` にすれば上から 40px のところで固定になります。

### 17-3-2. backdrop-blur-md の磨りガラス効果

```tsx
className="... bg-background/85 backdrop-blur-md"
```

| プロパティ | 意味 |
|---|---|
| `bg-background/85` | 背景色 85% 不透明、15% 透ける |
| `backdrop-blur-md` | 自分の真後ろをぼかす、中程度のぼかし |

これで、Header の後ろに見えるコンテンツがぼやけた感じで透け、磨りガラスのような高級感が出ます。iOS のシステム UI、通知センター、Dock など、で多用される手法。

### 17-3-3. container mx-auto の中央寄せ

```tsx
<div className="container mx-auto px-4 md:px-6">
```

Tailwind の container クラスは、画面幅に応じて最大幅を自動調整します。

| 画面幅 | container の max-width |
|---|---|
| sm、640px+ | 640px |
| md、768px+ | 768px |
| lg、1024px+ | 1024px |
| xl、1280px+ | 1280px |
| 2xl、1536px+ | 1536px |

`mx-auto` で中央寄せ。`px-4 md:px-6` で左右パディング。これで大画面でも max 1536px で止まる設計。

### 17-3-4. flex h-20 items-center justify-between

Header の中身の配置です。

```tsx
<div className="flex h-20 items-center justify-between">
```

- flex で横並び
- h-20 で高さ 80px、4px × 20
- items-center で縦方向中央揃え
- justify-between で最初の子要素は左端、最後の子要素は右端、間は均等スペース

これでロゴは左、ナビは右に綺麗に配置。

### 17-3-5. Button asChild の再登場

```tsx
<Button asChild variant="ghost">
  <Link href={ROUTES.LOGIN}>{NAV_COPY.login}</Link>
</Button>
```

step04 で学んだ asChild。Button が自分の `<button>` 要素を出さず、代わりに中の `<Link>`、内部的には `<a>`、を出力します。

これで次が実現します。

- Button のスタイル、variant、size、hover、を維持
- でも実際の HTML は `<a href="/login">` として出力
- SEO 的にもアクセシビリティ的にも正しいリンク要素

ボタンの見た目でリンクとして機能させる定石。

### 17-3-6. 2 種類の CTA の使い分け

```tsx
<Button variant="ghost">{NAV_COPY.login}</Button>     {/* サブ */}
<Button className="bg-primary ...">{NAV_COPY.register}</Button>  {/* メイン */}
```

両方とも `ROUTES.LOGIN` に飛びますが、視覚的優先順位を変えます。

| | ログイン | 無料ではじめる |
|---|---|---|
| variant | ghost、背景なし | 背景あり、朱色 |
| 対象 | 既存ユーザー | 新規ユーザー |
| 視覚重み | 軽い | 重い、目立つ |

新規ユーザーの方が動機が弱いので、ボタンを目立たせてコンバージョンを上げる、という UX 設計。

### 17-3-7. モバイル対応は step44 で

```tsx
<nav className="hidden md:flex">
```

`hidden md:flex` で、MD 未満では `display: none`、MD+ で `display: flex`。

モバイルではロゴだけ見える状態。ナビとボタンが消えるので、このままでは不親切。step44 でハンバーガーメニューを足して、モバイルでもフル機能にします。

---

## 17-4. まだ layout.tsx に入れない

Header を作りましたが、この step では `layout.tsx` への配置はしません。

理由。PaperVeil、step12-13、、NavigationProgress、step14、、Header、Footer、step18、を同時に配置する方が、全体の並びが見やすいからです。

step19 で RootLayout 統合としてまとめて配置します。

今は TypeScript コンパイルが通れば OK。dev server の HTTP 200 が維持されれば動作確認完了です。

---

## 17-5. Q&A

### Q1. なぜ Server Component にするのか。Client の方が便利では？

Server Component のメリット。

- 初期描画が速い、事前レンダー済みの HTML が届く
- bundle size が小さい、クライアント側の JS が少ない
- SEO に有利、HTML に最初から内容が入っている

Header はリンクとボタンの集合で、動的な状態管理は不要、step44 まで。Server Component で十分です。

なんでも Client Component にすればいいと考えがちですが、Next.js App Router は必要なときだけ Client が基本姿勢。

### Q2. sticky top-0 が効かない、固定されない

考えられる原因。

1. 親要素に `overflow: hidden`。sticky は親の overflow 制約に縛られる。親が overflow hidden だと効かない
2. 親要素に `position: static` 以外の position。sticky は直接の親の position に影響される場合あり
3. 高さ不足。ページのコンテンツが少なくてそもそもスクロールできない

通常のページでは問題なし。step19 で RootLayout に入れた後、ページ本体が長くなればスクロールで sticky の挙動が見えます。

### Q3. container クラスの max-width を変えたい

Tailwind v4 では `@theme inline` で `--container-sm` などを上書きできますが、本教材ではデフォルトで OK。もし変えたい場合はこう書きます。

```css
@theme inline {
  --container-md: 900px;
  --container-lg: 1200px;
}
```

ただしデフォルトで十分綺麗に見えることが多いです。

### Q4. Safari で backdrop-blur-md が効かない

現代の Safari は対応しています、13+。ただし次の点に注意。

- 古い iOS Safari、14.5 未満、は `-webkit-backdrop-filter` プレフィックスが必要
- Windows 旧 Edge、Chromium 以前、は非対応

本教材は 2023 年以降のモダンブラウザ前提。古いブラウザではぼかしが効かずに半透明だけになりますが、機能的には問題なし、見た目が少し違うだけ。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/components/header.tsx` が Server Component として作られた、`"use client"` なし
- [ ] `navLinks` 配列に 2 項目、ホームと物件一覧
- [ ] `BRAND.NAME_JA` を明朝体で表示
- [ ] 「ログイン」、ghost、と「無料ではじめる」、朱色背景、の 2 ボタン
- [ ] TypeScript エラー 0

</details>

---

## よくあるつまずき

### `Cannot find module '@/components/ui/button'`

step03 で shadcn init や add button がされていない。step03 を再確認。

### asChild で TypeScript エラー

asChild は Button の props に含まれている、step03 で shadcn@2 add button で生成。`src/components/ui/button.tsx` で `asChild?: boolean` があるか確認。

### ROUTES.LOGIN が undefined

step10 で作った `src/constants/index.ts` に `LOGIN: "/login"` があるか確認。

### backdrop-blur-md が効かない

Q4 参照。古いブラウザ。現代ブラウザなら問題なし。

---

## 次のステップへ

次の step18 では Footer を作ります。墨色背景、`washi-texture-sumi`、の重厚な 3 カラムレイアウト、年号を自動更新するコピーライトなど。Server Component のまま、`FOOTER_COPY` と `NAV_COPY` を消費します。

次は [step18 Footer を作る](./step18.md) へ。
