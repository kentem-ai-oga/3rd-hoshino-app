# step23 「暮」セクション、3 エッセイと結び、Phase D 完成

> ゴール。「庭」の下に墨色の重厚なセクション「暮」が追加される。3 つのエッセイ、静、間、余が左右交互に並び、最後に結びの 3 行で LP を締める。

> 前提条件。step22 まで完了して「庭」セクションが表示される状態。

Phase D の最終 step です。LP の締めくくりとなるセクションを作ります。ここまでの 3 セクションは明るい背景でしたが、「暮」は墨色の夜のような重厚さで、アプリのコンセプトを凝縮します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `washi-texture-sumi` | 墨色の和紙テクスチャ。step07 で定義 |
| `id="concept"` | Hero のコンセプトボタンのスムーズスクロール先 |
| `md:flex-row-reverse` | MD+ で flex の並び順を逆にする。左右反転 |
| `text-[9rem]` | Tailwind デフォルトを超える任意値で、144px 超の巨大文字 |
| `leading-[2.1]` | 行高 2.1。縦書き書物のような広い余白 |
| 結びの 3 行 | LP の締めくくり。アプリのキャッチコピー |

---

## 23-1. 夕暮れの座敷

LP を通して歩いてきたユーザーが最後に辿り着く場所です。「間」で物件を見て、「庭」で一息。そして「暮」で、このアプリが何を大事にしているかを聞く。

茶室に例えるなら、こう対応します。

- Hero は玄関
- 間は茶室
- 庭は露地
- 暮は座敷で、茶を飲みながらの対話

3 つのエッセイは、アプリの章名である静、間、余のそれぞれに対応します。

- 静は静けさの定義
- 間はホテルでも家でもない宿の形
- 余は余白の中に旅が戻る

> この比喩が対応する範囲。章の構成とテンポ、賑やかから静へ、そして重厚へ。
>
> 対応しない範囲。実際の茶室体験の全てではない。Web の LP では視覚的雰囲気だけを借りる。

---

## 23-2. 実際にやってみる。page.tsx に「暮」セクションを追加

import に追加します。

```tsx
import { CONCEPT_SECTION_COPY } from "@/constants/copy";
```

「庭」セクションの `</section>` の直後に置きます。

```tsx
<section id="concept" className="relative washi-texture-sumi py-32 md:py-40">
  {/*
    id="concept": Hero の CTA「#concept」アンカーの着地点
    washi-texture-sumi: 墨色の和紙テクスチャ
    py-32 md:py-40: 縦パディング 128px / 160px（他より大きい）
  */}
  <div className="container mx-auto px-4 md:px-6">
    {/* 中央の見出し */}
    <div className="mx-auto max-w-3xl space-y-7 text-center">
      {/* mx-auto max-w-3xl: 中央寄せ + 最大幅 768px */}
      <h2 className="font-display text-3xl tracking-[0.1em] md:text-5xl">
        {CONCEPT_SECTION_COPY.headline}
      </h2>
      <div className="shu-rule mx-auto w-40" />
      {/* shu-rule: 朱色のフェード線（step08）/ w-40: 幅 160px */}
      <p className="font-body text-base leading-relaxed text-washi-kinari/80">
        {CONCEPT_SECTION_COPY.body}
      </p>
    </div>

    {/* 3 エッセイの左右交互配置 */}
    <div className="mt-28 space-y-28 md:mt-40 md:space-y-40">
      {/* space-y-28/40: エッセイ間の縦間隔 */}
      {CONCEPT_SECTION_COPY.essays.map((essay, index) => {
        const isReversed = index % 2 === 1;
        return (
          <article
            key={essay.label}
            className={`mx-auto flex max-w-5xl flex-col gap-8 md:items-start md:gap-20 ${
              isReversed ? "md:flex-row-reverse" : "md:flex-row"
            }`}
          >
            {/*
              max-w-5xl: 最大幅 1024px
              flex flex-col: モバイルは縦並び
              md:flex-row / md:flex-row-reverse: MD+ で左右交互
              md:items-start: 縦方向は上端揃え
            */}
            <span className="shrink-0 font-display text-7xl leading-none text-washi-shu md:text-[9rem]">
              {/*
                shrink-0: flex で縮まない
                text-7xl md:text-[9rem]: モバイル 72px / MD+ 144px
              */}
              {essay.label}
            </span>
            <div className="space-y-6 md:flex-1 md:pt-4">
              <h3 className="font-display text-2xl leading-[1.6] tracking-[0.1em] text-washi-kinari md:text-3xl">
                {essay.headline}
              </h3>
              <div className="shu-rule w-20" />
              <div className="space-y-3 font-body text-base leading-[2.1] text-washi-kinari/80 md:text-[15px]">
                {/* leading-[2.1]: 行高 2.1（縦書き風の開放感）*/}
                {essay.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>

    {/* 結びの 3 行 */}
    <div className="mx-auto mt-28 max-w-xl space-y-2 text-center md:mt-40">
      <div className="shu-rule mx-auto mb-10 w-16" />
      {CONCEPT_SECTION_COPY.closingLines.map((line) => (
        <p
          key={line}
          className="font-display text-lg leading-[1.9] tracking-[0.15em] text-washi-kinari md:text-xl"
        >
          {line}
        </p>
      ))}
    </div>
  </div>
</section>
```

