# step21 「間」セクション、物件カード 4 枚

> ゴール。Hero の下に「間」と大きく書かれたセクションができ、4 枚のダミー物件カードが `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` で並ぶ。ListingCard と ListingImageFallback の 2 コンポーネントを新規作成する。

> 前提条件。step20 まで完了していて、Hero が表示される状態。

Phase D の 2 つ目。トップページの物件紹介セクションを作ります。ここで作る ListingCard は後で `/listings` ページ、step40、や DB 接続版、step64、でも再利用します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| ListingCard | 物件 1 件を表示するカードコンポーネント、画像とメタ情報と価格 |
| ListingImageFallback | 画像が無い物件用に SVG で生成するフォールバック |
| 決定論的ハッシュ | 同じ文字列から常に同じ数値を返す関数 |
| `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` | 画面幅に応じて 1、2、4 列グリッド |
| `aspect-[4/3]` | 幅と高さが 4 対 3 で固定する Tailwind クラス |
| group と group-hover: | 親ホバーで子のスタイルを変える Tailwind パターン |

---

## 21-1. 商店街の軒先に並ぶ品札

商店街を歩くと、各店の軒先に小さな品札が並んでいます。値段、品名、産地が一目でわかる。同じ形式で並んでいるから目移りしやすく、選びやすい。

ListingCard はそれと同じ発想です。

| 要素 | 意味 |
|---|---|
| 画像 | 物件の見た目 |
| カテゴリラベル | 一軒家、マンション、個室、シェア |
| 所在地 | 地名、MapPin アイコン付き |
| タイトル | 物件名、ホバーで朱色に |
| 価格 | ￥18,500、1泊 |

> この比喩が対応する範囲。同じフォーマットで情報を並べる「一覧表現」の定石
>
> 対応しない範囲。商店街の品札は手書きだが、Web の card は動的、ホバー、クリック、遅延読込

---

## 21-2. 実際にやってみる。listing-image-fallback.tsx を先に作る

画像が無い物件のための SVG プレースホルダー。本教材の特徴は、物件 ID から決定論的にバリエーションを選ぶこと。同じ ID には常に同じ絵が出るので、ページを跨いでも一貫性があります。

`src/components/listing-image-fallback.tsx` を書きます。

```tsx
import { IMAGE_FALLBACK_COPY } from "@/constants/copy";
import { IMAGE_FALLBACK_VARIANT_COUNT } from "@/constants/theme";

type Props = {
  locationValue: string;
  listingId: string;
};

const HASH_PRIME = 31;

const hashString = (input: string) => {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * HASH_PRIME + input.charCodeAt(i)) >>> 0;
  }
  return h;
};

const VARIANT_PATHS = [
  "M150,100 C200,80 250,120 280,170 C310,220 280,260 220,270 C160,280 110,250 120,190 C125,140 120,115 150,100 Z",
  "M120,130 C170,95 240,100 270,150 C300,200 275,260 210,265 C145,270 95,235 100,180 C105,145 95,150 120,130 Z",
  "M140,115 C210,85 265,115 280,165 C295,215 250,265 190,270 C130,275 95,240 110,185 C120,140 115,135 140,115 Z",
  "M155,90 C220,95 275,135 270,190 C265,245 210,275 155,265 C100,255 85,205 95,160 C105,115 130,85 155,90 Z",
] as const;

const pickInitial = (locationValue: string) => {
  const trimmed = locationValue.trim();
  if (trimmed.length === 0) {
    return IMAGE_FALLBACK_COPY.placeholderLetter;
  }
  return Array.from(trimmed)[0];
};

const ListingImageFallback = ({ locationValue, listingId }: Props) => {
  const initial = pickInitial(locationValue);
  const variantIndex = hashString(listingId) % IMAGE_FALLBACK_VARIANT_COUNT;
  const path = VARIANT_PATHS[variantIndex];
  const secondIndex =
    (hashString(listingId + initial) >>> 1) % IMAGE_FALLBACK_VARIANT_COUNT;
  const secondPath = VARIANT_PATHS[secondIndex];

  return (
    <svg
      viewBox="0 0 400 300"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${locationValue}${IMAGE_FALLBACK_COPY.altSuffix}`}
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
    >
      <rect width="400" height="300" fill="var(--washi-kinari-soft)" />
      <rect width="400" height="300" fill="var(--washi-kasumi-sub)" opacity="0.32" />
      <path d={path} fill="var(--washi-sumi)" opacity="0.16" />
      <path
        d={secondPath}
        fill="var(--washi-sumi)"
        opacity="0.08"
        transform="translate(-30 20) scale(1.2)"
      />
      <text
        x="50%"
        y="54%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="var(--font-shippori), serif"
        fontSize="180"
        fontWeight="700"
        fill="var(--washi-sumi)"
        opacity="0.8"
      >
        {initial}
      </text>
    </svg>
  );
};

