# step03 shadcn/ui ってなに？ 最初の Button を置いてみる

> ゴール。`<Button>shadcn ボタン</Button>` が画面に黒いか濃いグレーのボタンとして表示される。

> 前提条件。step02 まで完了し、`minpaku-app/` で `npm run dev` が動く状態。

この step から、民泊アプリの見た目を支えるライブラリ shadcn/ui、読み方はシャドシーエヌ ユーアイ、を導入します。shadcn は、ボタン、カード、入力欄といった画面部品、つまりコンポーネントを提供してくれる道具セットです。

ただし、普通の UI ライブラリとは配布のしくみが違います。その違いが、本教材で shadcn を選ぶ最大の理由です。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| shadcn/ui | UI 部品のソースコードを自分のプロジェクトにコピーして持ってくるタイプのライブラリ |
| `components.json` | shadcn の設定ファイル。どんなスタイルで、どこにファイルを置くかを書く |
| `cn()` | Tailwind のクラス名を安全に結合するためのヘルパー関数 |
| `clsx` | 条件付きでクラスを結合するライブラリ。`cn` の中で使う |
| `tailwind-merge` | Tailwind のクラスが競合したときに後者を優先して解決するライブラリ |
| new-york style | shadcn の見た目パターンの 1 つ。やや角丸で、都会的な印象 |

---

## 3-1. shadcn/ui ってなに？

普通の UI ライブラリ、たとえば Material UI や Chakra UI は、`npm install` してパッケージとしてプロジェクトに追加します。部品のコードは `node_modules/` の中にあって、利用者は触れません。

shadcn は違います。ソースコードを自分のプロジェクトの `src/components/ui/` にコピーするのが基本の使い方です。

### ミールキットに例えると

| | 普通の UI ライブラリ | shadcn/ui |
|---|---|---|
| 例え | 既製弁当、温めるだけ | ミールキット。レシピと食材が届いて、自分で仕上げる |
| 配布 | `npm install @mui/material` | `npx shadcn add button` でコードが来る |
| カスタマイズ | パッケージ側を上書き、または theme で調整 | ファイルを直接書き換えられる |
| バージョンアップ | パッケージ更新で壊れることがある | コードは自分の手元にあるので自動では変わらない |
| スタイル基盤 | 独自の体系 | Tailwind CSS で完結 |

> この比喩が対応する範囲。shadcn はコードが手元に届いて、好きに編集できる、という発想のライブラリだということ。
>
> 対応しない範囲。shadcn そのものはパッケージマネージャではない。ソースコードの転送に `npm` を使うので、npm への依存は変わらない。

### 本教材で shadcn を選んだ理由

- 和モダンに完全上書きしたい。step06 でやる。既製の theme では作れない細かさまで触りたい
- 学習教材なので、この Button の中身どうなってるの、を直接読める方が理解が深まる
- アクセシビリティが優秀な Radix UI がベース

---

## 3-2. 実際にやってみる。`shadcn init`

dev サーバーが動いていたら、一度 `Ctrl + C` で止めてください。`shadcn` コマンドは CSS やファイルに書き込みをするので、dev を動かしながらだと競合することがあります。

### init コマンド

`minpaku-app/` にいることを確認してから次のコマンドを打ちます。

```powershell
npx --yes shadcn@2 init -d --base-color neutral --force --yes
```

フラグの意味はこう。

| フラグ | 意味 |
|---|---|
| `--yes`（`npx` 側）| shadcn@2 を一時インストールしますよ、の確認をスキップ |
| `@2` | shadcn の v2 系で固定。new-york スタイルを扱える最後の世代で、v4 は大幅に書き方が変わっている |
| `-d`、`--defaults` | 対話をスキップして標準構成 |
| `--base-color neutral` | ベースカラーを `neutral`、灰色系に |
| `--force` | 既存ファイルがあっても上書き |
| `--yes`（最後） | 最終確認もスキップ |

### 実行すると

以下のような出力のあと、`Validation failed: css: Invalid input` というエラーで止まることがあります。

```
- Preflight checks.
✔ Preflight checks.
- Verifying framework.
✔ Verifying framework. Found Next.js.
- Validating Tailwind CSS config. Found v4.
✔ Validating Tailwind CSS config. Found v4.
- Validating import alias.
✔ Validating import alias.
- Writing components.json.
✔ Writing components.json.
- Checking registry.

Something went wrong. Please check the error below for more details.

Validation failed:
- css: Invalid input
```

