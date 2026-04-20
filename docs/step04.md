# step04 button.tsx を読んで shadcn の設計思想をつかむ、残り 12 個

> ゴール。`src/components/ui/` に 13 個の `.tsx` ファイルが揃い、`button.tsx` の中身を読んで `cva`、`asChild`、`cn` の役割を自分の言葉で説明できる。

> 前提条件。step03 まで完了していて、`src/components/ui/button.tsx` が 1 ファイル存在する。

step03 では Button を 1 個だけ入れました。この step では、本教材で使う残り 12 個のコンポーネントも一緒に入れてしまい、13 個揃えた道具セットを完成させます。

ただし、13 個を一括で入れるコマンドそのものはほんの 1 行です。この step の本題は、すでに入っている `button.tsx` の中身を開いて読むことです。Button の中を読めると、Card も Dialog も Tabs も、あ、これ同じパターンだ、と理解できるようになります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `cva`、class-variance-authority | variant、つまり見た目のパターンと size、つまりサイズのような軸ごとに Tailwind クラスを決めるライブラリ |
| `variant` | `"default"` や `"outline"` のような、見た目の系統 |
| `size` | `"default"` や `"sm"` や `"lg"` のような、大きさ |
| `defaultVariants` | variant や size を省略したときに使う既定値 |
| `asChild` | `<Button>` の中身、JSX を自分の代わりにボタンとして使うための prop |
| `Slot`、Radix | asChild を実現する汎用コンポーネント |
| Lucide | 小さなアイコンのライブラリ。shadcn が内部的に参照する |

---

## 4-1. 道具セットを一気に広げた後、1 つを開けて観察する

step03 で Button を 1 個だけ入れたのは、shadcn の最初の感触を確かめるためでした。ここからは本教材で使う残り 12 個を一気に揃え、そのあとすでに手元にある Button の中身を開けて構造を観察します。

工具箱に例えるとこんな感じです。

| | 一気買い | 中身の分解 |
|---|---|---|
| やること | 13 個の道具を箱から出して並べる | 1 つの道具を分解して、ネジと板とバネがどう組まれているか観察 |
| 時間 | 2 から 3 分 | この step の 60% |
| 後で活きる場面 | 使いたいときに道具が手元にある | Card や Dialog も、あ、これ同じ組み方だ、と読めるようになる |

> この比喩が対応する範囲。1 つの道具、`button.tsx` の仕組みを理解すると、他の道具、`card.tsx`、`dialog.tsx`、`tabs.tsx` なども同じパターンで読めること。
>
> 対応しない範囲。すべてのコンポーネントの実装を暗記する必要はない。必要な 1 つの Button を深く理解し、他は同じパターンで書かれていると知っておけば、読むときに慌てない。

---

## 4-2. 残り 12 個を一括で追加する

本教材で使う 13 個のコンポーネントは次のとおり。

| コンポーネント | 用途 |
|---|---|
| `avatar` | ユーザーのアイコン表示。ヘッダー、ダッシュボード |
| `badge` | ラベル、タグ |
| `button` | ボタン全般。step03 で追加済み |
| `calendar` | 予約フォームの日付選択 |
| `card` | 物件カード、概要カード |
| `checkbox` | チェックボックス |
| `input` | テキスト入力 |
| `label` | フォームのラベル |
| `select` | ドロップダウン |
| `separator` | 区切り線 |
| `table` | 表、管理画面 |
| `tabs` | これから、過ぎた、のタブなど |
| `textarea` | 複数行テキスト入力 |

### コマンド 1 行で 12 個を足す

dev サーバーが動いていたら一度止めてください。`Ctrl + C` です。そして次のコマンドを打ちます。

```powershell
npx --yes shadcn@2 add avatar badge calendar card checkbox input label select separator table tabs textarea --yes --overwrite
```

> 💡 `--overwrite` フラグ
> 既存ファイルがあっても上書きを許可します。今回は button 以外は未生成なので上書きは発生しません。将来再実行するときの保険として付けておくと便利です。

実行すると、依存パッケージも自動でインストールされます。

- `react-day-picker` は `calendar` が使う日付 UI ライブラリ
- `date-fns` は日付計算ライブラリで、react-day-picker の連れ

2 から 3 分かかります。

### ⚠ `lucide-react` を追加でインストール

