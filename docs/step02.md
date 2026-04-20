# step02 生成されたファイルを見て回ろう

> ゴール。`minpaku-app/` の主要ファイルの役割がわかり、`src/app/page.tsx` を書き換えるとブラウザが自動で更新される HMR を体験して、Git で最初のコミットを残す。

> 前提条件。step01 を完了し、`minpaku-app/` が生成されていて `npm run dev` で開発サーバーが動く状態。

step01 で Next.js プロジェクトの入れ物はできました。ただ、入れ物の中にどんな部屋があるのか、まだ全体像が掴めていないと思います。この step では、生成されたフォルダを間取り図を見ながら 1 部屋ずつ見て回るように覗いていきます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| HMR、Hot Module Replacement | ファイルを保存するとブラウザが自動で更新される仕組み |
| `@/` エイリアス | `src/` フォルダを短く書くための記法。`@/lib/utils` は `src/lib/utils` を指す |
| `page.tsx` | そのフォルダの URL で表示される画面を書くファイル |
| `layout.tsx` | そのフォルダ配下の全ページに共通する外枠を書くファイル |
| `.gitignore` | Git に追跡させないファイルとフォルダのリスト |

---

## 2-1. 家を買ったあと、間取り図を見ながら部屋を回る

`npx create-next-app` は、家を 1 軒建てたようなものです。リビングはここ、キッチンはここ、倉庫はここ、と各部屋の用途がだいたい決まった状態で渡されます。

でも、この家に住みこなすには、どの部屋が何のためにあるかを覚える必要があります。家に入って、ざっと見て回りましょう。

> この比喩が対応する範囲。各フォルダとファイルには部屋の用途にあたる役割があり、それを把握すると家を使いこなせる、ということ。
>
> 対応しない範囲。一度に全部覚えなきゃ、ではない。今はざっくり、この部屋は倉庫、この部屋はリビング、と知るだけで十分。細かい使い方は、これから step を進めながら覚えていく。

この step で特に覚えたいのは、以下の 3 か所です。

- `src/app/` はアプリのコードである画面とレイアウトが入る本丸
- `package.json` はこのプロジェクトが何を使っていてどう動くかを書いた名刺
- `tsconfig.json` は TypeScript の設定で、`@/` エイリアスもここで定義する

---

## 2-2. ルート直下を覗く

`minpaku-app/` の直下には、たくさんのファイルとフォルダがあります。まずは名前と役割だけざっと見ましょう。

```
minpaku-app/
├── .gitignore              ← Git で無視するファイルとフォルダのリスト
├── .next/                  ← Next.js のビルド結果（自動生成・Git 管理外）
├── eslint.config.mjs       ← ESLint の設定
├── next.config.ts          ← Next.js 本体の設定
├── next-env.d.ts           ← Next.js の TypeScript 型定義（自動生成）
├── node_modules/           ← インストールしたパッケージ本体（Git 管理外）
├── package.json            ← プロジェクトの設定とスクリプトの定義
├── package-lock.json       ← 依存バージョンの固定
├── postcss.config.mjs      ← Tailwind を動かすための設定
├── public/                 ← 画像など静的ファイルの置き場
├── README.md               ← プロジェクトの説明（自由に書き換えてよい）
├── src/                    ← 自分で書くコードをここに置く
│   └── app/                ← App Router の本丸
└── tsconfig.json           ← TypeScript の設定
```

この中でよく触るのは次のファイル群です。

| ファイル | 触る頻度 | 何を書く |
|---|---|---|
| `src/app/*.tsx` | ★★★ | 画面のコード。ここがメイン |
| `package.json` | ★★ | 新しいパッケージを入れると自動で増える。スクリプトを足すときは手書き |
| `next.config.ts` | ★ | 画像の外部配信許可や実験的機能の ON と OFF |
| `tsconfig.json` | — | ほぼ触らない。`@/*` のパス設定は初期状態のまま使う |
| `postcss.config.mjs` | — | ほぼ触らない |
| `eslint.config.mjs` | — | ほぼ触らない |

逆に絶対に触らないのはこの 3 つです。

- `node_modules/` はパッケージの実体。`npm install` で再生成されるので、中のファイルを直接編集してはいけない
- `.next/` はビルドの中間生成物。dev サーバーが自動で作る
- `package-lock.json` は `npm install` が自動で更新する。手で編集しない

---

## 2-3. このコードのポイント。`src/app/` の 4 ファイル

`src/app/` の中身を見てみます。

```
src/app/
├── favicon.ico             ← ブラウザタブに出る小さなアイコン
├── globals.css             ← 全ページに効く CSS（step06 で全面書き換えする）
├── layout.tsx              ← 全ページを包む外枠
└── page.tsx                ← http://localhost:3000/ に対応する画面
```

### `page.tsx` と `layout.tsx` の関係

App Router では、この 2 つが基本の組み合わせです。

```
URL: /
└─ src/app/layout.tsx (外枠)
   └─ src/app/page.tsx (画面の中身)
```