このエラーは想定内です。shadcn@2 は Next.js 15.5 と Tailwind v4 の最新 `globals.css` と完全には合わず、後半の CSS 書き換えステップで失敗します。

ただし、重要なポイントはこうです。

- `components.json` はすでに書き出されている。これが欲しい
- 後続の `shadcn add` は動く。ボタン追加はできる
- `src/lib/utils.ts` は自動生成されない。これを後で自分で作る必要がある

つまり、このまま進めて OK です。エラーメッセージが赤字で出て失敗した、と不安になるかもしれませんが、大丈夫です。

### できたファイルを確認

```powershell
cat components.json
```

中身はこうなっていれば成功。

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

---

## 3-3. このコードのポイント。`components.json` を読む

`components.json` は shadcn が参照する設定ファイルです。各キーの意味を見ていきます。

- `"style": "new-york"` は shadcn のスタイル系統。new-york はやや角丸で詰まった文字。もう 1 つ `default` というスタイルもあるが、本教材は new-york 固定
- `"rsc": true` は React Server Components 対応を有効化
- `"tsx": true` は TypeScript と JSX で書く
- `"baseColor": "neutral"` は灰色系の基本色。step06 で和モダン色に上書きする
- `"cssVariables": true` は CSS 変数でテーマを管理。step06 で本気で使う
- `"aliases"` は `import { Button } from "@/components/ui/button"` のような書き方のマップ

> 💡 `aliases` の `utils` が `@/lib/utils` を指している
> 生成される `button.tsx` は `import { cn } from "@/lib/utils"` のように書かれます。つまり `src/lib/utils.ts` が存在しないとコンパイルエラーになります。次の 3-4 節で自分で作ります。

---

## 3-4. `src/lib/utils.ts` を手動で作る

`shadcn init` のエラーで自動生成されなかった `src/lib/utils.ts` を、自分で用意します。

### その前に、必要なパッケージを入れる

shadcn@2 の最近のバージョンである 2.x の後期では、`shadcn add button` が `clsx`、`tailwind-merge`、`class-variance-authority` を自動インストールしないことがあります。`radix-ui` だけ入れる挙動です。そのため、先に自分でインストールしておきます。

```powershell
npm install clsx tailwind-merge class-variance-authority
```

> 💡 なぜ 3 つまとめて？
> `clsx` と `tailwind-merge` は、これから作る `utils.ts` の `cn` 関数で使います。`class-variance-authority` は、次の `shadcn add button` で作られる `button.tsx` が import します。
>
> これらを入れておかないと、`utils.ts` と `button.tsx` のエディタに赤波線が出たり、dev サーバー起動時に `Cannot find module 'clsx'` などのエラーが出ます。

### フォルダを作る

```powershell
mkdir src\lib
```

Git Bash の場合は `mkdir -p src/lib` です。

### ファイルを作る

VS Code で `src/lib/utils.ts` を新規作成して、以下を貼り付けて保存します。

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

`clsx` と `tailwind-merge` は 3-4 冒頭で入れてあるので、今度は赤波線が出ないはずです。

### `cn` は何をしてくれるのか

Tailwind で条件分岐つきの className を書きたいときがあります。

```tsx
<button className={`px-4 ${isLarge ? "py-3 text-lg" : "py-2 text-sm"}`}>
  クリック
</button>
```

これは書けますが、親コンポーネントから `className` を追加で渡されたときに問題が起きます。

```tsx
// 親側
<Button className="py-8">
  大きなボタン
</Button>

// 子側は "py-2" を出力する
// 最終的に className="px-4 py-2 py-8" になって
// 両方の py が残って CSS の優先順位で不安定になる
```

`cn` はこの問題を解決してくれます。

```tsx
cn("py-2", "py-8")         // → "py-8"    （競合するものは後者優先）
cn("py-2 text-sm", "py-8") // → "py-8 text-sm"  （競合しないものは残す）
cn("px-4", isLarge && "py-3 text-lg", !isLarge && "py-2 text-sm")
// → isLarge が true なら "px-4 py-3 text-lg"、false なら "px-4 py-2 text-sm"
```

この動作が、shadcn の全コンポーネントで使われています。