---

## 23-3. このコードのポイント

### 23-3-1. `id="concept"` で Hero からジャンプ

```tsx
<section id="concept" ...>
```

Hero のセカンダリ CTA は `<Link href="#concept">コンセプト</Link>` と書きました。step20 です。この `id="concept"` がその着地点。step06 で設定した `html { scroll-behavior: smooth }` が効いて、ぬるっと移動します。

### 23-3-2. `index % 2 === 1` で左右交互

```ts
const isReversed = index % 2 === 1;
```

```tsx
<article className={`... ${isReversed ? "md:flex-row-reverse" : "md:flex-row"}`}>
```

3 エッセイの配置はこうなります。

- index 0 の静は左漢字から右本文で通常
- index 1 の間は右漢字から左本文で反転
- index 2 の余は左漢字から右本文で通常

視線が左右に揺れることで読みやすくなり、紙面のリズムが生まれます。雑誌の 3 段見出しと同じ手法です。

### 23-3-3. `text-7xl md:text-[9rem]` の巨大文字

```tsx
<span className="... text-7xl leading-none text-washi-shu md:text-[9rem]">
  {essay.label}  {/* "静" / "間" / "余" */}
</span>
```

モバイルは `text-7xl` で 72px。MD+ は `text-[9rem]` で 144px。Tailwind のデフォルト `text-9xl` は 128px なのですが、それを超える任意値を指定しています。

漢字 1 字をポスター風に置くのがこの章の視覚の核です。`text-washi-shu` で朱色に塗ります。

### 23-3-4. `leading-[2.1]` の広い行間

```tsx
<div className="... leading-[2.1] ...">
  <p>町の朝のささやきが聞こえる場所。</p>
  <p>自分の足音に気づく廊下。</p>
</div>
```

通常の Web テキストの行高は 1.5。その 2.1 倍は縦書き書物のような広さで、詩のような行になります。

短い段落、1 行 20 字程度をたくさん並べる設計で、行間のゆとりが読むリズムを作ります。

### 23-3-5. 結びの 3 行の役割

```tsx
<p>ホテルでもない、家でもない。</p>
<p>数日だけその町の誰かの家に泊まる。</p>
<p>それを minpaku と呼ぶ。</p>
```

この 3 行でアプリのコンセプトが言語化されます。本教材の LP の最終着地点です。

- `max-w-xl`、576px で狭い横幅にして改行を自然に
- `leading-[1.9]` の行高。エッセイ本文より少し詰める
- `tracking-[0.15em]` で文字間隔を広めに

---

## 23-4. Phase D 完了。page.tsx の全体像

トップページ `src/app/page.tsx` には以下 4 セクションが並びます。