shadcn@2 の最近のバージョンでは、`lucide-react` が自動インストールされないことがあります。`select` や `calendar` などがアイコンとして使うので必須です。以下を実行して補完します。

```powershell
npm install lucide-react
```

> 💡 入れ忘れると `Module not found: 'lucide-react'` が dev 起動時に出る
> 13 個の `.tsx` の中身を grep すると、`select.tsx` や `calendar.tsx` で `import ... from "lucide-react"` している箇所が見つかります。shadcn のバージョン差で自動インストールされないときがあるので、手動で入れておく方が安全です。

### 出力例

```
- Installing dependencies.
✔ Installing dependencies.
- Updating files.
✔ Created 12 files:
  - src\components\ui\avatar.tsx
  - src\components\ui\badge.tsx
  - src\components\ui\calendar.tsx
  - src\components\ui\card.tsx
  - src\components\ui\checkbox.tsx
  - src\components\ui\input.tsx
  - src\components\ui\label.tsx
  - src\components\ui\select.tsx
  - src\components\ui\separator.tsx
  - src\components\ui\table.tsx
  - src\components\ui\tabs.tsx
  - src\components\ui\textarea.tsx
```

### 確認

```powershell
ls src\components\ui
```

`.tsx` ファイルが 13 個、button を含めて、並んでいれば OK。

> 💡 Exit code 2 が出る
> step03 でも触れた通り、shadcn@2 は最後の後処理で `Exit code 2` を返すことがありますが、ファイル生成は済んでいます。`ls` で 13 個あれば成功です。

---

## 4-3. このコードのポイント。`button.tsx` を開いてみる

