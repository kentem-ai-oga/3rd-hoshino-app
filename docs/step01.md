# step01 Next.js ってなに？ プロジェクトを作ろう

> ゴール。`npm run dev` でブラウザに Next.js のデフォルトページが表示され、DevTools の Console にエラーが出ない状態になる。

> 前提条件。Node.js v20 以上がインストール済みで、Git が使えて、エディタが入っていること。VS Code を推奨する。

この step は、この教材のいちばん最初の一歩です。Next.js という道具を使って民泊アプリの入れ物を作ります。まだ UI のデザインもデータベースもありません。ブラウザで Next.js と書かれた初期画面が出るところまでを目指します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Next.js | React を土台にして、ルーティング、サーバー処理、画像最適化などをまとめた Web アプリの土台一式 |
| App Router | Next.js 13 以降の書き方。`src/app/` にファイルを置くと、そのパスがそのまま URL になる |
| create-next-app | Next.js プロジェクトのひな形を 1 コマンドで作ってくれる公式ツール |
| Turbopack | Next.js に組み込まれた高速ビルドツール。ファイルを保存してから画面に反映されるまでが数秒から 0.1 秒まで短くなる |
| `npx` | npm に同梱されているコマンド。パッケージを一時的にインストールして 1 回だけ実行する |

これらの言葉は、これから数分の間に全部出てきます。この表を読み飛ばしてしまっても大丈夫。手を動かしているうちに 1 つずつ馴染んできます。

---

## 1-1. Next.js ってなに？

第 1 回でも第 2 回でも、皆さんは React でコードを書きました。React は、画面の一部を部品として作るための道具です。この部品をコンポーネントと呼びます。とても便利ですが、React だけでは Web アプリを動かすために足りないものがたくさんあります。

たとえば次のようなもの。

- URL によって違う画面を出す仕組み、いわゆるルーティング
- データベースからデータを持ってきてサーバーで HTML を組み立てる仕組み
- 画像を自動で圧縮、リサイズする仕組み
- 本番環境に配布するための設定

こういう、Web アプリを本気で動かすのに要るもの一式を全部セットにしたのが、今回使う Next.js です。読み方はネクストジェイエス。

### レストランに例えると

| | React 単体 | Next.js |
|---|---|---|
| 例え | 料理だけ作れる職人 | 厨房、客席、ホール付きの店舗セット |
| 持っているもの | 腕、つまり画面を作る技術 | 腕に加えて厨房、客席、レジ、看板 |
| できること | 画面の部品を作る | お店として回る |

> この比喩が対応する範囲。Next.js は React、つまり職人の腕に、運営設備であるルーティング、サーバー処理、画像最適化を足した束である、ということ。
>
> 対応しない範囲。React だけでは Web アプリが作れない、という意味ではない。React 単体でも作れるが、足りない設備は自分で集めないといけない。Next.js は最初から設備つきを売りにしている、というだけ。

Next.js の中でも特に App Router という 2023 年以降の新しい書き方をこの教材では使います。読み方はアプリルーター。`src/app/` フォルダに `page.tsx` を置けば、それが自動で画面になる、というシンプルな発想です。

---

## 1-2. 実際にやってみる。`create-next-app` を走らせる

Next.js の公式ツール `create-next-app` を使うと、必要なファイル一式を 1 コマンドで用意できます。自分でゼロからファイルを作る必要はありません。

### まずは作業フォルダに移動

Windows の PowerShell、または Git Bash を開いて、プロジェクトを置きたいフォルダに移動します。`Documents` の下で作業するなら、次のコマンドを実行してください。

```powershell
cd C:\Users\<あなたのユーザー名>\Documents
```