export default ListingImageFallback;
```

### このコードのポイント

hashString は文字列から 32bit 整数への決定論的ハッシュです。`HASH_PRIME = 31` は Java の `String.hashCode` でも使われる定番値。`>>> 0` で 32bit 符号なし整数に丸める。

`VARIANT_PATHS[hashString(listingId) % 4]` で listingId から 0-3 のインデックスを決め、4 種の SVG パスから 1 つ選ぶ。同じ ID なら常に同じ絵になります。

2 つの path を重ねるのもポイント。1 つ目は `opacity="0.16"`、2 つ目は `opacity="0.08"` と transform でずらして重ねる。墨の滲みの重層感を演出。

`pickInitial("京都市東山区") = "京"` のように、場所の 1 文字目を巨大な漢字として中央に。和風の識別子です。

---

## 21-3. 実際にやってみる。listing-card.tsx を書く

`src/components/listing-card.tsx` を書きます。

```tsx
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { ROUTES } from "@/constants";
import {
  LISTING_BADGE_COPY,
  LISTING_DETAIL_COPY,
  PRICE_PARTS,
} from "@/constants/copy";
import ListingImageFallback from "@/components/listing-image-fallback";

type Props = {
  id: string;
  title: string;
  category: string;
  price: number;
  locationValue: string;
  imageUrl: string;
  isOwnListing?: boolean;
};

