# step22 「庭」セクション

> ゴール。「間」の下にシンプルな 2 カラムのブリッジセクションが追加される。左に大きな「庭」、右に本文のみ。

> 前提条件。step21 まで完了していて、「間」セクションに 4 枚のカードが並ぶ状態。

Phase D の 3 つ目。LP の構成を俯瞰するとこうなります。

```
Hero、顔             画像いっぱい、賑やか
  ↓
間、物件 4 枚         カード 4 枚、密度高い
  ↓
庭、ブリッジ          シンプル、静か  ← この step
  ↓
暮、エッセイ          読み物、密度中
```

「庭」は章の切り替えを視覚的に示す余白。情報量は控えめですが、和モダン LP の呼吸を担う重要なセクションです。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| ブリッジセクション | 章と章を繋ぐ、情報量の少ない余白のようなセクション |
| `bg-card` | step06 で定義した、背景色より 0.02 だけ明るいカラー |
| `md:border-l` | MD 以上で左ボーダーを付ける、2 カラムの仕切り線 |
| `leading-none` | 行高とフォントサイズを同じに。大きな文字で上下余白を殺す |
| `items-center` | grid 内の子要素を縦中央揃え |

---

## 22-1. 茶室に続く露地

和風の高級店では、玄関、Hero、から奥の座敷、暮、へ直結せず、間に小さな庭、露地、を挟みます。露地を歩きながら気持ちを整える。

LP の「庭」セクションもそれと同じ。

- 「間」で 4 枚の物件を眺めた後
- 「庭」で一息入れて
- 「暮」のエッセイに入っていく

> この比喩が対応する範囲。章の切替を物理的な移動として演出する役割
>
> 対応しない範囲。Web には空間移動はないので、スクロールと背景色の違いが露地の役割を演じる

### 見た目の特徴

| 要素 | 内容 |
|---|---|
| 背景 | bg-card、washi-kinari-soft、で間より 0.02 だけ明るい |
| 2 カラム | 左に「庭」と見出し、右に本文 |
| 仕切り | md:border-l で縦線、MD+ のみ |

---

## 22-2. 実際にやってみる。page.tsx に「庭」セクションを追加

`src/app/page.tsx` の「間」セクション `</section>` の直後に追記します。

```tsx
import { NIWA_SECTION_COPY } from "@/constants/copy";
// import の末尾に追加
```

セクション本体を書きます。

```tsx
<section className="relative bg-card py-28">
  {/*
    bg-card は washi-kinari-soft、間より明度 +0.02
    py-28 で縦パディング 112px
  */}
  <div className="container mx-auto px-4 md:px-6">
    <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
      {/*
        md:grid-cols-2 で MD 以上で 2 カラム
        items-center で縦中央揃え、左右の要素の高さが違っても中央で揃う
        gap-10 md:gap-16 でモバイル 40px か MD+ 64px
      */}
      <div className="space-y-4">
        <span className="block font-display text-6xl leading-none text-primary">
          {/*
            text-6xl で 60px の巨大漢字
            leading-none で行高 1、上下余白を殺す
            text-primary で朱色
          */}
          {NIWA_SECTION_COPY.label}
        </span>
        <h2 className="font-display text-3xl tracking-wider text-foreground md:text-4xl">
          {NIWA_SECTION_COPY.headline}
        </h2>
      </div>
      <div className="md:border-l md:border-border md:pl-12">
        {/*
          md:border-l で MD+ で左ボーダー、2 カラムを仕切る縦線
          md:border-border で色は --border、霞色
          md:pl-12 で左パディング 48px、線とテキストが密着しないように
        */}
        <p className="font-body text-base leading-relaxed text-muted-foreground">
          {NIWA_SECTION_COPY.body}
        </p>
      </div>
    </div>
  </div>
</section>
```

---

## 22-3. このコードのポイント

### 22-3-1. bg-card の絶妙な色違い

step06 で定義した値を再掲します。

```css
--card: var(--washi-kinari-soft);   /* oklch(0.97 0.012 85) */
--background: var(--washi-kinari);  /* oklch(0.95 0.012 85) */
```

`--card` は `--background` より明度が 0.02 だけ明るい。ほぼ同じ色に見えるが、隣接配置すると境界がうっすら感じられます。

「間」、washi-texture、と「庭」、bg-card、を並べるとこうなります。