ここから本題です。`src/components/ui/button.tsx` を VS Code で開いてください。中身は以下のような構造になっています。shadcn のバージョンで微妙に違いますが、骨格は同じ。

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // 基本クラス（全 variant 共通）
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium ...",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90 ...",
        outline: "border bg-background shadow-xs hover:bg-accent ...",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground ...",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 ...",
        xs: "h-6 gap-1 rounded-md px-2 text-xs ...",
        sm: "h-8 gap-1.5 rounded-md px-3 ...",
        lg: "h-10 rounded-md px-6 ...",
        icon: "size-9",
        // ...
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
```

行数は 60 から 70 行程度ですが、重要な部品は 3 つだけです。

### 4-3-1. `cva` は軸でクラスを管理する

`cva` は、`variant` と `size` を指定したら、そのパターンの Tailwind クラスを返す関数を作ってくれます。

```tsx
const buttonVariants = cva(
  "inline-flex shrink-0 ...", // ベースクラス（全 variant 共通）
  {
    variants: {
      variant: {
        default:     "bg-primary text-primary-foreground ...",
        destructive: "bg-destructive text-white ...",
        outline:     "border bg-background ...",
        // ...
      },
      size: {
        default: "h-9 px-4 py-2 ...",
        sm:      "h-8 gap-1.5 rounded-md px-3 ...",
        lg:      "h-10 rounded-md px-6 ...",
        // ...
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

これを呼ぶと、ベースクラスに variant のクラスと size のクラスを結合した文字列が返ります。

```tsx
buttonVariants({ variant: "outline", size: "sm" })
// → "inline-flex ... border bg-background ... h-8 gap-1.5 rounded-md px-3 ..."

buttonVariants()
// → defaultVariants が効く
// → "inline-flex ... bg-primary text-primary-foreground ... h-9 px-4 py-2 ..."
```

#### `cva` の嬉しいところ

1. 軸が増えても書き方が同じ。variant、size、disabled、rounded など、新しい軸を足したくなったら `variants` オブジェクトにキーを追加するだけ
2. TypeScript が variant 名を補完する。`<Button variant="?" />` と書くと `"default" | "destructive" | ...` が候補に出る。`VariantProps<typeof buttonVariants>` 型のおかげ
3. `defaultVariants` で省略可能。`<Button>` と書いただけで `variant: "default"` と `size: "default"` が自動適用される

> 💡 なぜ `cva` を使うのか？
> 自分で手書きすると、たとえば `if (variant === "outline" && size === "sm") return "..."` のような条件分岐を何段も重ねることになります。軸が 3 つ、5 つ、2 つ掛ければ 30 パターンだとしたら、とても書けません。`cva` は軸ごとに独立に書けるので、組み合わせの爆発を回避できます。

### 4-3-2. `asChild` と Radix の `Slot` で中身をボタンの代わりにする

`<Button>` は通常、中身を `<button>` タグで包みます。

```tsx
<Button>クリック</Button>
// HTML: <button>クリック</button>
```

でも、ボタンの見た目でリンク、`<a>` タグを作りたい、という場面があります。そのときに `asChild` を使います。

```tsx
<Button asChild>
  <Link href="/login">ログイン</Link>
</Button>
// HTML: <a href="/login">ログイン</a>  ← <button> で包まれない
```

`asChild={true}` のとき、`<Button>` 自身はレンダリングされず、代わりに中の `<Link>`、内部的には `<a>`、にボタンの装飾だけが移植されます。

これを実現するのが Radix UI の `Slot` コンポーネントです。`button.tsx` の中ではこう書かれています。

```tsx
const Comp = asChild ? Slot.Root : "button";
return <Comp ... {...props} />;
```

- `asChild={true}` なら `Comp = Slot.Root` となり、子要素の `<Link>` に props が移植される
- `asChild={false}` なら `Comp = "button"` となり、通常通り `<button>` タグで描画される

> 💡 `Slot.Root` と `Slot` の違い
> shadcn の古いバージョンでは `import { Slot } from "@radix-ui/react-slot"` と書いて、`Comp = asChild ? Slot : "button"` としていました。新しい shadcn、2.9 以降では `radix-ui` 単一パッケージの名前空間に集約されたので `Slot.Root` という書き方になっています。機能は同じです。

### 4-3-3. `cn` を挟む理由。親が渡した className と合成する

Button の呼び出し側が className を追加することがあります。

```tsx
<Button className="w-full">全幅ボタン</Button>
```

このとき、`cva` が返すクラスの `h-9 px-4 py-2 ...` と、呼び出し側の `w-full` が両方必要です。

```tsx
className={cn(buttonVariants({ variant, size, className }))}
```

ここで `cn` が次の 2 つを安全に結合します。

- `buttonVariants(...)` が返すベースクラス一式
- `className` プロパティ、つまり呼び出し側からの追加

衝突が起きた場合、たとえば `cva` が `px-4` を入れ、呼び出し側が `px-0` を追加した場合などは、`tailwind-merge` の効果で後から来た方が勝つ形になります。

> 💡 `cva` の第 3 引数で `className` を渡す理由
> `cva` の `variants` の第 3 引数に `className` を渡すと、`cva` の中で既に `tailwind-merge` 相当の処理をしてくれます。つまり二重 merge になりますが、害はなく、呼び出し側の `className` が常に最優先になる、という挙動が保証されます。

---

## 4-4. `button.tsx` 全体の流れ（まとめ図）

```
<Button variant="outline" size="sm" className="w-full">
  クリック
</Button>

↓ Button 関数に入る

Comp = asChild ? Slot.Root : "button"
     = false ? Slot.Root : "button"
     = "button"

↓ className を組み立てる

buttonVariants({ variant: "outline", size: "sm", className: "w-full" })
  = (base) + (outline) + (sm) + "w-full"
  = "inline-flex ... border bg-background ... h-8 px-3 ... w-full"

↓ cn() で再度マージ

cn("inline-flex ... w-full") → "inline-flex ... w-full"

↓ HTML に出力

<button data-slot="button" data-variant="outline" data-size="sm"
        class="inline-flex ... w-full">
  クリック
</button>
```

つまり、`<Button>` は variant、size、asChild、className の 4 つをうまく合成して `<button>`、または子要素を出力するだけのコンポーネントです。中の仕組みは装飾のレシピ集と考えるとイメージしやすいです。

---

## 4-5. Q&A

### Q1. `cva` の `defaultVariants` は何のため？

`defaultVariants` は、利用側が `variant` や `size` を省略したときに使う既定値です。

```tsx
defaultVariants: {
  variant: "default",
  size: "default",
},
```

これがあると、`<Button>クリック</Button>` のように何も指定しなくても次のクラスが適用されます。

```
variant: "default" → "bg-primary text-primary-foreground ..."
size: "default"    → "h-9 px-4 py-2 ..."
```

`defaultVariants` がないと、`<Button>` だけでは class が空になって、見た目が崩れます。つまり何も指定しないときの保険です。

shadcn の全コンポーネント、Badge、Card、Dialog も同じパターンで `defaultVariants` を持っています。

### Q2. 13 個 add の途中で依存インストールが失敗した、どこから再開？

途中で失敗しても、失敗したコンポーネントから再実行できます。

```powershell
npx --yes shadcn@2 add <失敗したコンポーネント名> --yes --overwrite
```

すでに作成済みのファイルがあっても `--overwrite` で上書きします。上書きしたくない場合は `--overwrite` を外します。

あるいは、単純に 13 個すべて再実行しても OK です。

```powershell
npx --yes shadcn@2 add avatar badge button calendar card checkbox input label select separator table tabs textarea --yes --overwrite
```

依存パッケージの再インストールには多少時間がかかりますが、安全に完了します。

### Q3. 誤って `button.tsx` を書き換えてしまった、どう戻す？

コミット済みならこう。

```powershell
git checkout src/components/ui/button.tsx
```

未コミットなら、`shadcn` に再生成してもらいます。

```powershell
npx --yes shadcn@2 add button --yes --overwrite
```

これで元の状態に戻ります。

> 💡 ただし、和モダンカラーに塗り替えた後は注意
> step06 では `globals.css` の CSS 変数を変えることで Button の色を朱色にします。`button.tsx` 自体は触りません。ですので button.tsx を再生成しても和モダン色は保たれます。

### Q4. 生成された `button.tsx` の `import { Slot } from "radix-ui"` が手元と違う

本教材の本体リポジトリを覗いたら、`import { Slot } from "@radix-ui/react-slot"` と書かれていた、といったバージョン差のケースです。

| shadcn のバージョン | Slot の import |
|---|---|
| 2.8 系以前 | `import { Slot } from "@radix-ui/react-slot"` |
| 2.9 系以降 | `import { Slot } from "radix-ui"` |

新しい shadcn は `radix-ui` という統合パッケージから取ってきて、`Slot.Root` のように使います。古い shadcn は個別パッケージの `@radix-ui/react-slot` から取ってきて、`Slot` を直接使います。

機能はまったく同じです。使う側のコード、`<Button asChild>` は変わりません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `ls src/components/ui` で 13 個の `.tsx` が並ぶ
- [ ] `package.json` の `dependencies` に `radix-ui`、`lucide-react`、`class-variance-authority`、`clsx`、`tailwind-merge`、`react-day-picker`、`date-fns` の 7 つが入っている。`lucide-react` だけは手動 `npm install` が必要なので忘れず入れる
- [ ] `button.tsx` の中で `cva` の `variants` と `size` の対応関係が読める
- [ ] `asChild` が何を切り替えるか自分の言葉で説明できる
- [ ] `cn()` が cva の出力と外から渡された `className` を merge することを説明できる

</details>

---

## よくあるつまずき

### `npm error Cannot find module 'date-fns'` または `'react-day-picker'`

`shadcn@2 add calendar` の依存インストールが途中で失敗した可能性があります。手動で入れます。

```powershell
npm install date-fns react-day-picker
```

### `Module not found: 'lucide-react'`

`select` や `calendar` が `lucide-react` のアイコンを使います。依存が抜けていたらこう。

```powershell
npm install lucide-react
```

### 13 個追加したあと、dev が Module not found 連発

依存パッケージの抜けがほとんどです。一度 `npm install` を単体で走らせて補完してください。

```powershell
npm install
```

### Exit code 2 が出る

step03 で説明した通り、shadcn@2 は最後の後処理で失敗することがあります。ファイル生成は済んでいるので、`ls src/components/ui` で 13 個あれば成功と判断して OK。

### `button.tsx` を読んでいて、`data-slot`、`data-variant` って何、と気になる

これらは CSS の属性セレクタから狙うための印です。`[data-slot="button"]` のようにスタイルを当てる使い方。テストの `data-testid` のようなものと考えれば近いです。

---

## 次のステップへ

13 個の道具セットが揃い、Button の内部構造も把握しました。次の step05 から見た目を和モダンに寄せていく作業に入ります。まずは Google Fonts で明朝体の Shippori Mincho と丸ゴシックの Zen Kaku Gothic、2 種類のフォントを読み込みます。

次は [step05 Google Fonts で和風フォントを読み込む](./step05.md) へ。