const ListingCard = ({
  id,
  title,
  category,
  price,
  locationValue,
  imageUrl,
  isOwnListing = false,
}: Props) => {
  const hasImage = imageUrl.trim().length > 0;
  return (
    <Link href={ROUTES.LISTING_DETAIL(id)} className="group block">
      {/* group で子が親のホバー状態を検出、block で aspect 固定のため */}
      <div className="relative aspect-[4/3] overflow-hidden border border-border/60 bg-card">
        {/* aspect-[4/3] で幅と高さ 4 対 3、overflow-hidden でズーム時はみ出し隠し */}
        {hasImage ? (
          <Image
            fill
            src={imageUrl}
            alt={title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <ListingImageFallback locationValue={locationValue} listingId={id} />
        )}
        {isOwnListing && (
          <span className="absolute left-3 top-3 bg-washi-sumi/90 px-3 py-1 font-body text-[10px] tracking-[0.3em] text-washi-kinari">
            {LISTING_BADGE_COPY.ownListing}
          </span>
        )}
      </div>
      <div className="space-y-2 pt-5">
        <div className="flex items-center justify-between">
          <span className="font-body text-xs tracking-[0.25em] text-muted-foreground uppercase">
            {category}
          </span>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="font-body text-xs">{locationValue}</span>
          </div>
        </div>
        <h3 className="font-display text-xl tracking-wide text-foreground transition-colors group-hover:text-primary">
          {title}
        </h3>
        <div className="ink-rule" />
        <p className="font-display text-lg text-foreground">
          {PRICE_PARTS.currency}
          {price.toLocaleString()}
          <span className="font-body text-xs text-muted-foreground">
            {LISTING_DETAIL_COPY.pricePerNight}
          </span>
        </p>
      </div>
    </Link>
  );
};

export default ListingCard;
```

### このコードのポイント

group と `group-hover:scale-[1.04]` は Tailwind の親子連動ホバー。Link にホバーすると画像ズームとタイトル色変化。

`price.toLocaleString()` で 18500 から "18,500" へ、3 桁区切り、JavaScript 標準機能。

`sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"` はブラウザに画像サイズを伝える。モバイルなら全幅、タブレットなら半分、デスクトップなら 1/3。Next.js が適切なサイズの画像を配信してくれます。

---

## 21-4. 実際にやってみる。page.tsx に「間」セクションを追加

`src/app/page.tsx` に以下を追記します。Hero の `</section>` の直後、`</div>` の前。

```tsx
import { LISTINGS_SECTION_COPY } from "@/constants/copy";
import ListingCard from "@/components/listing-card";

const DUMMY_LISTINGS = [
  {
    id: "listing1",
    title: "京都の風情ある町家一棟貸し",
    category: "一軒家",
    price: 18500,
    locationValue: "京都市東山区",
    imageUrl: "/kyoto.jpg",
  },
  {
    id: "listing2",
    title: "湘南の海辺にたたずむ隠れ家",
    category: "一軒家",
    price: 25000,
    locationValue: "藤沢市江の島",
    imageUrl: "/enoshima.jpg",
  },
  {
    id: "listing3",
    title: "渋谷の静けさに寄り添うスタジオ",
    category: "マンション",
    price: 12500,
    locationValue: "渋谷区",
    imageUrl: "/shibuya.jpg",
  },
  {
    id: "listing4",
    title: "白川郷を望む合掌造り一室",
    category: "個室",
    price: 9800,
    locationValue: "大野郡白川村",
    imageUrl: "/shirakawa.jpg",
  },
] as const;
```

Hero の `</section>` の直後に追加。

```tsx
      <section className="relative washi-texture py-28">
        {/* washi-texture で生成り和紙テクスチャ、py-28 で縦パディング 112px */}
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-14 grid gap-8 md:grid-cols-[auto_1fr] md:gap-16">
            {/* grid-cols-[auto_1fr] で 1 列目は自動幅、2 列目は残り全部 */}
            <span className="font-display text-6xl leading-none text-primary">
              {/* 大きな朱色の「間」 */}
              {LISTINGS_SECTION_COPY.label}
            </span>
            <div className="max-w-2xl space-y-5">
              <h2 className="font-display text-3xl tracking-wider text-foreground md:text-4xl">
                {LISTINGS_SECTION_COPY.headlineSegments.map((segment) => (
                  <span key={segment} className="whitespace-nowrap">
                    {segment}
                  </span>
                ))}
              </h2>
              <div className="ink-rule" />
              <p className="font-body text-base leading-relaxed text-muted-foreground">
                {LISTINGS_SECTION_COPY.body}
              </p>
            </div>
          </div>

          <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1 カラム、モバイル、から 2 カラム、SM+、から 4 カラム、LG+ */}
            {DUMMY_LISTINGS.map((listing) => (
              <ListingCard
                key={listing.id}
                id={listing.id}
                title={listing.title}
                category={listing.category}
                price={listing.price}
                locationValue={listing.locationValue}
                imageUrl={listing.imageUrl}
              />
            ))}
          </div>

          <div className="mt-14 text-center">
            <Button
              asChild
              variant="outline"
              className="rounded-none border-foreground/40 px-10 py-6 font-body tracking-[0.25em]"
            >
              <Link href={ROUTES.LISTINGS}>
                {LISTINGS_SECTION_COPY.allListingsCta}
              </Link>
            </Button>
          </div>
        </div>
      </section>
```

保存してリロード。Hero の下に「間」セクションが出現します。

---

## 21-5. Q&A

### Q1. なぜ group クラスが必要？

Tailwind の `group-hover:` は、親が group クラスを持つ前提で動きます。子要素、画像やタイトル、が親ホバー時に反応するには、親に `className="group"` が必須。付け忘れるとホバーしても何も変わらないになります。

### Q2. hashString を書かずに Math.random() ではダメ？

`Math.random()` は毎回違う値を返すので、同じ ID でも毎回違うフォールバック画像が出ます。ページ遷移のたびに絵が変わるので UX が不安定。

`hashString(id)` は決定論、同じ入力から同じ出力、なので、同じ ID なら常に同じ絵。ユーザーがあの京都の物件はあの絵だ、と覚えられます。

### Q3. grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 の 3 段階はなぜ？

画面幅に応じた最適な列数です。

- sm 未満、640px 未満、は 1 列、モバイル
- sm から lg、640-1024px、は 2 列、タブレット
- lg+、1024px 以上、は 4 列、デスクトップ

3 列を飛ばしたのは、カード 4 枚のレイアウトで 3 列と 1 枚が中途半端に見えるから。4 枚を綺麗に並べるレイアウト戦略。

### Q4. aspect-[4/3] が効かず画像の縦横比がおかしい

aspect-* は `display: block` か `display: flex` が必要。`<a>` は inline なので、`className="block"` を忘れずに。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/components/listing-image-fallback.tsx` が作られた
- [ ] `src/components/listing-card.tsx` が作られた
- [ ] page.tsx の Hero の下に「間」セクションが追加
- [ ] 4 枚のカードが並び、画像があれば表示、無ければ SVG フォールバック
- [ ] ホバーで画像ズームとタイトル色変化
- [ ] Console エラー 0

</details>

---

## よくあるつまずき

### カードにホバーしても動かない

`<Link className="group block">` の group が無いと `group-hover:` が効きません。

### フォールバックで同じ絵が 4 枚並ぶ

listingId が全部同じ値だと hashString も同じ。ダミー配列の id が `"listing1"` と `"listing2"` で違うか確認。

### 画像が出ず 404

`public/kyoto.jpg` など 5 枚が配置済みか確認、step20 でコピー済みのはず。

### MapPin が見つからない

`lucide-react` が npm install されているか。step04 で `npm install lucide-react` した分が有効です。

---

## 次のステップへ

次の step22 では「庭」セクションを作ります。2 カラムの落ち着いたブリッジセクション。左に大きな「庭」、右に短い見出しと本文のみ。Hero と「間」の賑やかさに対する静寂を挿入します。

次は [step22 「庭」セクション](./step22.md) へ。