> 💡 なぜ `twMerge(clsx(inputs))` の 2 段重ね？
> `clsx` は条件式の結果、`false` や `null` を除外して、クラス名を文字列に結合します。`twMerge` は同じ property、`py-*` とか `bg-*` が複数あったら後者を優先して競合を解決します。
>
> この 2 つは役割が別で、組み合わせて初めて条件付きと競合解決の両方ができます。片方だけだと不完全。

### CLAUDE.md の例外扱い

本教材のコーディング規約、プロジェクトルートの `CLAUDE.md` では、`function` 宣言を避けて arrow function で統一というルールがありますが、`src/lib/utils.ts` だけは shadcn 生成物の例外として `function cn(...)` のまま書きます。`npx shadcn add` で上書きされることがあるので、自分のルールを適用しない方がいい、という考え方です。

---

## 3-5. Button コンポーネントを 1 個だけ追加

せっかくなので、まず Button を 1 個だけ入れて動きを見てみます。残り 12 個の一括追加は step04 で行います。

```powershell
npx --yes shadcn@2 add button --yes
```

これで `radix-ui` が自動でインストールされます。`radix-ui` は `<Slot.Root>` を提供するパッケージで、Button の `asChild` 機能で使います。

`class-variance-authority`、`clsx`、`tailwind-merge` は 3-4 で入れたので、ここではインストールされません。shadcn のバージョンによる挙動差です。

1 から 2 分ほど待つと、`src/components/ui/button.tsx` が生成されます。

### 確認

```powershell
ls src\components\ui
```

`button.tsx` 1 ファイルだけ表示されれば OK。

> 💡 Exit code 2 が出ることがある
> shadcn@2 は最後の後処理で失敗して `Exit code 2` を返すことがありますが、ファイル生成は完了しています。`src/components/ui/button.tsx` が実際に作られているかを確認すれば判断できます。

---

## 3-6. `page.tsx` に Button を置く

step02 で `page.tsx` に `<h1>こんにちは、民泊アプリ</h1>` を追加しました。その下あたりに、Button を差し込みます。

```tsx
import Image from "next/image";
import { Button } from "@/components/ui/button";
// ↑ 追加

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] ...">
      <main className="flex flex-col gap-[32px] ...">
        <h1 className="text-3xl font-bold">こんにちは、民泊アプリ</h1>

        <Button>shadcn ボタン</Button>
        {/* ↑ 追加 */}

        <Image ... />
        ...
      </main>
      ...
    </div>
  );
}
```

### 動かしてみる

dev を再起動します。

```powershell
npm run dev
```

ブラウザで http://localhost:3000 を開くと、shadcn ボタンと書かれた黒いか濃いグレーのボタンが表示されます。

- 見た目はモノクロ寄りです。baseColor が neutral の影響です
- step06 で CSS 変数を朱色に塗り替えると、このボタンは自動で朱色になります
- ボタンの中身を覗きたくなったら `src/components/ui/button.tsx` を開いてみてください。詳しくは step04 で解説します

> 💡 見た目が黒い四角じゃなくて文字だけに見える
> Tailwind の CSS 変数、`--primary` などがまだ定義されていないので、ブラウザによっては文字だけに見えることがあります。step06 で CSS 変数を定義すると、ちゃんと色付き四角ボタンになります。

---

## 3-7. Q&A

### Q1. `cn()` は何してくれるの？ なぜ `twMerge(clsx(...))` という 2 段重ね？

`cn()` は、複数の className 文字列を衝突なく安全に結合するヘルパーです。

2 段重ねの役割分担はこうなっています。

- `clsx` は条件付き結合が得意。`clsx("px-4", isLarge && "py-3", { "text-red": hasError })` のように、`false` や `null` の要素を自動で除外してくれる
- `twMerge` は衝突解決が得意。`twMerge("py-2 py-8")` は `"py-8"` だけを残してくれる。あとに書いた方が勝つ、を実現する

片方だけだと不完全です。`clsx` だけだと `"py-2 py-8"` がそのまま残って CSS 優先順位で暴発するし、`twMerge` だけだと条件式が扱えない。両方を組み合わせて初めて、条件式で組み立てつつ、衝突したら後者優先、ができます。

### Q2. `shadcn init` で Validation failed: css: Invalid input が出たけど、本当に続けていい？