将来 `/login` というページを作りたくなったら、`src/app/login/page.tsx` を作ります。自動的にそのファイルが `/login` の画面になります。これが App Router のファイルベースルーティングの発想です。

| フォルダ構成 | 対応する URL |
|---|---|
| `src/app/page.tsx` | `/` |
| `src/app/login/page.tsx` | `/login` |
| `src/app/listings/page.tsx` | `/listings` |
| `src/app/listings/[id]/page.tsx` | `/listings/abc123` のような動的 URL |

`[id]` の形はここは変数という記法で、動的ルーティングと呼びます。step27 あたりで実際に使います。今はフォルダ名がそのまま URL になることだけ覚えれば OK。

### `layout.tsx` はすべての画面の外枠

`layout.tsx` は、配下のすべての `page.tsx` を子要素として包む役割です。初期状態の `src/app/layout.tsx` は、`<html>`、`<body>`、フォントの設定などを含んでいます。

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`{children}` の部分に、その URL で表示される `page.tsx` の中身が入ります。step05 でここにフォント設定を足し、step13 では Header と Footer を常駐させます。

---

## 2-4. `@/` エイリアスのしくみ

他のファイルから `src/` の中のファイルを読み込むとき、普通は相対パスで書きます。

```tsx
// src/app/(pages)/dashboard/page.tsx から利用する想定
import { Button } from "../../../components/ui/button";
```

でも `../../../` は、フォルダ構造が深くなるほど読みづらくなります。書くのも辛いし、ファイルを移動するたびに書き直しになります。

これを解決するのが `@/` エイリアスです。

```tsx
import { Button } from "@/components/ui/button";
```

`@/` は `src/` の絶対参照です。どのファイルから書いても、常に `src/` からの相対パスで書けます。

### エイリアスの定義場所

`tsconfig.json` の下の方に、こう書かれています。