```
<PaperVeil />                   ← layout.tsx から常駐
<NavigationProgress />          ← 〃
<Header />                      ← 〃

=== page.tsx の <div className="flex flex-col"> ===

  <section className="hero-viewport ...">   ← step20: Hero
    <HeroSlideshow />
    <div className="hero-scrim" />
    [headline + body + 2 CTA]
  </section>

  <section className="washi-texture py-28"> ← step21: 間
    [間 label + headline]
    [Grid: 4 ListingCard]
    [すべての宿を見る CTA]
  </section>

  <section className="bg-card py-28">       ← step22: 庭
    [庭 + headline | body]
  </section>

  <section id="concept" className="washi-texture-sumi ..."> ← step23: 暮
    [中央 headline + body]
    [3 essays（static / 間反転 / 余）]
    [結びの 3 行]
  </section>

=== page.tsx 終わり ===

<Footer />                      ← layout.tsx から常駐
```

これで商用 LP と遜色ない完成度のトップページが動きます。

---

## 23-5. Q&A

### Q1. Hero のコンセプトボタンで飛ばない

考えられる原因は 3 つ。

1. `<section id="concept">` の `id` が抜けている
2. Hero 側で `<Link href="#concept">` の `#` が抜けている
3. `html { scroll-behavior: smooth }` が `globals.css` になくて瞬時スクロールしている、すると見えにくい

1 と 2 を確認してから、それでも動かなければ dev を再起動。

### Q2. `md:text-[9rem]` が効かない

Tailwind JIT が任意値を検出できない可能性があります。静的文字列として書かれているか確認してください。

```tsx
// 動的連結はダメ
const size = "9rem";
className={`text-[${size}]`}

// 静的ならOK
className="text-[9rem]"
```

本教材のコードは静的記述なので大丈夫です。

### Q3. 2 つ目のエッセイ、間が反転しない

`index % 2 === 1` の判定を追ってみます。

- index 0 なら `0 % 2 === 0` で false。反転しない
- index 1 なら `1 % 2 === 1` で true。反転する
- index 2 なら `2 % 2 === 0` で false。反転しない

もし反転しないなら、map の index が正しく渡されているか `console.log` で確認してください。

### Q4. 墨色背景が意図と違う色に見える

`washi-texture-sumi` は step07 で定義した墨色と 2 つの radial-gradient です。モニターのカラー補正、特に P3 ディスプレイで微妙に違って見えることがあります。OKLCH の値としては正しいのでコード側で直すべき問題ではありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] page.tsx の「庭」の下に「暮」セクションが追加
- [ ] `id="concept"` が付与されて、Hero のリンクの着地点になっている
- [ ] 「暮らす。」の中央見出しと朱色の線
- [ ] 3 つのエッセイ、静、間、余が並び、2 つ目の間だけ左右反転
- [ ] 漢字が巨大、MD+ で 144px で朱色
- [ ] 結びの 3 行が中央揃えで表示
- [ ] LP が 4 セクション + Header + Footer で完成

</details>

---

## よくあるつまずき

### Hero のコンセプトでジャンプしない

Q1 を参照してください。`id` と `href` の両方を確認。

### 2 つ目のエッセイが反転しない

Q3 を参照。`index % 2 === 1` の判定。

### モバイルで漢字がはみ出る

`shrink-0` が効かず縮む可能性があります。親の max-w-5xl を `max-w-full` にしてみてください。

### 行間が詰まっていて読みにくい

`leading-[2.1]` が効いていません。任意値なので `[2.1]` の角括弧は必須。Tailwind JIT の静的検出を確認します。

---

## 🎉 Phase D 完了

これで Phase D の LP 構築が完了です。LP の 4 セクション、Hero、間、庭、暮がすべて揃い、商用レベルのトップページが動作します。

### ここまでの進捗

| Phase | 内容 | step |
|---|---|---|
| pilot | Next.js + shadcn + 和モダン | step01-06 |
| A残 | CSS utilities、keyframes、定数 | step07-11 |
| B | 演出 5 コンポーネント | step12-16 |
| C | Header、Footer、Layout 統合 | step17-19 |
| D | LP 4 セクション | step20-23 |

次の Phase E からは、ダミーで動いている「間」のカードを実データに変えるための準備に入ります。Supabase を使ったデータ層の構築です。

---

## 次のステップへ

次の step24 から Phase E、Supabase セットアップに入ります。まず Supabase プロジェクトを作って、Project URL と anon key を `.env.local` に設定します。外部サービスのセットアップ回なので、コードは書きません。

次は [step24 Supabase プロジェクトを作る](./step24.md) へ。