はい、続けて OK です。このエラーは shadcn@2 が Next.js 15.5 と Tailwind v4 の最新の `globals.css` フォーマットに完全対応していないために起きます。ただし、以下の 3 点が揃っていれば、実質的に init は成功していると見なせます。

1. `components.json` はすでに書き出されている。init の中盤で完了します
2. `shadcn add` は通常通り動く。コンポーネントは足せます
3. `src/lib/utils.ts` だけ自動生成されない。自分で 3-4 節の内容で作ります

教材通りに進めていれば、途中であ、これダメだ、となる箇所はありません。

もし本当に致命的な失敗なら、`components.json` が作られず、`shadcn add` も動かないはずです。今回は CSS の書き換えステップだけがこけた状態なので、影響範囲は限られています。

### Q3. dev サーバーを動かしながら `shadcn add` したら何かエラーが出た、どうする？

`shadcn add` は `package.json` や `src/components/ui/*.tsx` を書き換えるため、dev サーバーが動いているとファイル監視と衝突することがあります。対処はこう。

1. `Ctrl + C` で dev サーバーを止める
2. `shadcn add` を実行し、正常終了を確認する
3. `npm run dev` で再起動する

一度止めて落ち着いて進めるのが、結果的に一番早いです。

### Q4. `@2` と `@latest` でバージョン差があるとどう違う？ 本教材が `@2` 固定の理由

shadcn の CLI は、2025 年末から 2026 年にかけて v4.x、`base-nova` スタイルが出ており、`@latest` を指定すると最新版がインストールされます。

しかし v4 系は次の点が違います。

- 生成されるコンポーネントの構造が v2 と大きく違う。class の書き方、prop 設計など
- スタイル名が new-york から base-nova に変わった

本教材は v2 系の new-york スタイルで書かれているので、`@latest` を使うと教材のサンプルコードと実際に生成されるコードが一致せず、あれ、docs と違う、と混乱します。

そのために `@2` 固定でインストールします。`@2` は 2.x 系の最新を意味するので、パッチバージョンの差による細かい違いは残りますが、機能的には同じです。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `components.json` が生成されていて、`"style": "new-york"` と `"baseColor": "neutral"` を含む
- [ ] `src/lib/utils.ts` に `cn` 関数が書かれている
- [ ] `src/components/ui/button.tsx` が存在する
- [ ] ブラウザで `<Button>shadcn ボタン</Button>` が表示される。色はモノクロ寄りでも OK
- [ ] DevTools の Console にエラー 0

</details>

---

## よくあるつまずき

### `Cannot find module '@/lib/utils'`

`src/lib/utils.ts` を作り忘れています。3-4 節を再確認してください。

### `Cannot find module 'clsx'` または `'tailwind-merge'` または `'class-variance-authority'`

3-4 冒頭の `npm install clsx tailwind-merge class-variance-authority` が走っていません。もう一度実行してください。

### `src/components/ui/button.tsx` で `Module not found: 'radix-ui'`

`shadcn@2 add button` が正常終了していません。`npm install radix-ui` を手動で実行するか、`shadcn add button` をやり直してください。

### `shadcn init` で `Validation failed` が出て進めない

Q2 を参照してください。これは想定内のエラーで、`components.json` は書き出されているので次の手順に進めます。

### Button が巨大に表示される、または文字だけで背景が見えない

まだ CSS 変数の `--primary` などが未定義なので、暫定的な見た目になります。step06 で `globals.css` を書き換えると、ちゃんと朱色の四角ボタンになります。

### `npm error Cannot find module 'date-fns'`

`shadcn@2 add calendar` は step04 で追加予定の依存インストールが失敗した場合に出ます。手動で入れます。

```powershell
npm install date-fns react-day-picker
```

### `shadcn add` で `Exit code 2` が出た

shadcn@2 が最後の後処理で失敗している可能性があります。`src/components/ui/button.tsx` が実際に作られていれば OK で、ファイル生成は済んでいます。

---

## 次のステップへ

1 個のボタンが置けました。次の step04 では、生成された `button.tsx` の中身を開いて読みます。shadcn の設計思想である `cva`、`asChild`、`cn` を理解すると、他のコンポーネント、Card、Dialog、Tabs なども同じ流儀で書かれていることがわかります。あわせて、残りの 12 個のコンポーネントを一括で追加します。

次は [step04 button.tsx を読んで shadcn の設計思想をつかむ、残り 12 個](./step04.md) へ。