```json
{
  "compilerOptions": {
    // ...（省略）
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

`"@/*": ["./src/*"]` の部分で、`@/` は `./src/` を指す、と定義されています。これによって TypeScript は `@/components/ui/button` を `./src/components/ui/button` に読み替えてくれます。

この教材では以降ずっとこの `@/` 記法を使います。

---

## 2-5. `page.tsx` を書き換えて HMR 体験

開発サーバーが動いている状態で、`src/app/page.tsx` を開いてみてください。動いていなければ `npm run dev` で起動します。

中身はこんな感じで、たくさんの `<Image>` や `<a>` タグが書かれています。

```tsx
import Image from "next/image";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] ...">
      <main className="flex flex-col gap-[32px] ...">
        <Image src="/next.svg" alt="Next.js logo" width={180} height={38} priority />
        <ol>...</ol>
        ...
      </main>
      ...
    </div>
  );
}
```

この `<main>` の中、`<Image>` の上あたりに、試しに `<h1>こんにちは、民泊アプリ</h1>` を追加してみます。

```tsx
export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] ...">
      <main className="flex flex-col gap-[32px] ...">
        {/* ↓ 追加 */}
        <h1 className="text-3xl font-bold">こんにちは、民泊アプリ</h1>
        {/* ↑ 追加 */}

        <Image src="/next.svg" alt="Next.js logo" width={180} height={38} priority />
        <ol>...</ol>
        ...
      </main>
      ...
    </div>
  );
}
```

ファイルを `Ctrl+S` で保存してブラウザを見てください。自動でこんにちは、民泊アプリの見出しが追加されています。ページをリロードしていないのに、です。

### これが HMR

ファイルを保存した瞬間にブラウザが自動で変更を反映する仕組みを HMR と呼びます。Turbopack のおかげで、体感で一瞬、0.1 秒以下です。

次のような書き換えでも反応します。

- テキストを変える。こんにちは、をようこそ、に
- Tailwind クラスを変える。`text-3xl` を `text-5xl` に
- 要素を追加したり削除したりする

### 元に戻すか、そのままにするか

動作確認が終わったら、元に戻しても、追加した `<h1>` をそのまま残しても OK です。step04 でこの `page.tsx` に Button を置きますが、そのときにまた書き換えるので、今の状態は気にしなくて大丈夫です。

---

## 2-6. Git で最初のコミットを残す

いま、プロジェクトは動く状態になっています。ここで Git のコミットを 1 つ作って最初の安全地帯を残しておきましょう。

> 💡 なぜ今コミットするの？
> これから step03 以降でいろんなファイルを書き換えていきます。途中でやっぱりさっきの変更、間違えてた、となったとき、コミットがあれば `git checkout` で戻せます。最初の動く状態を記録しておくのは、セーフティネットを張る行為です。

### `create-next-app` は自動で `git init` 済み

実は、`create-next-app` を実行したとき、自動で `git init` が走っています。確認しましょう。

```powershell
cd minpaku-app
git log --oneline
```

ここで `create-next-app` が作った初期コミットが表示されるはず。バージョンによっては自動コミットなしの場合もあります。無ければ次の手順で自分で作ります。

### 自分でコミットを作る

```powershell
git status
```

`untracked files` や `modified` が並んでいます。2-5 で `page.tsx` を書き換えた分も含まれます。全部まとめてコミットします。

```powershell
git add -A
git commit -m "chore: initial create-next-app + first modification"
```

`git log --oneline` で、今作ったコミットが一番上に見えます。

```
abc1234 chore: initial create-next-app + first modification
```

---

## 2-7. Q&A

### Q1. `@/` ってどういう意味？ `../../` と何が違う？

`@/` は `src/` を指す絶対的なエイリアスです。どこから書いても `@/components/ui/button` は常に `src/components/ui/button` を指します。

一方 `../../../components/ui/button` は、自分のファイルの位置から見た相対パス。自分が `src/app/dashboard/page.tsx` に居れば `../../../components/ui/button` は `src/components/ui/button` を指しますが、ファイルを `src/app/host/dashboard/page.tsx` に移動すると、1 段深くなって `../../../../components/ui/button` と直さないといけません。

`@/` を使えば、ファイルを移動しても import 文はそのままでよくなります。これが大きな違いです。

### Q2. `page.tsx` を編集したのに画面が変わらない。どこを疑う？

考えられる原因を上から順にチェックしてください。

1. dev サーバーが動いていない。ターミナルを見て `Ready in X.Xs` が出たあと、エラーで落ちていないか確認。落ちていたらエラーメッセージを読む。`Ctrl+C` で止めて `npm run dev` で再起動する
2. ファイルを保存していない。VS Code ならタブのファイル名の横に `●` が出ていないか確認する。保存前は `●` が出る
3. ブラウザで違う URL を見ている。http://localhost:3000/ を開いているか
4. 編集したファイルが違う。`src/app/page.tsx` を編集したつもりが、別の場所、たとえば `src/page.tsx` を作っていないか
5. HMR のキャッシュが壊れた。ごく稀にある。`Ctrl+C` で dev を止めて、`.next/` フォルダを削除してから `npm run dev` で再起動

大抵は 1 から 3 のどれかです。

### Q3. うっかり `node_modules/` の中を開いて編集してしまった、どうする？

焦らなくて OK です。`node_modules/` は `.gitignore` に入っているので Git 管理外で、コミットに含まれません。最悪、フォルダごと削除してやり直せます。

```powershell
rmdir /s /q node_modules
npm install
```

Git Bash なら `rm -rf node_modules && npm install` です。

`package.json` に書かれた依存が全部再インストールされて、元通りになります。数分かかりますが、完全に元に戻るので安心してください。

普段の注意としては、エディタで補完に出てきた候補をクリックして開いてしまうケースがあります。`node_modules/` を開いてしまったファイルは、何も変更せず閉じるのがコツ。

### Q4. Windows で git status を打つと `CRLF will be replaced by LF` と警告が出る

これは改行コードの扱いが Windows の CRLF と Git の内部の LF で違うことを知らせる警告です。動作には影響ありません。

気になる方は、1 回だけこの設定を入れておくと警告が消えます。

```powershell
git config --global core.autocrlf true
```

これは Windows 向けの推奨設定で、作業ツリー内は CRLF、Git 内部は LF に自動変換する、という意味です。

Mac や Linux の人は `git config --global core.autocrlf input` が推奨ですが、本教材を進めるだけなら設定なしでも特に問題ありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `minpaku-app/` 直下の主要ファイル（`package.json`、`tsconfig.json`、`src/app/`）の役割を自分の言葉で説明できる
- [ ] `src/app/page.tsx` と `src/app/layout.tsx` の違いを説明できる
- [ ] `src/app/page.tsx` を編集して保存すると、ブラウザが自動で更新される HMR を体験した
- [ ] `@/` エイリアスが `src/` を指すことを `tsconfig.json` の `paths` で確認した
- [ ] `git log --oneline` でコミットが 1 件以上表示される

</details>

---

## よくあるつまずき

### HMR が反応しない

Q2 を参照してください。大抵は dev サーバーが落ちているか、ファイル保存を忘れているか、編集したファイルが違う。

### `Cannot find module '@/xxx'`

エディタが `@/` を認識していない状態です。`tsconfig.json` が正しく `"paths": {"@/*": ["./src/*"]}` を持っているか確認してください。VS Code なら再起動で解決することもあります。

### `git status` で `untracked` なファイルが大量に表示される

`.gitignore` に `node_modules/` や `.next/` があれば、それらは除外されているはずです。もしあまりに多い場合、`.gitignore` ファイルの有無を確認してください。

### `git commit` でメールアドレスが設定されていないと言われる

Git の初期設定が必要です。1 回だけ実行します。

```powershell
git config --global user.name "あなたの名前"
git config --global user.email "you@example.com"
```

---

## 次のステップへ

プロジェクトの中を 1 周して、HMR で変更が即反映されることも体験できました。次の step03 からは、いよいよ本教材の顔になる shadcn/ui というライブラリを導入します。ボタン 1 個を画面に置いて、これが shadcn か、という感触をつかむところまで進みます。

次は [step03 shadcn/ui ってなに？ 最初の Button を置いてみる](./step03.md) へ。