- 明確な線はない
- でもなんとなく背景が変わったとユーザーが気づく
- 空気で章を切る和モダンの品の良さ

### 22-3-2. leading-none の効果

```tsx
<span className="... text-6xl leading-none ...">
  {NIWA_SECTION_COPY.label}  {/* "庭" */}
</span>
```

デフォルトの行高は 1.5、leading-normal。text-6xl、60px、に 1.5 倍すると行高 90px になり、上下に 15px ずつ余白ができます。

`leading-none` は行高 1、つまり 60px に縮めて、文字がぴたりとボックスに収まります。巨大な飾り文字には必須テクニック。

### 22-3-3. items-center で左右の高さを揃える

```tsx
<div className="grid items-center md:grid-cols-2">
```

左カラム、「庭」と見出し 2 行、と右カラム、本文 3 行程度、は高さが違います。`items-center` でそれぞれのカラムを縦中央に揃えると、バランスが取れます。

### 22-3-4. md:border-l のレスポンシブボーダー

```tsx
<div className="md:border-l md:border-border md:pl-12">
```

モバイル、MD 未満、はこう。

- `md:` プレフィックスが効かないのでボーダーなし、パディングなし
- 1 カラムなので縦線も意味がない

MD+ はこう。

- 2 カラムの境界に 1px の縦線
- 線から 48px 離してテキスト

`md:` プレフィックスでレスポンシブに切り替える定石。

### 22-3-5. ブリッジとしての最小情報量

```
<h2>静かな町、静かな宿。</h2>
<p>観光地の喧騒から、少し離れたところに。</p>
```

「庭」に含まれる文字は非常に少ない。一呼吸分の文言で十分。ここで詳しく語ると「庭」ではなくなります。

---

## 22-4. Q&A

### Q1. 背景色が「間」と同じに見える。変わっていないのでは？

正常です。bg-card と washi-texture の背景色は明度差 0.02 しかなく、パッと見では分からない設計。

スクロールしている間になんとなく明るくなったと感じればそれで成功。強調したくない章切替を色ではなく空気で表現するのが和モダンの作法。

もし明確な差が欲しいなら、`--card` の値を `oklch(0.93 0.012 85)` などに変えれば違いが出ます、本教材のデフォルトでは採用しません。

### Q2. 縦線が薄くて見えない

`--border` の色、washi-kasumi-sub、は意図的に薄い色です。存在を強調しないのが和モダンの流儀。

DevTools の Elements で該当要素を Inspect すると、1px のボーダーが描画されていることが確認できます。目を凝らすと見える程度でちょうど良いです。

### Q3. モバイルで 2 カラムが崩れる

モバイルでは 1 カラム、縦積み、が正解。`md:grid-cols-2` は MD+ でのみ 2 カラムになります。モバイルで 2 カラムは狭すぎる。

### Q4. 巨大な「庭」が他の見出しと合わない、Hero の見出しより大きい？

`text-6xl`、60px、は「庭」を特別な装飾として扱っているサイズ。Hero の h1 は `text-4xl md:text-6xl` なので MD+ では同じサイズ。

もし小さくしたければ `text-5xl`、48px、などに調整可能ですが、朱色の大きな文字はこの LP の中心的な装飾要素なので変更非推奨。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] page.tsx の「間」の下に「庭」セクションが追加
- [ ] 左カラムに大きな朱色の「庭」と見出し
- [ ] 右カラムに本文
- [ ] MD+ で 2 カラム、縦線で仕切られる
- [ ] モバイルで 1 カラム、縦積み
- [ ] bg-card でほんのり明るい背景

</details>

---

## よくあるつまずき

### 縦線が見えない

Q2 参照。意図的に薄い色。DevTools で確認できる程度で正常です。

### 背景色が変わらない

Q1 参照。明度差 0.02 で意図通り。

### 見出しが改行される

`tracking-wider`、0.05em、で文字間を広げていて、モバイルで幅不足になる可能性。`max-w-*` か `text-2xl` で調整可能です。

---

## 次のステップへ

次の step23 では「暮」セクションを作ります。墨色の重厚な背景に、3 つのエッセイ、静、間、余、が左右反転で並び、最後に閉じの 3 行で LP を締めくくる、Phase D の最終 step です。

次は [step23 「暮」セクション、3 エッセイと結び](./step23.md) へ。