> 💡 bash の場合は `cd /c/Users/<あなたのユーザー名>/Documents` と打つ。`\` を `/` に置き換えるだけ。

### コマンドを打つ

次のコマンドを打ってください。

```powershell
npx create-next-app@15.5 minpaku-app
```

意味はこうです。

- `npx` はパッケージを一時的にダウンロードして 1 回だけ実行するコマンド
- `create-next-app@15.5` は本教材が Next.js 15.5 系で書かれているため、このバージョンに固定する
- `minpaku-app` は作りたいプロジェクトの名前で、このフォルダが新しくできる

> 💡 なぜバージョンを固定するのか
> Next.js は頻繁にメジャーアップデートされます。2026 年時点で 16 系が出ています。教材どおりの手順で動かすには、書かれた当時と同じ 15.5 を明示するのが安全です。`@latest` を使うと、実行時期によって違うバージョンがインストールされ、設定や API が変わっていて手順がずれる可能性があります。

### 対話式の質問に答える

数秒待つと、対話式で 7 個の質問が出てきます。順番にこう答えてください。

| 質問 | 答え | 理由 |
|---|---|---|
| `Would you like to use TypeScript?` | Yes | 本教材は TypeScript 前提 |
| `Would you like to use ESLint?` | Yes | 書き方ミスを自動で警告してくれる |
| `Would you like to use Tailwind CSS?` | Yes | スタイリングの基盤 |
| `Would you like your code inside a src/ directory?` | Yes | コードを `src/` 配下にまとめる方が整理しやすい |
| `Would you like to use App Router?` | Yes | 本教材で使う書き方。これがないと以降の手順が動かない |
| `Would you like to use Turbopack for next dev?` | Yes | 保存時の画面反映が圧倒的に速くなる |
| `Would you like to customize the default import alias?` | No | デフォルトの `@/*` をそのまま使う |

### 一発で終わらせる、非対話モード

もし対話を飛ばしたい場合、フラグで全部一気に指定できます。上の答えと同じ結果になります。

```powershell
npx --yes create-next-app@15.5 minpaku-app `
  --ts --tailwind --eslint --app --src-dir `
  --import-alias "@/*" --turbopack --use-npm --yes
```

> 💡 PowerShell の `` ` ``（バッククォート）は、次の行につづくという意味
> 長いコマンドを折り返すときに使います。Git Bash など Unix 系シェルで書く場合は `\` に置き換えてください。1 行にまとめて書いてももちろん OK。

### 警告が出ても大丈夫

Node.js のバージョンが少し古めだと、こんな警告が出ることがあります。

```
npm warn EBADENGINE Unsupported engine {
npm warn EBADENGINE   package: 'eslint-visitor-keys@5.0.1',
npm warn EBADENGINE   required: { node: '^20.19.0 || ^22.13.0 || >=24' },
npm warn EBADENGINE   current: { node: 'v20.18.0' }
npm warn EBADENGINE }
```

これは ESLint の内部パッケージは Node 20.19 以上が推奨ですが、あなたは 20.18 を使ってますよ、という警告だけで、動作には影響しません。無視して進めて大丈夫です。気になる方は Node.js を v22 以上に上げてください。

最後にこんなメッセージが出れば成功です。

```
Success! Created minpaku-app at C:\Users\<ユーザー名>\Documents\minpaku-app
```

---

## 1-3. 何が作られたのか

`minpaku-app/` という新しいフォルダができています。中を見てみましょう。

```powershell
cd minpaku-app
```

ここから `code .` と打つと VS Code で開けます。VS Code がインストール済みなら、の話ですが。

### プロジェクトの中身

```
minpaku-app/
├── .gitignore              ← Git で無視するファイルのリスト
├── .next/                  ← Next.js のビルド結果（自動生成・Git 管理外）
├── eslint.config.mjs       ← ESLint 設定ファイル
├── next.config.ts          ← Next.js の設定ファイル
├── next-env.d.ts           ← Next.js の TypeScript 型定義（自動生成）
├── node_modules/           ← インストールしたパッケージ（Git 管理外）
├── package.json            ← プロジェクトの設定とスクリプトの定義
├── package-lock.json       ← 依存バージョンの固定
├── postcss.config.mjs      ← Tailwind を動かすための設定
├── public/                 ← 画像など静的ファイルの置き場
├── README.md
├── src/
│   └── app/                ← ここが App Router の本丸
└── tsconfig.json           ← TypeScript の設定
```

最初に見るべきは `src/app/` です。

```
src/app/
├── favicon.ico             ← ブラウザタブの小さなアイコン
├── globals.css             ← 全ページに効く CSS
├── layout.tsx              ← 全ページを包む外枠
└── page.tsx                ← http://localhost:3000/ に対応する画面
```

ここで覚えるのは 2 つだけ。

- `page.tsx` はそのフォルダの URL で表示される画面
- `layout.tsx` はそのフォルダ以下の全部の画面に共通する外枠

`src/app/page.tsx` は `/` つまりトップページ、将来 `src/app/login/page.tsx` を作れば `/login`、という単純な対応関係です。

### `package.json` のスクリプトを覗く

`package.json` の中にある `scripts` を見てみます。

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
}
```

- `dev` は開発サーバーを起動する。`--turbopack` で高速モード
- `build` は本番用ビルドを作る。step47 あたりで使う
- `start` はビルドしたものを本番モードで動かす
- `lint` は ESLint でコードチェック

ここで気になるのは `--turbopack` の部分です。これが新世代の高速ビルドツールで、ファイルを保存してからブラウザが更新されるまで、体感で一瞬になります。

---

## 1-4. 動かしてみよう

いよいよ開発サーバーを起動します。

```powershell
npm run dev
```

成功すると、こんなメッセージが出ます。

```
  ▲ Next.js 15.5.15 (Turbopack)
  - Local:        http://localhost:3000
  - Environments: .env.local

 ✓ Starting...
 ✓ Ready in 1.7s
```

`Ready in X.Xs` が出たら準備完了。ブラウザで http://localhost:3000 を開いてみてください。Next.js のロゴと、Get started by editing src/app/page.tsx と書かれたページが表示されれば成功です。

### 動作確認のポイント

ブラウザで `F12` を押して DevTools を開いて、Console タブを見てください。

- エラー（赤字）が出ていないことを確認する
- 警告（黄色）は `Image with src "..." has either width or height modified` という内容が 2 件くらい出ます。これは create-next-app のデフォルト画像の既知の挙動で、無害なので気にしないでください

### 止めるには

ターミナルで `Ctrl + C` を押します。開発サーバーが止まります。

---

## 1-5. Q&A

### Q1. Turbopack ってどう速いの？ Webpack と何が違うの？

Turbopack は Rust 言語で書き直された次世代の Webpack 後継です。Webpack は JavaScript で書かれていて、ファイル数が増えると差分ビルド、つまり変更箇所だけ再ビルドすることに時間がかかっていました。Turbopack は Rust の並列処理と精密な依存関係解析で、保存から画面反映までを体感で 10 倍以上速くしています。このプロジェクトでは `next dev --turbopack` フラグで有効化されています。`package.json` の `dev` スクリプトに書かれているとおりです。

### Q2. `create-next-app` の対話質問を間違えたらどう戻す？

一番簡単なのは全部やり直すことです。

1. `Ctrl + C` で中断する。まだ対話の途中なら
2. できかけのフォルダを削除する。PowerShell なら `rmdir /s /q minpaku-app`、Git Bash なら `rm -rf minpaku-app`、エクスプローラで右クリックから削除でも OK
3. もう一度 `npx create-next-app@15.5 minpaku-app` から実行する

作成が完了したあとで TypeScript を No にすべきだった等の構成の後悔は、やり直しが無難です。Next.js は設定の組み合わせが多くて、部分修正より作り直しの方が早いことが多いからです。

### Q3. `Port 3000 is in use` と言われて起動できない

これは別のプロセスが既にポート 3000 を使っているサインです。よくあるのは前回の `npm run dev` がちゃんと止まっていなかった状態。対処は次のとおり。

1. 別ポートで起動する。`npm run dev -- --port 3001` が簡単でおすすめ
2. 3000 を使っているプロセスを止める
   - PowerShell では `netstat -ano | findstr 3000` で PID を調べて `taskkill /F /PID <番号>`
   - Git Bash、Mac、Linux では `lsof -i :3000` で PID を調べて `kill <番号>`

1 の方が簡単なので、3001 を使って進めても問題ありません。教材のどこかで URL が `localhost:3000` と書いてあっても、`localhost:3001` に読み替えれば大丈夫です。

### Q4. Windows と Mac で `npx create-next-app` の挙動は違う？

ほぼ同じです。違いは 2 つくらい。

1. パス区切り文字。Windows は `\`、Mac や Linux は `/`。ただし PowerShell は `/` でも動くので、ほとんど気にしなくて OK
2. コマンドの行継続。PowerShell は `` ` ``（バッククォート）、bash は `\`（バックスラッシュ）。長いコマンドを折り返して書くときだけ気になる

この教材は Windows と PowerShell を前提に書いています。Mac の方は `\` を `/` に、`` ` `` を `\` に脳内変換してください。Git Bash を使えば Mac、Linux と同じ感覚で書けるので、Windows でも bash 系に慣れたい方は Git Bash を推奨します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `npx create-next-app@15.5 minpaku-app` でプロジェクトを作成できた
- [ ] 生成された `minpaku-app/` の中に `src/app/page.tsx` と `src/app/layout.tsx` が存在する
- [ ] `npm run dev` で開発サーバーが起動し、ターミナルに `Ready in X.Xs` のメッセージが出る
- [ ] ブラウザで http://localhost:3000 を開くと Next.js のデフォルトページが表示される
- [ ] DevTools（F12）の Console タブにエラー（赤字）が出ていない
- [ ] `Ctrl + C` で dev サーバーが止まる

</details>

---

## よくあるつまずき

### `npx: command not found`

Node.js がインストールされていません。https://nodejs.org/ の LTS 版を入れ直してください。

### `EBADENGINE` 警告が出る

無視で大丈夫。Node.js のバージョンが少し古いときに出る、推奨バージョンより古いよ、というお知らせで、動作には影響ありません。気になる方は Node.js を v22 以上に更新してください。

### Windows で実行ポリシーのエラーが出る

PowerShell の実行ポリシーが厳しすぎます。管理者として PowerShell を開き、1 回だけ次のコマンドを実行してください。

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### `Port 3000 is in use` で起動できない

Q3 を参照。`npm run dev -- --port 3001` で別ポート起動がいちばん簡単。

### `npm run dev` の出力で `Ready` が出ずに止まる

依存パッケージのインストールが途中で失敗した可能性があります。`minpaku-app/` のフォルダを削除してもう一度 `create-next-app` からやり直してください。

---

## 次のステップへ

おめでとうございます！ Next.js のプロジェクトが動きました。次の step02 では、いま生成された `minpaku-app/` の中身を 1 部屋ずつ見て回るツアーをします。`page.tsx` を書き換えるとブラウザが自動で更新される HMR も体験し、最後に Git で最初のコミットを残します。HMR は Hot Module Replacement の略です。

次は [step02 生成されたファイルを見て回ろう](./step02.md) へ。
